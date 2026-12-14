import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { initializeTestEnvironment } from "@firebase/rules-unit-testing";
import { Timestamp, doc, setDoc } from "firebase/firestore";

// Local demo records only. No production credentials or network destinations.
const PROJECT_ID = "demo-taskly";
const AUTH_EMULATOR = "http://127.0.0.1:9099";
const API_KEY = "demo-api-key";
export const PASSWORD = "Taskly-Demo-Only-2026!";
export const agency = { email: "agency@taskly.test", fullName: "Tariro Moyo", companyName: "Field & Margin Studio" };
export const client = { email: "client@taskly.test", fullName: "Rudo Chikore" };
const relationshipId = "demo_relationship_01";

async function json(response, operation) {
  if (!response.ok) throw new Error(operation + " failed: HTTP " + response.status);
  return response.json();
}

async function authRequest(action, body) {
  return json(await fetch(AUTH_EMULATOR + "/identitytoolkit.googleapis.com/v1/accounts:" + action + "?key=" + API_KEY, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body),
  }), action);
}

async function createVerifiedEmulatorUser(email) {
  const credentials = { email, password: PASSWORD, returnSecureToken: true };
  const signup = await fetch(AUTH_EMULATOR + "/identitytoolkit.googleapis.com/v1/accounts:signUp?key=" + API_KEY, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(credentials),
  });
  const result = await signup.json();
  if (!signup.ok && result.error?.message !== "EMAIL_EXISTS") throw new Error("Emulator signup failed: HTTP " + signup.status);
  const account = signup.ok ? result : await authRequest("signInWithPassword", credentials);
  const existing = await authRequest("lookup", { idToken: account.idToken });
  if (existing.users?.[0]?.emailVerified !== true) {
    await authRequest("sendOobCode", { requestType: "VERIFY_EMAIL", idToken: account.idToken });
    const pending = await json(await fetch(AUTH_EMULATOR + "/emulator/v1/projects/" + PROJECT_ID + "/oobCodes"), "read verification codes");
    const code = pending.oobCodes?.find((entry) => entry.email === email && entry.requestType === "VERIFY_EMAIL");
    if (!code?.oobCode) throw new Error("Missing verification code for " + email);
    await authRequest("update", { oobCode: code.oobCode });
  }
  const signedIn = await authRequest("signInWithPassword", { email, password: PASSWORD, returnSecureToken: true });
  const lookup = await authRequest("lookup", { idToken: signedIn.idToken });
  if (signedIn.localId !== account.localId || lookup.users?.[0]?.emailVerified !== true) {
    throw new Error("Emulator account verification failed for " + email);
  }
  return signedIn.localId;
}

function assertEmulatorOnly() {
  if (process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID !== PROJECT_ID ||
      process.env.NEXT_PUBLIC_USE_FIREBASE_EMULATORS !== "true" ||
      process.env.NEXT_PUBLIC_FIREBASE_AUTH_EMULATOR_HOST !== "127.0.0.1" ||
      process.env.NEXT_PUBLIC_FIREBASE_FIRESTORE_EMULATOR_HOST !== "127.0.0.1") {
    throw new Error("Authenticated baseline requires the isolated demo-taskly emulators.");
  }
}

export async function seedFictionalWorkspace({ reset = false } = {}) {
  assertEmulatorOnly();
  const agencyUid = await createVerifiedEmulatorUser(agency.email);
  const clientUid = await createVerifiedEmulatorUser(client.email);
  const testEnvironment = await initializeTestEnvironment({
    projectId: PROJECT_ID,
    firestore: {
      host: "127.0.0.1",
      port: 8080,
      rules: readFileSync("tests/rules/firestore.readme-copy.rules", "utf8"),
    },
  });
  if (reset) await testEnvironment.clearFirestore();
  await testEnvironment.withSecurityRulesDisabled(async (context) => {
    const db = context.firestore();
    const date = (day) => Timestamp.fromDate(new Date(day + "T12:00:00Z"));
    const now = date("2026-12-13");
    const joined = date("2026-09-02");
    const common = { agencyId: agencyUid, clientId: relationshipId, createdAt: joined, updatedAt: now };
    const projectRows = [
      ["packaging", "Packaging refresh", "in_progress", "high", 65, "2027-01-29"],
      ["catalogue", "Wholesale catalogue", "upcoming", "medium", 0, "2027-02-26"],
      ["website", "Website relaunch", "completed", "medium", 100, "2026-10-16"],
    ];
    const invoiceRows = [
      ["1007", "draft", 1450, "2027-01-08", null, null],
      ["1005", "sent", 1800, "2026-12-21", "2026-12-07", null],
      ["1004", "sent", 2430.5, "2026-12-09", "2026-11-25", null],
      ["1002", "paid", 3200, "2026-11-05", "2026-10-22", "2026-11-03"],
      ["1001", "paid", 2750, "2026-10-08", "2026-09-24", "2026-10-06"],
    ];
    await Promise.all([
      setDoc(doc(db, "users", agencyUid), {
        ...agency, uid: agencyUid, accountType: "agency", teamSize: "2-5", profileCompleted: true,
        createdAt: joined, address: "12 Sample Yard, Harare", website: "https://fieldmargin.example",
      }),
      setDoc(doc(db, "users", clientUid), {
        ...client, uid: clientUid, accountType: "client", companyName: null, teamSize: null,
        profileCompleted: true, createdAt: joined,
      }),
      setDoc(doc(db, "agencyClients", relationshipId), {
        agencyId: agencyUid, clientUserId: clientUid, clientEmail: client.email, clientName: client.fullName,
        company: "Harbourline Foods", phone: "+44 20 7946 0018", notes: "Fictional visual baseline.",
        revenue: 5950, activeProjects: 1, status: "active", createdAt: joined, updatedAt: now, activatedAt: joined,
        address: "", website: "", timezone: "", industry: "Food", tags: [],
      }),
      ...projectRows.map(([id, name, status, priority, progress, due]) => setDoc(doc(db, "projects", id), {
        ...common, name, description: "Refresh the primary packaging system and prepare print-ready artwork for the next production run.", status, priority, progress,
        assignedTeam: [{ userId: agencyUid, name: agency.fullName, avatarUrl: null }], archived: false, dueDate: date(due), completedAt: status === "completed" ? date(due) : null,
      })),
      ...invoiceRows.map(([number, status, amount, due, issued, paid]) => setDoc(doc(db, "invoices", "demo_invoice_" + number), {
        ...common, projectId: "packaging", number: "INV-" + number, status, amount, currency: "USD",
        lineItems: number === "1004" ? [
          { uid: "line-1", description: "Packaging design, second round", quantity: 1, unitPrice: 1600 },
          { uid: "line-2", description: "Printed proofs", quantity: 3, unitPrice: 145.5 },
          { uid: "line-3", description: "Art direction, per hour", quantity: 4, unitPrice: 98.5 },
        ] : [{ uid: "line-1", description: "Project services", quantity: 1, unitPrice: amount }],
        notes: "Payment is due within 14 days.", issuedDate: issued ? date(issued) : null,
        dueDate: date(due), paidDate: paid ? date(paid) : null,
      })),
      setDoc(doc(db, "notes", "demo_note_01"), {
        agencyId: agencyUid, clientId: relationshipId, projectId: "packaging",
        authorId: agencyUid, authorName: agency.fullName, authorAvatarUrl: null,
        content: "The revised dielines are with the printer. Physical proofs are expected before the next review.",
        attachmentCount: 0, createdAt: date("2026-12-11"), updatedAt: date("2026-12-11"),
      }),
      setDoc(doc(db, "notes", "demo_note_02"), {
        agencyId: agencyUid, clientId: relationshipId,
        authorId: agencyUid, authorName: agency.fullName, authorAvatarUrl: null,
        content: "Rudo prefers one consolidated round of feedback. Confirm the final list before artwork changes.",
        attachmentCount: 0, createdAt: date("2026-12-04"), updatedAt: date("2026-12-04"),
      }),
      setDoc(doc(db, "messages", "demo_message_01"), {
        agencyId: agencyUid, clientId: relationshipId, senderId: agencyUid, senderType: "agency",
        senderName: agency.fullName, senderAvatarUrl: null,
        content: "The packaging proofs are ready for your review.", attachments: [], createdAt: now,
      }),
    ]);
  });
  return testEnvironment;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const environment = await seedFictionalWorkspace();
  await environment.cleanup();
  console.log("Fictional preview accounts and records are ready in demo-taskly.");
  console.log("Agency:", agency.email);
  console.log("Client:", client.email);
  console.log("Local demo password:", PASSWORD);
}
