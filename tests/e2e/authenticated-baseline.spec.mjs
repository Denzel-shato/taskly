import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import AxeBuilder from "@axe-core/playwright";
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

async function assertNestedWorkspaceNavigation(page) {
  await expect(page.locator(".taskly-topbar")).toHaveCount(0);

  const viewport = page.viewportSize();
  const isMobile = (viewport?.width ?? 1280) <= 900;

  if (isMobile) {
    await expect(page.locator(".taskly-sidebar")).toBeHidden();
    const mobileNavigation = page.getByRole("navigation", { name: "Mobile primary navigation", exact: true });
    await expect(mobileNavigation).toBeVisible();
    if (viewport) await assertMobileNavigationAnchored(mobileNavigation, viewport.height);
    return;
  }

  await expect(page.locator(".taskly-sidebar")).toBeVisible();
  await expect(page.getByRole("navigation", { name: "Primary navigation", exact: true })).toBeVisible();
  await expect(page.getByRole("navigation", { name: "Mobile primary navigation", exact: true })).toBeHidden();
}

async function assertClientAccessibility(page, slug) {
  const results = await new AxeBuilder({ page }).analyze();
  const severe = results.violations.filter(violation => violation.impact === "critical" || violation.impact === "serious");
  const report = results.violations.map(violation => ({
    id: violation.id,
    impact: violation.impact,
    help: violation.help,
    nodes: violation.nodes.map(node => ({ target: node.target, html: node.html, failureSummary: node.failureSummary })),
  }));
  const reportDirectory = "artifacts/accessibility-baseline/client-portal";
  mkdirSync(reportDirectory, { recursive: true });
  writeFileSync(join(reportDirectory, slug + ".json"), JSON.stringify(report, null, 2));
  console.log("Client portal axe scan " + slug + ": " + results.violations.length + " violation group(s), " + severe.length + " serious/critical.");
  expect(results.violations).toEqual([]);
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
    await expect(page.getByRole("heading", { name: /Good (morning|afternoon|evening), Rudo\./ })).toBeVisible({ timeout: 20_000 });
    await expect(page.getByRole("heading", { name: "Recent activity", exact: true })).toBeVisible();
    const deadlines = page.getByRole("region", { name: "Project deadlines" });
    await expect(deadlines.getByRole("link", { name: /Website relaunch/ })).toHaveCount(0);
  }
  await expect(page.getByText(record, { exact: true }).filter({ visible: true }).first()).toBeVisible({ timeout: 20_000 });
  const nav = page.getByRole("navigation", { name: width === 390 ? "Mobile primary navigation" : "Primary navigation", exact: true });
  await expect(nav).toBeVisible();
  await expect(page.locator(".taskly-topbar")).toBeVisible();
  if (width > 900) {
    await expect(page.locator(".taskly-sidebar")).toBeVisible();
  } else {
    await expect(page.locator(".taskly-sidebar")).toBeHidden();
  }
  await expect(page.getByRole("button", { name: /Quick add/i })).toHaveCount(0);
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
  if (role === "client" && width === 1440 && theme === "light") await assertClientAccessibility(page, "dashboard");
  const directory = "artifacts/visual-baselines/authenticated";
  mkdirSync(directory, { recursive: true });
  await page.screenshot({ path: join(directory, [role, "dashboard", width + "x" + height, theme].join("-") + ".png"), fullPage: width > 900, animations: "disabled" });
}


async function captureAgencyList(page, route, title, width, height, theme) {
  await page.setViewportSize({ width, height });
  await page.emulateMedia({ colorScheme: theme, reducedMotion: "reduce" });
  await signIn(page, agency.email);
  await page.goto(route);
  await assertNestedWorkspaceNavigation(page);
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
await page.addStyleTag({ content: "*,*::before,*::after{animation-duration:0s!important;transition-duration:0s!important;scroll-behavior:auto!important}" });
  await page.evaluate(() => document.fonts.ready.then(() => true));
  const directory = "artifacts/visual-baselines/agency";
  mkdirSync(directory, { recursive: true });
  const slug = route.endsWith("/clients") ? "clients" : "projects";
  await page.screenshot({ path: join(directory, [slug, width + "x" + height, theme].join("-") + ".png"), fullPage: width > 900, animations: "disabled" });
}


async function captureAgencyInvoices(page, width, height, theme) {
  await page.setViewportSize({ width, height });
  await page.emulateMedia({ colorScheme: theme, reducedMotion: "reduce" });
  await signIn(page, agency.email);
  await page.goto("/dashboard/invoices");
  await assertNestedWorkspaceNavigation(page);

  await expect(page.getByRole("heading", { name: "Invoices", exact: true })).toBeVisible({ timeout: 20_000 });
  await expect(page.getByRole("heading", { name: "All invoices", exact: true })).toBeVisible();
  await expect(page.getByRole("link", { name: "INV-1004", exact: true })).toBeVisible();
  await expect(page.getByText("Overdue", { exact: true }).first()).toBeVisible();

  if (width === 390) {
    const list = page.getByRole("list", { name: "Invoice register" });
    await expect(list.getByRole("listitem")).toHaveCount(5);
    await page.getByRole("combobox", { name: "Sort invoices by" }).selectOption("amount");
    await expect(
      list.getByRole("listitem").first().getByRole("link", { name: "INV-1007", exact: true })
    ).toBeVisible();
} else {
    const rows = page.locator("tbody tr");
    await expect(rows).toHaveCount(5);
    await page.getByRole("button", { name: "Sort by Amount" }).click();
    await expect(
      rows.first().getByRole("link", { name: "INV-1007", exact: true })
    ).toBeVisible();
  }

  const overflow = await page.evaluate(() => ({
    documentWidth: document.documentElement.scrollWidth,
    viewport: window.innerWidth,
  }));
  expect(overflow.documentWidth).toBeLessThanOrEqual(overflow.viewport);

  if (width === 1440 && theme === "light") {
    const axe = await new AxeBuilder({ page }).analyze();
    const blocking = axe.violations.filter(
      (violation) => violation.impact === "serious" || violation.impact === "critical"
    );
    expect(
      blocking.map((violation) => ({
        id: violation.id,
        nodes: violation.nodes.map((node) => node.target),
      }))
    ).toEqual([]);
  }

  await page.addStyleTag({
    content: "*,*::before,*::after{animation-duration:0s!important;transition-duration:0s!important;scroll-behavior:auto!important}",
  });
  await page.evaluate(() => document.fonts.ready.then(() => true));
  const directory = "artifacts/visual-baselines/agency";
  mkdirSync(directory, { recursive: true });
  await page.screenshot({
    path: join(directory, ["invoices", width + "x" + height, theme].join("-") + ".png"),
    fullPage: width > 900,
    animations: "disabled",
  });
}

async function captureAgencyInvoiceDetail(page, width, height, theme) {
  await page.setViewportSize({ width, height });
  await page.emulateMedia({ colorScheme: theme, reducedMotion: "reduce" });
  await signIn(page, agency.email);
  await page.goto("/dashboard/invoices/demo_invoice_1004");
  await assertNestedWorkspaceNavigation(page);

  await expect(page.getByRole("heading", { name: "INV-1004", exact: true })).toBeVisible({ timeout: 20_000 });
  await expect(page.getByText("Bill to", { exact: true })).toBeVisible();
  await expect(page.getByText("Harbourline Foods", { exact: true })).toBeVisible();
  await expect(page.getByRole("link", { name: "+44 20 7946 0018", exact: true })).toHaveAttribute("href", "tel:+442079460018");
  await expect(page.getByRole("link", { name: "client@taskly.test", exact: true })).toBeVisible();
  await expect(page.getByRole("link", { name: "Packaging refresh", exact: true })).toBeVisible();
  await expect(page.getByText("Art direction, per hour", { exact: true })).toBeVisible();
  await expect(page.getByText("$394.00", { exact: true })).toBeVisible();
  await expect(page.getByText("$2,430.50", { exact: true })).toBeVisible();
  await expect(page.getByRole("button", { name: "Mark as paid", exact: true })).toBeVisible();

  const overflow = await page.evaluate(() => ({
    viewport: window.innerWidth,
    documentWidth: document.documentElement.scrollWidth,
    bodyWidth: document.body.scrollWidth,
  }));
  expect(overflow.documentWidth).toBeLessThanOrEqual(overflow.viewport);
  expect(overflow.bodyWidth).toBeLessThanOrEqual(overflow.viewport);
if (width === 1440 && theme === "light") {
    const axe = await new AxeBuilder({ page }).analyze();
    const blocking = axe.violations.filter(
      (violation) => violation.impact === "serious" || violation.impact === "critical"
    );
    expect(blocking.map((violation) => ({
      id: violation.id,
      nodes: violation.nodes.map((node) => node.target),
    }))).toEqual([]);
  }

  await page.addStyleTag({
    content: "*,*::before,*::after{animation-duration:0s!important;transition-duration:0s!important;scroll-behavior:auto!important}",
  });
  await page.evaluate(() => document.fonts.ready.then(() => true));
  const directory = "artifacts/visual-baselines/agency";
  mkdirSync(directory, { recursive: true });
  await page.screenshot({
    path: join(directory, ["invoice-detail", width + "x" + height, theme].join("-") + ".png"),
    fullPage: width > 900,
    animations: "disabled",
  });
}

async function captureAgencyClientFile(page, width, height, theme) {
  await page.setViewportSize({ width, height });
  await page.emulateMedia({ colorScheme: theme, reducedMotion: "reduce" });
  await signIn(page, agency.email);
  await page.goto("/dashboard/clients/demo_relationship_01");
  await assertNestedWorkspaceNavigation(page);

  await expect(page.getByRole("heading", { name: "Rudo Chikore", exact: true })).toBeVisible({ timeout: 20_000 });
  await expect(page.getByText("Harbourline Foods", { exact: true })).toBeVisible();
  await expect(page.getByText("$10,180.50", { exact: true })).toBeVisible();
  await expect(page.getByText("$5,950.00", { exact: true })).toBeVisible();
  await expect(page.getByText("$4,230.50", { exact: true })).toBeVisible();
  await expect(page.getByRole("link", { name: "INV-1004", exact: true })).toBeVisible();
  await expect(page.getByText(/Overdue by \d+ days?/)).toBeVisible();
  const noteText = "The revised dielines are with the printer. Physical proofs are expected before the next review.";
  await expect(page.locator("#notes").getByText(noteText, { exact: true })).toBeVisible();
  await expect(page.locator("#activity").getByText(noteText, { exact: true })).toBeVisible();
  await expect(page.getByText("No files shared yet", { exact: true })).toBeVisible();

  const sectionNav = page.getByRole("navigation", { name: "Client file sections", exact: true });
  for (const name of ["Overview", /^Projects/, /^Invoices/, /^Notes/, /^Activity/, /^Files/]) {
    await expect(sectionNav.getByRole("link", { name })).toBeVisible();
  }

  const overflow = await page.evaluate(() => ({
    documentWidth: document.documentElement.scrollWidth,
    bodyWidth: document.body.scrollWidth,
    viewport: window.innerWidth,
  }));
  expect(overflow.documentWidth).toBeLessThanOrEqual(overflow.viewport);
  expect(overflow.bodyWidth).toBeLessThanOrEqual(overflow.viewport);
if (width === 1440 && theme === "light") {
    const axe = await new AxeBuilder({ page }).analyze();
    const blocking = axe.violations.filter((violation) => violation.impact === "serious" || violation.impact === "critical");
    expect(blocking.map((violation) => ({ id: violation.id, nodes: violation.nodes.map((node) => node.target) }))).toEqual([]);
  }

  await page.addStyleTag({ content: "*,*::before,*::after{animation-duration:0s!important;transition-duration:0s!important;scroll-behavior:auto!important}" });
  await page.evaluate(() => document.fonts.ready.then(() => true));
  const directory = "artifacts/visual-baselines/agency";
  mkdirSync(directory, { recursive: true });
  await page.screenshot({
    path: join(directory, ["client-file", width + "x" + height, theme].join("-") + ".png"),
    fullPage: width > 900,
    animations: "disabled",
  });
}

async function captureAgencyProjectDetail(page, width, height, theme) {
  await page.setViewportSize({ width, height });
  await page.emulateMedia({ colorScheme: theme, reducedMotion: "reduce" });
  await signIn(page, agency.email);
  await page.goto("/dashboard/projects/packaging");
  await assertNestedWorkspaceNavigation(page);

  await expect(page.getByRole("heading", { name: "Packaging refresh", exact: true })).toBeVisible({ timeout: 20_000 });
  await expect(page.getByRole("link", { name: /Rudo Chikore/ })).toBeVisible();
  await expect(page.getByText("Harbourline Foods", { exact: true })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Project financials", exact: true })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Status & progress", exact: true })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Project team", exact: true })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Project notes", exact: true })).toBeVisible();
  await expect(page.getByRole("button", { name: "Save changes", exact: true })).toBeVisible();
  await expect(page.getByText("$10,180.50", { exact: true })).toBeVisible();
  await expect(page.getByText("$5,950.00", { exact: true })).toBeVisible();
  await expect(page.getByText("$4,230.50", { exact: true })).toHaveCount(2);
  await expect(page.getByRole("list", { name: "Project team members" }).getByText("Tariro Moyo", { exact: true })).toBeVisible();
  await expect(page.getByRole("list", { name: "Project notes" }).getByText("The revised dielines are with the printer. Physical proofs are expected before the next review.", { exact: true })).toBeVisible();

  const overflow = await page.evaluate(() => ({
    documentWidth: document.documentElement.scrollWidth,
    bodyWidth: document.body.scrollWidth,
    viewport: window.innerWidth,
  }));
  expect(overflow.documentWidth).toBeLessThanOrEqual(overflow.viewport);
  expect(overflow.bodyWidth).toBeLessThanOrEqual(overflow.viewport);
if (width === 1440 && theme === "light") {
    const axe = await new AxeBuilder({ page }).analyze();
    const blocking = axe.violations.filter((violation) => violation.impact === "serious" || violation.impact === "critical");
    expect(blocking.map((violation) => ({ id: violation.id, nodes: violation.nodes.map((node) => node.target) }))).toEqual([]);
  }

  await page.addStyleTag({ content: "*,*::before,*::after{animation-duration:0s!important;transition-duration:0s!important;scroll-behavior:auto!important}" });
  await page.evaluate(() => document.fonts.ready.then(() => true));
  const directory = "artifacts/visual-baselines/agency";
  mkdirSync(directory, { recursive: true });
  await page.screenshot({
    path: join(directory, ["project-detail", width + "x" + height, theme].join("-") + ".png"),
    fullPage: width > 900,
    animations: "disabled",
  });
}

async function captureAgencySupplementalRoute(page, route, slug, surface, width, height, theme) {
  await page.setViewportSize({ width, height });
  await page.emulateMedia({ colorScheme: theme, reducedMotion: "reduce" });
  await signIn(page, agency.email);
  await page.goto(route);
  await assertNestedWorkspaceNavigation(page);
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

async function captureClientRoute(page, route, slug, width, height, theme) {
  await page.setViewportSize({ width, height });
  await page.emulateMedia({ colorScheme: theme, reducedMotion: "reduce" });
  await signIn(page, client.email);
  await page.goto(route);
  await assertNestedWorkspaceNavigation(page);
  if (slug === "projects") {
    await expect(page.getByRole("heading", { name: "Projects", exact: true })).toBeVisible({ timeout: 20_000 });
    await expect(page.getByRole("link", { name: /Packaging refresh/ })).toBeVisible();
  } else if (slug === "project-detail") {
    await expect(page.getByRole("heading", { name: "Packaging refresh", exact: true })).toBeVisible({ timeout: 20_000 });
    await expect(page.getByRole("heading", { name: "Project progress", exact: true })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Project financials", exact: true })).toBeVisible();
  } else if (slug === "messages") {
    await expect(page.getByText("Field & Margin Studio", { exact: true })).toBeVisible({ timeout: 20_000 });
    await expect(page.getByText("The packaging proofs are ready for your review.", { exact: true })).toBeVisible();
    await expect(page.getByPlaceholder("Write a message…")).toBeVisible();
  } else if (slug === "settings") {
    await expect(page.getByRole("heading", { name: "Settings", exact: true })).toBeVisible({ timeout: 20_000 });
    await expect(page.getByLabel("Name")).toBeVisible();
  }
const overflow = await page.evaluate(() => ({
    documentWidth: document.documentElement.scrollWidth,
    viewport: window.innerWidth,
  }));
  expect(overflow.documentWidth).toBeLessThanOrEqual(overflow.viewport);
  await page.addStyleTag({ content: "*,*::before,*::after{animation-duration:0s!important;transition-duration:0s!important;scroll-behavior:auto!important}" });
  await page.evaluate(() => document.fonts.ready.then(() => true));
  if (width === 1440 && theme === "light") await assertClientAccessibility(page, slug);
  const directory = "artifacts/visual-baselines/client-portal";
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
    await assertNestedWorkspaceNavigation(page);
    await expect(page.getByRole("heading", { name: "Clients", exact: true })).toBeVisible();
    await expect(page.getByRole("textbox", { name: "Search clients" })).toBeVisible();
    const active = page.getByRole("button", { name: "Active", exact: true });
    await active.click();
    await expect(active).toHaveAttribute("aria-pressed", "true");
    await expect(page.getByText(client.fullName, { exact: true }).first()).toBeVisible();
    await page.getByRole("button", { name: "Add client" }).click();
    const dialog = page.getByRole("dialog", { name: "Add a client" });
    await expect(dialog).toBeVisible();
    const clientName = dialog.getByLabel("Client Name");
    await expect(clientName).toBeVisible();
    await dialog.getByRole("button", { name: "Save client", exact: true }).click();
    await expect(clientName).toBeFocused();
    await expect(dialog.getByText("Client name is required", { exact: true })).toBeVisible();
    await dialog.getByRole("button", { name: "Close dialog" }).click();
    await expect(dialog).toBeHidden();
  });

  test("agency project filters retain responsive project cards", async ({ page }) => {
    await signIn(page, agency.email);
    await page.goto("/dashboard/projects");
    await assertNestedWorkspaceNavigation(page);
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


  for (const [width, height] of [[1440, 900], [390, 844]]) {
    for (const theme of ["light", "dark"]) {
      test(["agency", "invoices", width + "x" + height, theme].join(" / "), async ({ page }) => {
        await captureAgencyInvoices(page, width, height, theme);
      });
    }
  }

  for (const [width, height] of [[1440, 900], [390, 844]]) {
    for (const theme of ["light", "dark"]) {
      test(["agency", "invoice detail", width + "x" + height, theme].join(" / "), async ({ page }) => {
        await captureAgencyInvoiceDetail(page, width, height, theme);
      });
    }
  }

  test("agency can edit a draft invoice and save its revised total and due date", async ({ page }) => {
    await signIn(page, agency.email);
    await page.goto("/dashboard/invoices/demo_invoice_1007");
    await expect(page.getByRole("heading", { name: "INV-1007", exact: true })).toBeVisible();
    await page.getByRole("button", { name: "Add line item", exact: true }).click();
    await page.getByRole("textbox", { name: "Description for line item 2" }).fill("Final delivery coordination");
    await page.getByRole("spinbutton", { name: "Quantity for line item 2" }).fill("2");
    await page.getByRole("spinbutton", { name: "Unit price for line item 2" }).fill("125.75");
    await page.getByLabel("Due date").fill("2027-01-15");
    await page.getByRole("button", { name: "Save changes", exact: true }).click();
    await expect(page.getByText("$1,701.50", { exact: true })).toBeVisible({ timeout: 20_000 });
    await expect(page.getByRole("textbox", { name: "Description for line item 2" })).toHaveValue("Final delivery coordination");
    await expect(page.getByLabel("Due date")).toHaveValue("2027-01-15");
  });

  for (const [width, height] of [[1440, 900], [390, 844]]) {
    for (const theme of ["light", "dark"]) {
      test(["agency", "client file", width + "x" + height, theme].join(" / "), async ({ page }) => {
        await captureAgencyClientFile(page, width, height, theme);
      });
    }
  }

  test("agency can open and use the redesigned invoice draft dialog", async ({ page }) => {
    await signIn(page, agency.email);
    await page.goto("/dashboard/clients/demo_relationship_01");
    await assertNestedWorkspaceNavigation(page);

    await page.getByRole("button", { name: "Create invoice", exact: true }).first().click();
    const dialog = page.getByRole("dialog", { name: "Create invoice" });
    await expect(dialog).toBeVisible();
    await expect(dialog.getByRole("textbox", { name: "Description for line item 1" })).toBeVisible();
    await expect(dialog.getByRole("spinbutton", { name: "Quantity for line item 1" })).toBeVisible();
    await expect(dialog.getByRole("spinbutton", { name: "Unit price for line item 1" })).toBeVisible();
    await expect(dialog.getByLabel("Due date")).toBeVisible();
    await dialog.getByRole("button", { name: "Add line item", exact: true }).click();
    await expect(dialog.getByRole("textbox", { name: "Description for line item 2" })).toBeVisible();
    await dialog.getByRole("button", { name: "Cancel", exact: true }).click();
    await expect(dialog).toBeHidden();
  });

  test("agency can open the redesigned invoice draft dialog from a project", async ({ page }) => {
    await signIn(page, agency.email);
    await page.goto("/dashboard/projects/packaging");
    await assertNestedWorkspaceNavigation(page);

    await page.getByRole("button", { name: "New invoice", exact: true }).click();
    const dialog = page.getByRole("dialog", { name: "Create invoice" });
    await expect(dialog).toBeVisible();
    await expect(dialog.getByRole("textbox", { name: "Description for line item 1" })).toBeVisible();
    await expect(dialog.getByLabel("Due date")).toBeVisible();
    await dialog.getByRole("button", { name: "Cancel", exact: true }).click();
    await expect(dialog).toBeHidden();
  });

  test("agency can add a client note and open client edit and project creation", async ({ page }) => {
    await signIn(page, agency.email);
    await page.goto("/dashboard/clients/demo_relationship_01");

    await page.getByRole("button", { name: "Edit client", exact: true }).click();
    const editDialog = page.getByRole("dialog", { name: "Edit Client" });
    await expect(editDialog).toBeVisible();
    await editDialog.getByRole("button", { name: "Cancel", exact: true }).click();
    await expect(editDialog).toBeHidden();

    await page.getByRole("button", { name: "Create project", exact: true }).click();
    const projectDialog = page.getByRole("dialog", { name: "Create Project" });
    await expect(projectDialog).toBeVisible();
    await projectDialog.getByRole("button", { name: "Cancel", exact: true }).click();
    await expect(projectDialog).toBeHidden();

    await page.getByRole("button", { name: "Add note", exact: true }).click();
    await page.getByRole("textbox", { name: "New client note" }).fill("The final proof review is booked for Friday afternoon.");
    await page.getByRole("button", { name: "Save note", exact: true }).click();
    await expect(page.getByText("The final proof review is booked for Friday afternoon.", { exact: true })).toBeVisible({ timeout: 20_000 });
    const noteActivity = page.locator("#activity li").filter({
      hasText: "The final proof review is booked for Friday afternoon.",
    });
    await expect(noteActivity.getByText("Note added", { exact: true })).toBeVisible();
    await expect(noteActivity.getByText("by Tariro Moyo", { exact: true })).toBeVisible();
  });

  test("client project filters return only the selected records", async ({ page }) => {
    await signIn(page, client.email);
    await page.goto("/dashboard/projects");
    await assertNestedWorkspaceNavigation(page);
    const search = page.getByRole("textbox", { name: "Search your projects" });
    await search.fill("Wholesale");
    await expect(page.getByRole("link", { name: /Wholesale catalogue/ })).toBeVisible();
    await expect(page.getByRole("link", { name: /Packaging refresh/ })).toHaveCount(0);
    await search.fill("");
    await page.getByRole("combobox", { name: "Filter projects by status" }).selectOption("completed");
    await expect(page.getByRole("link", { name: /Website relaunch/ })).toBeVisible();
    await expect(page.getByRole("link", { name: /Packaging refresh/ })).toHaveCount(0);
  });

  test("client conversation keeps attachment selection and live send working", async ({ page }) => {
    await signIn(page, client.email);
    await page.goto("/dashboard/messages");
    const fileInput = page.locator('input[type="file"]');
    await fileInput.setInputFiles({
      name: "review-notes.pdf",
      mimeType: "application/pdf",
      buffer: Buffer.from("%PDF-1.4\\n% Taskly emulator attachment test"),
    });
    const removeAttachment = page.getByRole("button", { name: "Remove review-notes.pdf", exact: true });
    await expect(removeAttachment).toBeVisible();
    await removeAttachment.click();
    await expect(removeAttachment).toHaveCount(0);

    const message = "I’ve reviewed the proofs and will send feedback shortly.";
    await page.getByRole("textbox", { name: "Write a message" }).fill(message);
    await page.getByRole("button", { name: "Send message" }).click();
    const sentBubble = page.locator(".taskly-chat-view__bubble.is-own").filter({ hasText: message });
    await expect(sentBubble).toBeVisible({ timeout: 20_000 });
    const sentRow = page.locator(".taskly-chat-view__row").filter({ has: sentBubble });
    await expect(sentRow).toHaveClass(/flex-row-reverse/);
  });

  for (const [route, slug] of [
    ["/dashboard/projects", "projects"],
    ["/dashboard/projects/packaging", "project-detail"],
    ["/dashboard/messages", "messages"],
    ["/dashboard/settings", "settings"],
  ]) {
    for (const [width, height] of [[1440, 900], [390, 844]]) {
      for (const theme of ["light", "dark"]) {
        test(["client", slug, width + "x" + height, theme].join(" / "), async ({ page }) => {
          await captureClientRoute(page, route, slug, width, height, theme);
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
    await page.getByRole("button", { name: /Tariro Moyo/ }).click();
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
  for (const [width, height] of [[1440, 900], [390, 844]]) {
    for (const theme of ["light", "dark"]) {
      test(["agency", "project detail", width + "x" + height, theme].join(" / "), async ({ page }) => {
        await captureAgencyProjectDetail(page, width, height, theme);
      });
    }
  }

  test("agency can update project controls, team and notes", async ({ page }) => {
    await signIn(page, agency.email);
    await page.goto("/dashboard/projects/packaging");

    await page.getByLabel("Status", { exact: true }).selectOption("upcoming");
    await page.getByLabel("Priority", { exact: true }).selectOption("urgent");
    await page.getByRole("slider", { name: "Project progress", exact: true }).press("ArrowRight");
    await page.getByRole("button", { name: "Save changes", exact: true }).click();

    const projectHeader = page.locator("header").filter({ has: page.getByRole("heading", { name: "Packaging refresh", exact: true }) });
    await expect(projectHeader.getByText("Upcoming", { exact: true })).toBeVisible();
    await expect(projectHeader.getByText("Urgent", { exact: true })).toBeVisible();
    await expect(page.locator('section[aria-label="Project overview"]').getByText("70%", { exact: true })).toBeVisible();

    // Completing a project stamps completedAt once. Further edits while it
    // remains completed must still be allowed by the Firestore rules.
    await page.getByLabel("Status", { exact: true }).selectOption("completed");
    await page.getByLabel("Priority", { exact: true }).selectOption("medium");
    await page.getByRole("slider", { name: "Project progress", exact: true }).press("End");
    await page.getByRole("button", { name: "Save changes", exact: true }).click();
    await expect(projectHeader.getByText("Completed", { exact: true })).toBeVisible();

    await page.getByLabel("Priority", { exact: true }).selectOption("high");
    await page.getByRole("slider", { name: "Project progress", exact: true }).press("ArrowLeft");
    await page.getByRole("button", { name: "Save changes", exact: true }).click();
    await expect(page.locator('section[aria-label="Project overview"]').getByText("95%", { exact: true })).toBeVisible();

    const teamList = page.getByRole("list", { name: "Project team members", exact: true });
    await page.getByRole("textbox", { name: "Team member name", exact: true }).fill("Tendai Dube");
    await page.getByRole("button", { name: "Add", exact: true }).click();
    await expect(teamList.getByText("Tendai Dube", { exact: true })).toBeVisible();
    await page.getByRole("button", { name: "Remove Tendai Dube", exact: true }).click();
    await expect(teamList.getByText("Tendai Dube", { exact: true })).toHaveCount(0);

    const noteText = "The first proof has been approved for print.";
    await page.getByRole("textbox", { name: "Add a project comment", exact: true }).fill(noteText);
    await page.getByRole("button", { name: "Post comment", exact: true }).click();
    await expect(page.getByRole("list", { name: "Project notes", exact: true }).getByText(noteText, { exact: true })).toBeVisible();
  });


  for (const [route, slug, surface] of [
    ["/dashboard/messages", "messages", ".taskly-agency-messages"],
    ["/dashboard/documents", "documents", ".taskly-agency-documents"],
    ["/dashboard/calendar", "calendar", ".taskly-agency-calendar"],
    ["/dashboard/settings", "settings", ".taskly-agency-settings"],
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

});
