import { readFileSync, writeFileSync, readdirSync } from "node:fs";
const asset = (ext) =>
  "dist/assets/" + readdirSync("dist/assets").find((n) => n.endsWith(ext));
const css = readFileSync(asset(".css"), "utf8").replace(
  /url\(\/?(assets\/[^)]+)\)/g,
  (_, path) =>
    "url(data:font/" +
    path.split(".").pop() +
    ";base64," +
    readFileSync("dist/" + path).toString("base64") +
    ")",
);
const js = readFileSync(asset(".js"), "utf8").replace(
  /<\/script/gi,
  "<\\/script",
);
const html = readFileSync("index.html", "utf8")
  .replace("</head>", () => "<style>" + css + "</style></head>")
  .replace(
    /<script type="module".*?<\/script>/,
    () => '<script type="module">' + js + "</script>",
  );
writeFileSync("NIA-Demo.html", html);
