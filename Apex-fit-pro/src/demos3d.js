// Apex Fit 3D exercise demos: key poses and form cues (no three.js here, so the app can check
// which exercises have a demo without loading the 3D engine). Played by mannequin3d.js.
// ── Exercise definitions ─────────────────────────────────────────────────────
// Angles in degrees. Keys (missing = 0):
//   spine (lean forward +), neck (chin down +)
//   shL/shR flexion (arm forward/up +), shLa/shRa abduction (out to the side +), elL/elR elbow flexion
//   hipL/hipR flexion (thigh forward +, back −), hipLa/hipRa abduction, knL/knR knee flexion
//   footL/footR: world pitch of the foot (0 flat, + heel up / on toes)
//   pitch: whole-body pitch (90 = lying face down), hop: metres off the ground
// `solve` adjusts one key per frame so contact point groups `a` and `b` sit at the same height.
// `contacts` are pinned to the floor; `anchor` points keep their floor position (no sliding).
export const DEMOS = {
  squat: {
    name: "Bodyweight Squat", match: ["Squat", "Squats", "Bodyweight Squat", "Air Squat"],
    cycle: 3.2, view: { az: 50, el: 10, dist: 4.3, target: [0, 0.82, 0] },
    model: "squat", modelView: { az: 40, el: 8, dist: 4.4 },
    contacts: ["heelL", "toeL", "heelR", "toeR"], anchor: ["heelL", "heelR", "toeL", "toeR"],
    keys: [
      { t: 0,    p: { spine: 3, shLa: 9, shRa: 9, elL: 8, elR: 8 } },
      { t: 0.42, p: { spine: 34, neck: -20, shL: 88, shR: 88, shLa: 6, shRa: 6, elL: 6, elR: 6, hipL: 102, hipR: 102, hipLa: 11, hipRa: 11, knL: 104, knR: 104 } },
      { t: 0.55, p: { spine: 34, neck: -20, shL: 88, shR: 88, shLa: 6, shRa: 6, elL: 6, elR: 6, hipL: 102, hipR: 102, hipLa: 11, hipRa: 11, knL: 104, knR: 104 } },
      { t: 0.95, p: { spine: 3, shLa: 9, shRa: 9, elL: 8, elR: 8 } },
      { t: 1,    p: { spine: 3, shLa: 9, shRa: 9, elL: 8, elR: 8 } },
    ],
    cues: ["Feet about shoulder-width, toes slightly out", "Sit your hips back and down, chest up", "Knees track over your toes", "Drive through your whole foot to stand"],
  },
  lunge: {
    name: "Static Lunge", match: ["Lunge", "Lunges", "Forward Lunge", "Static Lunge", "Split Squat"],
    cycle: 3.0, view: { az: 78, el: 9, dist: 4.4, target: [0, 0.82, -0.2] },
    contacts: ["heelL", "toeL", "toeR"], anchor: ["heelL", "toeL"],
    solve: { key: "hipR", range: [-60, 40], a: ["toeR"], b: ["heelL", "toeL"] },
    keys: [
      { t: 0,    p: { spine: 2, shLa: 10, shRa: 10, elL: 12, elR: 12, hipL: 32, knL: 14, knR: 22, footR: 40 } },
      { t: 0.45, p: { spine: 4, shLa: 10, shRa: 10, elL: 12, elR: 12, hipL: 84, knL: 88, knR: 86, footR: 58 } },
      { t: 0.55, p: { spine: 4, shLa: 10, shRa: 10, elL: 12, elR: 12, hipL: 84, knL: 88, knR: 86, footR: 58 } },
      { t: 1,    p: { spine: 2, shLa: 10, shRa: 10, elL: 12, elR: 12, hipL: 32, knL: 14, knR: 22, footR: 40 } },
    ],
    cues: ["Long stance, front foot flat", "Lower straight down until both knees are about 90°", "Front knee stays over the ankle", "Push through the front heel to rise"],
  },
  pushup: {
    name: "Push-up", match: ["Push-up", "Push-ups", "Pushup", "Push Up"],
    cycle: 2.6, view: { az: 70, el: 14, dist: 3.6, target: [0, 0.32, -0.62] },
    model: "pushup", modelView: { az: 62, el: 13, dist: 4.4 },   // motion-captured clip in /3d (falls back to the hand-set keys below)
    contacts: ["handL", "handR", "toeL", "toeR"], anchor: ["handL", "handR"],
    solve: { key: "pitch", range: [55, 125], a: ["handL", "handR"], b: ["toeL", "toeR"] },
    keys: [
      { t: 0,    p: { shL: 84, shR: 84, shLa: 12, shRa: 12, footL: 78, footR: 78 } },
      { t: 0.45, p: { shL: 28, shR: 28, shLa: 34, shRa: 34, elL: 98, elR: 98, footL: 80, footR: 80 } },
      { t: 0.55, p: { shL: 28, shR: 28, shLa: 34, shRa: 34, elL: 98, elR: 98, footL: 80, footR: 80 } },
      { t: 1,    p: { shL: 84, shR: 84, shLa: 12, shRa: 12, footL: 78, footR: 78 } },
    ],
    cues: ["Hands just wider than shoulders", "Body in one straight line, head to heels", "Lower your chest towards the floor, elbows at about 45°", "Press the floor away to the top"],
  },
  plank: {
    name: "Forearm Plank", match: ["Plank", "Forearm Plank", "Front Plank", "Front Plank on Elbows"],
    cycle: 4.0, view: { az: 68, el: 15, dist: 3.5, target: [0, 0.25, -0.62] },
    contacts: ["elbowL", "elbowR", "handL", "handR", "toeL", "toeR"], anchor: ["elbowL", "elbowR"],
    solve: { key: "pitch", range: [55, 125], a: ["elbowL", "elbowR"], b: ["toeL", "toeR"] },
    keys: [
      { t: 0,   p: { shL: 90, shR: 90, shLa: 6, shRa: 6, elL: 90, elR: 90, footL: 80, footR: 80 } },
      { t: 0.5, p: { spine: 2.5, neck: 3, shL: 89, shR: 89, shLa: 6, shRa: 6, elL: 90, elR: 90, footL: 80, footR: 80 } },
      { t: 1,   p: { shL: 90, shR: 90, shLa: 6, shRa: 6, elL: 90, elR: 90, footL: 80, footR: 80 } },
    ],
    cues: ["Elbows under shoulders, forearms flat", "Squeeze glutes and brace your abs", "Keep hips level, no sagging or piking", "Breathe steadily and hold"],
  },
  jumpingjack: {
    name: "Jumping Jack", match: ["Jumping Jack", "Jumping Jacks", "Star Jump"],
    cycle: 1.3, view: { az: 18, el: 6, dist: 5.0, target: [0, 1.0, 0] },
    model: "jumpingjack", modelView: { az: 18, el: 6, dist: 5.2 }, modelSlow: 1.6,
    contacts: ["heelL", "toeL", "heelR", "toeR"], anchor: ["heelL", "heelR", "toeL", "toeR"],
    keys: [
      { t: 0,    p: { shLa: 8, shRa: 8, elL: 6, elR: 6 } },
      { t: 0.25, p: { shLa: 90, shRa: 90, elL: 8, elR: 8, hipLa: 10, hipRa: 10, knL: 8, knR: 8, footL: 18, footR: 18, hop: 0.11 } },
      { t: 0.5,  p: { shLa: 168, shRa: 168, elL: 12, elR: 12, hipLa: 19, hipRa: 19, knL: 6, knR: 6 } },
      { t: 0.75, p: { shLa: 90, shRa: 90, elL: 8, elR: 8, hipLa: 10, hipRa: 10, knL: 8, knR: 8, footL: 18, footR: 18, hop: 0.11 } },
      { t: 1,    p: { shLa: 8, shRa: 8, elL: 6, elR: 6 } },
    ],
    cues: ["Start tall, feet together", "Jump feet out as arms sweep overhead", "Land softly on the balls of your feet", "Keep a steady rhythm"],
  },
};

// Motion-capture-only demos: the mannequin fields are borrowed (never shown; `modelOnly`)
DEMOS.burpee = {
  ...DEMOS.squat, modelOnly: true, model: "burpee", modelView: { az: 62, el: 12, dist: 5.0 }, modelSlow: 1.2,
  name: "Burpee", match: ["Burpee", "Burpees", "Squat Thrust Burpee", "No-Jump Burpee"],
  cues: ["Squat down and place your hands on the floor", "Jump or step your feet back into a plank", "Bring your feet back under your hips", "Stand and jump, arms overhead"],
};
DEMOS.situp = {
  ...DEMOS.plank, modelOnly: true, model: "situp", modelView: { az: 70, el: 20, dist: 3.5 }, modelSlow: 1.2,
  name: "Sit-up", match: ["Sit-Up", "Sit-Ups", "Situp", "Situps", "Floor Sit-Up"],
  cues: ["Lie back, knees bent, feet flat", "Brace your core before you lift", "Curl up through your spine, not by pulling your neck", "Lower back down with control"],
};

// Find the demo for an exercise name (library entries and workout exercises)
export function demoForName(name) {
  const n = String(name || "").toLowerCase().replace(/[^a-z ]/g, " ").replace(/\s+/g, " ").trim();
  for (const [id, d] of Object.entries(DEMOS)) {
    if (d.match.some(m => m.toLowerCase().replace(/[^a-z ]/g, " ").replace(/\s+/g, " ").trim() === n)) return id;
  }
  return null;
}
