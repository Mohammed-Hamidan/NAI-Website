import { strToU8, zipSync } from "fflate";
import { PDFDocument } from "pdf-lib";
import { allowed, log } from "./store";
const escapeXml = (s: string) =>
  s
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, "");
function workbook(rows: string[][]) {
  const ns = "http://schemas.openxmlformats.org";
  const rel = ns + "/officeDocument/2006/relationships";
  const link = (type: string, target: string) =>
    strToU8(
      `<Relationships xmlns="${ns}/package/2006/relationships"><Relationship Id="rId1" Type="${rel}/${type}" Target="${target}"/></Relationships>`,
    );
  const grid = rows
    .map(
      (row, j) =>
        '<row r="' +
        (j + 1) +
        '">' +
        row
          .map(
            (v, i) =>
              `<c r="${String.fromCharCode(65 + i)}${j + 1}" t="inlineStr"><is><t>${escapeXml(v)}</t></is></c>`,
          )
          .join("") +
        "</row>",
    )
    .join("");
  return zipSync({
    "[Content_Types].xml": strToU8(
      `<Types xmlns="${ns}/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/></Types>`,
    ),
    "_rels/.rels": link("officeDocument", "xl/workbook.xml"),
    "xl/_rels/workbook.xml.rels": link("worksheet", "worksheets/sheet1.xml"),
    "xl/workbook.xml": strToU8(
      `<workbook xmlns="${ns}/spreadsheetml/2006/main" xmlns:r="${rel}"><sheets><sheet name="تقرير تجريبي" sheetId="1" r:id="rId1"/></sheets></workbook>`,
    ),
    "xl/worksheets/sheet1.xml": strToU8(
      `<worksheet xmlns="${ns}/spreadsheetml/2006/main"><sheetViews><sheetView workbookViewId="0" rightToLeft="1"><pane ySplit="1" topLeftCell="A2" state="frozen"/></sheetView></sheetViews><cols>${rows[0].map((_, i) => `<col min="${i + 1}" max="${i + 1}" width="${Math.max(22, ...rows.map((r) => r[i].length + 5))}" customWidth="1"/>`).join("")}</cols><sheetData>${grid}</sheetData><autoFilter ref="A1:${String.fromCharCode(64 + rows[0].length)}${rows.length}"/></worksheet>`,
    ),
  });
}
// Compose the report directly with browser Arabic shaping, independent of the page layout.
async function pdf(rows: string[][]) {
  await document.fonts.ready;
  const doc = await PDFDocument.create();
  const canvas = document.createElement("canvas");
  canvas.width = 1684;
  canvas.height = 1190;
  const ctx = canvas.getContext("2d")!;
  ctx.direction = "rtl";
  ctx.textAlign = "right";
  const widths = [210, 160, 280, 440, 110, 200, 200];
  for (let start = 1; start < rows.length; start += 12) {
    ctx.fillStyle = "white";
    ctx.fillRect(0, 0, 1684, 1190);
    ctx.fillStyle = "#073f45";
    ctx.font = '700 40px "Cairo Variable"';
    ctx.fillText("المعهد الوطني للإدارة  •  تقرير طلبات التسجيل", 1640, 77);
    ctx.font = '24px "Cairo Variable"';
    ctx.fillText(
      "بيانات تجريبية فقط  •  عدد الطلبات " +
        (rows.length - 1) +
        "  •  " +
        new Date().toLocaleDateString("ar-LY"),
      1640,
      135,
    );
    [rows[0], ...rows.slice(start, start + 12)].forEach((row, j) => {
      const y = 180 + 70 * j;
      ctx.fillStyle = !j ? "#006b65" : j % 2 ? "#eff5f1" : "white";
      ctx.fillRect(42, y, 1600, 70);
      ctx.fillStyle = j ? "#172f35" : "white";
      ctx.font = '600 23px "Cairo Variable"';
      let x = 1628;
      row.slice(0, 7).forEach((v, i) => {
        ctx.fillText(v, x, y + 44, widths[i] - 16);
        x -= widths[i];
      });
    });
    ctx.fillText("صفحة " + (doc.getPageCount() + 1), 1640, 1140);
    const img = await doc.embedJpg(canvas.toDataURL("image/jpeg", 0.96));
    doc
      .addPage([842, 595])
      .drawImage(img, { x: 0, y: 0, width: 842, height: 595 });
  }
  return doc.save();
}
export async function download(rows: string[][], format: "xlsx" | "pdf") {
  if (!allowed("reports") || rows.length < 2) return;
  const bytes = format === "xlsx" ? workbook(rows) : await pdf(rows);
  const url = URL.createObjectURL(
    new Blob([new Uint8Array(bytes)], {
      type:
        format === "xlsx"
          ? "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
          : "application/pdf",
    }),
  );
  const a = document.createElement("a");
  a.href = url;
  a.download =
    "NIA-demo-" + new Date().toISOString().slice(0, 10) + "." + format;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 30000);
  log("تصدير تقرير • " + format.toUpperCase() + " • " + (rows.length - 1));
}
