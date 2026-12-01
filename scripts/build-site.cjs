// Builds the public site into _site/ (deployed to https://ajwz.com.au by .github/workflows/pages.yml).
// Media stay as separate files here,
// so the browser can stream the video and cache it.
const fs = require("node:fs");
const path = require("node:path");

const root = path.resolve(__dirname, "..");
const out = path.join(root, "_site");
fs.rmSync(out, { recursive: true, force: true });
fs.mkdirSync(out, { recursive: true });

// Home page (v2 mind map): template site/index.html + content/mindmap.json (facts from content/profile.json) injected at build time.
const mindmap = JSON.parse(fs.readFileSync(path.join(root, "content/mindmap.json"), "utf8"));
const home = fs.readFileSync(path.join(root, "site/index.html"), "utf8");
if (!home.includes("__MINDMAP_JSON__")) throw new Error("site/index.html: missing __MINDMAP_JSON__ placeholder");
// "<" is escaped so the JSON can never close the <script> element.
const avatar = JSON.parse(fs.readFileSync(path.join(root, "content/avatar.json"), "utf8"));
if (!home.includes("__AVATAR_JSON__")) throw new Error("site/index.html: missing __AVATAR_JSON__ placeholder");
const safe = (o) => JSON.stringify(o).replace(/</g, "\\u003c");
fs.writeFileSync(path.join(out, "index.html"), home.replace("__MINDMAP_JSON__", () => safe(mindmap)).replace("__AVATAR_JSON__", () => safe(avatar)));
const media = path.join(out, "media");
fs.mkdirSync(media, { recursive: true });
const demo = path.join(root, "assets/app-demo/videos");
fs.copyFileSync(path.join(demo, "amda-release-61s-v3.mp4"), path.join(media, "amda-release-61s-v3.mp4"));
fs.copyFileSync(path.join(demo, "amda-release-61s-v3-poster.webp"), path.join(media, "amda-trailer-poster.webp"));
fs.copyFileSync(path.join(root, "assets/cv/Zhen-Jia-Resume.pdf"), path.join(media, "Zhen-Jia-Resume.pdf"));
for (const f of ["avatar-256.webp", "pose-front.webp", "pose-side.webp", "pose-back.webp", "pose-closeup.webp"]) fs.copyFileSync(path.join(root, "assets/character/web", f), path.join(media, f));

// Project detail + demo page (the former home page), with its own media folder next to it.
const proj = path.join(out, "projects/ai-meeting-delivery-assistant");
fs.mkdirSync(path.join(proj, "media"), { recursive: true });
fs.copyFileSync(path.join(root, "site/projects/ai-meeting-delivery-assistant/index.html"), path.join(proj, "index.html"));
fs.copyFileSync(path.join(demo, "home-preview-26s__mock-all.mp4"), path.join(proj, "media/home-preview.mp4"));
fs.copyFileSync(path.join(demo, "home-preview-26s__mock-all-poster.webp"), path.join(proj, "media/home-preview-poster.webp"));

fs.writeFileSync(path.join(out, "CNAME"), "ajwz.com.au\n");
fs.writeFileSync(path.join(out, ".nojekyll"), "");
fs.copyFileSync(path.join(root, "site/404.html"), path.join(out, "404.html"));

// Fail the build if a page points at a local file that was not copied (src, poster, href, CSS url()).
for (const page of ["index.html", "projects/ai-meeting-delivery-assistant/index.html"]) {
  const file = path.join(out, page), html = fs.readFileSync(file, "utf8");
  const refs = [...html.matchAll(/(?:src|poster|href)="([^"#:]+)"/g), ...html.matchAll(/url\(([^)"':]+)\)/g)].map((m) => m[1]).filter((r) => !r.startsWith("//") && !r.startsWith("#") && !r.includes("${"));
  for (const ref of refs) {
    const target = path.resolve(path.dirname(file), ref.endsWith("/") ? ref + "index.html" : ref);
    if (!fs.existsSync(target)) throw new Error(`${page}: missing ${ref}`);
  }
}
let bytes = 0;
for (const f of fs.readdirSync(out, { recursive: true })) {
  const p = path.join(out, f);
  if (fs.statSync(p).isFile()) bytes += fs.statSync(p).size;
}
console.log(`_site built: ${(bytes / 1024 / 1024).toFixed(1)} MB`);
