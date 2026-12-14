import { mkdirSync } from "node:fs";
import { join } from "node:path";
import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const themes = ["light", "dark"];
const viewports = [
  { name: "desktop", width: 1440, height: 900 },
  { name: "mobile", width: 390, height: 844 },
];

test.describe("Taskly Phase 3 design-system gallery", () => {
  for (const viewport of viewports) {
    for (const theme of themes) {
      test(`${viewport.name} / ${theme} / responsive visual and accessibility check`, async ({
        page,
      }) => {
        await page.setViewportSize({
          width: viewport.width,
          height: viewport.height,
        });
        await page.emulateMedia({ colorScheme: theme });
        await page.goto("/dev/design-system");

        await expect(
          page.getByRole("heading", {
            name: "A quieter, clearer workspace.",
          }),
        ).toBeVisible();
        await expect(page.locator("html")).toHaveAttribute("data-theme", theme);

        if (viewport.name === "mobile") {
          await expect(
            page.getByRole("navigation", {
              name: "Mobile primary navigation",
            }),
          ).toBeVisible();
          const tableRegion = page.getByRole("region", { name: "Recent invoices" });
          await expect(tableRegion).toHaveAttribute("tabindex", "0");
          await tableRegion.focus();
          await expect(tableRegion).toBeFocused();
          await tableRegion.evaluate((region) => region.blur());
          await page.evaluate(() => window.scrollTo(0, 0));
        }

        await page.evaluate(() => document.fonts.ready.then(() => true));
        const hasHorizontalOverflow = await page.evaluate(
          () => document.documentElement.scrollWidth > window.innerWidth,
        );
        expect(hasHorizontalOverflow).toBe(false);

        const axe = await new AxeBuilder({ page }).analyze();
        const seriousOrCritical = axe.violations.filter(
          (violation) =>
            violation.impact === "serious" || violation.impact === "critical",
        );
        expect(
          seriousOrCritical.map((violation) => ({
            id: violation.id,
            impact: violation.impact,
            nodes: violation.nodes.map((node) => node.target),
          })),
        ).toEqual([]);

        mkdirSync("artifacts/visual-baselines/design-system", {
          recursive: true,
        });
        await page.screenshot({
          path: join(
            "artifacts/visual-baselines/design-system",
            `${viewport.name}-${viewport.width}x${viewport.height}-${theme}.png`,
          ),
          fullPage: true,
          animations: "disabled",
        });
      });
    }
  }

  test("command search and shared dialog are keyboard and pointer operable", async ({
    page,
  }) => {
    await page.goto("/dev/design-system");

    await page.getByRole("button", { name: "Search Taskly ⌘ K" }).click();
    const searchDialog = page.getByRole("dialog", { name: "Search Taskly" });
    await expect(searchDialog).toBeVisible();
    await page.getByRole("textbox", { name: "Search pages and workspaces" }).fill("invoice");
    await expect(searchDialog.getByRole("button", { name: /Invoices/ })).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(searchDialog).toBeHidden();

    await page.getByRole("button", { name: "Open dialog example" }).click();
    const exampleDialog = page.getByRole("dialog", { name: "Create a client" });
    await expect(exampleDialog).toBeVisible();
    await expect(exampleDialog.getByText(/no client record will be created/i)).toBeVisible();
    await exampleDialog.getByRole("button", { name: "Close preview" }).click();
    await expect(exampleDialog).toBeHidden();
  });
});
