import { chromium } from "playwright-core";
import assert from "node:assert/strict";
const browser = await chromium.launch({
  channel: process.env.BROWSER || "chrome",
});
const widths = [
  320, 360, 390, 430, 540, 680, 681, 768, 850, 851, 1024, 1080, 1081, 1170,
  1171, 1280, 1366, 1440, 1920,
];
const routes = [
  "",
  "programs",
  "programs/1",
  "person/1",
  "org/2",
  "study",
  "news",
  "calendar",
  "account/org",
  "track/NIA-1000",
  "admin",
  "admin/requests",
  "admin/staff",
  "admin/reports",
  "admin/courses",
  "admin/posts",
  "verify",
];
const issues = [];
try {
  const page = await browser.newPage({ reducedMotion: "reduce" });
  page.on("pageerror", (e) => issues.push(e.message));
  await page.goto(process.env.URL_BASE || "http://127.0.0.1:5173/");
  await page.locator(".hero").waitFor();
  await page.evaluate(() => document.fonts.ready);
  for (const route of routes) {
    await page.evaluate((r) => (location.hash = "/" + r), route);
    await page.waitForTimeout(65);
    for (const width of widths) {
      await page.setViewportSize({ width, height: width < 700 ? 740 : 900 });
      const result = await page.evaluate(() => {
        const bad = [];
        if (document.documentElement.scrollWidth > innerWidth) bad.push("page");
        const heroTitle = document.querySelector(".hero h1");
        if (
          heroTitle &&
          heroTitle.clientHeight >
            parseFloat(getComputedStyle(heroTitle).lineHeight) * 2 + 1
        )
          bad.push("title wrapped");
        const nav = document
          .querySelector("header nav")
          .getBoundingClientRect();
        if (
          nav.width &&
          (Math.abs(nav.left + nav.width / 2 - innerWidth / 2) > 1 ||
            nav.right >
              document.querySelector("header .brand").getBoundingClientRect()
                .left)
        )
          bad.push("navigation");
        for (const el of document.querySelectorAll(
          "header,nav,.brand,.row,.between,.rail,.desk,.copy,.panel,.card,.tag,.calendar,a,button,input,select,h1,h2,.steps,.steps span,.stats strong",
        )) {
          const b = el.getBoundingClientRect();
          if (!b.width || el.closest("dialog:not([open])")) continue;
          if (
            b.left < -1 ||
            b.right > innerWidth + 1 ||
            el.scrollWidth > el.clientWidth + 2 ||
            (getComputedStyle(el).overflowY === "hidden" &&
              el.scrollHeight > el.clientHeight + 3)
          )
            bad.push(
              el.tagName +
                "." +
                el.className +
                " " +
                el.textContent.trim().slice(0, 18),
            );
        }
        return bad;
      });
      if (result.length) issues.push([route, width, result.slice(0, 4)]);
    }
  }
  for (const width of [320, 390, 768, 850]) {
    await page.setViewportSize({ width, height: 720 });
    await page.evaluate(() => (location.hash = "/admin"));
    await page.locator(".rail-toggle").click();
    await page.locator('#admin-links a[href="#/admin/requests"]').click();
    await page.locator("#admin-links").waitFor({ state: "hidden" });
    await page.locator(".record").first().click();
    await page.locator("main dialog[open]").waitFor();
    assert.ok(
      await page
        .locator("main dialog")
        .evaluate((e) => e.scrollWidth <= e.clientWidth),
    );
    await page.keyboard.press("Escape");
  }
  console.log(
    "Checked",
    widths.length * routes.length,
    "layouts. Issues:",
    issues.length,
    JSON.stringify(issues.slice(0, 28)),
  );
  assert.equal(issues.length, 0);
} finally {
  await browser.close();
}
