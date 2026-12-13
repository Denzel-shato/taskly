// Emulator-only tests (npm run test:rules). Runs against the README copy of
// the rules unless RULES_FILE points at an export of the deployed rules:
//   RULES_FILE=./exported.rules npm run test:rules
//
// Two groups:
//   - "invoice sending"  : what the fixed send flow needs from the rules
//   - "characterisation" : documents CURRENT behaviour the audit flagged, so a
//     later rules change shows up as a deliberate test change
import { readFileSync } from "node:fs";
import path from "node:path";
import {
  assertFails,
  assertSucceeds,
  initializeTestEnvironment,
  type RulesTestEnvironment,
} from "@firebase/rules-unit-testing";
import {
  addDoc,
  collection,
  doc,
  getDocs,
  query,
  setDoc,
  Timestamp,
  updateDoc,
  where,
} from "firebase/firestore";
import { afterAll, beforeAll, beforeEach, describe, it } from "vitest";

const rulesPath = process.env.RULES_FILE ?? path.resolve(__dirname, "firestore.readme-copy.rules");
const rawRules = readFileSync(rulesPath, "utf8");

// The README rules only accept attachment URLs from the live Storage host,
// which the emulator never produces. Test-only substitution; the file on disk
// and production are untouched. A characterisation test below proves the
// unpatched rules do reject emulator URLs.
const emulatorRules = rawRules.replace(
  "a.url.matches('https://firebasestorage[.]googleapis[.]com/.*')",
  "a.url.matches('https?://.*')"
);

const AGENCY = "agency_1";
const OTHER_AGENCY = "agency_2";
const CLIENT_USER = "client_user_1";
const CLIENT_DOC = "client_rudo";
const INVOICE = "inv_1004";

let env: RulesTestEnvironment;

async function bootEnv(rules: string) {
  env = await initializeTestEnvironment({
    projectId: "demo-taskly",
    firestore: { rules, host: "127.0.0.1", port: 8080 },
  });
}

async function seed() {
  await env.withSecurityRulesDisabled(async (ctx) => {
    const db = ctx.firestore();
    await setDoc(doc(db, "users", AGENCY), { uid: AGENCY, accountType: "agency", email: "agency@example.test", fullName: "Tariro Moyo", phone: "+263 000", address: "12 Sample Yard" });
    await setDoc(doc(db, "users", OTHER_AGENCY), { uid: OTHER_AGENCY, accountType: "agency", email: "other@example.test", fullName: "Other Agency" });
    await setDoc(doc(db, "users", CLIENT_USER), { uid: CLIENT_USER, accountType: "client", email: "rudo@harbourline.example", fullName: "Rudo Chikore" });
    await setDoc(doc(db, "agencyClients", CLIENT_DOC), { agencyId: AGENCY, clientUserId: CLIENT_USER, clientEmail: "rudo@harbourline.example", clientName: "Rudo Chikore", status: "active" });
    await setDoc(doc(db, "invoices", INVOICE), {
      agencyId: AGENCY, clientId: CLIENT_DOC, projectId: null, number: "INV-1004",
      lineItems: [], amount: 2430.5, currency: "USD", status: "draft", notes: "",
      issuedDate: null, dueDate: Timestamp.fromDate(new Date("2026-12-09")), paidDate: null,
      createdAt: Timestamp.now(), updatedAt: Timestamp.now(),
    });
  });
}

const attachment = (url: string) => ({ name: "INV-1004.pdf", url, contentType: "application/pdf", sizeBytes: 41000 });
const messageBody = (overrides: Record<string, unknown> = {}) => ({
  agencyId: AGENCY, clientId: CLIENT_DOC, senderId: AGENCY, senderType: "agency", senderName: "Tariro Moyo",
  senderAvatarUrl: null, content: "Invoice INV-1004 is attached",
  attachments: [attachment("http://127.0.0.1:9199/v0/b/demo-taskly.appspot.com/o/messages%2Fx.pdf?alt=media&token=t")],
  createdAt: Timestamp.now(),
  invoiceUid: INVOICE, invoiceNumber: "INV-1004", invoiceIssuedAt: Timestamp.now(),
  ...overrides,
});

beforeAll(async () => { await bootEnv(emulatorRules); });
afterAll(async () => { await env.cleanup(); });
beforeEach(async () => { await env.clearFirestore(); await seed(); });

describe("invoice sending", () => {
  it("agency can send a draft: draft -> sent with an issue date", async () => {
    const db = env.authenticatedContext(AGENCY).firestore();
    await assertSucceeds(updateDoc(doc(db, "invoices", INVOICE), { status: "sent", issuedDate: Timestamp.now(), updatedAt: Timestamp.now() }));
  });

  it("a sent invoice cannot be sent again or moved back to draft", async () => {
    const db = env.authenticatedContext(AGENCY).firestore();
    await updateDoc(doc(db, "invoices", INVOICE), { status: "sent", issuedDate: Timestamp.now(), updatedAt: Timestamp.now() });
    await assertFails(updateDoc(doc(db, "invoices", INVOICE), { status: "sent", issuedDate: Timestamp.now(), updatedAt: Timestamp.now() }));
    await assertFails(updateDoc(doc(db, "invoices", INVOICE), { status: "draft", updatedAt: Timestamp.now() }));
  });

  it("sending cannot also change the amount", async () => {
    const db = env.authenticatedContext(AGENCY).firestore();
    await assertFails(updateDoc(doc(db, "invoices", INVOICE), { status: "sent", issuedDate: Timestamp.now(), amount: 1, updatedAt: Timestamp.now() }));
  });

  it("another agency cannot send this agency's invoice", async () => {
    const db = env.authenticatedContext(OTHER_AGENCY).firestore();
    await assertFails(updateDoc(doc(db, "invoices", INVOICE), { status: "sent", issuedDate: Timestamp.now(), updatedAt: Timestamp.now() }));
  });

  it("delivery message with invoice linkage fields and a deterministic id is accepted", async () => {
    const db = env.authenticatedContext(AGENCY).firestore();
    await assertSucceeds(setDoc(doc(db, "messages", `invoice_${INVOICE}`), messageBody()));
  });

  it("a second message under the same id is refused (messages are create-only), so a duplicate cannot be stored", async () => {
    const db = env.authenticatedContext(AGENCY).firestore();
    await setDoc(doc(db, "messages", `invoice_${INVOICE}`), messageBody());
    await assertFails(setDoc(doc(db, "messages", `invoice_${INVOICE}`), messageBody({ content: "again" })));
  });

  it("the resume lookup (query by invoiceUid, constrained to the agency) is allowed for the agency", async () => {
    const adb = env.authenticatedContext(AGENCY).firestore();
    await setDoc(doc(adb, "messages", `invoice_${INVOICE}`), messageBody());
    await assertSucceeds(getDocs(query(collection(adb, "messages"), where("agencyId", "==", AGENCY), where("clientId", "==", CLIENT_DOC), where("invoiceUid", "==", INVOICE))));
  });

  it("the same lookup is refused for another agency", async () => {
    const odb = env.authenticatedContext(OTHER_AGENCY).firestore();
    await assertFails(getDocs(query(collection(odb, "messages"), where("agencyId", "==", AGENCY), where("invoiceUid", "==", INVOICE))));
  });

  it("the linked client can read the delivered message", async () => {
    const adb = env.authenticatedContext(AGENCY).firestore();
    await setDoc(doc(adb, "messages", `invoice_${INVOICE}`), messageBody());
    const cdb = env.authenticatedContext(CLIENT_USER).firestore();
    await assertSucceeds(getDocs(query(collection(cdb, "messages"), where("clientId", "==", CLIENT_DOC))));
  });
});

describe("characterisation: findings under investigation (NOT fixes)", () => {
  it("README rules: any signed-in user can read another user's profile document", async () => {
    const db = env.authenticatedContext(OTHER_AGENCY).firestore();
    await assertSucceeds(getDocsOfUsersEmail(db, "rudo@harbourline.example"));
  });

  it("README rules: any signed-in user can list the whole users collection", async () => {
    const db = env.authenticatedContext(CLIENT_USER).firestore();
    await assertSucceeds(getDocs(collection(db, "users")));
  });

  it("README rules: signed-out visitors cannot read users", async () => {
    const db = env.unauthenticatedContext().firestore();
    await assertFails(getDocs(collection(db, "users")));
  });

  it("the agency's add-client email lookup (AgencyClients.findUserIdByEmail) works today", async () => {
    const db = env.authenticatedContext(AGENCY).firestore();
    await assertSucceeds(getDocsOfUsersEmail(db, "rudo@harbourline.example"));
  });

  it("README rules reject Storage URLs from the emulator host (why a test-only copy is used)", async () => {
    await env.cleanup();
    await bootEnv(rawRules);
    await seed();
    const db = env.authenticatedContext(AGENCY).firestore();
    await assertFails(addDoc(collection(db, "messages"), messageBody()));
    await env.cleanup();
    await bootEnv(emulatorRules);
  });
});

function getDocsOfUsersEmail(db: ReturnType<ReturnType<RulesTestEnvironment["authenticatedContext"]>["firestore"]>, email: string) {
  return getDocs(query(collection(db, "users"), where("email", "==", email)));
}
