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
    name: "Plank", match: ["Plank", "Forearm Plank", "Front Plank", "Front Plank on Elbows", "High Plank"],
    cycle: 4.0, view: { az: 68, el: 15, dist: 3.5, target: [0, 0.25, -0.62] },
    model: "plank", modelView: { az: 62, el: 14, dist: 4.2 },
    contacts: ["elbowL", "elbowR", "handL", "handR", "toeL", "toeR"], anchor: ["elbowL", "elbowR"],
    solve: { key: "pitch", range: [55, 125], a: ["elbowL", "elbowR"], b: ["toeL", "toeR"] },
    keys: [
      { t: 0,   p: { shL: 90, shR: 90, shLa: 6, shRa: 6, elL: 90, elR: 90, footL: 80, footR: 80 } },
      { t: 0.5, p: { spine: 2.5, neck: 3, shL: 89, shR: 89, shLa: 6, shRa: 6, elL: 90, elR: 90, footL: 80, footR: 80 } },
      { t: 1,   p: { shL: 90, shR: 90, shLa: 6, shRa: 6, elL: 90, elR: 90, footL: 80, footR: 80 } },
    ],
    cues: ["Hands (or elbows) under your shoulders", "Squeeze glutes and brace your abs", "Keep hips level, no sagging or piking", "Breathe steadily and hold"],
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

DEMOS.backsquat = {
  ...DEMOS.squat, modelOnly: true, model: "backsquat", modelView: { az: 40, el: 8, dist: 4.4 }, modelSlow: 1.2,
  prop: "barbell-back", name: "Back Squat", match: ["Back Squat", "Barbell Squat", "Barbell Back Squat", "BB Squat"],
  cues: ["Bar resting across your upper back, hands just outside shoulders", "Brace your core and keep your chest up", "Sit down between your heels, knees out over your toes", "Drive up through your whole foot"],
};
DEMOS.bicepcurl = {
  ...DEMOS.squat, modelOnly: true, model: "bicepcurl", modelView: { az: 35, el: 8, dist: 4.0 }, modelSlow: 1,
  prop: "dumbbells", name: "Bicep Curl", match: ["Dumbbell Curl", "Bicep Curl", "Biceps Curl", "Dumbbell Bicep Curl", "Barbell Curl", "Kettlebell Curl", "Band Curl"],
  cues: ["Stand tall, elbows tucked at your sides", "Curl the weight up without swinging", "Squeeze at the top", "Lower slowly all the way down"],
};
DEMOS.frontraise = {
  ...DEMOS.squat, modelOnly: true, model: "frontraise", modelView: { az: 50, el: 8, dist: 4.2 }, modelSlow: 1,
  prop: "dumbbells", name: "Front Raise", match: ["Front Raise", "Dumbbell Front Raise", "Barbell Front Raise", "Plate Front Raise", "Kettlebell Front Raise", "Cable Front Raise"],
  cues: ["Stand tall, weights in front of your thighs", "Raise with straight arms to shoulder height", "Don't lean back or swing", "Lower with control"],
};
DEMOS.circlecrunch = {
  ...DEMOS.plank, modelOnly: true, model: "circlecrunch", modelView: { az: 70, el: 20, dist: 3.5 }, modelSlow: 1.2,
  name: "Circle Crunch", match: ["Circle Crunch", "Circle Crunches"],
  cues: ["Sit back on your hips, feet on the floor, arms forward", "Brace your core and lean back slightly", "Circle your upper body around, leading with your chest", "Keep the movement slow and controlled"],
};
DEMOS.bicyclecrunch = {
  ...DEMOS.plank, modelOnly: true, model: "bicyclecrunch", modelView: { az: 70, el: 20, dist: 3.5 }, modelSlow: 1.6,
  name: "Bicycle Crunch", match: ["Bicycle Crunch", "Bicycle Crunches", "Bicycle Twisting Crunch"],
  cues: ["Hands lightly by your head, shoulders off the floor", "Bring one elbow towards the opposite knee", "Extend the other leg long", "Twist from your ribs, not your neck"],
};

DEMOS.pistol = {
  ...DEMOS.squat, modelOnly: true, model: "pistol", modelView: { az: 55, el: 8, dist: 4.6 }, modelSlow: 1,
  name: "Pistol Squat", match: ["Pistol Squat", "Pistol Squats", "Single-Leg Squat", "Pistols", "Pistol Squat (Assisted)", "Assisted Pistol Squat"],
  cues: ["Stand on one leg, the other held out in front", "Reach your arms forward for balance", "Sit down slowly, heel flat, knee over toes", "Drive up through the standing foot"],
};
DEMOS.pikewalk = {
  ...DEMOS.plank, modelOnly: true, model: "pikewalk", modelView: { az: 70, el: 12, dist: 5.4 }, modelSlow: 1,
  name: "Pike Walk", match: ["Pike Walk", "Pike Walks"],
  cues: ["Start in a high plank, hands under shoulders", "Walk your feet in towards your hands, hips high", "Keep your legs as straight as you comfortably can", "Walk your feet back out to the plank"],
};

DEMOS.jumppushup = {
  ...DEMOS.plank, modelOnly: true, model: "jumppushup", modelView: { az: 62, el: 13, dist: 4.4 }, modelSlow: 1.5,
  name: "Jump Push-up", match: ["Jump Push-up", "Jump Push-ups", "Plyo Push-up", "Plyometric Push-up", "Clap Push-up", "Explosive Push-up"],
  cues: ["Start in a strong push-up position", "Lower your chest with control", "Push the floor away hard so your hands leave the ground", "Land with soft elbows and go straight into the next rep"],
};
DEMOS.kbswing = {
  ...DEMOS.squat, modelOnly: true, model: "kbswing", prop: "kettlebell", modelView: { az: 70, el: 8, dist: 4.4 }, modelSlow: 1.2,
  name: "Kettlebell Swing", match: ["Kettlebell Swing", "Kettlebell Swings", "KB Swing", "Russian Kettlebell Swing"],
  cues: ["Feet just wider than hips, bell held with both hands", "Hinge at the hips and hike the bell back between your legs", "Snap your hips forward to float the bell to chest height", "Arms stay relaxed: the hips do the work"],
};
DEMOS.boxjump = {
  ...DEMOS.squat, modelOnly: true, model: "boxjump", box: true, modelView: { az: 70, el: 10, dist: 5.4 }, modelSlow: 1,
  name: "Box Jump", match: ["Box Jump", "Box Jumps", "Jump to Box"],
  cues: ["Stand a short step from the box", "Swing your arms back and dip into a quarter squat", "Jump up and land softly on the whole foot", "Stand tall on top, then step down"],
};
DEMOS.crossjumps = {
  ...DEMOS.squat, modelOnly: true, model: "crossjumps", modelView: { az: 30, el: 10, dist: 5.2 }, modelSlow: 1.3,
  name: "Cross Jumps", match: ["Cross Jumps", "Cross Jump"],
  cues: ["Stay light on the balls of your feet", "Hop in a cross pattern: forward, back and side to side", "Keep your knees soft as you land", "Keep the rhythm quick and steady"],
};
DEMOS.sumohighpull = {
  ...DEMOS.squat, modelOnly: true, model: "sumohighpull", prop: "kettlebell", modelView: { az: 45, el: 8, dist: 4.4 }, modelSlow: 1.2,
  name: "Sumo High Pull", match: ["Sumo High Pull", "Sumo Deadlift High Pull", "Kettlebell Sumo High Pull"],
  cues: ["Wide stance, toes turned out, weight between your feet", "Drive up through your legs and hips", "Pull the weight to chest height, elbows high and wide", "Lower with control back to the start"],
};
DEMOS.ohsquat = {
  ...DEMOS.squat, modelOnly: true, model: "ohsquat", prop: "barbell", modelView: { az: 45, el: 8, dist: 4.8 }, modelSlow: 1.2,
  name: "Overhead Squat", match: ["Overhead Squat", "Barbell Overhead Squat", "Dumbbell Overhead Squat", "OHS"],
  cues: ["Wide grip, bar locked out overhead", "Keep the bar over the middle of your feet", "Sit down with your chest up and arms straight", "Stand up without the bar drifting forward"],
};
DEMOS.quicksteps = {
  ...DEMOS.squat, modelOnly: true, model: "quicksteps", follow: true, modelView: { az: 15, el: 12, dist: 4.6 }, modelSlow: 1,
  name: "Quick Steps", match: ["Quick Steps", "Fast Feet", "Agility Ladder"],
  cues: ["Stay low and on the balls of your feet", "Take short, fast steps", "Pump your arms in time with your feet", "Look ahead, not down at your feet"],
};

// Find the demo for an exercise name (library entries and workout exercises)
export function demoForName(name) {
  const n = String(name || "").toLowerCase().replace(/[^a-z ]/g, " ").replace(/\s+/g, " ").trim();
  for (const [id, d] of Object.entries(DEMOS)) {
    if (d.match.some(m => m.toLowerCase().replace(/[^a-z ]/g, " ").replace(/\s+/g, " ").trim() === n)) return id;
  }
  return null;
}
