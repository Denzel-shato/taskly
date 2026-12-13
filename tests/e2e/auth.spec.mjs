import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

test.describe("Taskly public and authentication baseline", () => {
  test.beforeEach(() => {
    if (process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID !== "demo-taskly" ||
        process.env.NEXT_PUBLIC_USE_FIREBASE_EMULATORS !== "true" ||
        process.env.NEXT_PUBLIC_FIREBASE_AUTH_EMULATOR_HOST !== "127.0.0.1" ||
        process.env.NEXT_PUBLIC_FIREBASE_FIRESTORE_EMULATOR_HOST !== "127.0.0.1") {
      throw new Error("Auth tests require isolated local emulators.");
    }
  });
  test("login page renders the sign-in form", async ({ page }) => {
    await page.goto("/auth/login");

    await expect(
      page.getByRole("heading", { name: /welcome back to taskly/i }),
    ).toBeVisible();
    await expect(page.getByPlaceholder("you@company.com")).toBeVisible();
    await expect(page.getByPlaceholder("Enter your password")).toBeVisible();
    await expect(page.getByRole("button", { name: /sign in/i })).toBeVisible();
  });

  test("sign-up starts with the account-type choice", async ({ page }) => {
    await page.goto("/auth/signup");

    await expect(
      page.getByRole("heading", { name: /how will you use taskly/i }),
    ).toBeVisible();
    await expect(page.getByRole("button", { name: "Continue" })).toBeDisabled();
  });

  test("password visibility control works", async ({ page }) => {
    await page.goto("/auth/login");
    const password = page.getByLabel("Password", { exact: true });
    await page.getByRole("button", { name: "Show password", exact: true }).click();
    await expect(password).toHaveAttribute("type", "text");
    await page.getByRole("button", { name: "Hide password", exact: true }).click();
    await expect(password).toHaveAttribute("type", "password");
  });

  for (const role of ["Agency", "Client"]) {
    test("signup account details for " + role, async ({ page }) => {
      await page.goto("/auth/signup");
      await page.getByRole("button", { name: new RegExp("^" + role) }).click();
      await page.getByRole("button", { name: "Continue", exact: true }).click();
      await expect(page.getByRole("heading", { name: "Set up your account" })).toBeVisible();
      await expect(page.getByLabel("Full name", { exact: true })).toBeVisible();
      await expect(page.getByLabel("Company name", { exact: true })).toHaveCount(role === "Agency" ? 1 : 0);
      await page.getByRole("button", { name: "Back", exact: true }).click();
      await expect(page.getByRole("heading", { name: /how will you use taskly/i })).toBeVisible();
    });
  }

  test("invalid credentials show a recoverable error", async ({ page }) => {
    await page.goto("/auth/login");
    await page.getByLabel("Email", { exact: true }).fill("missing-account@taskly.test");
    await page.getByLabel("Password", { exact: true }).fill("Taskly-Demo-Only-2026!");
    await page.getByRole("button", { name: "Sign in", exact: true }).click();
    await expect(page.getByRole("alert")).toBeVisible();
    await expect(page).toHaveURL(/\/auth\/login$/);
    await expect(page.getByRole("button", { name: "Sign in", exact: true })).toBeEnabled();
  });

  for (const role of ["Agency", "Client"]) {
    test("emulator signup reaches email verification for " + role, async ({ page }) => {
      if (process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID !== "demo-taskly" ||
          process.env.NEXT_PUBLIC_USE_FIREBASE_EMULATORS !== "true" ||
          process.env.NEXT_PUBLIC_FIREBASE_AUTH_EMULATOR_HOST !== "127.0.0.1" ||
          process.env.NEXT_PUBLIC_FIREBASE_FIRESTORE_EMULATOR_HOST !== "127.0.0.1") {
        throw new Error("Signup tests require isolated local emulators.");
      }
      const email = "phase4-" + role.toLowerCase() + "-" + Date.now() + "@taskly.test";
      const password = "Taskly-Demo-Only-2026!";
      await page.goto("/auth/signup");
      await page.getByRole("button", { name: new RegExp("^" + role) }).click();
      await page.getByRole("button", { name: "Continue", exact: true }).click();
      await page.getByLabel("Full name", { exact: true }).fill("Fictional " + role);
      await page.getByLabel("Email address", { exact: true }).fill(email);
      await page.getByLabel("Password", { exact: true }).fill(password);
      await page.getByLabel("Confirm password", { exact: true }).fill(password);
      if (role === "Agency") await page.getByLabel("Company name", { exact: true }).fill("Example Studio");
      await page.getByRole("button", { name: "Create account", exact: true }).click();
      await expect(page).toHaveURL(/\/auth\/verify-email$/, { timeout: 20000 });
      await expect(page.getByRole("heading", { name: "Verify your email", exact: true })).toBeVisible();
      const auth = await page.request.post("http://127.0.0.1:9099/identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=demo-api-key", { data: { email, password, returnSecureToken: true } });
      expect(auth.ok()).toBeTruthy();
      const { localId, idToken } = await auth.json();
      const profile = await page.request.get("http://127.0.0.1:8080/v1/projects/demo-taskly/databases/(default)/documents/users/" + localId, { headers: { Authorization: "Bearer " + idToken } });
      expect(profile.ok()).toBeTruthy();
      const { fields } = await profile.json();
      expect(fields.accountType.stringValue).toBe(role.toLowerCase());
      expect(fields.profileCompleted.booleanValue).toBe(false);
      await page.goto("/dashboard");
      await expect(page).toHaveURL(/\/auth\/verify-email$/, { timeout: 20000 });
    });
  }

  test("not-found page provides a working recovery link", async ({ page }) => {
    await page.goto("/not-a-taskly-route");
    await expect(page.getByRole("heading", { name: "Page not found" })).toBeVisible();
    await page.getByRole("link", { name: "Return home" }).click();
    await expect(page).toHaveURL(/\/$/);
  });

  test("signed-out visitors are redirected away from the dashboard", async ({
    page,
  }) => {
    await page.goto("/dashboard");
    await expect(page).toHaveURL(/\/auth\/login/, { timeout: 15_000 });
  });

  test("signed-out visitors are redirected away from email verification", async ({
    page,
  }) => {
    await page.goto("/auth/verify-email");
    await expect(page).toHaveURL(/\/auth\/login/, { timeout: 15_000 });
  });

  test("login accessibility scan enforces serious and critical findings", async ({
    page,
  }) => {
    await page.goto("/auth/login");

    const results = await new AxeBuilder({ page }).analyze();
    const critical = results.violations.filter(
      (violation) => violation.impact === "critical" || violation.impact === "serious",
    );
    const report = results.violations.map((violation) => ({
      id: violation.id,
      impact: violation.impact,
      help: violation.help,
      description: violation.description,
      nodes: violation.nodes.map((node) => ({
        target: node.target,
        html: node.html,
        failureSummary: node.failureSummary,
      })),
    }));

    mkdirSync("artifacts/accessibility-baseline", { recursive: true });
    writeFileSync(
      join("artifacts/accessibility-baseline", "login.json"),
      JSON.stringify(report, null, 2),
    );

    console.log(
      `Axe baseline: ${results.violations.length} violation group(s); ${critical.length} critical. Full node details saved as an artifact.`,
    );
    for (const violation of results.violations) {
      console.log(
        `- ${violation.impact ?? "unrated"}: ${violation.id} — ${violation.help}`,
      );
    }

    // Phase 2 records the unchanged application's accessibility baseline.
    // Set ACCESSIBILITY_ENFORCE=true only after the design phases have fixed
    // the existing serious and critical findings.
    expect(critical).toEqual([]);
  });
});
