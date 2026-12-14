import { expect, test } from "@playwright/test";

test("landing page meets mobile LCP and CLS budgets on a throttled production build", async ({ browser }) => {
  const context = await browser.newContext({
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 1,
    isMobile: true,
    hasTouch: true,
    colorScheme: "light",
    reducedMotion: "reduce",
  });
  const page = await context.newPage();
  const cdp = await context.newCDPSession(page);

  await cdp.send("Network.enable");
  await cdp.send("Network.setCacheDisabled", { cacheDisabled: true });
  await cdp.send("Network.emulateNetworkConditions", {
    offline: false,
    latency: 150,
    downloadThroughput: (1.6 * 1024 * 1024) / 8,
    uploadThroughput: (750 * 1024) / 8,
    connectionType: "cellular4g",
  });
  await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 });

  await page.addInitScript(() => {
    const state = { lcp: 0, lcpElement: "", cls: 0, shifts: [] };
    Object.defineProperty(window, "__tasklyPerformance", { value: state });

    new PerformanceObserver(list => {
      for (const entry of list.getEntries()) {
        state.lcp = entry.startTime;
        state.lcpElement = entry.element?.tagName?.toLowerCase() ?? "unknown";
      }
    }).observe({ type: "largest-contentful-paint", buffered: true });

    let sessionValue = 0;
    let sessionStart = 0;
    let lastShift = 0;
    new PerformanceObserver(list => {
      for (const entry of list.getEntries()) {
        if (entry.hadRecentInput) continue;
        if (entry.startTime - lastShift < 1000 && entry.startTime - sessionStart < 5000) {
          sessionValue += entry.value;
        } else {
          sessionValue = entry.value;
          sessionStart = entry.startTime;
        }
        lastShift = entry.startTime;
        state.cls = Math.max(state.cls, sessionValue);
        state.shifts.push({
          value: entry.value,
          startTime: entry.startTime,
          sources: (entry.sources ?? []).map(source => ({
            tag: source.node?.tagName?.toLowerCase() ?? "",
            id: source.node?.id ?? "",
            className: typeof source.node?.className === "string" ? source.node.className : "",
            text: source.node?.textContent?.trim().slice(0, 70) ?? "",
            previousRect: source.previousRect,
            currentRect: source.currentRect,
          })),
        });
      }
    }).observe({ type: "layout-shift", buffered: true });
  });

  await page.goto("/", { waitUntil: "networkidle", timeout: 60_000 });
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(1000);

  const metrics = await page.evaluate(() => {
    const resources = performance.getEntriesByType("resource");
    const bytesFor = (predicate) => resources
      .filter(predicate)
      .reduce((total, resource) => total + (resource.encodedBodySize || resource.decodedBodySize || 0), 0);
    return {
      ...window.__tasklyPerformance,
      jsBytes: bytesFor(resource => new URL(resource.name, location.href).pathname.toLowerCase().endsWith(".js")),
      fontBytes: bytesFor(resource => [".woff2", ".woff", ".ttf", ".otf"].some(extension => new URL(resource.name, location.href).pathname.toLowerCase().endsWith(extension))),
      imageBytes: bytesFor(resource => resource.initiatorType === "img" || [".avif", ".webp", ".png", ".jpg", ".jpeg"].some(extension => new URL(resource.name, location.href).pathname.toLowerCase().endsWith(extension))),
    };
  });

  console.log("Taskly throttled mobile performance: " + JSON.stringify(metrics));
  expect(metrics.lcp, "Largest Contentful Paint should be recorded").toBeGreaterThan(0);
  expect(metrics.lcp, "LCP budget is 2.5 seconds on the mid-range mobile profile").toBeLessThanOrEqual(2500);
  expect(metrics.cls, "CLS budget is 0.1").toBeLessThanOrEqual(0.1);

  await context.close();
});
