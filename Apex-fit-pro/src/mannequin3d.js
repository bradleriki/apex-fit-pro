// Apex Fit 3D exercise demos: a procedural mannequin animated between hand-set key poses.
// Everything here is original (no third-party models or motion data). Loaded on demand.
import * as THREE from "three";

const R = Math.PI / 180;

import { DEMOS } from "./demos3d";
export { DEMOS, demoForName } from "./demos3d";

// ── Mannequin ────────────────────────────────────────────────────────────────
function buildMannequin() {
  const body  = new THREE.MeshStandardMaterial({ color: 0xd9d5ea, roughness: 0.5, metalness: 0.05 });
  const torsoM = new THREE.MeshStandardMaterial({ color: 0xc4bfdc, roughness: 0.45, metalness: 0.08 });
  const joint = new THREE.MeshStandardMaterial({ color: 0xff5a2e, roughness: 0.35, metalness: 0.1, emissive: 0x501400, emissiveIntensity: 0.6 });
  const dark  = new THREE.MeshStandardMaterial({ color: 0x1b1930, roughness: 0.3, metalness: 0.2 });
  const shadow = m => { m.castShadow = true; return m; };
  const J = {}, M = {};

  const capsule = (len, r, mat) => shadow(new THREE.Mesh(new THREE.CapsuleGeometry(r, Math.max(0.001, len - 2 * r), 6, 14), mat));
  const sphere = (r, mat) => shadow(new THREE.Mesh(new THREE.SphereGeometry(r, 18, 14), mat));
  // A limb segment hanging down from its joint; returns the joint group
  const limb = (name, len, r, mat, withBall = true) => {
    const g = new THREE.Group(); g.name = name;
    const m = capsule(len, r, mat); m.position.y = -len / 2; g.add(m);
    if (withBall) g.add(sphere(r * 1.12, joint));
    J[name] = g; return g;
  };
  const marker = (name, parent, x, y, z, r) => { const o = new THREE.Object3D(); o.position.set(x, y, z); o.userData.r = r; parent.add(o); M[name] = o; };

  const root = new THREE.Group(); J.root = root;
  const pelvis = new THREE.Group(); root.add(pelvis);
  const pelvisMesh = shadow(new THREE.Mesh(new THREE.SphereGeometry(1, 20, 14), torsoM)); pelvisMesh.scale.set(0.17, 0.11, 0.12); pelvis.add(pelvisMesh);

  const spine = new THREE.Group(); spine.name = "spine"; J.spine = spine; pelvis.add(spine);
  const abdomen = capsule(0.26, 0.12, torsoM); abdomen.position.y = 0.15; spine.add(abdomen);
  const chest = shadow(new THREE.Mesh(new THREE.SphereGeometry(1, 22, 16), torsoM)); chest.scale.set(0.2, 0.17, 0.13); chest.position.y = 0.37; spine.add(chest);
  const neck = new THREE.Group(); neck.name = "neck"; neck.position.y = 0.5; J.neck = neck; spine.add(neck);
  const neckMesh = capsule(0.09, 0.045, body); neckMesh.position.y = 0.04; neck.add(neckMesh);
  const head = shadow(new THREE.Mesh(new THREE.SphereGeometry(1, 22, 18), body)); head.scale.set(0.1, 0.12, 0.11); head.position.y = 0.17; neck.add(head);
  const visor = shadow(new THREE.Mesh(new THREE.CapsuleGeometry(0.03, 0.1, 4, 10), dark)); visor.rotation.z = Math.PI / 2; visor.position.set(0, 0.19, 0.085); neck.add(visor);

  for (const [s, x] of [["L", 1], ["R", -1]]) {
    const sh = limb("sh" + s, 0.29, 0.05, body); sh.position.set(0.2 * x, 0.44, 0); spine.add(sh);
    const el = limb("el" + s, 0.27, 0.042, body); el.position.y = -0.29; sh.add(el);
    const hand = sphere(0.048, body); hand.position.y = -0.3; el.add(hand);
    marker("elbow" + s, el, 0, 0, 0, 0.05); marker("hand" + s, el, 0, -0.3, 0, 0.048);

    const hip = limb("hip" + s, 0.44, 0.07, body); hip.position.set(0.095 * x, -0.04, 0); pelvis.add(hip);
    const kn = limb("kn" + s, 0.43, 0.055, body); kn.position.y = -0.44; hip.add(kn);
    const ankle = new THREE.Group(); ankle.name = "foot" + s; ankle.position.y = -0.43; kn.add(ankle); J["foot" + s] = ankle;
    const foot = capsule(0.24, 0.04, body); foot.rotation.x = Math.PI / 2; foot.position.set(0, -0.045, 0.065); ankle.add(foot);
    marker("heel" + s, ankle, 0, -0.045, -0.04, 0.04); marker("toe" + s, ankle, 0, -0.045, 0.165, 0.04);
  }
  return { root, J, M };
}

// ── Pose application ─────────────────────────────────────────────────────────
const lerp = (a, b, u) => a + (b - a) * u;
const ease = u => u * u * (3 - 2 * u);

function samplePose(demo, phase) {
  const ks = demo.keys;
  let i = 0; while (i < ks.length - 2 && phase > ks[i + 1].t) i++;
  const A = ks[i], B = ks[i + 1];
  const u = B.t > A.t ? ease(Math.min(1, Math.max(0, (phase - A.t) / (B.t - A.t)))) : 0;
  const keys = new Set([...Object.keys(A.p), ...Object.keys(B.p)]);
  const out = {}; keys.forEach(k => { out[k] = lerp(A.p[k] || 0, B.p[k] || 0, u); });
  return out;
}

function applyPose(rig, p) {
  const { J } = rig, g = k => p[k] || 0;
  J.root.rotation.set(g("pitch") * R, 0, 0);
  J.spine.rotation.set(g("spine") * R, 0, 0);
  J.neck.rotation.set(g("neck") * R, 0, 0);
  for (const [s, x] of [["L", 1], ["R", -1]]) {
    J["sh" + s].rotation.set(-g("sh" + s) * R, 0, x * g("sh" + s + "a") * R, "ZXY");
    J["el" + s].rotation.set(-g("el" + s) * R, 0, 0);
    J["hip" + s].rotation.set(-g("hip" + s) * R, 0, x * g("hip" + s + "a") * R, "ZXY");
    J["kn" + s].rotation.set(g("kn" + s) * R, 0, 0);
  }
}

// Feet keep a set world pitch (flat on the floor, or up on the toes)
const _q = new THREE.Quaternion(), _qw = new THREE.Quaternion(), _e = new THREE.Euler();
function orientFeet(rig, p) {
  for (const s of ["L", "R"]) {
    const f = rig.J["foot" + s];
    f.parent.updateWorldMatrix(true, false);
    f.parent.getWorldQuaternion(_q);
    // keep the leg's sideways tilt so the foot follows abduction, but set pitch explicitly
    _e.setFromQuaternion(_q, "YXZ");
    _qw.setFromEuler(new THREE.Euler((p["foot" + s] || 0) * R, _e.y, 0, "YXZ"));
    f.quaternion.copy(_q.invert().multiply(_qw));
  }
}

const _v = new THREE.Vector3();
const worldY = (rig, names) => names.reduce((a, n) => a + rig.M[n].getWorldPosition(_v).y - rig.M[n].userData.r, 0) / names.length;
const worldXZ = (rig, names) => {
  let x = 0, z = 0; names.forEach(n => { rig.M[n].getWorldPosition(_v); x += _v.x; z += _v.z; });
  return [x / names.length, z / names.length];
};

function pose(rig, demo, phase, anchorXZ) {
  const p = samplePose(demo, phase);
  rig.J.root.position.set(0, 0, 0);
  const evaluate = () => { applyPose(rig, p); rig.J.root.updateWorldMatrix(false, true); orientFeet(rig, p); rig.J.root.updateWorldMatrix(false, true); };
  if (demo.solve) {
    // binary search one key so the two contact groups end up level
    const { key, range, a, b } = demo.solve;
    const f = v => { p[key] = v; evaluate(); return worldY(rig, a) - worldY(rig, b); };
    let lo = range[0], hi = range[1], flo = f(lo);
    for (let i = 0; i < 24; i++) { const mid = (lo + hi) / 2, fm = f(mid); if ((fm > 0) === (flo > 0)) { lo = mid; flo = fm; } else hi = mid; }
    p[key] = (lo + hi) / 2;
  }
  evaluate();
  // drop onto the floor, then slide so the anchor stays put
  const minY = Math.min(...demo.contacts.map(n => rig.M[n].getWorldPosition(_v).y - rig.M[n].userData.r));
  rig.J.root.position.y = -minY + (p.hop || 0);
  if (anchorXZ) {
    rig.J.root.updateWorldMatrix(false, true);
    const [x, z] = worldXZ(rig, demo.anchor);
    rig.J.root.position.x += anchorXZ[0] - x; rig.J.root.position.z += anchorXZ[1] - z;
  }
  rig.J.root.updateWorldMatrix(false, true);
}

// ── Scene ────────────────────────────────────────────────────────────────────
function floorTexture() {
  const c = document.createElement("canvas"); c.width = c.height = 256;
  const g = c.getContext("2d"), gr = g.createRadialGradient(128, 128, 10, 128, 128, 128);
  gr.addColorStop(0, "rgba(255,90,46,0.30)"); gr.addColorStop(0.5, "rgba(139,92,246,0.12)"); gr.addColorStop(1, "rgba(139,92,246,0)");
  g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
  g.strokeStyle = "rgba(255,255,255,0.10)"; g.lineWidth = 1.5;
  for (const r of [60, 100]) { g.beginPath(); g.arc(128, 128, r, 0, Math.PI * 2); g.stroke(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

export function mountExercise3D(container, id, opts = {}) {
  const demo = DEMOS[id]; if (!demo) throw new Error("Unknown demo " + id);
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: !!opts.preserve });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  container.appendChild(renderer.domElement);
  renderer.domElement.style.display = "block"; renderer.domElement.style.touchAction = "pan-y";

  const scene = new THREE.Scene();
  scene.add(new THREE.HemisphereLight(0xe8e4ff, 0x2a1a30, 1.1));
  const key = new THREE.DirectionalLight(0xffffff, 2.2); key.position.set(2.2, 4, 2.6); key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024); Object.assign(key.shadow.camera, { left: -2, right: 2, top: 2, bottom: -2, near: 0.5, far: 12 }); key.shadow.radius = 6;
  scene.add(key);
  const rim = new THREE.DirectionalLight(0xff6a3d, 1.2); rim.position.set(-3, 2.5, -2.5); scene.add(rim);

  const floor = new THREE.Mesh(new THREE.CircleGeometry(1.7, 48), new THREE.MeshBasicMaterial({ map: floorTexture(), transparent: true, depthWrite: false }));
  floor.rotation.x = -Math.PI / 2; scene.add(floor);
  const shadowCatcher = new THREE.Mesh(new THREE.CircleGeometry(1.7, 48), new THREE.ShadowMaterial({ opacity: 0.35 }));
  shadowCatcher.rotation.x = -Math.PI / 2; shadowCatcher.position.y = 0.001; shadowCatcher.receiveShadow = true; scene.add(shadowCatcher);

  const rig = buildMannequin(); scene.add(rig.J.root);
  // anchor = where the anchor points rest at the start of the cycle
  pose(rig, demo, 0, null);
  const anchorXZ = worldXZ(rig, demo.anchor);
  rig.J.root.position.x -= anchorXZ[0]; rig.J.root.position.z -= anchorXZ[1];
  const target = new THREE.Vector3(...demo.view.target);
  const anchor0 = [0, 0];

  const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 50);
  let az = demo.view.az * R; const el = demo.view.el * R, dist = demo.view.dist;
  const placeCamera = () => {
    camera.position.set(target.x + dist * Math.cos(el) * Math.sin(az), target.y + dist * Math.sin(el), target.z + dist * Math.cos(el) * Math.cos(az));
    camera.lookAt(target);
  };
  placeCamera();

  const resize = () => {
    const w = container.clientWidth || 300, h = container.clientHeight || 260;
    renderer.setSize(w, h, false); renderer.domElement.style.width = w + "px"; renderer.domElement.style.height = h + "px";
    camera.aspect = w / h; camera.updateProjectionMatrix();
  };
  resize();
  const ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(resize) : null; ro?.observe(container);

  // drag sideways to turn the camera around the figure
  let dragX = null;
  const down = e => { dragX = e.clientX; };
  const move = e => { if (dragX == null) return; az -= (e.clientX - dragX) * 0.012; dragX = e.clientX; placeCamera(); };
  const up = () => { dragX = null; };
  renderer.domElement.addEventListener("pointerdown", down);
  window.addEventListener("pointermove", move); window.addEventListener("pointerup", up);

  let raf = 0, start = performance.now(), fixed = null, speed = 1;
  const draw = phase => { pose(rig, demo, phase, anchor0); renderer.render(scene, camera); };
  const loop = now => {
    raf = requestAnimationFrame(loop);
    if (fixed != null) return;
    draw((((now - start) / 1000) * speed / demo.cycle) % 1);
  };
  raf = requestAnimationFrame(loop);

  return {
    setPhase(ph) { fixed = ph; draw(ph); },          // freeze at a point in the cycle (0–1)
    play() { fixed = null; start = performance.now(); },
    setSpeed(s) { speed = s; },
    dispose() {
      cancelAnimationFrame(raf); ro?.disconnect();
      window.removeEventListener("pointermove", move); window.removeEventListener("pointerup", up);
      scene.traverse(o => { o.geometry?.dispose?.(); if (o.material) { o.material.map?.dispose?.(); o.material.dispose?.(); } });
      renderer.dispose(); renderer.domElement.remove();
    },
  };
}
