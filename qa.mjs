import { chromium } from "playwright-core";
import { mkdirSync } from "node:fs";
import assert from "node:assert/strict";
const browser = await chromium.launch({
  args: ["--font-render-hinting=none", "--disable-lcd-text"],
  channel: process.env.BROWSER || "chrome",
});
try {
  const dir = "docs/screenshots/";
  const capture = process.argv.includes("--screenshots");
  const screenshotStyle = ".bar, .notice { display: none !important; }";
  if (capture) mkdirSync(dir, { recursive: true });
  for (const width of [1440, 390, 360, 768]) {
    const p = await browser.newPage({
      deviceScaleFactor: [1440, 390].includes(width) ? 2 : 1,
      viewport: {
        width,
        height: width === 1440 ? 960 : width === 768 ? 1024 : 844,
      },
      reducedMotion: "reduce",
    });
    p.setDefaultTimeout(3500);
    const errors = [];
    p.on("pageerror", (e) => {
      console.log(e);
      errors.push(e);
    });
    const base = process.env.URL_BASE || "http://127.0.0.1:5173/";
    const go = async (path) => {
      await p.goto(base + "#/" + path);
      await p.waitForTimeout(130);
    };
    const click = async (t) => p.getByText(t, { exact: true }).first().click();
    const see = async (t) => p.getByText(t, { exact: false }).first().waitFor();
    const shot = async (name) => {
      await p.mouse.move(1, 1);
      await p.evaluate(async () => {
        await document.fonts.ready;
        window.scrollTo(0, 0);
      });
      await p.waitForTimeout(100);
      assert.ok(
        await p.evaluate(
          () =>
            document.fonts.check('700 18px "Cairo Variable"', "المعهد") &&
            [
              ...document.querySelectorAll(
                "body,h1,h2,a,button,input,select,small",
              ),
            ].every((el) => getComputedStyle(el).fontFamily.includes("Cairo")),
        ),
        name + " Cairo",
      );
      assert.ok(
        await p.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
        name + width + " overflow",
      );
      if (capture && [1440, 390].includes(width))
        await p.screenshot({
          path: dir + name + "-" + width + ".png",
          style: screenshotStyle,
          fullPage: true,
        });
      console.log(width, name);
    };
    await go("");
    assert.deepEqual(
      await p.locator(".brand img").evaluateAll(async (images) =>
        Promise.all(
          images.map(async (img) => {
            await img.decode();
            return img.naturalWidth;
          }),
        ),
      ),
      [560, 560],
    );
    await see("تسجيل الأفراد");
    await p.locator(".entrance").evaluate((img) => img.decode());
    const hero = p.locator(".hero");
    assert.equal(
      await hero.evaluate((el) => el.getAnimations({ subtree: true }).length),
      0,
    );
    await p.emulateMedia({ reducedMotion: "no-preference" });
    const motion = await hero.evaluate((el) =>
      el
        .getAnimations({ subtree: true })
        .map((animation) => animation.animationName),
    );
    assert.ok(motion.includes("settle") && motion.includes("rise"));
    await p.emulateMedia({ reducedMotion: "reduce" });
    assert.deepEqual(
      await p.locator(".entrance").boundingBox(),
      await hero.boundingBox(),
    );
    await shot("home");
    if (capture && width === 768)
      await p.screenshot({ path: "tablet.png", style: screenshotStyle });
    if (process.argv.includes("--quick")) continue;
    if (width < 1100) {
      await p.getByRole("button", { name: "القائمة", exact: true }).click();
      await p.locator("dialog").getByText("البرامج التدريبية").click();
    } else await click("تصفّح البرامج");
    await see("مسح الفلاتر");
    await shot("catalog");
    const input = p.locator("input");
    await input.fill("مجهول");
    await see("لا توجد نتائج");
    await input.fill("اِقفال");
    await p.locator(".card").first().click();
    await see("خيارات التسجيل");
    await shot("detail");
    await p.goBack();
    assert.equal(await input.inputValue(), "اِقفال");
    await p.locator(".card").first().click();
    const enroll = async (org = false) => {
      await p.locator(".choices a").nth(+org).click();
      await click("التالي");
      await see("هذا الحقل مطلوب");
      await click("تعبئة بيانات تجريبية");
      await shot(org ? "organization" : "individual");
      await click("التالي");
    };
    const confirmRegistration = async () => {
      await click("مراجعة الطلب");
      await click("تأكيد التسجيل");
      await see("تم استلام");
      return await p.locator("h2 bdi").innerText();
    };
    await enroll();
    await click("السابق");
    assert.ok(await p.locator("#name").inputValue());
    await click("التالي");
    const first = await confirmRegistration();
    await go("programs/1");
    await enroll(true);
    await click("إضافة قائمة تجريبية");
    await click("إضافة قائمة تجريبية");
    await see("لا يمكن ترشيح");
    await click("إضافة موظف");
    await p.locator("#row2").selectOption({ index: 4 });
    await p.getByLabel("حذف الموظف").last().click();
    await click("مراجعة الطلب");
    await shot("nomination");
    await click("تأكيد التسجيل");
    await see("تم استلام");
    const group = await p.locator("h2 bdi").innerText();
    await go("admin");
    await see(group);
    await shot("admin");
    await click(group);
    await click("قبول");
    await p.locator("main dialog").waitFor({ state: "hidden" });
    await go("track");
    await input.fill("NIA-000");
    await click("بحث");
    await see("لم نجد");
    await input.fill(group);
    await click("بحث");
    await see("اكتملت الموافقة");
    await p.reload();
    await see("اكتملت الموافقة");
    await shot("tracking");
    await go("admin");
    await click(first);
    await click("طلب تعديل");
    await see("حدّد سبب");
    await p.locator("#reason").selectOption({ index: 1 });
    await click("طلب تعديل");
    await p.locator("main dialog").waitFor({ state: "hidden" });
    await go("track/" + first);
    await click("تعديل الطلب");
    await p.locator("#job").selectOption({ index: 2 });
    await click("التالي");
    await click("مراجعة الطلب");
    await click("إعادة إرسال الطلب");
    await click("متابعة الطلب");
    await see("أعيد الإرسال");
    for (const org of [false, true]) {
      await go(org ? "org" : "person");
      await click("تعبئة بيانات تجريبية");
      await click("التالي");
      await confirmRegistration();
      await see("تسجيل ملف فقط");
    }
    await go("org/2");
    await click("تعبئة بيانات تجريبية");
    await click("التالي");
    await click("إضافة قائمة تجريبية");
    await click("إضافة موظف");
    await click("إضافة موظف");
    await see("تجاوزت");
    await go("admin");
    await p.locator(".record").first().click();
    await click("رفض");
    await p.locator("main dialog").waitFor({ state: "hidden" });
    await go("admin/courses");
    await p.locator(".management").first().getByText("إخفاء").click();
    await go("programs");
    assert.equal(await p.locator(".card").count(), 4);
    await p.locator("select").last().selectOption({ index: 2 });
    assert.equal(await p.locator(".card").count(), 1);
    await click("مسح الفلاتر");
    await p.locator("select").first().selectOption({ index: 1 });
    assert.equal(await p.locator(".card").count(), 1);
    for (const path of [
      "about",
      "contact",
      "news",
      "news/2",
      "study/1",
      "programs/4",
      "programs/5",
    ]) {
      await go(path);
      assert.ok(
        await p.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
        path,
      );
      assert.equal(await p.locator(".choices").count(), 0);
    }
    p.once("dialog", (d) => d.accept());
    await click("إعادة ضبط العرض");
    await see("تسجيل الأفراد");
    await go("admin");
    assert.equal(await p.locator(".record").count(), 3);
    assert.deepEqual(errors, []);
    await p.close();
  }
} finally {
  await browser.close();
}
