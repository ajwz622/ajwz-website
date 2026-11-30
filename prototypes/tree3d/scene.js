// Career-tree garden: real-time stylised 3D built procedurally with Three.js (no downloaded models).
// Perf: DPR capped, no shadow maps (fake contact shadows), instanced flowers/petals, render loop only while
// visible and the tab is active, camera eased between stations instead of per-scroll work.
import * as THREE from "./vendor/three.module.min.js";

const PAL = {
  bark: 0x8a6a58, barkDark: 0x6e5143, leaf: 0x93b98a, leafLight: 0xc7deb0, sage: 0x9fb89a, rose: 0xeeb6c6,
  roseDeep: 0xd98aa3, pearl: 0xfbf3ee, path: 0xe9d8c4, ground: 0xb7cfa2, groundDark: 0x9fbd8c, gold: 0xe8b65c,
  roof: 0xc9707f, wall: 0xfaf1e8, water: 0xa9cfe0,
};

export function createGarden(canvas, { onReady } = {}) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "low-power" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;

  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog(0xf3e6e0, 26, 70);
  const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 200);

  // Light: warm low sun + sky/ground bounce.
  scene.add(new THREE.HemisphereLight(0xdbeaf5, 0xb9cf9f, 1.15));
  const sun = new THREE.DirectionalLight(0xffe2b8, 1.6);
  sun.position.set(-12, 18, 10);
  scene.add(sun);

  const mat = (color, opts = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.9, metalness: 0, flatShading: true, ...opts });

  // Ground: gently rolling disc.
  const groundGeo = new THREE.CircleGeometry(40, 64, 0, Math.PI * 2);
  groundGeo.rotateX(-Math.PI / 2);
  const gp = groundGeo.attributes.position;
  for (let i = 0; i < gp.count; i++) {
    const x = gp.getX(i), z = gp.getZ(i);
    gp.setY(i, Math.sin(x * 0.18) * 0.35 + Math.cos(z * 0.21) * 0.3 - Math.max(0, Math.hypot(x, z) - 22) * 0.12);
  }
  groundGeo.computeVertexNormals();
  scene.add(new THREE.Mesh(groundGeo, mat(PAL.ground, { flatShading: false, roughness: 1 })));

  // Distant hills for depth.
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * Math.PI * 2, r = 46;
    const hill = new THREE.Mesh(new THREE.SphereGeometry(10 + (i % 3) * 3, 24, 12), mat(i % 2 ? PAL.sage : PAL.groundDark, { flatShading: false, roughness: 1 }));
    hill.scale.y = 0.45; hill.position.set(Math.cos(a) * r, -2, Math.sin(a) * r); scene.add(hill);
  }

  // Fake contact shadow (radial texture) under the tree.
  const shadowTex = (() => {
    const c = document.createElement("canvas"); c.width = c.height = 128;
    const g = c.getContext("2d"); const r = g.createRadialGradient(64, 64, 4, 64, 64, 64);
    r.addColorStop(0, "rgba(60,70,40,.35)"); r.addColorStop(1, "rgba(60,70,40,0)");
    g.fillStyle = r; g.fillRect(0, 0, 128, 128); return new THREE.CanvasTexture(c);
  })();
  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(12, 12), new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false }));
  shadow.rotation.x = -Math.PI / 2; shadow.position.y = 0.42; scene.add(shadow);

  // Winding path from the gate (front) to the tree.
  const pathCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(9, 0.45, 22), new THREE.Vector3(5, 0.45, 15), new THREE.Vector3(7, 0.45, 8), new THREE.Vector3(2.5, 0.45, 3.2),
  ]);
  const pts = pathCurve.getPoints(60);
  const pathShape = [];
  for (let i = 0; i < pts.length; i++) {
    const p = pts[i], t = pathCurve.getTangent(i / (pts.length - 1)); const n = new THREE.Vector3(-t.z, 0, t.x).normalize().multiplyScalar(1.1);
    pathShape.push(p.clone().add(n), p.clone().sub(n));
  }
  const pathGeo = new THREE.BufferGeometry();
  const pv = new Float32Array(pathShape.length * 3); pathShape.forEach((v, i) => pv.set([v.x, v.y, v.z], i * 3));
  pathGeo.setAttribute("position", new THREE.BufferAttribute(pv, 3));
  const idx = []; for (let i = 0; i < pts.length - 1; i++) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
  pathGeo.setIndex(idx); pathGeo.computeVertexNormals();
  scene.add(new THREE.Mesh(pathGeo, mat(PAL.path, { side: THREE.DoubleSide })));

  // Tree: trunk tubes along curves, branches per career stage, foliage clusters.
  const tree = new THREE.Group(); scene.add(tree);
  const tube = (points, r0, r1, color) => {
    const curve = new THREE.CatmullRomCurve3(points);
    const geo = new THREE.TubeGeometry(curve, 24, 1, 8, false);
    const pos = geo.attributes.position; const center = new THREE.Vector3();
    for (let i = 0; i < pos.count; i++) {
      const seg = Math.floor(i / 9) / 24; curve.getPointAt(Math.min(1, seg), center);
      const v = new THREE.Vector3().fromBufferAttribute(pos, i).sub(center).multiplyScalar(r0 + (r1 - r0) * seg).add(center);
      pos.setXYZ(i, v.x, v.y, v.z);
    }
    geo.computeVertexNormals(); const m = new THREE.Mesh(geo, mat(color)); tree.add(m); return curve;
  };
  const V = (x, y, z) => new THREE.Vector3(x, y, z);
  tube([V(0, 0, 0), V(0.3, 3, 0.1), V(-0.2, 6, -0.2), V(0.2, 9, 0), V(0, 11.5, 0)], 1.25, 0.35, PAL.bark);
  // roots
  tube([V(0, 0.6, 0), V(1.6, 0.3, 0.8), V(3.2, 0.1, 1.4)], 0.45, 0.1, PAL.barkDark);
  tube([V(0, 0.6, 0), V(-1.7, 0.3, 0.6), V(-3.3, 0.1, 1.0)], 0.45, 0.1, PAL.barkDark);
  tube([V(0, 0.6, 0), V(0.2, 0.3, -1.6), V(0.5, 0.1, -3.0)], 0.45, 0.1, PAL.barkDark);
  const branches = {
    lb1: tube([V(0.1, 3.2, 0), V(-1.8, 4.0, 0.6), V(-3.6, 4.6, 1.0)], 0.32, 0.12, PAL.bark),
    lb2: tube([V(0.1, 4.6, 0), V(2.0, 5.6, 0.5), V(4.0, 6.2, 0.9)], 0.36, 0.12, PAL.bark),
    xgimi: tube([V(0, 6.2, 0), V(-1.9, 7.0, -0.8), V(-3.7, 7.6, -1.2)], 0.3, 0.1, PAL.bark),
    starx: tube([V(0.1, 7.8, 0), V(2.0, 8.8, 0.6), V(3.9, 9.6, 1.0)], 0.34, 0.12, PAL.bark),
    ai: tube([V(0, 10.4, 0), V(-1.3, 11.6, 0.8), V(-2.4, 12.8, 1.4)], 0.22, 0.08, PAL.bark),
  };
  const foliage = (x, y, z, s, color) => {
    const g = new THREE.Group();
    for (let i = 0; i < 6; i++) {
      const m = new THREE.Mesh(new THREE.IcosahedronGeometry(s * (0.55 + Math.random() * 0.35), 4), mat(i % 2 ? color : PAL.leafLight, { flatShading: false, roughness: 1 }));
      m.position.set(x + (Math.random() - 0.5) * s * 1.4, y + (Math.random() - 0.3) * s * 0.9, z + (Math.random() - 0.5) * s * 1.4);
      g.add(m);
    }
    tree.add(g); return g;
  };
  foliage(0, 12.4, 0, 2.6, PAL.leaf); foliage(-2.6, 13.2, 1.4, 1.6, PAL.rose); foliage(2.2, 11.6, -0.6, 1.8, PAL.leaf);
  foliage(-3.8, 5.2, 1.0, 1.2, PAL.leaf); foliage(4.2, 6.8, 0.9, 1.3, PAL.leaf); foliage(-3.9, 8.1, -1.2, 1.1, PAL.rose); foliage(4.0, 10.1, 1.0, 1.3, PAL.leaf);

  // Career nodes: glowing lanterns at the branch tips (and one at the roots).
  const nodeDefs = { roots: V(0, 0.9, 2.2), lb1: branches.lb1.getPointAt(1), lb2: branches.lb2.getPointAt(1), xgimi: branches.xgimi.getPointAt(1), starx: branches.starx.getPointAt(1), ai: branches.ai.getPointAt(1) };
  const lanterns = {};
  for (const [k, p] of Object.entries(nodeDefs)) {
    const m = new THREE.Mesh(new THREE.SphereGeometry(0.34, 20, 14), new THREE.MeshStandardMaterial({ color: PAL.pearl, emissive: PAL.gold, emissiveIntensity: 0.35, roughness: 0.4 }));
    m.position.copy(p).add(V(0, -0.45, 0)); tree.add(m); lanterns[k] = m;
  }

  // Cottage by the path, a small bench and a pond: the "garden" around the tree.
  const cottage = new THREE.Group();
  const walls = new THREE.Mesh(new THREE.BoxGeometry(3, 2.2, 2.6), mat(PAL.wall)); walls.position.y = 1.5; cottage.add(walls);
  const roof = new THREE.Mesh(new THREE.ConeGeometry(2.6, 1.8, 4), mat(PAL.roof)); roof.position.y = 3.5; roof.rotation.y = Math.PI / 4; cottage.add(roof);
  const door = new THREE.Mesh(new THREE.BoxGeometry(0.7, 1.2, 0.05), mat(PAL.barkDark)); door.position.set(0, 1.0, 1.31); cottage.add(door);
  const win = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.5, 0.05), new THREE.MeshStandardMaterial({ color: 0xfff0c8, emissive: 0xffd48a, emissiveIntensity: 0.6 })); win.position.set(0.95, 1.7, 1.31); cottage.add(win);
  cottage.position.set(-8, 0.4, 9); cottage.rotation.y = 0.5; scene.add(cottage);
  const pond = new THREE.Mesh(new THREE.CircleGeometry(2.4, 32), new THREE.MeshStandardMaterial({ color: PAL.water, roughness: 0.2, metalness: 0.1 }));
  pond.rotation.x = -Math.PI / 2; pond.position.set(9, 0.5, 4); scene.add(pond);

  // Instanced flowers.
  const flowerGeo = new THREE.IcosahedronGeometry(0.16, 0);
  const flowers = new THREE.InstancedMesh(flowerGeo, mat(0xffffff, { vertexColors: false }), 420);
  const dummy = new THREE.Object3D(); const col = new THREE.Color();
  const fcols = [PAL.rose, PAL.roseDeep, PAL.pearl, PAL.gold, 0xb9d3e8];
  for (let i = 0; i < flowers.count; i++) {
    const a = Math.random() * Math.PI * 2, r = 5 + Math.random() * 18;
    dummy.position.set(Math.cos(a) * r, 0.55 + Math.random() * 0.15, Math.sin(a) * r);
    dummy.scale.setScalar(0.7 + Math.random() * 0.8); dummy.updateMatrix(); flowers.setMatrixAt(i, dummy.matrix);
    flowers.setColorAt(i, col.setHex(fcols[i % fcols.length]));
  }
  scene.add(flowers);

  // A few drifting petals (cheap: one instanced mesh, transform only).
  const PETALS = 60;
  const petals = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.16, 0.1), new THREE.MeshBasicMaterial({ color: 0xf6c9d6, side: THREE.DoubleSide, transparent: true, opacity: 0.85 }), PETALS);
  const seeds = Array.from({ length: PETALS }, () => ({ x: (Math.random() - 0.5) * 24, y: 2 + Math.random() * 12, z: (Math.random() - 0.5) * 18, s: 0.3 + Math.random() * 0.5, p: Math.random() * 6 }));
  scene.add(petals);

  // Camera stations per chapter: [position, lookAt].
  const STATIONS = {
    hero: [V(16, 7, 26), V(0, 6, 0)],
    roots: [V(7.2, 3.0, 15.2), V(0.0, 0.8, 0.0)],
    lb1: [V(-11.6, 6.2, 13.8), V(-3.4, 4.3, 1.0)],
    lb2: [V(12.1, 7.1, 14.7), V(3.9, 5.8, 0.9)],
    xgimi: [V(-12.2, 8.8, 10.3), V(-3.6, 7.2, -1.2)],
    starx: [V(12.9, 10.5, 13.8), V(3.8, 9.2, 1.0)],
    ai: [V(-9.8, 14.2, 15.2), V(-2.3, 12.4, 1.4)],
    how: [V(14, 9, 18), V(0, 7, 0)],
    contact: [V(10, 3.5, 20), V(2, 2.5, 4)],
  };
  const camPos = STATIONS.hero[0].clone(), camLook = STATIONS.hero[1].clone();
  let target = STATIONS.hero, active = "hero";

  function setStation(name, instant = false) {
    target = STATIONS[name] ?? STATIONS.hero; active = name;
    if (instant) { camPos.copy(target[0]); camLook.copy(target[1]); }
    for (const [k, m] of Object.entries(lanterns)) m.material.emissiveIntensity = k === name ? 1.4 : 0.35;
    wake();
  }

  function resize() {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); wake();
  }

  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let visible = true, running = false, last = 0, settleFrames = 0;
  const clock = new THREE.Clock();
  function frame(t) {
    if (!visible || document.hidden) { running = false; return; }
    const dt = Math.min(0.05, clock.getDelta());
    // Ease the camera toward the station.
    const k = reduce ? 1 : 1 - Math.pow(0.0025, dt);
    camPos.lerp(target[0], k); camLook.lerp(target[1], k);
    camera.position.copy(camPos); camera.lookAt(camLook);
    // Gentle wind on foliage and petals (skip when reduced motion).
    if (!reduce) {
      const time = t / 1000;
      tree.rotation.z = Math.sin(time * 0.6) * 0.006;
      for (let i = 0; i < PETALS; i++) {
        const s = seeds[i]; const y = ((s.y - time * s.s) % 14 + 14) % 14 + 1;
        dummy.position.set(s.x + Math.sin(time * 0.7 + s.p) * 1.2, y, s.z + Math.cos(time * 0.5 + s.p) * 0.8);
        dummy.rotation.set(time * s.s + s.p, time * 0.8, s.p); dummy.scale.setScalar(1); dummy.updateMatrix(); petals.setMatrixAt(i, dummy.matrix);
      }
      petals.instanceMatrix.needsUpdate = true;
    }
    renderer.render(scene, camera);
    // With reduced motion, stop once the camera has settled.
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
  return { setStation, project, get active() { return active; } };
}
