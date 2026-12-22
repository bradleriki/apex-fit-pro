// Apex Fit 3D exercise demos. Demos with a `model` play a motion-captured clip on the
// realistic athlete in /3d (character and motion from Mixamo); the rest use the procedural
// mannequin animated between hand-set key poses. Loaded on demand.
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/examples/jsm/libs/meshopt_decoder.module.js";

// Shared across demos so the athlete downloads once per session
let athletePromise = null;
const loadAthlete = base => athletePromise ||= (() => {
  const l = new GLTFLoader(); l.setMeshoptDecoder(MeshoptDecoder);
  return l.loadAsync(base + "athlete.glb");
})().catch(e => { athletePromise = null; throw e; });
const clipCache = {};
const loadClip = (base, name) => clipCache[name] ||= fetch(base + name + ".json")
  .then(r => { if (!r.ok) throw new Error("clip " + r.status); return r.json(); })
  .then(j => THREE.AnimationClip.parse(j))
  .catch(e => { delete clipCache[name]; throw e; });

const R = Math.PI / 180;

import { DEMOS } from "./demos3d.js";
export { DEMOS, demoForName } from "./demos3d.js";

// ── Figure ───────────────────────────────────────────────────────────────────
// A stylised athlete built from shaped (lathed) limbs: skin, T-shirt, shorts and trainers.
// The skeleton (joint positions and lengths) is unchanged, so every animation still fits.
function buildMannequin() {
  const std = (color, roughness = 0.6, extra = {}) => new THREE.MeshStandardMaterial({ color, roughness, metalness: 0.02, ...extra });
  const skin = std(0xc68c69, 0.55), shirt = std(0xff5a2e, 0.7), shorts = std(0x24223c, 0.75),
        shoe = std(0xf2f0ec, 0.45), sole = std(0x2c2b36, 0.8), hair = std(0x2b1c14, 0.85), eye = std(0x1a1414, 0.3);
  const shadow = m => { m.castShadow = true; return m; };
  const J = {}, M = {};

  // Smooth radius profile [[t, r], ...] (t 0 = top of the part, 1 = bottom)
  const radiusAt = (prof, t) => {
    let i = 0; while (i < prof.length - 2 && t > prof[i + 1][0]) i++;
    const [t0, r0] = prof[i], [t1, r1] = prof[i + 1], u = Math.min(1, Math.max(0, (t - t0) / (t1 - t0 || 1)));
    return r0 + (r1 - r0) * (0.5 - 0.5 * Math.cos(Math.PI * u));
  };
  // Lathed part spanning y = yTop down to yTop - len; sx/sz flatten the round cross-section
  const shaped = (len, prof, mat, { yTop = 0, sx = 1, sz = 1, from = 0, to = 1, round = false } = {}) => {
    const pts = [], N = 18, C = 7;
    const yB = yTop - to * len, yT = yTop - from * len, rB = radiusAt(prof, to), rT = radiusAt(prof, from);
    if (round) for (let i = 0; i < C; i++) { const a = (i / C) * Math.PI / 2; pts.push(new THREE.Vector2(Math.max(0.0005, rB * Math.sin(a)), yB - rB * Math.cos(a))); }
    else pts.push(new THREE.Vector2(0.0005, yB));
    for (let i = N; i >= 0; i--) { const t = from + (to - from) * (i / N); pts.push(new THREE.Vector2(radiusAt(prof, t), yTop - t * len)); }
    if (round) for (let i = C - 1; i >= 0; i--) { const a = (i / C) * Math.PI / 2; pts.push(new THREE.Vector2(Math.max(0.0005, rT * Math.sin(a)), yT + rT * Math.cos(a))); }
    else pts.push(new THREE.Vector2(0.0005, yT));
    const m = shadow(new THREE.Mesh(new THREE.LatheGeometry(pts, 22), mat)); m.scale.set(sx, 1, sz); return m;
  };
  const blob = (sx, sy, sz, mat, x = 0, y = 0, z = 0) => { const m = shadow(new THREE.Mesh(new THREE.SphereGeometry(1, 20, 14), mat)); m.scale.set(sx, sy, sz); m.position.set(x, y, z); return m; };
  const group = (name, parent, x = 0, y = 0, z = 0) => { const g = new THREE.Group(); g.name = name; g.position.set(x, y, z); parent.add(g); J[name] = g; return g; };
  const marker = (name, parent, x, y, z, r) => { const o = new THREE.Object3D(); o.position.set(x, y, z); o.userData.r = r; parent.add(o); M[name] = o; };

  const root = new THREE.Group(); J.root = root;
  const pelvis = new THREE.Group(); root.add(pelvis);
  // Shorts: hips and glutes
  pelvis.add(blob(0.172, 0.12, 0.108, shorts, 0, -0.035, 0));
  pelvis.add(blob(0.15, 0.07, 0.085, shorts, 0, -0.11, -0.005));  // crotch, joins the two legs
  pelvis.add(blob(0.078, 0.08, 0.068, shorts, 0.062, -0.07, -0.05), blob(0.078, 0.08, 0.068, shorts, -0.062, -0.07, -0.05));

  const spine = group("spine", pelvis);
  // Torso (T-shirt): hips → waist → chest → shoulders; wider than deep
  spine.add(shaped(0.56, [[0, 0.085], [0.11, 0.15], [0.37, 0.165], [0.66, 0.13], [0.86, 0.135], [1, 0.162]], shirt, { yTop: 0.5, sx: 1.28, sz: 0.86 }));
  spine.add(blob(0.15, 0.075, 0.05, shirt, 0, 0.37, 0.07));                                                                // chest
  spine.add(blob(0.15, 0.07, 0.075, shirt, 0, 0.43, -0.03));                                                               // upper back
  const neck = group("neck", spine, 0, 0.5, 0);
  neck.add(shaped(0.1, [[0, 0.05], [1, 0.058]], skin, { yTop: 0.1 }));
  const head = shaped(0.2, [[0, 0.05], [0.15, 0.084], [0.4, 0.094], [0.65, 0.088], [0.85, 0.068], [1, 0.034]], skin, { yTop: 0.255, sz: 1.08, round: true });
  head.position.z = 0.008; neck.add(head);                              // skull + jaw
  neck.add(blob(0.016, 0.026, 0.012, skin, 0.093, 0.18, -0.005), blob(0.016, 0.026, 0.012, skin, -0.093, 0.18, -0.005)); // ears
  const nose = shadow(new THREE.Mesh(new THREE.ConeGeometry(0.016, 0.04, 10), skin)); nose.rotation.x = Math.PI / 2; nose.position.set(0, 0.165, 0.11); neck.add(nose);
  neck.add(blob(0.012, 0.01, 0.007, eye, 0.034, 0.19, 0.1), blob(0.012, 0.01, 0.007, eye, -0.034, 0.19, 0.1));   // eyes
  neck.add(blob(0.1, 0.082, 0.11, hair, 0, 0.245, -0.012));          // hair

  for (const [s, x] of [["L", 1], ["R", -1]]) {
    // Arm: shoulder (sleeve), biceps tapering to the elbow, forearm, hand with thumb
    const sh = group("sh" + s, spine, 0.2 * x, 0.44, 0);
    sh.add(blob(0.077, 0.07, 0.072, shirt, 0.008 * x, -0.005, 0));
    sh.add(shaped(0.29, [[0, 0.064], [0.32, 0.062], [0.62, 0.052], [1, 0.043]], skin, { sz: 0.92, round: true }));
    sh.add(shaped(0.29, [[0, 0.075], [0.3, 0.071], [1, 0.06]], shirt, { sz: 0.95, to: 0.36 }));     // sleeve
    const el = group("el" + s, sh, 0, -0.29, 0);
    el.add(shaped(0.26, [[0, 0.043], [0.28, 0.049], [1, 0.032]], skin, { sx: 1.1, sz: 0.88, round: true }));
    el.add(blob(0.037, 0.056, 0.022, skin, 0, -0.302, 0.004));                                               // palm + fingers
    const thumb = shadow(new THREE.Mesh(new THREE.CapsuleGeometry(0.011, 0.03, 4, 8), skin)); thumb.position.set(-0.024 * x, -0.285, 0.016); thumb.rotation.z = 0.5 * x; el.add(thumb);
    marker("elbow" + s, el, 0, 0, 0, 0.045); marker("hand" + s, el, 0, -0.31, 0, 0.03);

    // Leg: shorts over the thigh, knee, calf tapering to the ankle, trainer
    const hip = group("hip" + s, pelvis, 0.095 * x, -0.04, 0);
    hip.add(shaped(0.44, [[0, 0.04], [0.07, 0.1], [0.3, 0.096], [0.75, 0.073], [1, 0.058]], skin, { sz: 0.95, round: true }));
    hip.add(shaped(0.44, [[0, 0.04], [0.07, 0.112], [0.5, 0.104]], shorts, { to: 0.5 }));                                // shorts leg
    const kn = group("kn" + s, hip, 0, -0.44, 0);
    kn.add(shaped(0.43, [[0, 0.056], [0.24, 0.068], [0.7, 0.045], [1, 0.037]], skin, { sz: 0.95, round: true }));
    kn.add(shaped(0.43, [[0, 0.044], [1, 0.041]], std(0xf2f0ec, 0.8), { from: 0.84, to: 1 }));          // sock
    const ankle = group("foot" + s, kn, 0, -0.43, 0);
    const upper = shadow(new THREE.Mesh(new THREE.CapsuleGeometry(0.044, 0.17, 6, 14), shoe)); upper.rotation.x = Math.PI / 2; upper.scale.set(1, 1, 0.82); upper.position.set(0, -0.045, 0.065); ankle.add(upper);
    const sole_ = shadow(new THREE.Mesh(new THREE.CapsuleGeometry(0.047, 0.18, 6, 14), sole)); sole_.rotation.x = Math.PI / 2; sole_.scale.set(1.02, 1, 0.35); sole_.position.set(0, -0.078, 0.065); ankle.add(sole_);
    marker("heel" + s, ankle, 0, -0.06, -0.035, 0.035); marker("toe" + s, ankle, 0, -0.06, 0.165, 0.035);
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

// Gym equipment that follows the athlete's hands (the motion clips have no props).
// Placed in world space each frame from the hand and knuckle bones, so it fits any scale.
function makeProps(kind, bones) {
  const metal = new THREE.MeshStandardMaterial({ color: 0xb9bcc6, roughness: 0.35, metalness: 0.8 });
  const plate = new THREE.MeshStandardMaterial({ color: 0x1d1c26, roughness: 0.6, metalness: 0.2 });
  const accent = new THREE.MeshStandardMaterial({ color: 0xff5a2e, roughness: 0.5, metalness: 0.1 });
  const cyl = (r, len, mat) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, len, 24), mat); m.castShadow = true; return m; };
  const group = new THREE.Group();
  const v = () => new THREE.Vector3();
  const pos = (n, out) => bones["mixamorig" + n].getWorldPosition(out);
  const tmp = { h: v(), m: v(), i: v(), p: v() };
  const grip = (side, out, axis) => {
    pos(side + "Hand", tmp.h); pos(side + "HandMiddle1", tmp.m); pos(side + "HandIndex1", tmp.i); pos(side + "HandPinky1", tmp.p);
    out.copy(tmp.h).lerp(tmp.m, 0.8);
    axis?.subVectors(tmp.i, tmp.p).normalize();
    return out;
  };
  const up = new THREE.Vector3(0, 1, 0);
  if (kind === "dumbbells") {
    const make = () => { const d = new THREE.Group(); d.add(cyl(0.016, 0.16, metal));
      for (const y of [-0.075, 0.075]) { const p = cyl(0.05, 0.035, plate); p.position.y = y; d.add(p); const a = cyl(0.051, 0.006, accent); a.position.y = y * 1.26; d.add(a); }
      group.add(d); return d; };
    const L = make(), Rr = make(), g = v(), ax = v();
    return { group, update() {
      for (const [side, d] of [["Left", L], ["Right", Rr]]) { grip(side, g, ax); d.position.copy(g); d.quaternion.setFromUnitVectors(up, ax); }
    } };
  }
  if (kind === "kettlebell") {
    const kb = new THREE.Group();
    const iron = new THREE.MeshStandardMaterial({ color: 0x2a2933, roughness: 0.55, metalness: 0.45 });
    const bell = new THREE.Mesh(new THREE.SphereGeometry(0.105, 28, 20), iron); bell.castShadow = true; bell.scale.y = 0.92; kb.add(bell);
    const handle = new THREE.Mesh(new THREE.TorusGeometry(0.07, 0.014, 12, 32, Math.PI), iron); handle.castShadow = true; handle.position.y = -0.1; handle.rotation.z = Math.PI; kb.add(handle);
    const band = cyl(0.106, 0.02, accent); kb.add(band);
    group.add(kb);
    const a = v(), b = v(), el = v(), er = v(), dir = v(), down = new THREE.Vector3(0, -1, 0);
    return { group, update() {
      grip("Left", a); grip("Right", b); pos("LeftForeArm", el); pos("RightForeArm", er);
      const mid = a.add(b).multiplyScalar(0.5);
      dir.copy(mid).sub(el.add(er).multiplyScalar(0.5)).normalize();   // along the forearms, away from the elbows
      kb.position.copy(mid).addScaledVector(dir, 0.17);
      kb.quaternion.setFromUnitVectors(down, dir);
    } };
  }
  // barbell across both hands ("barbell-back": resting on the upper back)
  const onBack = kind === "barbell-back";
  const bar = new THREE.Group(); bar.add(cyl(0.014, 1.9, metal));
  for (const s of [-1, 1]) {
    for (const [y, r, t] of [[0.63, 0.18, 0.05], [0.69, 0.15, 0.04]]) { const p = cyl(r, t, plate); p.position.y = s * y; bar.add(p); }
    const col = cyl(0.03, 0.03, accent); col.position.y = s * 0.735; bar.add(col);
  }
  group.add(bar);
  const a = v(), b = v(), dir = v(), sl = v(), sr = v(), nk = v(), back = v();
  return { group, update() {
    grip("Left", a); grip("Right", b);
    bar.position.copy(a).add(b).multiplyScalar(0.5);
    if (onBack) {
      // rest the bar on the upper back: level with the base of the neck, just behind it
      pos("LeftShoulder", sl); pos("RightShoulder", sr); pos("Neck", nk);
      back.subVectors(sr, sl).cross(up).normalize();
      if (back.dot(v().subVectors(bar.position, nk)) > 0) back.negate();
      bar.position.set(nk.x - back.x * 0.07, nk.y + 0.02, nk.z - back.z * 0.07);
    }
    dir.subVectors(b, a).normalize(); bar.quaternion.setFromUnitVectors(up, dir);
  } };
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
  key.shadow.mapSize.set(1024, 1024); Object.assign(key.shadow.camera, { left: -2, right: 2, top: 2, bottom: -2, near: 0.5, far: 12 }); key.shadow.radius = 6; key.shadow.bias = -0.0004; key.shadow.normalBias = 0.025;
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
  const view = { ...demo.view, ...(opts.view || {}) };
  if (opts.view?.target) target.set(...opts.view.target);
  let az = view.az * R, el = view.el * R, dist = view.dist;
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

  let raf = 0, start = performance.now(), fixed = null, speed = 1, disposed = false;
  // Motion-captured athlete (if this demo has one); the mannequin shows until it is ready
  let mocap = null;   // { mixer, clip }
  const draw = phase => {
    if (mocap) {
      mocap.mixer.setTime(phase * mocap.clip.duration);
      if (mocap.props) { mocap.props.group.parent.updateMatrixWorld(true); mocap.props.update(); }
      if (mocap.follow) {   // travelling moves: keep the athlete centred, floor stays put
        mocap.follow.holder.updateMatrixWorld(true); mocap.follow.hips.getWorldPosition(mocap.follow.p);
        target.x = mocap.follow.p.x; target.z = mocap.follow.p.z; placeCamera();
        key.position.set(target.x + 2.2, 4, target.z + 2.6); key.target.position.set(target.x, 0, target.z); key.target.updateMatrixWorld();
      }
    }
    else pose(rig, demo, phase, anchor0);
    renderer.render(scene, camera);
  };
  const cycle = () => mocap ? mocap.clip.duration * (demo.modelSlow || 1.4) : demo.cycle;
  const loop = now => {
    raf = requestAnimationFrame(loop);
    if (fixed != null) return;
    draw((((now - start) / 1000) * speed / cycle()) % 1);
  };
  raf = requestAnimationFrame(loop);

  if (demo.modelOnly) rig.J.root.visible = false;
  const showNote = text => { const d = document.createElement("div"); d.textContent = text;
    d.style.cssText = "position:absolute;left:0;right:0;top:45%;text-align:center;font:600 13px sans-serif;color:#b9b4d6;pointer-events:none";
    if (getComputedStyle(container).position === "static") container.style.position = "relative";
    container.appendChild(d); return d; };
  const loadingNote = demo.modelOnly ? showNote("Loading 3D demo…") : null;
  if (demo.model && opts.models !== false) {
    const base = opts.modelBase || "/3d/";
    Promise.all([loadAthlete(base), loadClip(base, demo.model)]).then(([gltf, clip]) => {
      if (disposed) return;
      const obj = gltf.scene.clone(true);
      // clone() keeps skinned meshes bound to the original skeleton; rebind to the copy
      const bones = {}; obj.traverse(o => { if (o.isBone) bones[o.name] = o; });
      obj.traverse(o => {
        if (!o.isSkinnedMesh) return;
        o.castShadow = true; o.frustumCulled = false;
        const sk = o.skeleton; o.bind(new THREE.Skeleton(sk.bones.map(b => bones[b.name]), sk.boneInverses), o.bindMatrix);
      });
      // scale to a 1.75 m person, measured head-top to foot in the rest pose
      obj.updateMatrixWorld(true);
      const yOf = n => bones[n] ? bones[n].getWorldPosition(new THREE.Vector3()).y : null;
      const top = yOf("mixamorigHeadTop_End"), foot = Math.min(yOf("mixamorigLeftToeBase") ?? Infinity, yOf("mixamorigRightToeBase") ?? Infinity);
      const holder = new THREE.Group(); holder.add(obj); scene.add(holder);
      if (top != null && isFinite(foot) && top - foot > 0.1) obj.scale.multiplyScalar(1.75 / (top - foot + 0.03));
      const mixer = new THREE.AnimationMixer(obj); mixer.clipAction(clip).play();
      // ground the lowest point over the cycle and centre the space the whole movement uses
      let minY = Infinity, maxY = -Infinity; const box = new THREE.Box3(), all = new THREE.Box3();
      for (let i = 0; i < 12; i++) { mixer.setTime(i / 12 * clip.duration); obj.updateMatrixWorld(true); box.setFromObject(obj, true); all.union(box); minY = Math.min(minY, box.min.y); maxY = Math.max(maxY, box.max.y); }
      const c = all.getCenter(new THREE.Vector3());
      holder.position.set(-c.x, -minY, -c.z);
      // aim at the middle of the whole movement's height range (e.g. a burpee's plank and jump)
      if (!opts.view?.target) target.set(0, Math.max(0.25, (maxY - minY) * 0.47), 0);
      if (demo.modelView && !opts.view) { az = demo.modelView.az * R; el = demo.modelView.el * R; dist = demo.modelView.dist; }
      placeCamera();
      rig.J.root.visible = false;
      holder.updateMatrixWorld(true);
      if (demo.box) {
        // a plyo box where the feet come to rest above the floor (lowest raised stance in the clip)
        const tl = new THREE.Vector3(), tr = new THREE.Vector3(); let best = null;
        for (let i = 0; i < 60; i++) {
          mixer.setTime(i / 60 * clip.duration); holder.updateMatrixWorld(true);
          bones.mixamorigLeftToeBase.getWorldPosition(tl); bones.mixamorigRightToeBase.getWorldPosition(tr);
          const y = Math.max(tl.y, tr.y), lo = Math.min(tl.y, tr.y);
          if (lo > 0.2 && Math.abs(tl.y - tr.y) < 0.05 && (!best || y < best.y)) best = { y, x: (tl.x + tr.x) / 2, z: (tl.z + tr.z) / 2 };
        }
        if (best) {
          const h = best.y - 0.035;
          const box = new THREE.Mesh(new THREE.BoxGeometry(0.62, h, 0.52), new THREE.MeshStandardMaterial({ color: 0x3a2f5c, roughness: 0.7 }));
          box.position.set(best.x, h / 2, best.z); box.castShadow = true; box.receiveShadow = true; scene.add(box);
          const edge = new THREE.LineSegments(new THREE.EdgesGeometry(box.geometry), new THREE.LineBasicMaterial({ color: 0xff5a2e }));
          box.add(edge);
        }
      }
      const props = demo.prop ? makeProps(demo.prop, bones) : null;
      if (props) scene.add(props.group);
      const follow = demo.follow ? { holder, hips: bones.mixamorigHips, p: new THREE.Vector3() } : null;
      if (follow) { floor.scale.setScalar(3.2); floor.material.opacity = 0.45; shadowCatcher.scale.setScalar(3.2); }
      mocap = { mixer, clip, props, follow }; loadingNote?.remove();
      if (fixed != null) draw(fixed);
      opts.onModel?.(true);
    }).catch(err => {
      console.warn("3D model unavailable", err); opts.onModel?.(false);
      if (loadingNote) loadingNote.textContent = "Couldn't load this 3D demo. Check your connection.";
    });
  }

  return {
    setPhase(ph) { fixed = ph; draw(ph); },          // freeze at a point in the cycle (0–1)
    play() { fixed = null; start = performance.now(); },
    setSpeed(s) { speed = s; },
    get usingModel() { return !!mocap; },
    dispose() {
      disposed = true; cancelAnimationFrame(raf); loadingNote?.remove(); ro?.disconnect();
      window.removeEventListener("pointermove", move); window.removeEventListener("pointerup", up);
      scene.traverse(o => { o.geometry?.dispose?.(); if (o.material) { o.material.map?.dispose?.(); o.material.dispose?.(); } });
      renderer.dispose(); renderer.domElement.remove();
    },
  };
}
