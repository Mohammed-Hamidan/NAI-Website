import { chromium } from "playwright-core";
import { readFileSync } from "node:fs";
import { unzipSync, strFromU8 } from "fflate";
import { PDFDocument } from "pdf-lib";
import assert from "node:assert/strict";
const browser = await chromium.launch({
  channel: process.env.BROWSER || "chrome",
});
try {
  for (const width of [1440, 360, 768, 390]) {
    const p = await browser.newPage({
      viewport: { width, height: 900 },
      reducedMotion: "reduce",
    });
    const errors = [];
    p.on("pageerror", (e) => {
      errors.push(e);
      console.log(e);
    });
    p.setDefaultTimeout(4000);
    const main = p.locator("main");
    const click = (t) => main.getByText(t, { exact: true }).first().click();
    const see = (t) => main.getByText(t, { exact: false }).first().waitFor();
    const role = main.locator(".desk>.between select");
    async function fit(path) {
      await p.evaluate(() => document.fonts.ready);
      const bad = await p.evaluate(() =>
        [...document.querySelectorAll("main *")]
          .filter(
            (el) =>
              el.getBoundingClientRect().right > innerWidth + 1 ||
              el.getBoundingClientRect().left < -1,
          )
          .slice(0, 3)
          .map((el) => el.outerHTML.slice(0, 130)),
      );
      assert.ok(
        await p.evaluate(
          () =>
            document.body.scrollWidth <= innerWidth &&
            document.documentElement.scrollWidth <= innerWidth,
        ),
        path + width + JSON.stringify(bad),
      );
    }
    async function go(path) {
      await p.goto(
        (process.env.URL_BASE || "http://127.0.0.1:5173/") + "#/" + path,
      );
      await p.waitForTimeout(130);
      await fit(path);
    }
    const fill = (k, v) => p.locator("[name=" + k + "]").fill(v);
    if (width < 1171) {
      await go("");
      await p.locator("header .menu").click();
      await p.locator('header dialog a[href="#/calendar"]').click();
      await p.locator("header dialog").waitFor({ state: "hidden" });
      await main.locator(".calendar").waitFor();
    }
    await go("admin");
    await see("حالات الطلبات");
    await p.locator(".stats a").nth(1).click();
    await main.locator(".desk h1").filter({ hasText: "طلبات التسجيل" }).waitFor();
    assert.equal(await main.locator(".record").count(), 1);
    await click("NIA-1000");
    await click("قبول");
    await main.locator("dialog").waitFor({ state: "hidden" });
    await go("admin/certificates");
    p.once("dialog", (d) => d.accept());
    await click("تأكيد الإتمام والإصدار");
    await click("عرض الشهادة");
    await see("شهادة إتمام");
    await fit("cert");
    const code = await p.locator(".certificate bdi").innerText();
    await click("قراءة الرمز والتحقق");
    await see("تمت قراءة الرمز");
    await go("verify");
    await p.locator(".find input").fill(code);
    await click("تحقق");
    await see("مسجّلة");
    await go("account/NIA-1000");
    await see("شهادة •");
    await click("ترشيح جديد");
    assert.ok(await p.locator("#name").inputValue());
    await go("account");
    await see("طلباتي وبرامجي");
    await click("الجهات");
    await see("طلبات الجهة");
    await go("admin/certificates");
    p.once("dialog", (d) => d.accept());
    await click("إلغاء الشهادة");
    await go("verify/" + code);
    await see("الشهادة ملغاة");
    await go("verify/DEMO-NO");
    await see("لم يُعثر");
    console.log(width, "certificates and profiles");
    await go("admin/courses");
    await main.locator(".management").nth(2).getByText("تعديل").click();
    await fill("cap", "1");
    await click("حفظ التغييرات");
    await see("لا يمكن تقليل");
    await click("إلغاء");
    await click("برنامج جديد");
    await fit("editor");
    const title = "تنمية المهارات التجريبية";
    for (const [k, v] of Object.entries({
      title,
      desc: "تجربة البرامج",
      goals: "تخطيط العمل",
      who: "الموظفون",
      start: "2027-01-14",
      end: "2027-01-13",
      cap: "4",
    }))
      await fill(k, v);
    await click("حفظ التغييرات");
    await see("تاريخ البداية تاريخ النهاية");
    await fill("end", "2027-01-14");
    await fill("from", "14:00");
    await click("حفظ التغييرات");
    await see("وقت البداية وقت النهاية");
    await fill("to", "16:00");
    await click("حفظ التغييرات");
    await see("تم حفظ البرنامج");
    await main.locator(".management").last().getByText("تعديل").click();
    await fill("cap", "7");
    await click("حفظ التغييرات");
    await see("تم حفظ البرنامج");
    await go("calendar");
    await see(title);
    await click("أسبوعي");
    await see(title);
    await p.getByLabel("الفترة التالية").click();
    await see("تطوير مهارات");
    await click("شهري");
    await click(title);
    await see("للتجربة • 7");
    await see("14:00 – 16:00");
    await go("programs");
    assert.equal(await p.locator(".card").count(), 6);
    await go("admin/posts");
    await click("محتوى جديد");
    await fill("title", "خبر اختباري");
    await fill("body", "محتوى للعرض");
    await click("حفظ التغييرات");
    await see("مسودة");
    await go("news");
    assert.equal(await main.getByText("خبر اختباري").count(), 0);
    await go("admin/posts");
    await click("تعديل");
    await fill("title", "إعلان اختباري");
    await p.locator("[name=category]").selectOption("إعلان");
    await click("حفظ التغييرات");
    await click("نشر");
    await go("news");
    await click("إعلان اختباري");
    await see("محتوى للعرض");
    console.log(width, "content and schedule");
    await go("admin/reports");
    await p.getByLabel("نوع الملف").selectOption("org");
    for (const type of ["Excel", "PDF"]) {
      const pending = p.waitForEvent("download");
      await click(type);
      const file = await pending;
      const bytes = readFileSync(await file.path());
      if (type === "Excel") {
        const xml = strFromU8(unzipSync(bytes)["xl/worksheets/sheet1.xml"]);
        assert.ok(
          xml.includes("NIA-1000") &&
            !xml.includes("NIA-1001") &&
            xml.includes("المرشحون"),
        );
      } else assert.equal((await PDFDocument.load(bytes)).getPageCount(), 1);
    }
    await go("admin/activity");
    await see("تصدير تقرير");
    await go("admin/staff");
    await click("إضافة موظف تجريبي");
    await main.locator("article select").last().selectOption("editor");
    await main.locator("article button").last().click();
    assert.equal(await role.locator("option").count(), 4);
    await role.selectOption("2");
    await see("برنامج جديد");
    await go("admin/requests");
    await see("خارج صلاحيات");
    await role.selectOption("1");
    await main.locator(".record").first().waitFor();
    await go("admin/staff");
    await see("خارج صلاحيات");
    await role.selectOption("3");
    await see("تقرير طلبات التسجيل");
    await role.selectOption("0");
    await see("حالات الطلبات");
    await p.reload();
    await see("حالات الطلبات");
    await go("admin/courses");
    await see(title);
    assert.deepEqual(errors, []);
    console.log(width, "exports, roles and refresh passed");
    await p.close();
  }
} finally {
  await browser.close();
}
