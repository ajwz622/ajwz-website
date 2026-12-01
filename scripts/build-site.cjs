// Builds the public site into _site/ (deployed to https://ajwz.com.au by .github/workflows/pages.yml).
// Media stay as separate files here,
// so the browser can stream the video and cache it.
const fs = require("node:fs");
const path = require("node:path");

const root = path.resolve(__dirname, "..");
const out = path.join(root, "_site");
fs.rmSync(out, { recursive: true, force: true });
fs.mkdirSync(out, { recursive: true });

// Home page: the CURRENT LIVE page, kept only until the new OpenDesign site replaces it (its visual design is cancelled).
fs.copyFileSync(path.join(root, "site/index.html"), path.join(out, "index.html"));
// Its only media: the 26 s home preview (mock-mode app recording), kept in assets/app-demo.
fs.mkdirSync(path.join(out, "media"), { recursive: true });
fs.copyFileSync(path.join(root, "assets/app-demo/videos/home-preview-26s__mock-all.mp4"), path.join(out, "media/home-preview.mp4"));
fs.copyFileSync(path.join(root, "assets/app-demo/videos/home-preview-26s__mock-all-poster.webp"), path.join(out, "media/home-preview-poster.webp"));

fs.writeFileSync(path.join(out, "CNAME"), "ajwz.com.au\n");
fs.writeFileSync(path.join(out, ".nojekyll"), "");
fs.copyFileSync(path.join(root, "site/404.html"), path.join(out, "404.html"));

// Fail the build if the page points at a media file that was not copied.
const html = fs.readFileSync(path.join(out, "index.html"), "utf8");
for (const [, ref] of html.matchAll(/(?:src|poster|href)="(media\/[^"]+)"/g)) {
  if (!fs.existsSync(path.join(out, ref))) throw new Error(`missing ${ref}`);
}
let bytes = 0;
for (const f of fs.readdirSync(out, { recursive: true })) {
  const p = path.join(out, f);
  if (fs.statSync(p).isFile()) bytes += fs.statSync(p).size;
}
console.log(`_site built: ${(bytes / 1024 / 1024).toFixed(1)} MB`);
