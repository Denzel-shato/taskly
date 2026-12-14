import { mkdirSync } from "node:fs";
import { join } from "node:path";
import { expect, test } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

const routes = [
  { name: "landing", path: "/" },
  { name: "login", path: "/auth/login" },
  { name: "signup", path: "/auth/signup" },
];

const viewports = [
  { name: "desktop", width: 1440, height: 900 },
  { name: "tablet", width: 1024, height: 768 },
  { name: "mobile", width: 390, height: 844 },
];

const themes = ["light", "dark"];

mkdirSync("artifacts/visual-baselines", { recursive: true });

for (const route of routes) {
  for (const viewport of viewports) {
    for (const theme of themes) {
      test(`capture ${route.name} / ${viewport.name} / ${theme}`, async ({
        page,
      }) => {
        await page.setViewportSize({
          width: viewport.width,
          height: viewport.height,
        });
        await page.emulateMedia({ colorScheme: theme });
        await page.goto(route.path);
        const heading = route.name === "landing" ? /Good work deserves\s+a clearer workspace\./i : route.name === "login" ? /Welcome back to Taskly/i : /How will you use Taskly/i;
        await expect(page.getByRole("heading", { name: heading })).toBeVisible();
        if (route.name === "landing") {
          await expect(page.locator("link[rel=\"icon\"]").first()).toHaveAttribute("href", /icon\\.svg/);
          await expect(page.locator(".taskly-brand__mark").first()).toBeVisible();
          await expect(page.getByRole("img", { name: /Agency workspace dashboard showing client relationships/i })).toBeVisible();
          await expect(page.getByRole("img", { name: /Client workspace dashboard showing shared projects/i })).toBeVisible();
          await expect(page.getByRole("link", { name: /Get started/i })).toBeVisible();
          await expect(page.getByRole("heading", { name: /Run the relationship/i })).toBeVisible();
          await expect(page.getByRole("heading", { name: /A better experience/i })).toBeVisible();
        }
        await page.evaluate(() => document.fonts.ready.then(() => true));
        await page.addStyleTag({
          content:
            "*,*::before,*::after{animation-duration:0s!important;transition-duration:0s!important;scroll-behavior:auto!important}",
        });

        // Existing entry pages animate on mount. Wait for their heading to settle before capturing.
        await expect(page.getByRole("heading", { name: heading })).toHaveCSS("opacity", "1");
        const filename = `${route.name}-${viewport.width}x${viewport.height}-${theme}.png`;
        expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
        if (viewport.name !== "tablet") {
          const { violations } = await new AxeBuilder({ page }).analyze();
          const blocking = violations.filter(v => v.impact === "serious" || v.impact === "critical");
          expect(blocking.map(v => ({ id: v.id, targets: v.nodes.map(n => n.target) }))).toEqual([]);
        }
        await page.screenshot({
          path: join("artifacts/visual-baselines", filename),
          animations: "disabled",
          fullPage: true,
        });
      });
    }
  }
}
