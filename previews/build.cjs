// Inline the preview images as data URIs so each preview is a single shareable file.
const fs = require("node:fs");
const path = require("node:path");
fs.mkdirSync(path.join(__dirname, "dist"), { recursive: true });
for (const f of fs.readdirSync(path.join(__dirname, "src"))) {
  let html = fs.readFileSync(path.join(__dirname, "src", f), "utf8");
  html = html.replace(/img\/([\w-]+)\.webp/g, (_, n) => `data:image/webp;base64,${fs.readFileSync(path.join(__dirname, "img", `${n}.webp`)).toString("base64")}`);
  html = html.replace(/media\/([\w-]+)\.(mp4|webp)/g, (_, n, ext) => {
    const file = path.join(__dirname, "media", `${n}.${ext}`);
    const mime = ext === "mp4" ? "video/mp4" : "image/webp";
    return `data:${mime};base64,${fs.readFileSync(file).toString("base64")}`;
  });
  fs.writeFileSync(path.join(__dirname, "dist", f), html);
  console.log(f, (html.length / 1024).toFixed(0) + " KB");
}
