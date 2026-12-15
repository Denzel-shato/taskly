import { expect, test } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { agency, client, PASSWORD, seedFictionalWorkspace } from "../../scripts/seed-preview.mjs";

let testEnvironment;

const widths = [320, 390, 768, 1024, 1440, 1920];
const themes = ["light", "dark"];

async function signIn(page, email) {
  await page.goto("/auth/login");
  await page.getByPlaceholder("you@company.com").fill(email);
  await page.getByPlaceholder("Enter your password").fill(PASSWORD);
  await page.getByRole("button", { name: /sign in/i }).click();
  await expect(page).toHaveURL(new RegExp("/dashboard$"), { timeout: 20_000 });
}

async function waitForRoute(page, route) {
  if (route === "/") {
    await expect(page.getByRole("heading", { name: /Good work deserves/i })).toBeVisible();
  } else if (route === "/auth/login") {
    await expect(page.getByRole("heading", { name: /Welcome back to Taskly/i })).toBeVisible();
  } else if (route === "/auth/signup") {
    await expect(page.getByRole("heading", { name: /How will you use Taskly/i })).toBeVisible();
  } else if (route === "/dashboard") {
    await expect(page.locator("main#taskly-main")).toBeVisible();
  } else if (route === "/dashboard/clients") {
    await expect(page.getByRole("heading", { name: "Clients", exact: true })).toBeVisible();
  } else if (route === "/dashboard/projects") {
    await expect(page.getByRole("heading", { name: "Projects", exact: true })).toBeVisible();
  } else if (route === "/dashboard/projects/packaging") {
    await expect(page.getByRole("heading", { name: "Packaging refresh", exact: true })).toBeVisible();
  } else if (route === "/dashboard/messages") {
    await expect(page.getByText("Field & Margin Studio", { exact: true })).toBeVisible();
    await expect(page.getByPlaceholder("Write a message…")).toBeVisible();
  } else if (route === "/dashboard/settings") {
    await expect(page.getByRole("heading", { name: "Settings", exact: true })).toBeVisible();
  }
}

async function assertNoHorizontalOverflow(page, route, width, theme) {
  const result = await page.evaluate(() => ({
    viewport: window.innerWidth,
    documentWidth: document.documentElement.scrollWidth,
    bodyWidth: document.body.scrollWidth,
  }));
  expect(
    result.documentWidth,
    route + " overflows at " + width + "px in " + theme + " mode: " + JSON.stringify(result),
  ).toBeLessThanOrEqual(result.viewport);
  expect(
    result.bodyWidth,
    route + " body overflows at " + width + "px in " + theme + " mode: " + JSON.stringify(result),
  ).toBeLessThanOrEqual(result.viewport);
}

async function scanAccessibility(page, route, width, theme) {
  // Wait for the route's staggered entrance animations before measuring
  // contrast; semi-transparent text during an entrance is not its final UI.
  await page.waitForFunction(() => {
    const animated = [...document.querySelectorAll(".taskly-agency-list-page [style]")]
      .filter(element => element.style.opacity !== "");
    return animated.every(element => Number.parseFloat(getComputedStyle(element).opacity) >= 0.999);
  });

  const results = await new AxeBuilder({ page }).analyze();
  const summary = results.violations.map(violation => ({
    id: violation.id,
    impact: violation.impact,
    help: violation.help,
    nodes: violation.nodes.map(node => ({ target: node.target, failureSummary: node.failureSummary })),
  }));
  expect(
    summary,
    "Accessibility violations on " + route + " at " + width + "px in " + theme + " mode",
  ).toEqual([]);
}

async function assertResponsiveAcrossWidths(page, route) {
  await page.goto(route);
  await waitForRoute(page, route);
  for (const theme of themes) {
    await page.emulateMedia({ colorScheme: theme, reducedMotion: "reduce" });
    await expect(page.locator("html")).toHaveAttribute("data-theme", theme);
    for (const width of widths) {
      await page.setViewportSize({ width, height: width < 500 ? 844 : 900 });
      await assertNoHorizontalOverflow(page, route, width, theme);
      if ([390, 1440].includes(width)) {
        await scanAccessibility(page, route, width, theme);
      }
    }
  }
}

test.describe("Taskly Phase 8 hardening", () => {
  test.describe.configure({ mode: "serial", timeout: 180_000 });

  test.beforeAll(async () => {
    testEnvironment = await seedFictionalWorkspace({ reset: true });
  });

  test.afterAll(async () => {
    await testEnvironment?.cleanup();
  });

  test("public and authentication routes remain accessible and responsive from 320px to 1920px", async ({ page }) => {
    for (const route of ["/", "/auth/login", "/auth/signup"]) {
      await assertResponsiveAcrossWidths(page, route);
    }
  });

  test("agency workspace routes remain accessible and responsive from 320px to 1920px", async ({ page }) => {
    await signIn(page, agency.email);
    for (const route of ["/dashboard", "/dashboard/clients", "/dashboard/projects"]) {
      await assertResponsiveAcrossWidths(page, route);
    }
  });

  test("client workspace routes remain accessible and responsive from 320px to 1920px", async ({ page }) => {
    await signIn(page, client.email);
    for (const route of [
      "/dashboard",
      "/dashboard/projects",
      "/dashboard/projects/packaging",
      "/dashboard/messages",
      "/dashboard/settings",
    ]) {
      await assertResponsiveAcrossWidths(page, route);
    }
  });

  test("workspace sidebar stays visible on nested routes while the topbar is limited to the dashboard overview", async ({ page }) => {
    await signIn(page, agency.email);
    await page.goto("/dashboard");
    await expect(page.locator(".taskly-sidebar")).toBeVisible();
    await expect(page.locator(".taskly-topbar")).toBeVisible();

    await page.goto("/dashboard/clients");
    await expect(page.locator(".taskly-sidebar")).toBeVisible();
    await expect(page.locator('.taskly-nav-link[href="/dashboard/clients"]')).toBeVisible();
    await expect(page.locator('.taskly-nav-link[href="/dashboard/clients"]')).toHaveAttribute("aria-current", "page");
    await expect(page.locator(".taskly-topbar")).toHaveCount(0);
    await expect(page.locator("#taskly-main")).toBeVisible();
  });

  test("skip links move keyboard focus directly to each page's main content", async ({ page }) => {
    for (const [route, target] of [
      ["/", "#main-content"],
      ["/auth/login", "#taskly-auth-main"],
    ]) {
      await page.goto(route);
      await page.keyboard.press("Tab");
      const skipLink = page.getByRole("link", { name: "Skip to main content", exact: true });
      await expect(skipLink).toBeFocused();
      await page.keyboard.press("Enter");
      await expect(page.locator(target)).toBeFocused();
    }

    await signIn(page, agency.email);
    await page.goto("/dashboard");
    await expect(page.locator("#taskly-main")).toBeVisible();
    await page.evaluate(() => {
      const active = document.activeElement;
      if (active instanceof HTMLElement) active.blur();
    });
    await page.keyboard.press("Tab");
    const skipLink = page.getByRole("link", { name: "Skip to main content", exact: true });
    await expect(skipLink).toBeFocused();
    await page.keyboard.press("Enter");
    await expect(page.locator("#taskly-main")).toBeFocused();

    await page.goto("/dashboard/clients");
    await expect(page.locator("#taskly-main")).toBeVisible();
    await page.evaluate(() => {
      const active = document.activeElement;
      if (active instanceof HTMLElement) active.blur();
    });
    await page.keyboard.press("Tab");
    const routeSkipLink = page.getByRole("link", { name: "Skip to main content", exact: true });
    await expect(routeSkipLink).toBeFocused();
    await page.keyboard.press("Enter");
    await expect(page.locator("#taskly-main")).toBeFocused();
  });

  test("reduced-motion preference suppresses public motion and shortens workspace transitions", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");
    const publicMotion = await page.locator(".taskly-public-screen-frame--hero").evaluate(element => {
      const style = getComputedStyle(element);
      return { animationName: style.animationName, transitionDuration: style.transitionDuration };
    });
    expect(publicMotion.animationName).toBe("none");
    expect(publicMotion.transitionDuration).toBe("0s");

    await signIn(page, agency.email);
    await page.goto("/dashboard");
    await page.emulateMedia({ reducedMotion: "reduce" });
    const workspaceMotion = await page.locator(".taskly-nav-link").first().evaluate(element => {
      const style = getComputedStyle(element);
      return { animationDuration: style.animationDuration, transitionDuration: style.transitionDuration };
    });
    expect(Number.parseFloat(workspaceMotion.animationDuration)).toBeLessThanOrEqual(0.0001);
    expect(Number.parseFloat(workspaceMotion.transitionDuration)).toBeLessThanOrEqual(0.0001);
  });
});
