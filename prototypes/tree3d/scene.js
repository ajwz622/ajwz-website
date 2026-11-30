// Career-tree scene: a giant hand-painted-style tree above a seaside town, built procedurally with Three.js
// (no downloaded models or images). Look: cel ("toon") shading with painted canvas textures and vertex colours,
// a warm low sun, dappled light under the canopy, cumulus clouds, a stream under a root arch, stone steps and a
// lantern-lit house tucked into the roots.
// Perf rules (unchanged): DPR capped at 1.5, no shadow maps, static geometry merged into a few meshes, repeated
// things instanced, one render loop that runs only while the canvas is visible and the tab is active, and the
// camera eased between stations instead of per-scroll work. A lighter tier is used on small/low-core devices.
import * as THREE from "./vendor/three.module.min.js";

// ---------- deterministic helpers ----------
function rng(seed) {
  return () => {
    seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const R = rng(20261130);
const rand = (a = 0, b = 1) => a + (b - a) * R();
const hash = (x, z) => { const s = Math.sin(x * 127.1 + z * 311.7) * 43758.5453; return s - Math.floor(s); };
function vnoise(x, z) {
  const xi = Math.floor(x), zi = Math.floor(z), xf = x - xi, zf = z - zi;
  const u = xf * xf * (3 - 2 * xf), v = zf * zf * (3 - 2 * zf);
  const a = hash(xi, zi), b = hash(xi + 1, zi), c = hash(xi, zi + 1), d = hash(xi + 1, zi + 1);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}
const fbm = (x, z) => vnoise(x, z) * 0.5 + vnoise(x * 2.1 + 5.2, z * 2.1 - 1.3) * 0.3 + vnoise(x * 4.3 - 2.7, z * 4.3 + 8.1) * 0.2;
const n3 = (x, y, z) => (vnoise(x + y * 1.7, z - y * 1.3) + vnoise(y * 1.1 - z, x * 0.9 + y)) * 0.5;
const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const C = (hex) => new THREE.Color(hex);

const PAL = {
  barkLight: "#b08a64", bark: "#7d5b42", barkDark: "#4e3628", moss: "#7f9a4a",
  leafSun: 0xd9e27a, leafMid: 0x8fbc58, leafShade: 0x3f7f55, leafDeep: 0x2a5d4f,
  grassSun: 0xc8d97a, grass: 0x8cbc5c, grassShade: 0x5f9a5a, path: 0xd9cbb3,
  stone: 0xc9c2b2, stoneDark: 0x8d8a80, water: 0x7cc6d8, waterDeep: 0x3f8fb0,
  wall: 0xf6eedf, wood: 0x6b4a36, roofMoss: 0x7c8f55, lantern: 0xffcf7a, glow: 0xffb85c,
  skyTop: 0x3f8fdc, skyMid: 0x8cc6ee, horizon: 0xe6f1ef, haze: 0xcfe5f0, sea: 0x3f9bd0, seaNear: 0x6cc5d6,
};

// ---------- painted canvas textures ----------
function canvasTex(w, h, draw, repeat = false) {
  const c = document.createElement("canvas"); c.width = w; c.height = h;
  draw(c.getContext("2d"), w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  if (repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
}
// Bark: long strokes along the tube length (u = x), mossy patches, darker grooves.
const barkTex = () => canvasTex(512, 256, (g, w, h) => {
  g.fillStyle = PAL.bark; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 420; i++) {
    const y = rand(0, h), len = rand(40, 220), th = rand(2, 9);
    g.strokeStyle = [PAL.barkLight, PAL.barkDark, "#94704f", "#5f4331"][i % 4];
    g.globalAlpha = rand(0.25, 0.7); g.lineWidth = th; g.lineCap = "round";
    const x = rand(-40, w);
    g.beginPath(); g.moveTo(x, y); g.bezierCurveTo(x + len * 0.3, y + rand(-6, 6), x + len * 0.7, y + rand(-6, 6), x + len, y + rand(-4, 4)); g.stroke();
  }
  for (let i = 0; i < 26; i++) {
    g.globalAlpha = rand(0.12, 0.28); g.fillStyle = i % 3 ? PAL.moss : "#a9b866";
    g.beginPath(); g.ellipse(rand(0, w), rand(0, h), rand(20, 70), rand(6, 22), 0, 0, Math.PI * 2); g.fill();
  }
  g.globalAlpha = 1;
}, true);
// Leaf card: a small cluster of painted leaves with an alpha edge (used on instanced cards round the canopy).
const leafTex = () => canvasTex(128, 128, (g) => {
  for (let i = 0; i < 22; i++) {
    const x = 64 + rand(-38, 38), y = 64 + rand(-38, 38), a = rand(0, Math.PI * 2), s = rand(9, 17);
    g.save(); g.translate(x, y); g.rotate(a);
    g.fillStyle = `rgba(255,255,255,${rand(0.85, 1)})`;
    g.beginPath(); g.moveTo(-s, 0); g.quadraticCurveTo(0, -s * 0.6, s, 0); g.quadraticCurveTo(0, s * 0.6, -s, 0); g.fill();
    g.restore();
  }
});
// Cumulus: stacked soft puffs, white tops and lavender-grey undersides.
const cloudTex = (seed) => canvasTex(512, 256, (g, w, h) => {
  const r = rng(seed);
  const puffs = [];
  for (let i = 0; i < 26; i++) {
    const x = w * (0.15 + 0.7 * r()), base = h * 0.78, s = 30 + r() * 70 * (1 - Math.abs(x / w - 0.5));
    puffs.push([x, base - s * (0.4 + r() * 0.9), s]);
  }
  for (const [x, y, s] of puffs) { // shadow layer
    const gr = g.createRadialGradient(x, y + s * 0.35, s * 0.2, x, y + s * 0.2, s);
    gr.addColorStop(0, "rgba(196,200,222,1)"); gr.addColorStop(0.85, "rgba(205,212,230,.95)"); gr.addColorStop(1, "rgba(205,212,230,0)");
    g.fillStyle = gr; g.beginPath(); g.arc(x, y, s, 0, Math.PI * 2); g.fill();
  }
  for (const [x, y, s] of puffs) { // lit tops
    const gr = g.createRadialGradient(x - s * 0.25, y - s * 0.35, s * 0.1, x, y - s * 0.1, s * 0.85);
    gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(0.7, "rgba(255,253,248,.95)"); gr.addColorStop(1, "rgba(255,253,248,0)");
    g.fillStyle = gr; g.beginPath(); g.arc(x, y - s * 0.12, s * 0.82, 0, Math.PI * 2); g.fill();
  }
  const fade = g.createLinearGradient(0, h * 0.7, 0, h); // flat soft base
  fade.addColorStop(0, "rgba(0,0,0,0)"); fade.addColorStop(1, "rgba(0,0,0,1)");
  g.globalCompositeOperation = "destination-out"; g.fillStyle = fade; g.fillRect(0, h * 0.7, w, h * 0.3);
});
const glowTex = () => canvasTex(64, 64, (g) => {
  const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  gr.addColorStop(0, "rgba(255,240,200,1)"); gr.addColorStop(0.35, "rgba(255,200,120,.55)"); gr.addColorStop(1, "rgba(255,180,90,0)");
  g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
});
const shaftTex = () => canvasTex(64, 256, (g, w, h) => {
  const gr = g.createLinearGradient(0, 0, w, 0);
  gr.addColorStop(0, "rgba(255,240,200,0)"); gr.addColorStop(0.5, "rgba(255,240,200,1)"); gr.addColorStop(1, "rgba(255,240,200,0)");
  g.fillStyle = gr; g.fillRect(0, 0, w, h);
  const fade = g.createLinearGradient(0, 0, 0, h);
  fade.addColorStop(0, "rgba(0,0,0,0)"); fade.addColorStop(0.2, "rgba(0,0,0,1)"); fade.addColorStop(1, "rgba(0,0,0,0)");
  g.globalCompositeOperation = "destination-in"; g.fillStyle = fade; g.fillRect(0, 0, w, h);
});

// ---------- geometry helpers ----------
function withColor(geo, colorFn) {
  const p = geo.attributes.position, n = geo.attributes.normal, c = new Float32Array(p.count * 3), col = new THREE.Color();
  for (let i = 0; i < p.count; i++) { colorFn(col, p.getX(i), p.getY(i), p.getZ(i), n ? n.getX(i) : 0, n ? n.getY(i) : 1, n ? n.getZ(i) : 0); c.set([col.r, col.g, col.b], i * 3); }
  geo.setAttribute("color", new THREE.BufferAttribute(c, 3));
  return geo;
}
// Merge geometries that share the same attribute set (position, normal, color[, uv]) into one draw call.
function merge(geos) {
  const names = Object.keys(geos[0].attributes);
  const out = new THREE.BufferGeometry(), idx = [];
  let offset = 0;
  const arrays = Object.fromEntries(names.map((n) => [n, []]));
  for (const g of geos) {
    for (const n of names) arrays[n].push(g.attributes[n].array);
    const count = g.attributes.position.count;
    if (g.index) for (let i = 0; i < g.index.count; i++) idx.push(g.index.getX(i) + offset);
    else for (let i = 0; i < count; i++) idx.push(i + offset);
    offset += count;
  }
  for (const n of names) {
    const size = geos[0].attributes[n].itemSize, total = arrays[n].reduce((s, a) => s + a.length, 0), buf = new Float32Array(total);
    let o = 0; for (const a of arrays[n]) { buf.set(a, o); o += a.length; }
    out.setAttribute(n, new THREE.BufferAttribute(buf, size));
  }
  out.setIndex(idx);
  return out;
}
// Tapered tube along a curve; optional per-ring wobble for gnarled bark.
function taperTube(points, r0, r1, { segs = 32, radial = 10, wobble = 0, flare = 0 } = {}) {
  const curve = new THREE.CatmullRomCurve3(points);
  const geo = new THREE.TubeGeometry(curve, segs, 1, radial, false);
  const pos = geo.attributes.position, center = new THREE.Vector3(), v = new THREE.Vector3();
  for (let i = 0; i < pos.count; i++) {
    const ring = Math.floor(i / (radial + 1)), t = ring / segs, a = ((i % (radial + 1)) / radial) * Math.PI * 2;
    curve.getPointAt(Math.min(1, t), center);
    let r = r0 + (r1 - r0) * Math.pow(t, 0.8) + flare * Math.pow(1 - t, 6);
    r *= 1 + wobble * (Math.sin(a * 3 + t * 9) * 0.5 + (n3(center.x * 0.7, center.y * 0.7 + a, center.z * 0.7) - 0.5));
    v.fromBufferAttribute(pos, i).sub(center).multiplyScalar(r).add(center);
    pos.setXYZ(i, v.x, v.y, v.z);
  }
  geo.computeVertexNormals();
  return { geo, curve, length: curve.getLength() };
}
// Smooth shading for non-indexed geometry: average normals of vertices that share a position.
function smoothNormals(geo) {
  geo.computeVertexNormals();
  const p = geo.attributes.position, n = geo.attributes.normal, acc = new Map();
  const key = (i) => `${p.getX(i).toFixed(3)},${p.getY(i).toFixed(3)},${p.getZ(i).toFixed(3)}`;
  for (let i = 0; i < p.count; i++) { const k = key(i), a = acc.get(k) || [0, 0, 0]; a[0] += n.getX(i); a[1] += n.getY(i); a[2] += n.getZ(i); acc.set(k, a); }
  for (let i = 0; i < p.count; i++) { const a = acc.get(key(i)), l = Math.hypot(a[0], a[1], a[2]) || 1; n.setXYZ(i, a[0] / l, a[1] / l, a[2] / l); }
  return geo;
}
const toonRamp = (() => {
  const t = new THREE.DataTexture(new Uint8Array([120, 120, 120, 255, 185, 185, 185, 255, 232, 232, 232, 255, 255, 255, 255, 255]), 4, 1, THREE.RGBAFormat);
  t.minFilter = t.magFilter = THREE.NearestFilter; t.needsUpdate = true; return t;
})();

export function createGarden(canvas, { onReady } = {}) {
  const lite = (canvas.clientWidth || innerWidth) < 640 || (navigator.hardwareConcurrency || 8) <= 2 || (navigator.deviceMemory || 8) <= 4;
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false, powerPreference: "low-power" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.NoToneMapping;

  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog(PAL.haze, 70, 320);
  const camera = new THREE.PerspectiveCamera(40, 1, 0.3, 900);

  const SUN_DIR = V(-0.55, 0.62, 0.56).normalize();
  scene.add(new THREE.HemisphereLight(0xd8ecff, 0x8f9a5c, 1.35));
  const sun = new THREE.DirectionalLight(0xfff0cf, 2.4);
  sun.position.copy(SUN_DIR).multiplyScalar(60);
  scene.add(sun);

  const shared = { time: { value: 0 } };
  const toon = (opts = {}) => new THREE.MeshToonMaterial({ gradientMap: toonRamp, ...opts });
  // Dappled light: soft moving sun-spots under the canopy, patched into the toon shader of ground and stones.
  function dappled(m) {
    m.onBeforeCompile = (sh) => {
      sh.uniforms.uTime = shared.time;
      sh.vertexShader = sh.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vWPos;")
        .replace("#include <project_vertex>", "#include <project_vertex>\nvWPos = (modelMatrix * vec4(transformed, 1.0)).xyz;");
      sh.fragmentShader = sh.fragmentShader.replace("#include <common>", `#include <common>
varying vec3 vWPos; uniform float uTime;
float dHash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float dNoise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f);
  return mix(mix(dHash(i), dHash(i+vec2(1,0)), f.x), mix(dHash(i+vec2(0,1)), dHash(i+vec2(1,1)), f.x), f.y); }`)
        .replace("#include <dithering_fragment>", `#include <dithering_fragment>
{ vec2 q = vWPos.xz - vec2(1.5, -0.5);
  float under = 1.0 - smoothstep(9.0, 15.0, length(q * vec2(1.0, 1.15)));
  vec2 p = vWPos.xz * 0.55 + vec2(uTime * 0.05, uTime * 0.03);
  float n = dNoise(p) * 0.6 + dNoise(p * 2.3 + 7.0) * 0.4;
  float spot = smoothstep(0.58, 0.66, n);
  gl_FragColor.rgb *= mix(1.0, mix(0.68, 1.22, spot), under);
  gl_FragColor.rgb += vec3(0.10, 0.07, 0.0) * spot * under; }`);
    };
    return m;
  }

  // ---------- sky ----------
  const sky = new THREE.Mesh(new THREE.SphereGeometry(600, 32, 16), new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false,
    uniforms: { top: { value: C(PAL.skyTop) }, mid: { value: C(PAL.skyMid) }, hor: { value: C(PAL.horizon) } },
    vertexShader: "varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
    fragmentShader: `uniform vec3 top, mid, hor; varying vec3 vP;
      void main(){ float h = vP.y; vec3 c = mix(hor, mid, smoothstep(-0.02, 0.18, h)); c = mix(c, top, smoothstep(0.18, 0.75, h));
      gl_FragColor = vec4(c, 1.0);
#include <colorspace_fragment>
}`,
  }));
  scene.add(sky);
  // Clouds: billboards on a far ring, mostly behind and to the right of the tree (over the sea).
  const clouds = new THREE.Group(); scene.add(clouds);
  const cloudDefs = [[-0.18, 34, 150, 1.0], [0.12, 22, 120, 0.75], [0.35, 40, 170, 1.15], [0.55, 18, 110, 0.6], [-0.45, 26, 140, 0.8], [0.8, 30, 160, 0.9], [-0.75, 44, 180, 1.1], [0.2, 60, 200, 0.9]];
  for (const [i, [a, y, w, s]] of cloudDefs.slice(0, lite ? 5 : 8).entries()) {
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: cloudTex(100 + i), fog: false, depthWrite: false, transparent: true }));
    const ang = -Math.PI / 2 + a; // around -z
    sp.position.set(Math.cos(ang) * 320, y * 2.2, Math.sin(ang) * 320);
    sp.scale.set(w * 1.6 * s, w * 0.8 * s, 1);
    clouds.add(sp);
  }

  // ---------- terrain ----------
  // Tree on a rise at the origin; the land falls away behind it (-z) to a seaside town and the sea; hills rise on the left.
  const SEA_Y = -14;
  const streamPts = [V(7, 0, -14), V(5.6, 0, -5), V(3.4, 0, 1.6), V(2.4, 0, 5.2), V(0.6, 0, 10), V(-1.6, 0, 16), V(-2.4, 0, 24), V(-1.2, 0, 34)];
  const baseH = (x, z) => {
    const r = Math.hypot(x, z);
    const mound = 2.6 * (1 - smooth(3, 20, r));
    const s = 0.15 * x - 0.99 * z; // seaward
    const down = smooth(18, 90, s) * 19;
    const left = -0.95 * x - 0.3 * z; const up = smooth(28, 110, left) * 30 * (1 - smooth(40, 110, s) * 0.6);
    const n = (fbm(x * 0.045, z * 0.045) - 0.5) * 4 + (vnoise(x * 0.35, z * 0.35) - 0.5) * 0.4;
    return mound - down + up + n * (0.35 + 0.65 * smooth(8, 40, r));
  };
  const streamCurve = new THREE.CatmullRomCurve3(streamPts.map((p) => V(p.x, baseH(p.x, p.z), p.z)));
  const STREAM_N = 90;
  const streamSamples = streamCurve.getSpacedPoints(STREAM_N);
  { let lowest = Infinity; for (const p of streamSamples) { lowest = Math.min(lowest, baseH(p.x, p.z) - 0.55); p.y = lowest; } } // water never flows uphill
  const nearStream = (x, z) => {
    if (x < -6.5 || x > 11 || z < -18 || z > 38) return [99, 0]; // outside the stream's bounding box
    let best = Infinity, wy = 0;
    for (const p of streamSamples) { const d = (p.x - x) ** 2 + (p.z - z) ** 2; if (d < best) { best = d; wy = p.y; } }
    return [Math.sqrt(best), wy];
  };
  const height = (x, z) => {
    const h = baseH(x, z);
    if (Math.abs(x) > 40 || z > 45 || z < -25) return h;
    const [d, wy] = nearStream(x, z);
    return d > 3.4 ? h : h + (wy - 0.35 - h) * (1 - smooth(1.1, 3.4, d)) * (h > wy ? 1 : 0.0);
  };

  const TS = lite ? 120 : 180;
  const groundGeo = new THREE.PlaneGeometry(520, 520, TS, TS);
  groundGeo.rotateX(-Math.PI / 2);
  { // denser near the tree: warp the grid towards the origin
    const p = groundGeo.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), z = p.getZ(i), r = Math.hypot(x, z), k = r < 1e-6 ? 1 : Math.pow(r / 260, 1.6) * 260 / r;
      const wx = x * k, wz = z * k; p.setXYZ(i, wx, height(wx, wz), wz);
    }
    groundGeo.computeVertexNormals();
  }
  withColor(groundGeo, (c, x, y, z, nx, ny) => {
    const n = fbm(x * 0.08, z * 0.08), m = vnoise(x * 0.5, z * 0.5);
    c.set(PAL.grass).lerp(C(PAL.grassSun), smooth(0.45, 0.75, n) * 0.8).lerp(C(PAL.grassShade), smooth(0.55, 0.2, n) * 0.6);
    c.offsetHSL(0, 0, (m - 0.5) * 0.06);
    if (y < SEA_Y + 1.6) c.lerp(C(0xe7dcbf), smooth(SEA_Y + 1.6, SEA_Y + 0.3, y)); // beach
    if (ny < 0.8) c.lerp(C(0x9a8f74), smooth(0.8, 0.55, ny) * 0.7); // steep banks: earth
    const [d] = Math.abs(x) < 40 && z < 45 && z > -25 ? nearStream(x, z) : [99];
    if (d < 2.2) c.lerp(C(0x8d8a72), smooth(2.2, 1.0, d) * 0.8); // stream bed
  });
  const ground = new THREE.Mesh(groundGeo, dappled(toon({ vertexColors: true })));
  scene.add(ground);

  // ---------- sea ----------
  const sea = new THREE.Mesh(new THREE.PlaneGeometry(1400, 1400, 1, 1), new THREE.ShaderMaterial({
    fog: false, uniforms: { uTime: shared.time, deep: { value: C(PAL.sea) }, near: { value: C(PAL.seaNear) }, hor: { value: C(PAL.horizon) }, cam: { value: new THREE.Vector3() } },
    vertexShader: "varying vec3 vW; void main(){ vec4 w = modelMatrix * vec4(position,1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }",
    fragmentShader: `uniform float uTime; uniform vec3 deep, near, hor, cam; varying vec3 vW;
      float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898,78.233))) * 43758.5453); }
      void main(){ float d = length(vW.xz - cam.xz);
        vec3 c = mix(near, deep, smoothstep(60.0, 180.0, d));
        vec2 g = floor(vW.xz * vec2(0.6, 1.6) + vec2(uTime * 0.3, 0.0));
        float s = step(0.985, h(g)) * (1.0 - smoothstep(120.0, 420.0, d)) * (0.5 + 0.5 * sin(uTime * 2.0 + h(g) * 30.0));
        c += vec3(1.0, 0.96, 0.85) * s * 0.6;
        c = mix(c, hor, smoothstep(220.0, 640.0, d));
        gl_FragColor = vec4(c, 1.0);
#include <colorspace_fragment>
}`,
  }));
  sea.rotation.x = -Math.PI / 2; sea.position.y = SEA_Y; scene.add(sea);
  // far islands across the bay
  for (const [x, z, s] of [[-140, -420, 60], [90, -470, 80], [230, -430, 50]]) {
    const isl = new THREE.Mesh(new THREE.SphereGeometry(s, 20, 10), new THREE.MeshBasicMaterial({ color: 0x9cbfd2, fog: false }));
    isl.scale.y = 0.22; isl.position.set(x, SEA_Y - 2, z); scene.add(isl);
  }

  // ---------- seaside town (instanced walls + roofs) ----------
  {
    const N = lite ? 110 : 190;
    const walls = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), toon({}), N);
    const roofGeo = new THREE.ConeGeometry(0.78, 0.7, 4); roofGeo.rotateY(Math.PI / 4); roofGeo.translate(0, 0.35, 0);
    const roofs = new THREE.InstancedMesh(roofGeo, toon({}), N);
    const d = new THREE.Object3D(), col = new THREE.Color();
    const wallCols = [0xfbf6ec, 0xf4e6d2, 0xfde8dc, 0xeef0ea, 0xf7efd9];
    const roofCols = [0xc86a4c, 0xd4805a, 0x4f8fa8, 0x5d7d9c, 0xb65a4d, 0x6f9a8a];
    let n = 0, tries = 0;
    while (n < N && tries++ < 6000) {
      const s = rand(34, 88), p = rand(-46, 50) * (0.6 + s / 120);
      const x = 0.15 * s + 0.99 * p, z = -0.99 * s + 0.15 * p, y = baseH(x, z);
      if (y < SEA_Y + 0.6 || y > -2) continue;
      if (vnoise(x * 0.08, z * 0.08) < 0.32) continue; // clusters and gaps
      const w = rand(1.6, 3.2), h = rand(1.6, 3.6), dd = rand(1.6, 2.8), ry = Math.round(rand(0, 4)) * Math.PI / 2 + rand(-0.15, 0.15);
      d.position.set(x, y + h / 2 - 0.2, z); d.rotation.set(0, ry, 0); d.scale.set(w, h, dd); d.updateMatrix();
      walls.setMatrixAt(n, d.matrix); walls.setColorAt(n, col.setHex(wallCols[n % wallCols.length]));
      d.position.y = y + h - 0.2; d.scale.set(w * 1.15, rand(0.8, 1.5), dd * 1.15); d.updateMatrix();
      roofs.setMatrixAt(n, d.matrix); roofs.setColorAt(n, col.setHex(roofCols[Math.floor(rand(0, roofCols.length))]));
      n++;
    }
    walls.count = roofs.count = n;
    scene.add(walls, roofs);
    // a church tower and a lighthouse for silhouette
    const tower = new THREE.Mesh(new THREE.CylinderGeometry(1.2, 1.4, 9, 10), toon({ color: 0xfaf4e8 }));
    const tx = 0.15 * 58 + 0.99 * 14, tz = -0.99 * 58 + 0.15 * 14; tower.position.set(tx, baseH(tx, tz) + 4.3, tz); scene.add(tower);
    const cap = new THREE.Mesh(new THREE.ConeGeometry(1.6, 2.6, 10), toon({ color: 0x4f8fa8 })); cap.position.set(tx, tower.position.y + 5.7, tz); scene.add(cap);
  }

  // ---------- the tree ----------
  const barkMap = barkTex();
  const barkGeos = [];
  const addBark = (t, repeat = 1) => {
    const uv = t.geo.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * t.length * 0.22 * repeat, uv.getY(i) * 2);
    withColor(t.geo, (c, x, y, z, nx, ny) => c.setRGB(1, 1, 1).lerp(C(0xb8c98a), Math.max(0, ny) * 0.45)); // moss tint on upward faces
    barkGeos.push(t.geo); return t;
  };
  // Trunk: four strands twisting round each other, flaring into buttress roots.
  const TRUNK_H = 13;
  for (let k = 0; k < 4; k++) {
    const pts = [];
    for (let i = 0; i <= 8; i++) {
      const t = i / 8, a = k * Math.PI / 2 + t * 2.4, rr = 1.15 * (1 - t * 0.55) + 1.4 * Math.pow(1 - t, 4);
      pts.push(V(Math.cos(a) * rr + Math.sin(t * 3) * 0.3, t * TRUNK_H - 0.6, Math.sin(a) * rr));
    }
    addBark(taperTube(pts, 1.35, 0.7, { segs: 40, radial: 12, wobble: 0.18, flare: 0.9 }));
  }
  addBark(taperTube([V(0, -0.5, 0), V(0.1, 6, 0), V(0.2, TRUNK_H + 0.5, -0.2)], 1.9, 1.0, { segs: 24, radial: 14, wobble: 0.1 })); // core
  // Sprawling roots over the rise (one forms the arch over the stream).
  const rootDirs = [0.3, 1.0, 1.7, 2.5, 3.2, 3.9, 4.6, 5.4];
  for (const a of rootDirs) {
    const len = rand(6, 10), pts = [];
    for (let i = 0; i <= 5; i++) {
      const t = i / 5, r = 1.2 + t * len, x = Math.cos(a + t * rand(-0.3, 0.3)) * r, z = Math.sin(a + t * 0.2) * r;
      const dir = Math.abs(Math.atan2(Math.sin(a - 0.9), Math.cos(a - 0.9))); // keep clear of the stream side
      pts.push(V(x, height(x, z) + 0.9 * (1 - t) + 0.15 + (dir < 0.4 ? 0.3 : 0), z));
    }
    if (Math.hypot(pts[5].x - 3.2, pts[5].z - 2.6) < 3) continue;
    addBark(taperTube(pts, 0.85, 0.12, { segs: 24, radial: 8, wobble: 0.25 }));
  }
  // The root arch: from the trunk, over the water, back into the far bank.
  const archMid = streamSamples[Math.round(STREAM_N * 0.32)];
  const archY = archMid.y;
  addBark(taperTube([V(1.0, 1.4, 0.9), V(1.6, archY + 1.2, 1.9), V(2.6, archY + 3.0, 2.6), V(4.2, archY + 2.6, 3.4), V(5.4, archY + 1.0, 3.9), V(6.4, height(6.4, 4.6) - 0.3, 4.6)], 0.95, 0.45, { segs: 40, radial: 10, wobble: 0.2 }));
  addBark(taperTube([V(-0.6, 1.0, 1.2), V(0.6, archY + 0.6, 3.0), V(1.4, archY + 1.8, 4.4), V(3.0, archY + 1.2, 5.6), V(4.6, height(4.6, 6.6) - 0.2, 6.6)], 0.55, 0.25, { segs: 30, radial: 8, wobble: 0.25 }));

  // Career branches (same stations as before, now sprawling into a broad canopy).
  const branchDefs = {
    lb1: [V(0.2, 5.6, 0.4), V(-2.6, 7.0, 2.0), V(-5.6, 7.8, 3.4), V(-8.2, 8.2, 4.2)],
    lb2: [V(0.2, 7.4, 0.2), V(2.8, 8.8, 1.6), V(5.8, 9.6, 2.8), V(8.6, 9.8, 3.2)],
    xgimi: [V(-0.2, 9.0, -0.3), V(-2.8, 10.4, -1.8), V(-5.8, 11.0, -3.0), V(-8.0, 11.2, -3.6)],
    starx: [V(0.2, 10.4, -0.2), V(2.8, 11.8, -1.6), V(5.6, 12.6, -2.6), V(8.0, 12.9, -3.0)],
    ai: [V(0.1, 12.4, 0.2), V(-0.8, 14.2, 1.8), V(-1.6, 15.8, 3.4), V(-2.0, 16.8, 4.6)],
  };
  const branches = {};
  for (const [k, pts] of Object.entries(branchDefs)) branches[k] = addBark(taperTube(pts, 0.75, 0.16, { segs: 28, radial: 9, wobble: 0.15 })).curve;
  // extra limbs to fill the crown
  const extra = [];
  for (let i = 0; i < 9; i++) {
    const a = i * 2.39 + 0.4, y0 = rand(8, 13), len = rand(5, 8.5);
    const pts = [V(0, y0, 0), V(Math.cos(a) * len * 0.4, y0 + 1.6, Math.sin(a) * len * 0.4), V(Math.cos(a + 0.2) * len, y0 + rand(2.2, 4), Math.sin(a + 0.2) * len)];
    extra.push(addBark(taperTube(pts, 0.5, 0.12, { segs: 16, radial: 7, wobble: 0.15 })).curve);
  }
  const treeGroup = new THREE.Group(); scene.add(treeGroup);
  treeGroup.add(new THREE.Mesh(merge(barkGeos), toon({ map: barkMap, vertexColors: true })));

  // Canopy: noisy cloud-like clumps merged into one mesh, shaded sun-side yellow-green to blue-green.
  const clumpCenters = [];
  const tips = [...Object.values(branches), ...extra].map((c) => c.getPointAt(1));
  for (const t of tips) { clumpCenters.push([t.x, t.y + 1.4, t.z, rand(2.6, 3.4)]); clumpCenters.push([t.x * 0.7, t.y + 2.6, t.z * 0.7, rand(2.4, 3.2)]); }
  for (let i = 0; i < 26; i++) { // crown shell
    const a = rand(0, Math.PI * 2), r = rand(2, 9), y = 14.5 + rand(-1.5, 3.5) - r * 0.18;
    clumpCenters.push([Math.cos(a) * r, y, Math.sin(a) * r * 0.85, rand(2.4, 3.6)]);
  }
  const sunV = SUN_DIR.clone(), tmp = new THREE.Vector3();
  const clumpGeos = clumpCenters.map(([cx, cy, cz, s]) => {
    const g = new THREE.IcosahedronGeometry(1, lite ? 2 : 3);
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
      tmp.fromBufferAttribute(p, i);
      const bump = 1 + (n3(tmp.x * 2.2 + cx, tmp.y * 2.2 + cy, tmp.z * 2.2 + cz) - 0.5) * 0.55 + Math.max(0, tmp.y) * 0.08;
      tmp.multiplyScalar(s * bump); tmp.y *= 0.72; tmp.y += Math.min(0, tmp.y) * -0.35; // flatter undersides
      p.setXYZ(i, tmp.x + cx, tmp.y + cy, tmp.z + cz);
    }
    smoothNormals(g);
    return withColor(g, (c, x, y, z, nx, ny, nz) => {
      const lit = nx * sunV.x + ny * sunV.y + nz * sunV.z, crown = smooth(9, 19, y);
      c.set(PAL.leafShade).lerp(C(PAL.leafMid), smooth(-0.3, 0.3, lit)).lerp(C(PAL.leafSun), smooth(0.35, 0.85, lit) * (0.6 + 0.4 * crown));
      if (ny < -0.3) c.lerp(C(PAL.leafDeep), smooth(-0.3, -0.8, ny) * 0.7);
      c.offsetHSL((vnoise(x * 0.6, z * 0.6) - 0.5) * 0.03, 0, (vnoise(x * 1.3 + y, z * 1.3) - 0.5) * 0.07);
    });
  });
  treeGroup.add(new THREE.Mesh(merge(clumpGeos), toon({ vertexColors: true })));
  // Leaf cards round the clump surfaces: break up the silhouette with painted leaf edges.
  {
    const N = lite ? 900 : 2400;
    const cards = new THREE.InstancedMesh(new THREE.PlaneGeometry(2.0, 2.0), new THREE.MeshBasicMaterial({ map: leafTex(), alphaTest: 0.45, side: THREE.DoubleSide }), N);
    const d = new THREE.Object3D(), col = new THREE.Color();
    for (let i = 0; i < N; i++) {
      const [cx, cy, cz, s] = clumpCenters[i % clumpCenters.length];
      tmp.set(rand(-1, 1), rand(-0.6, 1), rand(-1, 1)).normalize();
      const lit = tmp.dot(sunV);
      d.position.set(cx + tmp.x * s * 1.02, cy + tmp.y * s * 0.74, cz + tmp.z * s * 1.02);
      d.rotation.set(rand(0, 6.3), rand(0, 6.3), rand(0, 6.3)); d.scale.setScalar(rand(0.6, 1.2)); d.updateMatrix();
      cards.setMatrixAt(i, d.matrix);
      col.set(PAL.leafShade).lerp(C(PAL.leafMid), smooth(-0.4, 0.2, lit)).lerp(C(PAL.leafSun), smooth(0.3, 0.9, lit) * 0.9);
      cards.setColorAt(i, col);
    }
    treeGroup.add(cards);
  }

  // Career lanterns hang just below each branch tip; "roots" is the lantern at the house door.
  const glowMap = glowTex();
  const lanterns = {}, glows = {};
  const lanternMat = () => new THREE.MeshStandardMaterial({ color: 0xfff3dc, emissive: PAL.lantern, emissiveIntensity: 0.5, roughness: 0.6 });
  function lantern(name, p) {
    const g = new THREE.Group();
    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.62, 12), lanternMat());
    const capT = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.36, 0.14, 12), toon({ color: 0x3b2a20 })); capT.position.y = 0.38;
    const capB = capT.clone(); capB.position.y = -0.38; capB.rotation.x = Math.PI;
    const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 1.2, 4), toon({ color: 0x3b2a20 })); cord.position.y = 1.0;
    const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowMap, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: 0.3 }));
    glow.scale.setScalar(1.5);
    g.add(body, capT, capB, cord, glow); g.position.copy(p); treeGroup.add(g);
    lanterns[name] = body; glows[name] = glow;
  }
  for (const [k, c] of Object.entries(branches)) lantern(k, c.getPointAt(0.93).add(V(0, -1.5, 0)));

  // ---------- lantern house tucked into the roots ----------
  const HOUSE = V(-3.6, 0, 3.6); HOUSE.y = height(HOUSE.x, HOUSE.z) - 0.1;
  {
    const h = new THREE.Group();
    const wall = withColor(new THREE.CylinderGeometry(1.5, 1.7, 2.4, 14), (c, x, y) => c.set(0xe9dcc6).lerp(C(0xc9b89a), smooth(0.3, -1.2, y)));
    const walls = new THREE.Mesh(wall, toon({ vertexColors: true })); walls.position.y = 1.2; h.add(walls);
    const roofG = withColor(new THREE.ConeGeometry(2.3, 1.9, 14), (c, x, y, z) => c.set(0x8a5a44).lerp(C(PAL.roofMoss), smooth(-0.4, 0.8, y) * 0.8 + (vnoise(x * 2, z * 2) - 0.5) * 0.3));
    const roofM = new THREE.Mesh(roofG, toon({ vertexColors: true })); roofM.position.y = 3.25; roofM.rotation.z = 0.06; h.add(roofM);
    const door = new THREE.Mesh(new THREE.BoxGeometry(0.75, 1.35, 0.16), toon({ color: PAL.wood })); door.position.set(0, 0.68, 1.62); h.add(door);
    const winMat = new THREE.MeshBasicMaterial({ color: 0xffd98c });
    for (const [x, y, z, ry] of [[1.0, 1.55, 1.28, 0.65], [-1.05, 1.5, 1.24, -0.7]]) {
      const w = new THREE.Mesh(new THREE.CircleGeometry(0.32, 14), winMat); w.position.set(x, y, z); w.rotation.y = ry; h.add(w);
      const wg = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowMap, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: 0.22 }));
      wg.position.set(x * 1.1, y, z * 1.1); wg.scale.setScalar(1.0); h.add(wg);
    }
    const chimney = new THREE.Mesh(new THREE.BoxGeometry(0.4, 1.0, 0.4), toon({ color: 0xa09484 })); chimney.position.set(-0.8, 3.9, -0.4); h.add(chimney);
    h.position.copy(HOUSE); h.rotation.y = 0.35; scene.add(h);
    lantern("roots", HOUSE.clone().add(V(0.95, 2.05, 1.75)));
  }

  // ---------- stone steps up to the tree ----------
  {
    const path = new THREE.CatmullRomCurve3([V(12.5, 0, 24), V(10.8, 0, 17), V(8.6, 0, 11.5), V(7.6, 0, 7.2), V(6.2, 0, 2.8), V(3.6, 0, 0.6)]);
    const N = 34, steps = new THREE.InstancedMesh(withColor(new THREE.BoxGeometry(1, 1, 1), (c, x, y) => c.set(PAL.stone).lerp(C(PAL.stoneDark), y < 0 ? 0.45 : 0)), dappled(toon({ vertexColors: true })), N);
    const d = new THREE.Object3D(), col = new THREE.Color();
    for (let i = 0; i < N; i++) {
      const t = i / (N - 1), p = path.getPointAt(t), tg = path.getTangentAt(t);
      d.position.set(p.x, height(p.x, p.z) + 0.05, p.z); d.rotation.set(rand(-0.03, 0.03), Math.atan2(tg.x, tg.z) + rand(-0.1, 0.1), rand(-0.04, 0.04));
      d.scale.set(rand(1.7, 2.2), 0.34, rand(0.65, 0.85)); d.updateMatrix();
      steps.setMatrixAt(i, d.matrix); steps.setColorAt(i, col.setScalar(rand(0.88, 1.05)));
    }
    scene.add(steps);
  }

  // ---------- stream (animated painted water) ----------
  {
    const W = 1.7, pts = streamSamples, pos = [], uv = [], idx = [];
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[Math.min(pts.length - 1, i + 1)], o = pts[Math.max(0, i - 1)];
      const t = V(q.x - o.x, 0, q.z - o.z).normalize(), n = V(-t.z, 0, t.x);
      const w = W * (0.85 + 0.3 * vnoise(i * 0.3, 1.7));
      pos.push(p.x + n.x * w, p.y, p.z + n.z * w, p.x - n.x * w, p.y, p.z - n.z * w);
      uv.push(0, i / 6, 1, i / 6);
      if (i < pts.length - 1) { const a = i * 2; idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx);
    const water = new THREE.Mesh(g, new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, fog: false,
      uniforms: { uTime: shared.time, a: { value: C(PAL.water) }, b: { value: C(PAL.waterDeep) } },
      vertexShader: "varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }",
      fragmentShader: `uniform float uTime; uniform vec3 a, b; varying vec2 vUv;
        void main(){ float edge = abs(vUv.x - 0.5) * 2.0;
          vec3 c = mix(b, a, smoothstep(0.1, 0.9, edge));
          float flow = sin((vUv.y * 6.0 - uTime * 1.6) + sin(vUv.x * 9.0 + vUv.y * 2.0) * 1.2);
          c += vec3(0.9, 0.97, 1.0) * smoothstep(0.86, 0.98, flow) * 0.45;
          c = mix(c, vec3(0.96, 0.99, 1.0), smoothstep(0.78, 0.98, edge) * 0.8);
          gl_FragColor = vec4(c, 0.92 - smoothstep(0.92, 1.0, edge) * 0.92);
#include <colorspace_fragment>
}`,
    }));
    water.position.y = 0.06; scene.add(water);
    // stones along the banks
    const N = 90, stones = new THREE.InstancedMesh(new THREE.DodecahedronGeometry(0.4, 0), toon({}), N), d = new THREE.Object3D(), col = new THREE.Color();
    for (let i = 0; i < N; i++) {
      const p = pts[Math.floor(rand(0, pts.length - 1))], side = R() < 0.5 ? -1 : 1, q = pts[Math.min(pts.length - 1, pts.indexOf(p) + 1)];
      const t = V(q.x - p.x, 0, q.z - p.z).normalize(), off = side * rand(1.3, 2.2);
      d.position.set(p.x - t.z * off, p.y + 0.05, p.z + t.x * off); d.rotation.set(rand(0, 3), rand(0, 3), 0); d.scale.set(rand(0.6, 1.5), rand(0.4, 0.8), rand(0.6, 1.4)); d.updateMatrix();
      stones.setMatrixAt(i, d.matrix); stones.setColorAt(i, col.set(PAL.stone).lerp(C(PAL.moss), rand(0, 0.5)));
    }
    scene.add(stones);
  }

  // ---------- flowers, grass tufts, light motes ----------
  {
    const N = lite ? 500 : 1100, flowers = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.12, 0), new THREE.MeshBasicMaterial({}), N);
    const d = new THREE.Object3D(), col = new THREE.Color(), cols = [0xffffff, 0xfffbe8, 0xfff1a8, 0xf8d2dc, 0xffffff];
    for (let i = 0; i < N; i++) {
      const a = rand(0, Math.PI * 2), r = 3 + Math.pow(R(), 0.7) * 26, x = Math.cos(a) * r, z = Math.sin(a) * r;
      if (vnoise(x * 0.25, z * 0.25) < 0.45) { i--; continue; }
      const [ds] = nearStream(x, z); if (ds < 1.9) { i--; continue; }
      d.position.set(x, height(x, z) + 0.12, z); d.scale.setScalar(rand(0.6, 1.3)); d.updateMatrix();
      flowers.setMatrixAt(i, d.matrix); flowers.setColorAt(i, col.setHex(cols[i % cols.length]));
    }
    scene.add(flowers);
  }
  const MOTES = lite ? 40 : 90;
  const motes = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.12, 0.12), new THREE.MeshBasicMaterial({ color: 0xfff2c4, transparent: true, opacity: 0.85, blending: THREE.AdditiveBlending, depthWrite: false }), MOTES);
  const seeds = Array.from({ length: MOTES }, () => ({ x: rand(-10, 10), y: rand(1, 13), z: rand(-6, 12), s: rand(0.1, 0.35), p: rand(0, 6) }));
  scene.add(motes);
  const dummy = new THREE.Object3D();

  // ---------- guide character: 2D pose sprites standing in the 3D scene ----------
  // Painted cut-outs (approved character sheet → poses), always facing the camera, with a soft contact shadow.
  const guide = new THREE.Group(); scene.add(guide);
  const loader = new THREE.TextureLoader();
  const poseTex = {};
  for (const k of ["wave", "present"]) { poseTex[k] = loader.load(`img/guide-${k}.webp`, () => { placeGuide(active); wake(); }); poseTex[k].colorSpace = THREE.SRGBColorSpace; }
  const guideMat = new THREE.SpriteMaterial({ map: poseTex.wave, alphaTest: 0.4, fog: false });
  const guideSprite = new THREE.Sprite(guideMat);
  guideSprite.center.set(0.5, 0.0);
  const GUIDE_H = 2.2; // storybook scale (house door is 1.35)
  guide.add(guideSprite);
  const gShadow = new THREE.Mesh(new THREE.CircleGeometry(0.42, 20), new THREE.MeshBasicMaterial({ color: 0x2f4a2a, transparent: true, opacity: 0.25, depthWrite: false }));
  gShadow.rotation.x = -Math.PI / 2; gShadow.scale.y = 0.55; gShadow.position.y = 0.03; guide.add(gShadow);
  const spot = (x, z) => V(x, height(x, z), z);
  // Where she stands per station; branch close-ups hide her (the guide box carries her there).
  const GUIDE_AT = {
    hero: [spot(9.4, 10.6), "wave"], how: [spot(12.5, -3), "present"], contact: [spot(3.4, 12.0), "wave"],
    roots: [spot(-1.5, 5.6), "present"],
  };
  function placeGuide(name) {
    const g = GUIDE_AT[name];
    guide.visible = !!g;
    if (!g) return;
    guide.position.copy(g[0]);
    guideMat.map = poseTex[g[1]]; guideMat.needsUpdate = true;
    const img = poseTex[g[1]].image, aspect = img && img.width ? img.width / img.height : 0.4;
    guideSprite.scale.set(GUIDE_H * aspect, GUIDE_H, 1);
  }

  // ---------- camera stations ----------
  const lift = (p, min = 1.6) => { p.y = Math.max(p.y, height(p.x, p.z) + min); return p; };
  const station = (name, dist, up) => {
    const L = lanterns[name].getWorldPosition(new THREE.Vector3());
    const out = V(L.x, 0, L.z).normalize();
    const side = V(-out.z, 0, out.x).multiplyScalar(dist * 0.35);
    return [lift(L.clone().add(out.multiplyScalar(dist)).add(side).add(V(0, up, 0))), L.clone().add(V(0, 0.4, 0))];
  };
  treeGroup.updateMatrixWorld(true);
  const STATIONS = {
    hero: [V(10, 6.2, 29), V(2.6, 8.4, 0)],
    roots: [lift(V(4.5, 4.2, 18)), V(-1.2, 2.4, 3.0)],
    lb1: station("lb1", 12, -1.2),
    lb2: station("lb2", 12, -1.2),
    xgimi: station("xgimi", 13, -1),
    starx: station("starx", 13, -1),
    ai: (() => { const L = lanterns.ai.getWorldPosition(new THREE.Vector3()); return [L.clone().add(V(-6, 3, 19)), L.clone().add(V(0, 0.6, 0))]; })(),
    how: [V(26, 13, 20), V(4, 4, -22)],
    contact: [lift(V(-1.5, 2.6, 26)), V(1.6, 2.2, 6)],
  };
  const camPos = STATIONS.hero[0].clone(), camLook = STATIONS.hero[1].clone();
  let target = STATIONS.hero, active = "hero";

  function setStation(name, instant = false) {
    target = STATIONS[name] ?? STATIONS.hero; active = name;
    if (instant) { camPos.copy(target[0]); camLook.copy(target[1]); }
    placeGuide(name);
    for (const [k, m] of Object.entries(lanterns)) { const on = k === name; m.material.emissiveIntensity = on ? 1.6 : 0.5; glows[k].material.opacity = on ? 0.6 : 0.3; glows[k].scale.setScalar(on ? 2.2 : 1.5); }
    wake();
  }

  function resize() {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false); camera.aspect = w / h;
    camera.fov = w / h < 0.9 ? 46 : 38; // portrait cards see a little more
    camera.updateProjectionMatrix(); wake();
  }

  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let visible = true, running = false, settleFrames = 0;
  const clock = new THREE.Clock();
  function frame(t) {
    if (!visible || document.hidden) { running = false; return; }
    const dt = Math.min(0.05, clock.getDelta());
    const k = reduce ? 1 : 1 - Math.pow(0.0025, dt);
    camPos.lerp(target[0], k); camLook.lerp(target[1], k);
    camera.position.copy(camPos); camera.lookAt(camLook);
    sea.material.uniforms.cam.value.copy(camPos);
    if (!reduce) {
      const time = t / 1000; shared.time.value = time;
      treeGroup.rotation.z = Math.sin(time * 0.5) * 0.004;
      clouds.rotation.y = time * 0.002;
      for (let i = 0; i < MOTES; i++) {
        const s = seeds[i], y = ((s.y + time * s.s) % 13 + 13) % 13 + 0.8;
        dummy.position.set(s.x + Math.sin(time * 0.4 + s.p) * 1.2, y, s.z + Math.cos(time * 0.3 + s.p) * 0.8);
        dummy.quaternion.copy(camera.quaternion); dummy.scale.setScalar(0.6 + 0.4 * Math.sin(time * 2 + s.p)); dummy.updateMatrix();
        motes.setMatrixAt(i, dummy.matrix);
      }
      motes.instanceMatrix.needsUpdate = true;
    }
    renderer.render(scene, camera);
    if (reduce && ++settleFrames > 2) { running = false; return; }
    requestAnimationFrame(frame);
  }
  function wake() { settleFrames = 0; if (!running && visible && !document.hidden) { running = true; clock.getDelta(); requestAnimationFrame(frame); } }

  new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) wake(); }).observe(canvas);
  document.addEventListener("visibilitychange", wake);
  new ResizeObserver(resize).observe(canvas);
  resize(); setStation("hero", true); onReady?.();

  // Project a node to screen coordinates (for HTML labels); called only on station change / resize.
  function project(name) {
    const m = lanterns[name]; if (!m) return null;
    const v = m.getWorldPosition(new THREE.Vector3()).project(camera);
    return { x: (v.x + 1) / 2, y: (1 - v.y) / 2, inFront: v.z < 1 };
  }
  return { setStation, project, get active() { return active; }, get lite() { return lite; }, get _scene() { return scene; }, get _info() { return { ...renderer.info.render, ...renderer.info.memory }; } };
}
