import { mkdirSync } from "node:fs";
import { join } from "node:path";
import { expect, test } from "@playwright/test";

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
        const heading = route.name === "landing" ? /Run your agency/ : route.name === "login" ? /Welcome back to Taskly/i : /How will you use Taskly/i;
        await expect(page.getByRole("heading", { name: heading })).toBeVisible();
        await page.evaluate(() => document.fonts.ready.then(() => true));
        await page.addStyleTag({
          content:
            "*,*::before,*::after{animation-duration:0s!important;transition-duration:0s!important;scroll-behavior:auto!important}",
        });

        // Existing entry pages animate on mount. Wait for their heading to settle before capturing.
        await expect(page.getByRole("heading", { name: heading })).toHaveCSS("opacity", "1");
        const filename = `${route.name}-${viewport.width}x${viewport.height}-${theme}.png`;
        await page.screenshot({
          path: join("artifacts/visual-baselines", filename),
          animations: "disabled",
        });
      });
    }
  }
}
