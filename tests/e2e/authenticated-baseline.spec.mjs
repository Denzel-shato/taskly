import { readFileSync } from "node:fs";
import { mkdirSync } from "node:fs";
import { join } from "node:path";
import { initializeTestEnvironment } from "@firebase/rules-unit-testing";
import { Timestamp, doc, setDoc } from "firebase/firestore";
import { expect, test, type Page } from "@playwright/test";

const PROJECT_ID = "demo-taskly";
const AUTH_EMULATOR = "http://127.0.0.1:9099";
const API_KEY = "demo-api-key";
const PASSWORD = "Taskly-Demo-Only-2026!";

const agency = {
  uid: "demo_agency_01",
  email: "agency@taskly.test",
  fullName: "Tariro Moyo",
  companyName: "Northstar Studio",
};

const client = {
  uid: "demo_client_01",
  email: "client@taskly.test",
  fullName: "Rudo Chikore",
};

const relationshipId = "demo_relationship_01";

let testEnvironment: Awaited<ReturnType<typeof initializeTestEnvironment>>;

async function createVerifiedEmulatorUser(email: string): Promise<void> {
  const signUpResponse = await fetch(
    `${AUTH_EMULATOR}/identitytoolkit.googleapis.com/v1/accounts:signUp?key=${API_KEY}`,
    {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        email,
        password: PASSWORD,
        returnSecureToken: true,
      }),
    },
  );

  if (!signUpResponse.ok) {
    throw new Error(
      `Auth emulator signup failed for ${email}: ${await signUpResponse.text()}`,
    );
  }

  const account = (await signUpResponse.json()) as { idToken: string };
  const verifyResponse = await fetch(
    `${AUTH_EMULATOR}/identitytoolkit.googleapis.com/v1/accounts:update?key=${API_KEY}`,
    {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        idToken: account.idToken,
        emailVerified: true,
        returnSecureToken: true,
      }),
    },
  );

  if (!verifyResponse.ok) {
    throw new Error(
      `Auth emulator verification failed for ${email}: ${await verifyResponse.text()}`,
    );
  }
}

async function seedFictionalWorkspace(): Promise<void> {
  const rules = readFileSync("tests/rules/firestore.readme-copy.rules", "utf8");
  const emulatorRules = rules.replace(
    "a.url.matches('https://firebasestorage[.]googleapis[.]com/.*')",
    "a.url.matches('https?://.*')",
  );

  testEnvironment = await initializeTestEnvironment({
    projectId: PROJECT_ID,
    firestore: {
      host: "127.0.0.1",
      port: 8080,
      rules: emulatorRules,
    },
  });

  await testEnvironment.clearFirestore();

  await testEnvironment.withSecurityRulesDisabled(async (context) => {
    const db = context.firestore();
    const now = Timestamp.fromDate(new Date("2026-12-13T10:00:00.000Z"));
    const dueSoon = Timestamp.fromDate(new Date("2027-01-15T10:00:00.000Z"));
    const overdue = Timestamp.fromDate(new Date("2026-12-09T10:00:00.000Z"));

    await Promise.all([
      setDoc(doc(db, "users", agency.uid), {
        uid: agency.uid,
        email: agency.email,
        fullName: agency.fullName,
        accountType: "agency",
        companyName: agency.companyName,
        teamSize: "2-5",
        profileCompleted: true,
        createdAt: now,
        phone: "+263 77 000 0000",
        address: "12 Sample Yard, Harare",
        website: "https://northstar.example",
      }),
      setDoc(doc(db, "users", client.uid), {
        uid: client.uid,
        email: client.email,
        fullName: client.fullName,
        accountType: "client",
        companyName: null,
        teamSize: null,
        profileCompleted: true,
        createdAt: now,
      }),
      setDoc(doc(db, "agencyClients", relationshipId), {
        agencyId: agency.uid,
        clientUserId: client.uid,
        clientEmail: client.email,
        clientName: client.fullName,
        company: "Harbourline Goods",
        phone: "+263 77 111 2222",
        notes: "Fictional visual-regression fixture.",
        revenue: 5950,
        activeProjects: 1,
        status: "active",
        createdAt: now,
        updatedAt: now,
        activatedAt: now,
        address: "8 Sample Crescent, Harare",
      }),
      setDoc(doc(db, "projects", "demo_project_01"), {
        agencyId: agency.uid,
        clientId: relationshipId,
        name: "Website refresh",
        description: "A fictional storefront refresh for visual testing.",
        status: "in_progress",
        priority: "high",
        progress: 62,
        assignedTeam: [],
        archived: false,
        dueDate: dueSoon,
        createdAt: now,
        updatedAt: now,
        completedAt: null,
      }),
      setDoc(doc(db, "invoices", "demo_invoice_01"), {
        agencyId: agency.uid,
        clientId: relationshipId,
        projectId: "demo_project_01",
        number: "INV-1004",
        lineItems: [
          {
            uid: "demo_line_01",
            description: "Website design and implementation",
            quantity: 1,
            unitPrice: 2430.5,
          },
        ],
        amount: 2430.5,
        currency: "USD",
        status: "sent",
        notes: "Payment due within 14 days.",
        issuedDate: Timestamp.fromDate(new Date("2026-11-25T10:00:00.000Z")),
        dueDate: overdue,
        paidDate: null,
        createdAt: now,
        updatedAt: now,
      }),
      setDoc(doc(db, "messages", "demo_message_01"), {
        agencyId: agency.uid,
        clientId: relationshipId,
        senderId: agency.uid,
        senderType: "agency",
        senderName: agency.fullName,
        senderAvatarUrl: null,
        content: "The latest website refresh is ready for your review.",
        attachments: [],
        createdAt: now,
      }),
    ]);
  });

  await Promise.all([
    createVerifiedEmulatorUser(agency.email),
    createVerifiedEmulatorUser(client.email),
  ]);
}

async function signIn(page: Page, email: string): Promise<void> {
  await page.goto("/auth/login");
  await page.getByPlaceholder("you@company.com").fill(email);
  await page.getByPlaceholder("Enter your password").fill(PASSWORD);
  await page.getByRole("button", { name: /sign in/i }).click();
  await expect(page).toHaveURL(/\/dashboard$/, { timeout: 20_000 });
}

async function prepareCapture(
  page: Page,
  width: number,
  height: number,
  theme: "light" | "dark",
): Promise<void> {
  await page.setViewportSize({ width, height });
  await page.emulateMedia({ colorScheme: theme });
}

async function captureDashboard(
  page: Page,
  role: "agency" | "client",
  width: number,
  height: number,
  theme: "light" | "dark",
): Promise<void> {
  const email = role === "agency" ? agency.email : client.email;
  await prepareCapture(page, width, height, theme);
  await signIn(page, email);

  if (role === "agency") {
    await expect(page.getByText("Company Dashboard")).toBeVisible({
      timeout: 20_000,
    });
    await expect(page.getByText(client.fullName).first()).toBeVisible({
      timeout: 20_000,
    });
  } else {
    await expect(page.getByText("Client Dashboard")).toBeVisible({
      timeout: 20_000,
    });
    await expect(page.getByText("Website refresh").first()).toBeVisible({
      timeout: 20_000,
    });
  }

  await page.addStyleTag({
    content:
      "*,*::before,*::after{animation-duration:0s!important;transition-duration:0s!important;scroll-behavior:auto!important}",
  });
  await page.evaluate(() => document.fonts.ready);

  mkdirSync("artifacts/visual-baselines/authenticated", { recursive: true });
  const filename = `${role}-dashboard-${width}x${height}-${theme}.png`;
  await page.screenshot({
    path: join("artifacts/visual-baselines/authenticated", filename),
    fullPage: true,
    animations: "disabled",
  });
}

test.describe("Taskly authenticated visual baseline (fictional emulator data)", () => {
  test.describe.configure({ mode: "serial" });

  test.beforeAll(async () => {
    await seedFictionalWorkspace();
  });

  test.afterAll(async () => {
    await testEnvironment?.cleanup();
  });

  const roles = ["agency", "client"] as const;
  const viewports = [
    { name: "desktop", width: 1440, height: 900 },
    { name: "mobile", width: 390, height: 844 },
  ] as const;
  const themes = ["light", "dark"] as const;

  for (const role of roles) {
    for (const viewport of viewports) {
      for (const theme of themes) {
        test(`${role} dashboard / ${viewport.name} / ${theme}`, async ({
          page,
        }) => {
          await captureDashboard(
            page,
            role,
            viewport.width,
            viewport.height,
            theme,
          );
        });
      }
    }
  }
});
