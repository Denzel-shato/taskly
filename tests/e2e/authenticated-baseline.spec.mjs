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

async function assertMobileNavigationAnchored(nav, viewportHeight) {
  await expect(nav).toHaveCSS("position", "fixed");
  const bounds = await nav.boundingBox();
  expect(bounds, "mobile navigation should have a measurable viewport box").not.toBeNull();
  expect(Math.abs(bounds.y + bounds.height - viewportHeight),
    "mobile navigation should sit flush with the bottom of the viewport").toBeLessThanOrEqual(2);
  expect(bounds.height, "mobile navigation should retain its touch area").toBeGreaterThanOrEqual(60);
}

async function captureDashboard(page, role, width, height, theme) {
  await page.setViewportSize({ width, height });
  await page.emulateMedia({ colorScheme: theme, reducedMotion: "reduce" });
  await signIn(page, role === "agency" ? agency.email : client.email);
  const record = role === "agency" ? client.fullName : "Packaging refresh";
  if (role === "agency") {
    await expect(page.getByRole("heading", { name: /Good (morning|afternoon|evening), Tariro\./ })).toBeVisible({ timeout: 20_000 });
    await expect(page.getByRole("heading", { name: "Recent clients", exact: true })).toBeVisible();
  } else {
    await expect(page.getByText("Client Dashboard", { exact: true }).first()).toBeVisible({ timeout: 20_000 });
  }
  await expect(page.getByText(record, { exact: true }).filter({ visible: true }).first()).toBeVisible({ timeout: 20_000 });
  const nav = page.getByRole("navigation", { name: width === 390 ? "Mobile primary navigation" : "Primary navigation", exact: true });
  await expect(nav).toBeVisible();
  if (width === 390) await assertMobileNavigationAnchored(nav, height);
  if (role === "agency" && width === 390) {
    const moreTrigger = nav.getByRole("button", { name: "More", exact: true });
    await moreTrigger.click();
    const more = page.getByRole("dialog", { name: "More workspace sections" });
    for (const name of ["Messages", "Documents", "Calendar", "Settings"]) await expect(more.getByRole("link", { name, exact: true })).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(more).toBeHidden();
    await expect(moreTrigger).toBeFocused();
    // Preserve the focus-restoration assertion, but don't capture its
    // keyboard focus ring in the neutral visual baseline.
    await moreTrigger.evaluate(element => element.blur());
  }
  if (role === "client") {
    for (const name of ["Clients", "Invoices", "Documents", "Calendar"]) await expect(nav.getByRole("link", { name, exact: true })).toHaveCount(0);
  }
  const overflow = await page.evaluate(() => {
    const offenders = [...document.body.querySelectorAll("*")].filter(element => {
      const rect = element.getBoundingClientRect();
      const style = getComputedStyle(element);
      return style.display !== "none" && style.visibility !== "hidden" && rect.width > 0 &&
        (rect.left < -1 || rect.right > window.innerWidth + 1);
    }).slice(0, 12).map(element => {
      const rect = element.getBoundingClientRect();
      return {
        tag: element.tagName.toLowerCase(),
        className: typeof element.className === "string" ? element.className.slice(0, 120) : "",
        left: Math.round(rect.left), right: Math.round(rect.right),
        width: Math.round(rect.width), scrollWidth: element.scrollWidth,
      };
    });
    return { documentWidth: document.documentElement.scrollWidth, bodyWidth: document.body.scrollWidth, viewport: window.innerWidth, offenders };
  });
  expect(overflow.documentWidth, JSON.stringify(overflow, null, 2)).toBeLessThanOrEqual(overflow.viewport);
  await page.addStyleTag({ content: "*,*::before,*::after{animation-duration:0s!important;transition-duration:0s!important;scroll-behavior:auto!important}" });
  await page.evaluate(() => document.fonts.ready.then(() => true));
  const directory = "artifacts/visual-baselines/authenticated";
  mkdirSync(directory, { recursive: true });
  await page.screenshot({ path: join(directory, [role, "dashboard", width + "x" + height, theme].join("-") + ".png"), fullPage: width > 900, animations: "disabled" });
}


async function captureAgencyList(page, route, title, width, height, theme) {
  await page.setViewportSize({ width, height });
  await page.emulateMedia({ colorScheme: theme, reducedMotion: "reduce" });
  await signIn(page, agency.email);
  await page.goto(route);
  await expect(page.getByRole("heading", { name: title, exact: true })).toBeVisible({ timeout: 20_000 });
  if (route.endsWith("/clients")) {
    await expect(page.getByRole("textbox", { name: "Search clients" })).toBeVisible();
    await expect(page.getByText(client.fullName, { exact: true }).filter({ visible: true }).first()).toBeVisible({ timeout: 20_000 });
    if (route.endsWith("/clients")) await expect(page.locator(".taskly-agency-client-stat__value").first()).toHaveText("1");
  } else {
    await expect(page.getByRole("textbox", { name: "Search projects or clients" })).toBeVisible();
    await expect(page.getByText("Packaging refresh", { exact: true }).filter({ visible: true }).first()).toBeVisible({ timeout: 20_000 });
  }
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  if (width === 390) {
    const nav = page.getByRole("navigation", { name: "Mobile primary navigation", exact: true });
    await expect(nav).toBeVisible();
    await assertMobileNavigationAnchored(nav, height);
  }
  await page.addStyleTag({ content: "*,*::before,*::after{animation-duration:0s!important;transition-duration:0s!important;scroll-behavior:auto!important}" });
  await page.evaluate(() => document.fonts.ready.then(() => true));
  const directory = "artifacts/visual-baselines/agency";
  mkdirSync(directory, { recursive: true });
  const slug = route.endsWith("/clients") ? "clients" : "projects";
  await page.screenshot({ path: join(directory, [slug, width + "x" + height, theme].join("-") + ".png"), fullPage: width > 900, animations: "disabled" });
}


async function captureAgencySupplementalRoute(page, route, slug, surface, width, height, theme) {
  await page.setViewportSize({ width, height });
  await page.emulateMedia({ colorScheme: theme, reducedMotion: "reduce" });
  await signIn(page, agency.email);
  await page.goto(route);
  const routeSurface = page.locator(surface).first();
  await expect(routeSurface).toBeVisible({ timeout: 20_000 });
  if (slug === "calendar") {
    await expect(page.locator(".taskly-agency-calendar-event--invoice")).toHaveCount(1);
    await expect(page.locator(".taskly-agency-calendar-event--overdue")).toHaveCount(1);
  }
  if (slug === "chat") {
    await expect(page.locator(".taskly-chat-view")).toBeVisible({ timeout: 20_000 });
  } else {
    await expect(routeSurface.getByRole("heading").first()).toBeVisible({ timeout: 20_000 });
  }
  const nav = page.getByRole("navigation", { name: width === 390 ? "Mobile primary navigation" : "Primary navigation", exact: true });
  await expect(nav).toBeVisible();
  if (width === 390) await assertMobileNavigationAnchored(nav, height);
  const overflow = await page.evaluate(() => ({
    documentWidth: document.documentElement.scrollWidth,
    bodyWidth: document.body.scrollWidth,
    viewport: window.innerWidth,
  }));
  expect(overflow.documentWidth, JSON.stringify(overflow)).toBeLessThanOrEqual(overflow.viewport);
  await page.addStyleTag({ content: "*,*::before,*::after{animation-duration:0s!important;transition-duration:0s!important;scroll-behavior:auto!important}" });
  await page.evaluate(() => document.fonts.ready.then(() => true));
  const directory = "artifacts/visual-baselines/agency-routes";
  mkdirSync(directory, { recursive: true });
  await page.screenshot({
    path: join(directory, [slug, width + "x" + height, theme].join("-") + ".png"),
    fullPage: width > 900,
    animations: "disabled",
  });
}

test.describe("Taskly authenticated visual baseline (fictional emulator data)", () => {
  test.describe.configure({ mode: "serial", timeout: 60_000 });
  test.beforeAll(async () => { testEnvironment = await seedFictionalWorkspace({ reset: true }); });
  test.afterAll(async () => { await testEnvironment?.cleanup(); });

  test("agency client list filters and opens the add-client dialog", async ({ page }) => {
    await signIn(page, agency.email);
    await page.goto("/dashboard/clients");
    await expect(page.getByRole("heading", { name: "Clients", exact: true })).toBeVisible();
    await expect(page.getByRole("textbox", { name: "Search clients" })).toBeVisible();
    const active = page.getByRole("button", { name: "Active", exact: true });
    await active.click();
    await expect(active).toHaveAttribute("aria-pressed", "true");
    await expect(page.getByText(client.fullName, { exact: true }).first()).toBeVisible();
    await page.getByRole("button", { name: "Add client" }).click();
    const dialog = page.getByRole("dialog", { name: "Add a client" });
    await expect(dialog).toBeVisible();
    await expect(dialog.getByLabel("Client Name")).toBeVisible();
    await dialog.getByRole("button", { name: "Close add client dialog" }).click();
    await expect(dialog).toBeHidden();
  });

  test("agency project filters retain responsive project cards", async ({ page }) => {
    await signIn(page, agency.email);
    await page.goto("/dashboard/projects");
    await expect(page.getByRole("heading", { name: "Projects", exact: true })).toBeVisible();
    await expect(page.getByRole("textbox", { name: "Search projects or clients" })).toBeVisible();
    await page.getByRole("textbox", { name: "Search projects or clients" }).fill("Packaging");
    await expect(page.getByText("Packaging refresh", { exact: true }).first()).toBeVisible();
    await expect(page.getByText("Wholesale catalogue", { exact: true })).toHaveCount(0);
    await page.getByRole("textbox", { name: "Search projects or clients" }).fill("");
    await page.getByRole("combobox", { name: "Filter projects by status" }).click();
    await page.getByRole("option", { name: "In Progress", exact: true }).click();
    await expect(page.getByText("Packaging refresh", { exact: true }).first()).toBeVisible();
    await expect(page.getByText("Wholesale catalogue", { exact: true })).toHaveCount(0);
    await page.setViewportSize({ width: 390, height: 844 });
    await expect(page.locator(".taskly-agency-project-cards")).toBeVisible();
  });

  for (const route of ["/dashboard/clients", "/dashboard/projects"]) {
    const title = route.endsWith("/clients") ? "Clients" : "Projects";
    for (const [width, height] of [[1440, 900], [390, 844]]) {
      for (const theme of ["light", "dark"]) {
        test(["agency", title.toLowerCase(), width + "x" + height, theme].join(" / "), async ({ page }) => {
          await captureAgencyList(page, route, title, width, height, theme);
        });
      }
    }
  }

  for (const [route, slug, surface] of [
    ["/dashboard/invoices", "invoices", ".taskly-agency-invoices"],
    ["/dashboard/messages", "messages", ".taskly-agency-messages"],
    ["/dashboard/documents", "documents", ".taskly-agency-documents"],
    ["/dashboard/calendar", "calendar", ".taskly-agency-calendar"],
    ["/dashboard/settings", "settings", ".taskly-agency-settings"],
    ["/dashboard/clients/demo_relationship_01", "client-detail", ".taskly-agency-client-detail"],
    ["/dashboard/projects/packaging", "project-detail", ".taskly-agency-project-detail"],
    ["/dashboard/invoices/demo_invoice_1004", "invoice-detail", ".taskly-agency-invoice-detail"],
    ["/dashboard/clients/demo_relationship_01/chat", "chat", ".taskly-agency-chat"],
  ]) {
    for (const [width, height] of [[1440, 900], [390, 844]]) {
      for (const theme of ["light", "dark"]) {
        test(["agency-route", slug, width + "x" + height, theme].join(" / "), async ({ page }) => {
          await captureAgencySupplementalRoute(page, route, slug, surface, width, height, theme);
        });
      }
    }
  }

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
    await page.getByRole("button", { name: "Tariro Moyo", exact: true }).click();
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
