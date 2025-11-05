/* Couple Pose Generator - Single-file module */

// ---------- Utilities ----------
const TAU = Math.PI * 2;
const DEG = Math.PI / 180;

function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }
function lerp(a, b, t) { return a + (b - a) * t; }

function vec(x = 0, y = 0) { return { x, y }; }
function add(a, b) { return { x: a.x + b.x, y: a.y + b.y }; }
function sub(a, b) { return { x: a.x - b.x, y: a.y - b.y }; }
function mul(a, s) { return { x: a.x * s, y: a.y * s }; }
function len(a) { return Math.hypot(a.x, a.y); }
function norm(a) { const l = len(a) || 1; return { x: a.x / l, y: a.y / l }; }
function rot(v, angle) {
  const c = Math.cos(angle), s = Math.sin(angle);
  return { x: v.x * c - v.y * s, y: v.x * s + v.y * c };
}
function perp(v) { return { x: -v.y, y: v.x }; }

// ---------- RNG (seedable) ----------
// xmur3 string hash to 32-bit seed
function xmur3(str) {
  let h = 1779033703 ^ str.length;
  for (let i = 0; i < str.length; i++) {
    h = Math.imul(h ^ str.charCodeAt(i), 3432918353);
    h = (h << 13) | (h >>> 19);
  }
  return function() {
    h = Math.imul(h ^ (h >>> 16), 2246822507);
    h = Math.imul(h ^ (h >>> 13), 3266489909);
    h ^= h >>> 16;
    return h >>> 0;
  };
}

// Mulberry32 PRNG
function mulberry32(a) {
  return function() {
    let t = (a += 0x6D2B79F5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function createRng(seedStr) {
  const seed = xmur3(seedStr)();
  const rand = mulberry32(seed);
  const rng = {
    next: () => rand(),
    range: (min, max) => min + (max - min) * rand(),
    int: (min, max) => Math.floor(min + (max - min + 1) * rand()),
    choose: (arr) => arr[Math.floor(rand() * arr.length)] || null,
    shuffle: (arr) => {
      const a = arr.slice();
      for (let i = a.length - 1; i > 0; i--) {
        const j = Math.floor(rand() * (i + 1));
        [a[i], a[j]] = [a[j], a[i]];
      }
      return a;
    },
  };
  return rng;
}

function friendlyRandomSeed() {
  const words = [
    "cozy","amber","mint","coral","mellow","silver","crisp","velvet","sunny","maple",
    "lilac","bliss","ember","bloom","storm","pearl","cosmic","raven","aqua","terra"
  ];
  const t = Date.now();
  const rnd = Math.floor(Math.random() * 1000);
  return `${words[t % words.length]}-${words[(t >> 3) % words.length]}-${rnd}`;
}

// ---------- Pose Schema ----------
const JOINTS = [
  "head","neck","shoulderL","elbowL","wristL","shoulderR","elbowR","wristR",
  "spine","hipL","kneeL","ankleL","hipR","kneeR","ankleR","pelvis"
];
const BONES = [
  ["head","neck"],
  ["neck","shoulderL"],["shoulderL","elbowL"],["elbowL","wristL"],
  ["neck","shoulderR"],["shoulderR","elbowR"],["elbowR","wristR"],
  ["neck","spine"],["spine","hipL"],["spine","hipR"],
  ["hipL","kneeL"],["kneeL","ankleL"],
  ["hipR","kneeR"],["kneeR","ankleR"],
  ["shoulderL","shoulderR"],["hipL","hipR"],
];

function proportionsForHeight(h) {
  return {
    headRadius: h * 0.06,
    neckLen: h * 0.05,
    torsoLen: h * 0.34,
    shoulderHalf: h * 0.09,
    hipHalf: h * 0.07,
    upperArm: h * 0.175,
    forearm: h * 0.16,
    thigh: h * 0.245,
    shin: h * 0.235,
  };
}

function solveTwoBoneIK(start, target, len1, len2, preferredBendDir) {
  // preferredBendDir: direction vector that elbow/knee should bend toward (unit-ish)
  const toTarget = sub(target, start);
  const d = len(toTarget);
  const maxReach = len1 + len2;
  const dir = d < 1e-5 ? { x: 1, y: 0 } : mul(toTarget, 1 / d);
  const clampedTarget = d > maxReach ? add(start, mul(dir, maxReach)) : target;
  const dc = Math.min(maxReach, d);
  const a = (len1 * len1 - len2 * len2 + dc * dc) / (2 * dc);
  const h2 = Math.max(0, len1 * len1 - a * a);
  const h = Math.sqrt(h2);
  const base = add(start, mul(dir, a));
  const perpDir = perp(dir);
  const sign = (preferredBendDir.x * perpDir.x + preferredBendDir.y * perpDir.y) >= 0 ? 1 : -1;
  const elbow = add(base, mul(perpDir, h * sign));
  return { elbow, wrist: clampedTarget };
}

function buildSkeleton(params) {
  const { pelvis, facingAngle, height, wristTargets, ankleTargets, elbowHints, kneeHints, headTilt = 0, torsoLean = 0 } = params;
  const p = proportionsForHeight(height);

  // Torso and anchors
  const forward = rot({ x: 0, y: -1 }, facingAngle);
  const leftDir = rot({ x: -1, y: 0 }, facingAngle);
  const rightDir = rot({ x: 1, y: 0 }, facingAngle);

  const shoulderCenter = add(pelvis, add(mul(forward, -p.hipHalf * 0.1), mul({ x: 0, y: -1 }, p.torsoLen)));
  const neck = add(shoulderCenter, mul({ x: 0, y: -1 }, p.neckLen));
  const head = add(neck, mul(rot({ x: 0, y: -p.headRadius * 1.2 }, headTilt), 1));
  const shoulderL = add(shoulderCenter, mul(leftDir, p.shoulderHalf));
  const shoulderR = add(shoulderCenter, mul(rightDir, p.shoulderHalf));
  const hipL = add(pelvis, mul(leftDir, p.hipHalf));
  const hipR = add(pelvis, mul(rightDir, p.hipHalf));
  const spine = add(shoulderCenter, mul({ x: 0, y: 1 }, p.torsoLen * 0.55));

  // Arms IK
  const armL = solveTwoBoneIK(shoulderL, wristTargets.L, p.upperArm, p.forearm, elbowHints.L || leftDir);
  const armR = solveTwoBoneIK(shoulderR, wristTargets.R, p.upperArm, p.forearm, elbowHints.R || rightDir);

  // Legs IK
  const legL = solveTwoBoneIK(hipL, ankleTargets.L, p.thigh, p.shin, kneeHints.L || forward);
  const legR = solveTwoBoneIK(hipR, ankleTargets.R, p.thigh, p.shin, kneeHints.R || forward);

  const joints = {
    head, neck,
    shoulderL, elbowL: armL.elbow, wristL: armL.wrist,
    shoulderR, elbowR: armR.elbow, wristR: armR.wrist,
    spine, hipL, kneeL: legL.elbow, ankleL: legL.wrist,
    hipR, kneeR: legR.elbow, ankleR: legR.wrist,
    pelvis,
  };
  return { joints, proportions: p };
}

// ---------- Category Generators ----------
const CATEGORY_DEFS = [
  { id: "random", label: "Random" },
  { id: "hold_hands", label: "Hold Hands" },
  { id: "hug", label: "Hug" },
  { id: "walk", label: "Walk Side-by-Side" },
  { id: "dance", label: "Dance" },
  { id: "piggyback", label: "Piggyback" },
  { id: "lift", label: "Lift" },
  { id: "sitting", label: "Sitting Cuddle" },
  { id: "selfie", label: "Selfie" },
  { id: "back_to_back", label: "Back-to-Back" },
];

function pairLayout(rng, opts) {
  const { closeness, heightA, heightB, facingMode, groundY } = opts;
  const minD = 60, maxD = 240;
  const d = lerp(minD, maxD, 1 - closeness); // higher closeness -> smaller distance
  const centerX = 0;
  const pelvisAX = centerX - d / 2;
  const pelvisBX = centerX + d / 2;

  // Pelvis Y based on legs
  const thighA = proportionsForHeight(heightA).thigh;
  const shinA = proportionsForHeight(heightA).shin;
  const thighB = proportionsForHeight(heightB).thigh;
  const shinB = proportionsForHeight(heightB).shin;
  const pelvisAY = groundY - (thighA + shinA - 6);
  const pelvisBY = groundY - (thighB + shinB - 6);

  let facingA = 0, facingB = 0; // 0 = facing up (-y), we will rotate in render anyway
  if (facingMode === "toward") { facingA = -Math.PI / 2; facingB = Math.PI / 2; }
  if (facingMode === "same") { facingA = 0; facingB = 0; }
  if (facingMode === "away") { facingA = Math.PI; facingB = Math.PI; }

  return {
    pelvisA: vec(pelvisAX, pelvisAY),
    pelvisB: vec(pelvisBX, pelvisBY),
    facingA, facingB,
  };
}

function jitter(rng, amount) { return rng.range(-amount, amount); }

function genHoldHands(rng, opts) {
  const { closeness, heightA, heightB, groundY } = opts;
  const layout = pairLayout(rng, { closeness, heightA, heightB, facingMode: "same", groundY });
  const pA = proportionsForHeight(heightA);
  const pB = proportionsForHeight(heightB);

  const midY = Math.min(layout.pelvisA.y - pA.torsoLen * 0.4, layout.pelvisB.y - pB.torsoLen * 0.4) + jitter(rng, 6);
  const midX = (layout.pelvisA.x + layout.pelvisB.x) / 2 + jitter(rng, 8);

  const wristA_R = vec(midX - 6 + jitter(rng, 6), midY + jitter(rng, 6));
  const wristB_L = vec(midX + 6 + jitter(rng, 6), midY + jitter(rng, 6));

  const step = 10 + rng.range(0, 12);
  const ankleA = { L: vec(layout.pelvisA.x - step, groundY), R: vec(layout.pelvisA.x + step, groundY) };
  const ankleB = { L: vec(layout.pelvisB.x - step, groundY), R: vec(layout.pelvisB.x + step, groundY) };

  const wristTargetsA = { L: vec(layout.pelvisA.x - pA.shoulderHalf * 0.2 + jitter(rng, 10), layout.pelvisA.y - pA.torsoLen * 0.2 + jitter(rng, 10)), R: wristA_R };
  const wristTargetsB = { L: wristB_L, R: vec(layout.pelvisB.x + pB.shoulderHalf * 0.2 + jitter(rng, 10), layout.pelvisB.y - pB.torsoLen * 0.2 + jitter(rng, 10)) };

  return {
    A: {
      pelvis: layout.pelvisA,
      facingAngle: layout.facingA,
      height: heightA,
      wristTargets: wristTargetsA,
      ankleTargets: ankleA,
      elbowHints: { L: vec(-1, 0), R: vec(1, 0) },
      kneeHints: { L: vec(0, -1), R: vec(0, -1) },
      headTilt: jitter(rng, 0.1),
    },
    B: {
      pelvis: layout.pelvisB,
      facingAngle: layout.facingB,
      height: heightB,
      wristTargets: wristTargetsB,
      ankleTargets: ankleB,
      elbowHints: { L: vec(-1, 0), R: vec(1, 0) },
      kneeHints: { L: vec(0, -1), R: vec(0, -1) },
      headTilt: jitter(rng, 0.1),
    },
    prompt: "Two people holding hands side-by-side, relaxed arms, gentle posture",
  };
}

function genHug(rng, opts) {
  const { closeness, heightA, heightB, groundY } = opts;
  const layout = pairLayout(rng, { closeness: Math.max(0.8, closeness), heightA, heightB, facingMode: "toward", groundY });
  const pA = proportionsForHeight(heightA);
  const pB = proportionsForHeight(heightB);
  const midX = (layout.pelvisA.x + layout.pelvisB.x) / 2;
  const chestYA = layout.pelvisA.y - pA.torsoLen * 0.6;
  const chestYB = layout.pelvisB.y - pB.torsoLen * 0.6;

  // Wrap arms around each other's back
  const aroundOffsetX = 20 + rng.range(-6, 6);
  const aroundOffsetY = -10 + rng.range(-6, 6);
  const wristA_L = vec(layout.pelvisB.x - aroundOffsetX, chestYB + aroundOffsetY);
  const wristA_R = vec(layout.pelvisB.x + aroundOffsetX * 0.3, chestYB + aroundOffsetY - 4);
  const wristB_L = vec(layout.pelvisA.x - aroundOffsetX * 0.3, chestYA + aroundOffsetY - 4);
  const wristB_R = vec(layout.pelvisA.x + aroundOffsetX, chestYA + aroundOffsetY);

  const ankleA = { L: vec(layout.pelvisA.x - 8, groundY), R: vec(layout.pelvisA.x + 8, groundY) };
  const ankleB = { L: vec(layout.pelvisB.x - 8, groundY), R: vec(layout.pelvisB.x + 8, groundY) };

  return {
    A: {
      pelvis: layout.pelvisA,
      facingAngle: layout.facingA,
      height: heightA,
      wristTargets: { L: wristA_L, R: wristA_R },
      ankleTargets: ankleA,
      elbowHints: { L: vec(1, 0), R: vec(-1, 0) }, // bend inward
      kneeHints: { L: vec(0, -1), R: vec(0, -1) },
      headTilt: rng.range(-0.2, 0.2),
    },
    B: {
      pelvis: layout.pelvisB,
      facingAngle: layout.facingB,
      height: heightB,
      wristTargets: { L: wristB_L, R: wristB_R },
      ankleTargets: ankleB,
      elbowHints: { L: vec(1, 0), R: vec(-1, 0) },
      kneeHints: { L: vec(0, -1), R: vec(0, -1) },
      headTilt: rng.range(-0.2, 0.2),
    },
    prompt: "Close embrace hug, heads near, arms around back, intimate and warm",
  };
}

function genWalk(rng, opts) {
  const { closeness, heightA, heightB, groundY } = opts;
  const layout = pairLayout(rng, { closeness, heightA, heightB, facingMode: "same", groundY });
  const pA = proportionsForHeight(heightA);
  const pB = proportionsForHeight(heightB);

  const stepPhase = rng.choose(["L","R"]);
  const stepDistA = rng.range(8, 18);
  const stepDistB = rng.range(8, 18);
  const ankleA = stepPhase === "L"
    ? { L: vec(layout.pelvisA.x - stepDistA, groundY), R: vec(layout.pelvisA.x + stepDistA * 0.2, groundY) }
    : { R: vec(layout.pelvisA.x + stepDistA, groundY), L: vec(layout.pelvisA.x - stepDistA * 0.2, groundY) };
  const ankleB = stepPhase === "R"
    ? { R: vec(layout.pelvisB.x + stepDistB, groundY), L: vec(layout.pelvisB.x - stepDistB * 0.2, groundY) }
    : { L: vec(layout.pelvisB.x - stepDistB, groundY), R: vec(layout.pelvisB.x + stepDistB * 0.2, groundY) };

  const midX = (layout.pelvisA.x + layout.pelvisB.x) / 2 + jitter(rng, 8);
  const midY = Math.min(layout.pelvisA.y - pA.torsoLen * 0.45, layout.pelvisB.y - pB.torsoLen * 0.45) + jitter(rng, 6);
  const wristA_R = vec(midX - 8, midY);
  const wristB_L = vec(midX + 8, midY);

  return {
    A: {
      pelvis: layout.pelvisA,
      facingAngle: layout.facingA + rng.range(-8, 8) * DEG,
      height: heightA,
      wristTargets: { L: vec(layout.pelvisA.x - pA.shoulderHalf * 0.6, layout.pelvisA.y - pA.torsoLen * 0.1), R: wristA_R },
      ankleTargets: ankleA,
      elbowHints: { L: vec(-1, 0), R: vec(1, 0) },
      kneeHints: { L: vec(0, -1), R: vec(0, -1) },
    },
    B: {
      pelvis: layout.pelvisB,
      facingAngle: layout.facingB + rng.range(-8, 8) * DEG,
      height: heightB,
      wristTargets: { L: wristB_L, R: vec(layout.pelvisB.x + pB.shoulderHalf * 0.6, layout.pelvisB.y - pB.torsoLen * 0.1) },
      ankleTargets: ankleB,
      elbowHints: { L: vec(-1, 0), R: vec(1, 0) },
      kneeHints: { L: vec(0, -1), R: vec(0, -1) },
    },
    prompt: "Walking together, holding hands, natural stride and relaxed posture",
  };
}

function genDance(rng, opts) {
  const { closeness, heightA, heightB, groundY } = opts;
  const layout = pairLayout(rng, { closeness: Math.max(closeness, 0.6), heightA, heightB, facingMode: "toward", groundY });
  const pA = proportionsForHeight(heightA);
  const pB = proportionsForHeight(heightB);

  const handHoldY = Math.min(layout.pelvisA.y - pA.torsoLen * 0.7, layout.pelvisB.y - pB.torsoLen * 0.7);
  const handHoldX = (layout.pelvisA.x + layout.pelvisB.x) / 2;
  const wristA_R = vec(handHoldX - 8, handHoldY);
  const wristB_L = vec(handHoldX + 8, handHoldY);

  const wristA_L = vec(layout.pelvisB.x - pB.shoulderHalf * 0.4, layout.pelvisB.y - pB.torsoLen * 0.6);
  const wristB_R = vec(layout.pelvisA.x + pA.shoulderHalf * 0.4, layout.pelvisA.y - pA.torsoLen * 0.6);

  const ankleA = { L: vec(layout.pelvisA.x - 10, groundY), R: vec(layout.pelvisA.x + 14, groundY) };
  const ankleB = { R: vec(layout.pelvisB.x + 10, groundY), L: vec(layout.pelvisB.x - 14, groundY) };

  return {
    A: {
      pelvis: layout.pelvisA,
      facingAngle: layout.facingA + rng.range(-12, -4) * DEG,
      height: heightA,
      wristTargets: { L: wristA_L, R: wristA_R },
      ankleTargets: ankleA,
      elbowHints: { L: vec(1, 0), R: vec(-1, 0) },
      kneeHints: { L: vec(0, -1), R: vec(0, -1) },
    },
    B: {
      pelvis: layout.pelvisB,
      facingAngle: layout.facingB + rng.range(4, 12) * DEG,
      height: heightB,
      wristTargets: { L: wristB_L, R: wristB_R },
      ankleTargets: ankleB,
      elbowHints: { L: vec(1, 0), R: vec(-1, 0) },
      kneeHints: { L: vec(0, -1), R: vec(0, -1) },
    },
    prompt: "Partner dance frame, one hand joined high, other at shoulder/back",
  };
}

function genPiggyback(rng, opts) {
  const { closeness, heightA, heightB, groundY } = opts;
  const layout = pairLayout(rng, { closeness: Math.max(closeness, 0.8), heightA, heightB, facingMode: "same", groundY });
  const pA = proportionsForHeight(heightA);
  const pB = proportionsForHeight(heightB);

  // B on A's back
  const pelvisB = vec(layout.pelvisA.x, layout.pelvisA.y - pA.torsoLen * 0.7);
  const wristB_L = vec(layout.pelvisA.x - pA.shoulderHalf * 0.6, layout.pelvisA.y - pA.torsoLen * 0.6);
  const wristB_R = vec(layout.pelvisA.x + pA.shoulderHalf * 0.6, layout.pelvisA.y - pA.torsoLen * 0.6);
  const ankleB_L = vec(layout.pelvisA.x - pA.hipHalf * 0.2 - 10, layout.pelvisA.y + pA.thigh * 0.2);
  const ankleB_R = vec(layout.pelvisA.x + pA.hipHalf * 0.2 + 10, layout.pelvisA.y + pA.thigh * 0.2);

  const ankleA = { L: vec(layout.pelvisA.x - 12, groundY), R: vec(layout.pelvisA.x + 12, groundY) };

  return {
    A: {
      pelvis: layout.pelvisA,
      facingAngle: layout.facingA,
      height: heightA,
      wristTargets: { L: vec(layout.pelvisA.x - 6, layout.pelvisA.y - pA.torsoLen * 0.2), R: vec(layout.pelvisA.x + 6, layout.pelvisA.y - pA.torsoLen * 0.2) },
      ankleTargets: ankleA,
      elbowHints: { L: vec(-1, 0), R: vec(1, 0) },
      kneeHints: { L: vec(0, -1), R: vec(0, -1) },
    },
    B: {
      pelvis: pelvisB,
      facingAngle: layout.facingA,
      height: heightB * 0.95,
      wristTargets: { L: wristB_L, R: wristB_R },
      ankleTargets: { L: ankleB_L, R: ankleB_R },
      elbowHints: { L: vec(1, 0), R: vec(-1, 0) },
      kneeHints: { L: vec(0, 1) , R: vec(0, 1) }, // knees forward (downwards in canvas)
    },
    prompt: "Piggyback ride, arms around shoulders, legs wrapped, playful pose",
  };
}

function genLift(rng, opts) {
  const { closeness, heightA, heightB, groundY } = opts;
  const layout = pairLayout(rng, { closeness: Math.max(closeness, 0.7), heightA, heightB, facingMode: "toward", groundY });
  const pA = proportionsForHeight(heightA);
  const pB = proportionsForHeight(heightB);

  const centerX = (layout.pelvisA.x + layout.pelvisB.x) / 2;
  const pelvisB = vec(centerX + jitter(rng, 6), layout.pelvisA.y - pA.torsoLen * 0.5);
  const ankleB_L = vec(pelvisB.x - pB.hipHalf, pelvisB.y + pB.thigh * 0.6);
  const ankleB_R = vec(pelvisB.x + pB.hipHalf, pelvisB.y + pB.thigh * 0.6);

  const wristA_L = vec(centerX - 12, pelvisB.y);
  const wristA_R = vec(centerX + 12, pelvisB.y);

  const ankleA = { L: vec(layout.pelvisA.x - 10, groundY), R: vec(layout.pelvisA.x + 10, groundY) };

  return {
    A: {
      pelvis: layout.pelvisA,
      facingAngle: layout.facingA,
      height: heightA,
      wristTargets: { L: wristA_L, R: wristA_R },
      ankleTargets: ankleA,
      elbowHints: { L: vec(1, 0), R: vec(-1, 0) },
      kneeHints: { L: vec(0, -1), R: vec(0, -1) },
    },
    B: {
      pelvis: pelvisB,
      facingAngle: layout.facingB,
      height: heightB * 0.95,
      wristTargets: { L: vec(pelvisB.x - 20, pelvisB.y - 30), R: vec(pelvisB.x + 20, pelvisB.y - 30) },
      ankleTargets: { L: ankleB_L, R: ankleB_R },
      elbowHints: { L: vec(-1, 0), R: vec(1, 0) },
      kneeHints: { L: vec(0, 1), R: vec(0, 1) },
    },
    prompt: "Partner lift, one person held mid-air in arms, joyful",
  };
}

function genSitting(rng, opts) {
  const { closeness, heightA, heightB, groundY } = opts;
  const layout = pairLayout(rng, { closeness: Math.max(closeness, 0.7), heightA, heightB, facingMode: "toward", groundY });
  const pA = proportionsForHeight(heightA);
  const pB = proportionsForHeight(heightB);

  // Lower ground reference to simulate bench
  const benchY = groundY - Math.min(pA.shin, pB.shin) - Math.min(pA.thigh, pB.thigh) + 16;
  const pelvisAY = benchY - 6; const pelvisBY = benchY - 6;

  const ankleA = { L: vec(layout.pelvisA.x - 20, groundY), R: vec(layout.pelvisA.x + 20, groundY) };
  const ankleB = { L: vec(layout.pelvisB.x - 20, groundY), R: vec(layout.pelvisB.x + 20, groundY) };

  const wristA_L = vec(layout.pelvisB.x - pB.shoulderHalf * 0.5, pelvisBY - pB.torsoLen * 0.6);
  const wristA_R = vec(layout.pelvisB.x + pB.shoulderHalf * 0.2, pelvisBY - pB.torsoLen * 0.3);
  const wristB_L = vec(layout.pelvisA.x - pA.shoulderHalf * 0.2, pelvisAY - pA.torsoLen * 0.3);
  const wristB_R = vec(layout.pelvisA.x + pA.shoulderHalf * 0.5, pelvisAY - pA.torsoLen * 0.6);

  return {
    A: {
      pelvis: vec(layout.pelvisA.x, pelvisAY),
      facingAngle: layout.facingA,
      height: heightA * 0.97,
      wristTargets: { L: wristA_L, R: wristA_R },
      ankleTargets: ankleA,
      elbowHints: { L: vec(1, 0), R: vec(-1, 0) },
      kneeHints: { L: vec(0, 1), R: vec(0, 1) },
    },
    B: {
      pelvis: vec(layout.pelvisB.x, pelvisBY),
      facingAngle: layout.facingB,
      height: heightB,
      wristTargets: { L: wristB_L, R: wristB_R },
      ankleTargets: ankleB,
      elbowHints: { L: vec(1, 0), R: vec(-1, 0) },
      kneeHints: { L: vec(0, 1), R: vec(0, 1) },
    },
    prompt: "Sitting close, gentle cuddle, arms around, relaxed legs",
  };
}

function genSelfie(rng, opts) {
  const { closeness, heightA, heightB, groundY } = opts;
  const layout = pairLayout(rng, { closeness: Math.max(closeness, 0.7), heightA, heightB, facingMode: "same", groundY });
  const pA = proportionsForHeight(heightA);
  const pB = proportionsForHeight(heightB);

  const armUpY = Math.min(layout.pelvisA.y - pA.torsoLen * 0.9, layout.pelvisB.y - pB.torsoLen * 0.9) - 10;
  const armUpX = (layout.pelvisA.x + layout.pelvisB.x) / 2 + 18;
  const wristA_R = vec(armUpX, armUpY); // phone hand up

  const wristA_L = vec(layout.pelvisB.x - pB.shoulderHalf * 0.5, layout.pelvisB.y - pB.torsoLen * 0.4);
  const wristB_R = vec(layout.pelvisA.x + pA.shoulderHalf * 0.5, layout.pelvisA.y - pA.torsoLen * 0.4);

  const ankleA = { L: vec(layout.pelvisA.x - 8, groundY), R: vec(layout.pelvisA.x + 16, groundY) };
  const ankleB = { R: vec(layout.pelvisB.x + 8, groundY), L: vec(layout.pelvisB.x - 16, groundY) };

  return {
    A: {
      pelvis: layout.pelvisA,
      facingAngle: layout.facingA,
      height: heightA,
      wristTargets: { L: wristA_L, R: wristA_R },
      ankleTargets: ankleA,
      elbowHints: { L: vec(1, 0), R: vec(-1, 0) },
      kneeHints: { L: vec(0, -1), R: vec(0, -1) },
      headTilt: rng.range(-0.15, 0.15),
    },
    B: {
      pelvis: layout.pelvisB,
      facingAngle: layout.facingB,
      height: heightB,
      wristTargets: { L: vec(layout.pelvisB.x - 6, layout.pelvisB.y - pB.torsoLen * 0.15), R: wristB_R },
      ankleTargets: ankleB,
      elbowHints: { L: vec(-1, 0), R: vec(1, 0) },
      kneeHints: { L: vec(0, -1), R: vec(0, -1) },
      headTilt: rng.range(-0.15, 0.15),
    },
    prompt: "Taking a selfie together, one arm raised holding phone, heads close",
  };
}

function genBackToBack(rng, opts) {
  const { closeness, heightA, heightB, groundY } = opts;
  const layout = pairLayout(rng, { closeness: Math.min(closeness, 0.6), heightA, heightB, facingMode: "away", groundY });
  const pA = proportionsForHeight(heightA);
  const pB = proportionsForHeight(heightB);

  const ankleA = { L: vec(layout.pelvisA.x - 8, groundY), R: vec(layout.pelvisA.x + 8, groundY) };
  const ankleB = { L: vec(layout.pelvisB.x - 8, groundY), R: vec(layout.pelvisB.x + 8, groundY) };

  return {
    A: {
      pelvis: layout.pelvisA,
      facingAngle: layout.facingA,
      height: heightA,
      wristTargets: { L: vec(layout.pelvisA.x - pA.shoulderHalf * 0.8, layout.pelvisA.y - pA.torsoLen * 0.1), R: vec(layout.pelvisA.x + pA.shoulderHalf * 0.2, layout.pelvisA.y - pA.torsoLen * 0.6) },
      ankleTargets: ankleA,
      elbowHints: { L: vec(-1, 0), R: vec(1, 0) },
      kneeHints: { L: vec(0, -1), R: vec(0, -1) },
    },
    B: {
      pelvis: layout.pelvisB,
      facingAngle: layout.facingB,
      height: heightB,
      wristTargets: { L: vec(layout.pelvisB.x - pB.shoulderHalf * 0.2, layout.pelvisB.y - pB.torsoLen * 0.6), R: vec(layout.pelvisB.x + pB.shoulderHalf * 0.8, layout.pelvisB.y - pB.torsoLen * 0.1) },
      ankleTargets: ankleB,
      elbowHints: { L: vec(-1, 0), R: vec(1, 0) },
      kneeHints: { L: vec(0, -1), R: vec(0, -1) },
    },
    prompt: "Back-to-back stance, casual arms, confident vibe",
  };
}

const GENERATORS = {
  hold_hands: genHoldHands,
  hug: genHug,
  walk: genWalk,
  dance: genDance,
  piggyback: genPiggyback,
  lift: genLift,
  sitting: genSitting,
  selfie: genSelfie,
  back_to_back: genBackToBack,
};

// ---------- Rendering ----------
function fitAndRender(ctx, state) {
  const { canvas } = ctx;
  const { pose, ui } = state;
  if (!pose) return;

  // Resize canvas to CSS size for crisp rendering
  const dpr = Math.max(1, Math.min(2, window.devicePixelRatio || 1));
  const rect = canvas.getBoundingClientRect();
  const w = Math.floor(rect.width * dpr);
  const h = Math.floor(rect.height * dpr);
  if (canvas.width !== w || canvas.height !== h) {
    canvas.width = w; canvas.height = h;
  }

  const ctx2d = canvas.getContext('2d');
  ctx2d.setTransform(1,0,0,1,0,0);
  ctx2d.clearRect(0,0,canvas.width,canvas.height);

  // Background and ground
  ctx2d.fillStyle = '#0a0d14';
  ctx2d.fillRect(0,0,canvas.width,canvas.height);

  // Compute transform
  const cx = canvas.width / 2;
  const cy = canvas.height * 0.64;
  ctx2d.translate(cx, cy);
  ctx2d.rotate(ui.rotation * DEG);
  const baseScale = (canvas.height / 900) * (ui.scale / 100);
  ctx2d.scale(baseScale, baseScale);

  // Ground
  ctx2d.strokeStyle = '#0e1523';
  ctx2d.lineWidth = 2;
  ctx2d.beginPath();
  ctx2d.moveTo(-2000, 0);
  ctx2d.lineTo(2000, 0);
  ctx2d.stroke();

  // Draw both people
  drawPerson(ctx2d, pose.personA, { color: '#7aa2ff', joint: '#a8c1ff' }, ui);
  drawPerson(ctx2d, pose.personB, { color: '#ff86b3', joint: '#ffc1d6' }, ui);

  // Title text
  ctx2d.setTransform(1,0,0,1,0,0);
  ctx2d.font = `${Math.round(12 * dpr)}px ui-sans-serif, system-ui`;
  ctx2d.fillStyle = '#9aa7b1';
  ctx2d.textAlign = 'left';
  ctx2d.fillText(`${pose.categoryLabel} • seed: ${pose.seed}`, 14 * dpr, 22 * dpr);
}

function drawPerson(ctx, person, palette, ui) {
  const { showBones, showJoints, showLabels, thickStyle } = ui;
  const joints = person.joints;

  // Transform world so ground is y=0 and up is -y already in our world
  ctx.save();
  ctx.translate(0, 0); // world origin already set by caller

  // Optional thicker silhouette style
  if (thickStyle) {
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = palette.color;
    ctx.globalAlpha = 0.24;
    ctx.lineWidth = 22;
    for (const [a, b] of BONES) {
      const p = joints[a], q = joints[b];
      ctx.beginPath();
      ctx.moveTo(p.x, -(p.y));
      ctx.lineTo(q.x, -(q.y));
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }

  if (showBones) {
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = palette.color;
    ctx.lineWidth = 4;
    for (const [a, b] of BONES) {
      const p = joints[a], q = joints[b];
      ctx.beginPath();
      ctx.moveTo(p.x, -(p.y));
      ctx.lineTo(q.x, -(q.y));
      ctx.stroke();
    }
  }

  if (showJoints) {
    ctx.fillStyle = palette.joint;
    for (const k of JOINTS) {
      const p = joints[k]; if (!p) continue;
      ctx.beginPath();
      ctx.arc(p.x, -(p.y), 4, 0, TAU);
      ctx.fill();
    }
  }

  if (showLabels) {
    ctx.fillStyle = '#9aa7b1';
    ctx.font = '12px ui-sans-serif, system-ui';
    ctx.textAlign = 'left';
    for (const k of ["head","wristL","wristR","ankleL","ankleR"]) {
      const p = joints[k]; if (!p) continue;
      ctx.fillText(k, p.x + 6, -(p.y) - 6);
    }
  }

  ctx.restore();
}

// ---------- State, UI, and Orchestration ----------
const categorySelect = document.getElementById('categorySelect');
const seedInput = document.getElementById('seedInput');
const randomizeBtn = document.getElementById('randomizeBtn');
const generateBtn = document.getElementById('generateBtn');
const variationSlider = document.getElementById('variationSlider');
const closenessSlider = document.getElementById('closenessSlider');
const heightDiffSlider = document.getElementById('heightDiffSlider');
const rotationSlider = document.getElementById('rotationSlider');
const scaleSlider = document.getElementById('scaleSlider');
const showBones = document.getElementById('showBones');
const showJoints = document.getElementById('showJoints');
const showLabels = document.getElementById('showLabels');
const thickStyle = document.getElementById('thickStyle');
const mirrorB = document.getElementById('mirrorB');
const exportPngBtn = document.getElementById('exportPngBtn');
const exportJsonBtn = document.getElementById('exportJsonBtn');
const copyPromptBtn = document.getElementById('copyPromptBtn');
const statusText = document.getElementById('statusText');
const canvas = document.getElementById('viewport');

const state = {
  pose: null,
  ui: {
    variation: 50,
    closeness: 70,
    heightDiffPct: 0,
    rotation: 0,
    scale: 100,
    showBones: true,
    showJoints: true,
    showLabels: false,
    thickStyle: false,
    mirrorB: false,
  },
};

function initUI() {
  // Populate categories
  categorySelect.innerHTML = '';
  for (const c of CATEGORY_DEFS) {
    const opt = document.createElement('option');
    opt.value = c.id; opt.textContent = c.label;
    categorySelect.appendChild(opt);
  }
  categorySelect.value = 'random';

  // Seed default
  seedInput.value = friendlyRandomSeed();

  // Slider outputs
  const bindSlider = (slider, out, fmt = (v)=>v) => {
    const update = () => { out.textContent = fmt(slider.value); onUIChange(); };
    slider.addEventListener('input', update);
    update();
  };
  bindSlider(variationSlider, document.getElementById('variationValue'));
  bindSlider(closenessSlider, document.getElementById('closenessValue'));
  bindSlider(heightDiffSlider, document.getElementById('heightDiffValue'));
  bindSlider(rotationSlider, document.getElementById('rotationValue'));
  bindSlider(scaleSlider, document.getElementById('scaleValue'));

  // Toggles
  const toggles = [showBones, showJoints, showLabels, thickStyle, mirrorB];
  for (const t of toggles) t.addEventListener('change', onUIChange);
  categorySelect.addEventListener('change', regenerate);

  // Buttons
  randomizeBtn.addEventListener('click', () => { seedInput.value = friendlyRandomSeed(); regenerate(); });
  generateBtn.addEventListener('click', regenerate);
  exportPngBtn.addEventListener('click', exportPng);
  exportJsonBtn.addEventListener('click', exportJson);
  copyPromptBtn.addEventListener('click', copyPrompt);

  // Keyboard shortcuts
  window.addEventListener('keydown', (e) => {
    if (['INPUT','TEXTAREA'].includes(document.activeElement?.tagName)) return;
    if (e.key === 'g' || e.key === 'G') { e.preventDefault(); regenerate(); }
    if (e.key === 'r' || e.key === 'R') { e.preventDefault(); seedInput.value = friendlyRandomSeed(); regenerate(); }
    if (e.key === 's' || e.key === 'S') { e.preventDefault(); exportPng(); }
    if (e.key === 'j' || e.key === 'J') { e.preventDefault(); exportJson(); }
  });

  // Resize/render
  const resize = () => fitAndRender(canvas, state);
  window.addEventListener('resize', resize);
}

function onUIChange() {
  state.ui.variation = Number(variationSlider.value);
  state.ui.closeness = Number(closenessSlider.value);
  state.ui.heightDiffPct = Number(heightDiffSlider.value);
  state.ui.rotation = Number(rotationSlider.value);
  state.ui.scale = Number(scaleSlider.value);
  state.ui.showBones = showBones.checked;
  state.ui.showJoints = showJoints.checked;
  state.ui.showLabels = showLabels.checked;
  state.ui.thickStyle = thickStyle.checked;
  state.ui.mirrorB = mirrorB.checked;
  if (state.pose) fitAndRender(canvas, state);
}

function regenerate() {
  onUIChange();
  const baseSeed = `${seedInput.value.trim() || 'default'}|${categorySelect.value}|v${state.ui.variation}`;
  const rng = createRng(baseSeed);

  const heightA = 360; // world units
  const heightB = Math.round(heightA * (1 + state.ui.heightDiffPct / 100));
  const closeness01 = clamp(state.ui.closeness / 100, 0, 1);

  const groundY = 0; // world ground at y=0 (we flip y on render)
  const opts = { closeness: closeness01, heightA, heightB, groundY };

  let category = categorySelect.value;
  if (category === 'random') {
    const keys = Object.keys(GENERATORS);
    category = rng.choose(keys);
  }

  const gen = GENERATORS[category];
  const base = gen(rng, opts);

  // Optional mirroring of partner B across pair center
  let A = buildSkeleton(base.A);
  let Bparams = base.B;
  if (state.ui.mirrorB) {
    const cx = (base.A.pelvis.x + base.B.pelvis.x) / 2;
    const mirrorX = (x) => cx - (x - cx);
    const mirrorPoint = (p) => vec(mirrorX(p.x), p.y);
    Bparams = {
      ...base.B,
      pelvis: mirrorPoint(base.B.pelvis),
      facingAngle: -base.B.facingAngle,
      wristTargets: { L: mirrorPoint(base.B.wristTargets.L), R: mirrorPoint(base.B.wristTargets.R) },
      ankleTargets: { L: mirrorPoint(base.B.ankleTargets.L), R: mirrorPoint(base.B.ankleTargets.R) },
      elbowHints: { L: vec(-base.B.elbowHints.L.x, base.B.elbowHints.L.y), R: vec(-base.B.elbowHints.R.x, base.B.elbowHints.R.y) },
      kneeHints: { L: vec(-base.B.kneeHints.L.x, base.B.kneeHints.L.y), R: vec(-base.B.kneeHints.R.x, base.B.kneeHints.R.y) },
    };
  }
  let B = buildSkeleton(Bparams);

  const pose = {
    seed: seedInput.value.trim(),
    category,
    categoryLabel: CATEGORY_DEFS.find(c => c.id === category)?.label || category,
    personA: A,
    personB: B,
    prompt: base.prompt,
  };

  state.pose = pose;
  fitAndRender(canvas, state);
  statusText.textContent = `${pose.categoryLabel} • seed: ${pose.seed}`;
}

function exportPng() {
  fitAndRender(canvas, state);
  const url = canvas.toDataURL('image/png');
  const a = document.createElement('a');
  const name = `couple-pose-${state.pose?.category || 'pose'}-${(state.pose?.seed||'seed').replace(/\W+/g,'-')}.png`;
  a.download = name; a.href = url; a.click();
}

function exportJson() {
  const data = {
    seed: state.pose?.seed,
    category: state.pose?.category,
    ui: state.ui,
    personA: roundJoints(state.pose?.personA?.joints),
    personB: roundJoints(state.pose?.personB?.joints),
    meta: { version: 1, generator: 'couple-pose-generator' },
  };
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const a = document.createElement('a');
  const name = `couple-pose-${state.pose?.category || 'pose'}-${(state.pose?.seed||'seed').replace(/\W+/g,'-')}.json`;
  a.download = name; a.href = URL.createObjectURL(blob); a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

function roundJoints(j) {
  if (!j) return null;
  const r = {}; for (const k of Object.keys(j)) r[k] = { x: Math.round(j[k].x*100)/100, y: Math.round(j[k].y*100)/100 };
  return r;
}

async function copyPrompt() {
  const p = state.pose;
  if (!p) return;
  const heightDelta = (state.ui.heightDiffPct > 0 ? 'one slightly taller' : state.ui.heightDiffPct < 0 ? 'one slightly shorter' : 'similar height');
  const prompt = `Two people, ${p.categoryLabel.toLowerCase()}, ${heightDelta}, full body, clean silhouetted skeleton.`;
  try {
    await navigator.clipboard.writeText(prompt);
    flashStatus('Prompt copied');
  } catch (e) {
    flashStatus('Could not copy; permissions error');
  }
}

function flashStatus(msg) {
  statusText.textContent = msg;
  setTimeout(() => { statusText.textContent = `${state.pose?.categoryLabel || 'Ready'} • seed: ${state.pose?.seed || ''}`; }, 1500);
}

// Boot
initUI();
regenerate();
