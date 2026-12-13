import { mkdirSync } from "node:fs";
import { join } from "node:path";
import { expect, test } from "@playwright/test";
import { agency, client, PASSWORD, seedFictionalWorkspace } from "../../scripts/seed-preview.mjs";

let testEnvironment;

async function signIn(page, email) {
  await page.goto("/auth/login");
  await page.getByPlaceholder("you@company.com").fill(email);
  await page.getByPlaceholder("Enter your password").fill(PASSWORD);
  await page.getByRole("button", { name: /sign in/i }).click();
  await expect(page).toHaveURL(/\/dashboard$/, { timeout: 20_000 });
}

async function captureDashboard(page, role, width, height, theme) {
  await page.setViewportSize({ width, height });
  await page.emulateMedia({ colorScheme: theme, reducedMotion: "reduce" });
  await signIn(page, role === "agency" ? agency.email : client.email);
  const title = role === "agency" ? "Company Dashboard" : "Client Dashboard";
  const record = role === "agency" ? client.fullName : "Packaging refresh";
  await expect(page.getByText(title, { exact: true }).filter({ visible: true }).first()).toBeVisible({ timeout: 20_000 });
  await expect(page.getByText(record, { exact: true }).filter({ visible: true }).first()).toBeVisible({ timeout: 20_000 });
  const nav = page.getByRole("navigation", { name: width === 390 ? "Mobile primary navigation" : "Primary navigation", exact: true });
  await expect(nav).toBeVisible();
  if (role === "agency" && width === 390) {
    await nav.getByRole("button", { name: "More", exact: true }).click();
    const more = page.getByRole("dialog", { name: "More workspace sections" });
    for (const name of ["Messages", "Documents", "Calendar", "Settings"]) await expect(more.getByRole("link", { name, exact: true })).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(more).toBeHidden();
  }
  if (role === "client") {
    for (const name of ["Clients", "Invoices", "Documents", "Calendar"]) await expect(nav.getByRole("link", { name, exact: true })).toHaveCount(0);
  }
  await page.addStyleTag({ content: "*,*::before,*::after{animation-duration:0s!important;transition-duration:0s!important;scroll-behavior:auto!important}" });
  await page.evaluate(() => document.fonts.ready.then(() => true));
  const directory = "artifacts/visual-baselines/authenticated";
  mkdirSync(directory, { recursive: true });
  await page.screenshot({ path: join(directory, [role, "dashboard", width + "x" + height, theme].join("-") + ".png"), fullPage: true, animations: "disabled" });
}

test.describe("Taskly authenticated visual baseline (fictional emulator data)", () => {
  test.describe.configure({ mode: "serial", timeout: 60_000 });
  test.beforeAll(async () => { testEnvironment = await seedFictionalWorkspace({ reset: true }); });
  test.afterAll(async () => { await testEnvironment?.cleanup(); });
  test("agency command search retains actual record results", async ({ page }) => {
    await signIn(page, agency.email);
    await page.getByRole("button", { name: "Search Taskly ⌘ K" }).click();
    const dialog = page.getByRole("dialog", { name: "Search Taskly" });
    await dialog.getByRole("textbox", { name: "Search pages and workspaces" }).fill("Packaging refresh");
    await expect(dialog.getByRole("button", { name: /Packaging refresh/ })).toBeVisible({ timeout: 20000 });
    await dialog.getByRole("button", { name: /Packaging refresh/ }).click();
    await expect(page).toHaveURL(/\/dashboard\/projects\/packaging$/, { timeout: 20000 });
    await expect(page.getByRole("heading", { name: "Packaging refresh", exact: true })).toBeVisible({ timeout: 20000 });
  });
  test("account menu preserves sign out confirmation", async ({ page }) => {
    await signIn(page, agency.email);
    await page.getByRole("button", { name: /Tariro Moyo account/ }).click();
    await page.getByRole("menuitem", { name: "Log out", exact: true }).click();
    const confirmation = page.getByRole("dialog", { name: "Log out?" });
    await expect(confirmation).toBeVisible();
    await confirmation.getByRole("button", { name: "Log out", exact: true }).click();
    await expect(page).toHaveURL(/\/auth\/login$/, { timeout: 20000 });
  });
  for (const role of ["agency", "client"]) {
    for (const [width, height] of [[1440, 900], [390, 844]]) {
      for (const theme of ["light", "dark"]) {
        test([role, width + "x" + height, theme].join(" / "), async ({ page }) => {
          await captureDashboard(page, role, width, height, theme);
        });
      }
    }
  }
});
