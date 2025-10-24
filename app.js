"use strict";

// Couple Pose Generator - Client-side SPA
// High-verbosity code with descriptive naming for readability

/**
 * Utilities: seeded PRNG (sfc32) and helpers
 */
function cyrb128(seedString) {
  let h1 = 1779033703, h2 = 3144134277, h3 = 1013904242, h4 = 2773480762;
  for (let i = 0, k; i < seedString.length; i++) {
    k = seedString.charCodeAt(i);
    h1 = h2 ^ Math.imul(h1 ^ k, 597399067);
    h2 = h3 ^ Math.imul(h2 ^ k, 2869860233);
    h3 = h4 ^ Math.imul(h3 ^ k, 951274213);
    h4 = h1 ^ Math.imul(h4 ^ k, 2716044179);
  }
  h1 = Math.imul(h3 ^ (h1 >>> 18), 597399067);
  h2 = Math.imul(h4 ^ (h2 >>> 22), 2869860233);
  h3 = Math.imul(h1 ^ (h3 >>> 17), 951274213);
  h4 = Math.imul(h2 ^ (h4 >>> 19), 2716044179);
  return [(h1 ^ h2 ^ h3 ^ h4) >>> 0, (h2 ^ h1) >>> 0, (h3 ^ h1) >>> 0, (h4 ^ h1) >>> 0];
}
function sfc32(a, b, c, d) {
  return function () {
    a >>>= 0; b >>>= 0; c >>>= 0; d >>>= 0; 
    let t = (a + b) | 0;
    a = b ^ (b >>> 9);
    b = (c + (c << 3)) | 0;
    c = (c << 21) | (c >>> 11);
    d = (d + 1) | 0;
    t = (t + d) | 0;
    c = (c + t) | 0;
    return (t >>> 0) / 4294967296;
  };
}
function createSeededRng(seedString) {
  const seed = cyrb128(seedString);
  return sfc32(seed[0], seed[1], seed[2], seed[3]);
}
function randomRange(rng, min, max) { return min + (max - min) * rng(); }
function randomChoice(rng, array) { return array[Math.floor(rng() * array.length)]; }
function randomGaussian(rng, mean = 0, stdDev = 1) {
  // Box-Muller transform
  let u = 0, v = 0;
  while (u === 0) u = rng();
  while (v === 0) v = rng();
  const z = Math.sqrt(-2.0 * Math.log(u)) * Math.cos(2.0 * Math.PI * v);
  return mean + z * stdDev;
}

/**
 * Basic 2D vector helpers
 */
function vec(x, y) { return { x, y }; }
function add(a, b) { return { x: a.x + b.x, y: a.y + b.y }; }
function sub(a, b) { return { x: a.x - b.x, y: a.y - b.y }; }
function mul(a, k) { return { x: a.x * k, y: a.y * k }; }
function dot(a, b) { return a.x * b.x + a.y * b.y; }
function len(a) { return Math.hypot(a.x, a.y); }
function norm(a) { const L = len(a) || 1; return { x: a.x / L, y: a.y / L }; }
function rot(a, radians) {
  const c = Math.cos(radians), s = Math.sin(radians);
  return { x: a.x * c - a.y * s, y: a.x * s + a.y * c };
}
function clamp(x, a, b) { return Math.max(a, Math.min(b, x)); }

/**
 * Pose schema and connections
 */
const KEYPOINTS = [
  "head", "neck",
  "shoulderL", "shoulderR",
  "elbowL", "elbowR",
  "wristL", "wristR",
  "hip", "hipL", "hipR",
  "kneeL", "kneeR",
  "ankleL", "ankleR",
];
const BONE_CONNECTIONS = [
  ["head", "neck"],
  ["neck", "shoulderL"], ["neck", "shoulderR"],
  ["shoulderL", "elbowL"], ["elbowL", "wristL"],
  ["shoulderR", "elbowR"], ["elbowR", "wristR"],
  ["neck", "hip"], ["hip", "hipL"], ["hip", "hipR"],
  ["hipL", "kneeL"], ["kneeL", "ankleL"],
  ["hipR", "kneeR"], ["kneeR", "ankleR"],
];

/**
 * Skeleton creation with limb lengths based on normalized body height (1.0 == reference height)
 */
function createDefaultProportions(heightScale = 1) {
  // Units in canvas-space, where 1.0 ~ canvas height fraction (later scaled)
  const head = 0.09 * heightScale;
  return {
    headRadius: head,
    neckLength: 0.05 * heightScale,
    torsoLength: 0.42 * heightScale,
    shoulderWidth: 0.36 * heightScale,
    pelvisWidth: 0.28 * heightScale,
    upperArm: 0.24 * heightScale,
    forearm: 0.23 * heightScale,
    upperLeg: 0.34 * heightScale,
    lowerLeg: 0.33 * heightScale,
  };
}

/**
 * Build a neutral standing base skeleton around a hip anchor.
 */
function buildNeutralSkeleton(proportions, hipCenter, facingDir = 1, variability, rng) {
  // facingDir: +1 means facing right, -1 facing left
  const s = proportions;
  const shoulderHalf = s.shoulderWidth / 2;
  const pelvisHalf = s.pelvisWidth / 2;

  const neck = add(hipCenter, vec(0, -s.torsoLength));
  const head = add(neck, vec(0, -s.neckLength - s.headRadius));

  const shoulderL = add(neck, vec(-shoulderHalf, 0));
  const shoulderR = add(neck, vec(+shoulderHalf, 0));
  const hipL = add(hipCenter, vec(-pelvisHalf, 0));
  const hipR = add(hipCenter, vec(+pelvisHalf, 0));

  // Arms default angles slightly varied
  const armBaseAngle = (Math.PI / 16) * (rng() - 0.5) + (facingDir > 0 ? 0 : 0);
  const elbowL = add(shoulderL, rot(vec(0, s.upperArm), armBaseAngle + 0.5));
  const elbowR = add(shoulderR, rot(vec(0, s.upperArm), armBaseAngle + 0.5));
  const wristL = add(elbowL, rot(vec(0, s.forearm), armBaseAngle + 0.6));
  const wristR = add(elbowR, rot(vec(0, s.forearm), armBaseAngle + 0.6));

  // Legs in a relaxed stance
  const kneeL = add(hipL, vec(0, s.upperLeg));
  const kneeR = add(hipR, vec(0, s.upperLeg));
  const ankleL = add(kneeL, vec(0, s.lowerLeg));
  const ankleR = add(kneeR, vec(0, s.lowerLeg));

  const pts = new Map();
  pts.set("hip", hipCenter);
  pts.set("neck", neck);
  pts.set("head", head);
  pts.set("shoulderL", shoulderL);
  pts.set("shoulderR", shoulderR);
  pts.set("elbowL", elbowL);
  pts.set("elbowR", elbowR);
  pts.set("wristL", wristL);
  pts.set("wristR", wristR);
  pts.set("hipL", hipL);
  pts.set("hipR", hipR);
  pts.set("kneeL", kneeL);
  pts.set("kneeR", kneeR);
  pts.set("ankleL", ankleL);
  pts.set("ankleR", ankleR);

  return pts;
}

/**
 * Solve an elbow or knee joint given endpoints and segment lengths.
 */
function solveHingeJoint(a, c, lengthAB, lengthBC, preferUp = true) {
  // Find point B given A and C with fixed lengths AB, BC (two-circle intersection)
  const ac = sub(c, a);
  const d = len(ac);
  const dClamped = Math.max(1e-6, d);
  const x = (lengthAB ** 2 - lengthBC ** 2 + dClamped ** 2) / (2 * dClamped);
  const ySq = Math.max(0, lengthAB ** 2 - x ** 2);
  const y = Math.sqrt(ySq);
  const base = add(a, mul(norm(ac), x));
  const perp = vec(-ac.y / dClamped, ac.x / dClamped);
  const b1 = add(base, mul(perp, y));
  const b2 = add(base, mul(perp, -y));
  return preferUp ? (b1.y < b2.y ? b1 : b2) : (b1.y > b2.y ? b1 : b2);
}

/**
 * Apply simple ground alignment: lowest ankle touches groundY.
 */
function alignToGround(skeleton, groundY) {
  const ankleL = skeleton.get("ankleL");
  const ankleR = skeleton.get("ankleR");
  const lowest = Math.max(ankleL.y, ankleR.y);
  const offsetY = groundY - lowest;
  for (const k of KEYPOINTS) {
    skeleton.set(k, add(skeleton.get(k), vec(0, offsetY)));
  }
}

/**
 * Apply interaction constraints between two skeletons.
 */
function applyInteraction(pair, proportionsA, proportionsB, opts, rng) {
  const { interaction, closeness } = opts;
  const A = pair.A, B = pair.B;

  function setPoint(skel, key, p) { skel.set(key, p); }

  const hipA = A.get("hip");
  const hipB = B.get("hip");
  const neckA = A.get("neck");
  const neckB = B.get("neck");

  const midHip = mul(add(hipA, hipB), 0.5);

  const armLenA = proportionsA.upperArm + proportionsA.forearm;
  const armLenB = proportionsB.upperArm + proportionsB.forearm;

  const placeHandsTogether = (heightFactor = 0.0) => {
    const y = Math.min(neckA.y, neckB.y) + heightFactor * (Math.max(hipA.y, hipB.y) - Math.min(neckA.y, neckB.y));
    const handMid = vec(midHip.x, y);
    const wristAL = add(handMid, vec(-closeness * 0.02, 0));
    const wristBR = add(handMid, vec(+closeness * 0.02, 0));
    setPoint(A, "wristR", wristAL); // encourage cross to mid
    setPoint(B, "wristL", wristBR);
    // Solve elbows
    const preferUp = true;
    const elbowA = solveHingeJoint(A.get("shoulderR"), A.get("wristR"), proportionsA.upperArm, proportionsA.forearm, preferUp);
    const elbowB = solveHingeJoint(B.get("shoulderL"), B.get("wristL"), proportionsB.upperArm, proportionsB.forearm, preferUp);
    setPoint(A, "elbowR", elbowA);
    setPoint(B, "elbowL", elbowB);
  };

  const wrapHug = () => {
    // Bring hips and necks close
    const targetDx = clamp(0.16 - closeness * 0.10, 0.06, 0.18);
    const targetMidX = midHip.x;
    const hipYOffset = -0.02;
    const newHipA = vec(targetMidX - targetDx / 2, Math.max(hipA.y, hipB.y) + hipYOffset);
    const newHipB = vec(targetMidX + targetDx / 2, Math.max(hipA.y, hipB.y) + hipYOffset);
    const dxA = sub(newHipA, hipA);
    const dxB = sub(newHipB, hipB);
    for (const k of KEYPOINTS) A.set(k, add(A.get(k), dxA));
    for (const k of KEYPOINTS) B.set(k, add(B.get(k), dxB));

    // Arms around back: A right to B back, B left to A back
    const backA = add(B.get("shoulderR"), vec(-0.04, 0.02));
    const backB = add(A.get("shoulderL"), vec(0.04, 0.02));

    setPoint(A, "wristR", backA);
    setPoint(B, "wristL", backB);

    const elbowAR = solveHingeJoint(A.get("shoulderR"), A.get("wristR"), proportionsA.upperArm, proportionsA.forearm, false);
    const elbowBL = solveHingeJoint(B.get("shoulderL"), B.get("wristL"), proportionsB.upperArm, proportionsB.forearm, false);
    setPoint(A, "elbowR", elbowAR);
    setPoint(B, "elbowL", elbowBL);

    // Optional other hands gentle
    const chestMid = mul(add(A.get("neck"), B.get("neck")), 0.5);
    const handMid = add(chestMid, vec(0, 0.06));
    setPoint(A, "wristL", add(handMid, vec(-0.05, 0)));
    setPoint(B, "wristR", add(handMid, vec(+0.05, 0)));
    const elbowAL = solveHingeJoint(A.get("shoulderL"), A.get("wristL"), proportionsA.upperArm, proportionsA.forearm, true);
    const elbowBR = solveHingeJoint(B.get("shoulderR"), B.get("wristR"), proportionsB.upperArm, proportionsB.forearm, true);
    setPoint(A, "elbowL", elbowAL);
    setPoint(B, "elbowR", elbowBR);
  };

  const backToBack = () => {
    const separation = clamp(0.22 - closeness * 0.12, 0.12, 0.28);
    const shift = separation / 2;
    const dxA = vec(-shift, 0);
    const dxB = vec(+shift, 0);
    for (const k of KEYPOINTS) A.set(k, add(A.get(k), dxA));
    for (const k of KEYPOINTS) B.set(k, add(B.get(k), dxB));

    // Arms relaxed, maybe crossed
    if (rng() < 0.5) {
      // Cross arms on chest
      const chestA = add(A.get("neck"), vec(0, 0.06));
      const chestB = add(B.get("neck"), vec(0, 0.06));
      setPoint(A, "wristL", add(chestA, vec(-0.05, 0)));
      setPoint(A, "wristR", add(chestA, vec(+0.05, 0)));
      setPoint(B, "wristL", add(chestB, vec(-0.05, 0)));
      setPoint(B, "wristR", add(chestB, vec(+0.05, 0)));
    } else {
      // Hands at sides
      setPoint(A, "wristL", add(A.get("hipL"), vec(0, proportionsA.lowerLeg * 0.2)));
      setPoint(A, "wristR", add(A.get("hipR"), vec(0, proportionsA.lowerLeg * 0.2)));
      setPoint(B, "wristL", add(B.get("hipL"), vec(0, proportionsB.lowerLeg * 0.2)));
      setPoint(B, "wristR", add(B.get("hipR"), vec(0, proportionsB.lowerLeg * 0.2)));
    }
  };

  const foreheadTouch = () => {
    const headMid = mul(add(A.get("head"), B.get("head")), 0.5);
    const dx = clamp(0.12 - closeness * 0.1, 0.03, 0.12);
    const newHeadA = add(headMid, vec(-dx / 2, 0));
    const newHeadB = add(headMid, vec(+dx / 2, 0));

    const dA = sub(newHeadA, A.get("head"));
    const dB = sub(newHeadB, B.get("head"));
    for (const k of KEYPOINTS) A.set(k, add(A.get(k), dA));
    for (const k of KEYPOINTS) B.set(k, add(B.get(k), dB));

    // Hands lightly together
    placeHandsTogether(0.25);
  };

  const danceHold = () => {
    // One hand hold up, other at partner's shoulder/waist
    const mid = midHip;
    const above = add(mid, vec(0, -Math.min(proportionsA.torsoLength, proportionsB.torsoLength) * 0.6));
    setPoint(A, "wristR", add(above, vec(-0.02, 0)));
    setPoint(B, "wristL", add(above, vec(+0.02, 0)));
    const elbowAR = solveHingeJoint(A.get("shoulderR"), A.get("wristR"), proportionsA.upperArm, proportionsA.forearm, true);
    const elbowBL = solveHingeJoint(B.get("shoulderL"), B.get("wristL"), proportionsB.upperArm, proportionsB.forearm, true);
    setPoint(A, "elbowR", elbowAR);
    setPoint(B, "elbowL", elbowBL);

    // Other hands at shoulder/waist
    setPoint(A, "wristL", add(B.get("hip"), vec(0, -0.02)));
    setPoint(B, "wristR", add(A.get("shoulderL"), vec(0.02, 0)));
    const elbowAL = solveHingeJoint(A.get("shoulderL"), A.get("wristL"), proportionsA.upperArm, proportionsA.forearm, false);
    const elbowBR = solveHingeJoint(B.get("shoulderR"), B.get("wristR"), proportionsB.upperArm, proportionsB.forearm, false);
    setPoint(A, "elbowL", elbowAL);
    setPoint(B, "elbowR", elbowBR);
  };

  const holdingHands = () => placeHandsTogether(0.4);

  const highFive = () => {
    const above = add(midHip, vec(0, -Math.min(proportionsA.torsoLength, proportionsB.torsoLength) * 0.9));
    setPoint(A, "wristR", add(above, vec(-0.01, 0)));
    setPoint(B, "wristL", add(above, vec(+0.01, 0)));
    const elbowAR = solveHingeJoint(A.get("shoulderR"), A.get("wristR"), proportionsA.upperArm, proportionsA.forearm, true);
    const elbowBL = solveHingeJoint(B.get("shoulderL"), B.get("wristL"), proportionsB.upperArm, proportionsB.forearm, true);
    setPoint(A, "elbowR", elbowAR);
    setPoint(B, "elbowL", elbowBL);

    // Other hands down
    setPoint(A, "wristL", add(A.get("hipL"), vec(0, proportionsA.lowerLeg * 0.2)));
    setPoint(B, "wristR", add(B.get("hipR"), vec(0, proportionsB.lowerLeg * 0.2)));
  };

  const walkingTogether = () => {
    // Slight forward step opposite legs
    const step = 0.12 + closeness * 0.06;
    A.set("kneeL", add(A.get("hipL"), vec(0, proportionsA.upperLeg - step)));
    A.set("ankleL", add(A.get("kneeL"), vec(0, proportionsA.lowerLeg - step)));
    B.set("kneeR", add(B.get("hipR"), vec(0, proportionsB.upperLeg - step)));
    B.set("ankleR", add(B.get("kneeR"), vec(0, proportionsB.lowerLeg - step)));
    placeHandsTogether(0.45);
  };

  const seatedSideBySide = () => {
    // Drop hips, bend knees sharply, feet forward a bit
    const dropA = vec(0, -proportionsA.upperLeg * 0.4);
    const dropB = vec(0, -proportionsB.upperLeg * 0.4);
    for (const k of KEYPOINTS) A.set(k, add(A.get(k), dropA));
    for (const k of KEYPOINTS) B.set(k, add(B.get(k), dropB));

    const kneeFoldA = add(A.get("hipL"), vec(0, proportionsA.upperLeg * 0.7));
    const kneeFoldB = add(B.get("hipR"), vec(0, proportionsB.upperLeg * 0.7));
    A.set("kneeL", kneeFoldA); A.set("kneeR", add(A.get("hipR"), vec(0, proportionsA.upperLeg * 0.7)));
    B.set("kneeL", add(B.get("hipL"), vec(0, proportionsB.upperLeg * 0.7))); B.set("kneeR", kneeFoldB);
    A.set("ankleL", add(A.get("kneeL"), vec(proportionsA.lowerLeg * 0.3, proportionsA.lowerLeg * 0.8)));
    A.set("ankleR", add(A.get("kneeR"), vec(-proportionsA.lowerLeg * 0.3, proportionsA.lowerLeg * 0.8)));
    B.set("ankleL", add(B.get("kneeL"), vec(proportionsB.lowerLeg * 0.3, proportionsB.lowerLeg * 0.8)));
    B.set("ankleR", add(B.get("kneeR"), vec(-proportionsB.lowerLeg * 0.3, proportionsB.lowerLeg * 0.8)));

    placeHandsTogether(0.5);
  };

  const liftCarry = () => {
    // B lifts A: A hip and ankles higher, B arms to hold waist
    const raise = Math.max(0.18, 0.24 - (1 - closeness) * 0.1);
    const offsetA = vec(0, -raise);
    for (const k of KEYPOINTS) A.set(k, add(A.get(k), offsetA));

    const waistA = add(A.get("hip"), vec(0, -0.02));
    setPoint(B, "wristL", add(waistA, vec(-0.04, 0)));
    setPoint(B, "wristR", add(waistA, vec(+0.04, 0)));
    const elbowBL = solveHingeJoint(B.get("shoulderL"), B.get("wristL"), proportionsB.upperArm, proportionsB.forearm, false);
    const elbowBR = solveHingeJoint(B.get("shoulderR"), B.get("wristR"), proportionsB.upperArm, proportionsB.forearm, false);
    setPoint(B, "elbowL", elbowBL);
    setPoint(B, "elbowR", elbowBR);
  };

  const piggyback = () => {
    // A on B's back: move A up and back
    const raise = 0.22 + closeness * 0.06;
    const offsetA = vec(0, -raise);
    for (const k of KEYPOINTS) A.set(k, add(A.get(k), offsetA));

    // A arms around B shoulders
    setPoint(A, "wristL", add(B.get("shoulderL"), vec(-0.02, 0)));
    setPoint(A, "wristR", add(B.get("shoulderR"), vec(+0.02, 0)));
    const elbowAL = solveHingeJoint(A.get("shoulderL"), A.get("wristL"), proportionsA.upperArm, proportionsA.forearm, false);
    const elbowAR = solveHingeJoint(A.get("shoulderR"), A.get("wristR"), proportionsA.upperArm, proportionsA.forearm, false);
    setPoint(A, "elbowL", elbowAL);
    setPoint(A, "elbowR", elbowAR);
  };

  const map = {
    holdingHands,
    wrapHug,
    backToBack,
    foreheadTouch,
    danceHold,
    highFive,
    walkingTogether,
    seatedSideBySide,
    liftCarry,
    piggyback,
  };

  const fn = map[interaction];
  if (fn) fn();
}

/**
 * Generate a pair of skeletons given options
 */
function generatePose(options) {
  const {
    seedString,
    heightDifference, // B taller if positive
    closeness, // 0-1
    complexity, // 0-1
    category,
    mirror,
    swap,
  } = options;

  const rng = createSeededRng(seedString);

  const chooseInteraction = () => {
    const poolAny = ["holdingHands", "wrapHug", "backToBack", "foreheadTouch", "danceHold", "highFive", "walkingTogether"];
    const poolBy = {
      romantic: ["wrapHug", "foreheadTouch", "holdingHands", "danceHold"],
      casual: ["holdingHands", "walkingTogether", "backToBack"],
      dynamic: ["highFive", "walkingTogether", "danceHold"],
      dance: ["danceHold", "holdingHands"],
      seated: ["seatedSideBySide", "holdingHands"],
      action: ["liftCarry", "piggyback", "walkingTogether"],
    };
    const pool = category === "any" ? poolAny : (poolBy[category] || poolAny);
    return randomChoice(rng, pool);
  };

  const interaction = chooseInteraction();

  // Canvas units: coordinates in [0, 1] relative to height; later scaled
  const baseHipY = 0.72; // near lower canvas
  const baseHipX = 0.5;

  const personAScale = 1.0 - clamp(heightDifference, -0.35, 0.35) * 0.5;
  const personBScale = 1.0 + clamp(heightDifference, -0.35, 0.35) * 0.5;

  const proportionsA = createDefaultProportions(personAScale);
  const proportionsB = createDefaultProportions(personBScale);

  const minGap = 0.08;
  const maxApproach = 0.24;
  const gap = clamp(maxApproach - closeness * 0.22, minGap, 0.32);
  const hipAX = baseHipX - gap / 2;
  const hipBX = baseHipX + gap / 2;

  const facingA = 1;
  const facingB = -1;

  const hipA = vec(hipAX, baseHipY);
  const hipB = vec(hipBX, baseHipY);

  const A = buildNeutralSkeleton(proportionsA, hipA, facingA, complexity, rng);
  const B = buildNeutralSkeleton(proportionsB, hipB, facingB, complexity, rng);

  // Apply interaction constraints
  applyInteraction({ A, B }, proportionsA, proportionsB, { interaction, closeness }, rng);

  // Align to ground line near bottom
  alignToGround(A, baseHipY + proportionsA.upperLeg + proportionsA.lowerLeg);
  alignToGround(B, baseHipY + proportionsB.upperLeg + proportionsB.lowerLeg);

  // Mirror/swap
  let left = A, right = B;
  if (swap) { left = B; right = A; }

  if (mirror) {
    const cx = baseHipX;
    function mirrorSkel(skel) {
      for (const [k, p] of skel) {
        const mirrored = vec(2 * cx - p.x, p.y);
        skel.set(k, mirrored);
      }
      // swap left/right labels approximately
      const pairs = [["shoulderL","shoulderR"],["elbowL","elbowR"],["wristL","wristR"],["hipL","hipR"],["kneeL","kneeR"],["ankleL","ankleR"]];
      for (const [a,b] of pairs) {
        const tmp = skel.get(a); skel.set(a, skel.get(b)); skel.set(b, tmp);
      }
    }
    mirrorSkel(A); mirrorSkel(B);
  }

  return { A, B, proportionsA, proportionsB, interaction };
}

/**
 * Prompt description for export
 */
function describePose(meta, options) {
  const { interaction } = meta;
  const { heightDifference, closeness, category } = options;
  const closenessWord = closeness > 0.75 ? "very close" : (closeness > 0.45 ? "close" : (closeness > 0.2 ? "medium distance" : "far apart"));
  const heightWord = heightDifference > 0.2 ? "right is taller" : (heightDifference < -0.2 ? "left is taller" : "similar height");
  const cat = category === "any" ? "" : `${category} style`;
  return `Two people, ${cat} ${interaction} pose, ${closenessWord}, ${heightWord}, full body, natural proportions, dynamic composition, soft directional light, cinematic.`.replace(/\s+/g, " ").trim();
}

/**
 * Renderer
 */
function initRenderer(canvas) {
  const ctx = canvas.getContext("2d");
  const DPR = Math.max(1, Math.min(2, window.devicePixelRatio || 1));
  function resize() {
    const cssWidth = canvas.clientWidth;
    const cssHeight = Math.max(400, Math.floor(cssWidth * 2 / 3));
    canvas.style.height = `${cssHeight}px`;
    canvas.width = Math.floor(cssWidth * DPR);
    canvas.height = Math.floor(cssHeight * DPR);
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  }
  resize();
  window.addEventListener("resize", resize);

  function clear() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    // Background grid
    const w = canvas.clientWidth; const h = canvas.clientHeight;
    const step = 40;
    ctx.save();
    ctx.globalAlpha = 0.15;
    ctx.strokeStyle = "#1c2545";
    ctx.lineWidth = 1;
    for (let x = 0; x <= w; x += step) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke(); }
    for (let y = 0; y <= h; y += step) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke(); }
    ctx.restore();
  }

  function worldToCanvas(p) {
    const w = canvas.clientWidth; const h = canvas.clientHeight;
    return vec(p.x * w, p.y * h);
  }

  function drawSkeleton(skel, color, proportions) {
    const line = (a, b, width = 3) => {
      const pa = worldToCanvas(a), pb = worldToCanvas(b);
      ctx.beginPath(); ctx.moveTo(pa.x, pa.y); ctx.lineTo(pb.x, pb.y);
      ctx.lineWidth = width; ctx.strokeStyle = color; ctx.stroke();
    };
    const joint = (p, r = 4) => {
      const pc = worldToCanvas(p);
      ctx.beginPath(); ctx.arc(pc.x, pc.y, r, 0, Math.PI * 2);
      ctx.fillStyle = color; ctx.fill();
      ctx.lineWidth = 1; ctx.strokeStyle = "rgba(255,255,255,0.25)"; ctx.stroke();
    };

    // Bones
    for (const [aName, bName] of BONE_CONNECTIONS) {
      line(skel.get(aName), skel.get(bName), 3.5);
    }

    // Head circle
    const head = skel.get("head");
    const neck = skel.get("neck");
    const r = Math.max(3, Math.hypot(...Object.values(worldToCanvas(head))) - Math.hypot(...Object.values(worldToCanvas(neck))) );
    const pc = worldToCanvas(head);
    ctx.beginPath(); ctx.arc(pc.x, pc.y, proportions.headRadius * canvas.clientHeight, 0, Math.PI * 2);
    ctx.strokeStyle = color; ctx.lineWidth = 3; ctx.stroke();

    // Joints
    for (const name of KEYPOINTS) { joint(skel.get(name)); }
  }

  function drawGroundLine() {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    ctx.beginPath(); ctx.moveTo(16, h - 16); ctx.lineTo(w - 16, h - 16);
    ctx.strokeStyle = "#22304a"; ctx.lineWidth = 2; ctx.stroke();
  }

  return { clear, drawSkeleton, drawGroundLine };
}

/**
 * UI wiring
 */
function main() {
  const canvas = document.getElementById("stage");
  const overlayLabel = document.getElementById("overlayLabel");
  const promptBox = document.getElementById("promptBox");

  const seedInput = document.getElementById("seedInput");
  const randomSeedBtn = document.getElementById("randomSeedBtn");
  const categorySelect = document.getElementById("categorySelect");
  const heightDiff = document.getElementById("heightDiff");
  const closeness = document.getElementById("closeness");
  const complexity = document.getElementById("complexity");
  const mirror = document.getElementById("mirror");
  const swap = document.getElementById("swap");

  const newPoseBtn = document.getElementById("newPoseBtn");
  const nudgeBtn = document.getElementById("nudgeBtn");
  const resetViewBtn = document.getElementById("resetViewBtn");

  const exportPngBtn = document.getElementById("exportPngBtn");
  const exportJsonBtn = document.getElementById("exportJsonBtn");
  const copyPromptBtn = document.getElementById("copyPromptBtn");

  const renderer = initRenderer(canvas);

  function genSeed() { return Math.random().toString(36).slice(2, 10); }

  function readOptions(seedOverride) {
    const seedString = seedOverride || (seedInput.value.trim() || genSeed());
    seedInput.value = seedString;
    return {
      seedString,
      heightDifference: parseFloat(heightDiff.value),
      closeness: parseFloat(closeness.value),
      complexity: parseFloat(complexity.value),
      category: categorySelect.value,
      mirror: mirror.checked,
      swap: swap.checked,
    };
  }

  let currentPose = null;

  function renderPose() {
    const { A, B, proportionsA, proportionsB, interaction } = currentPose;
    renderer.clear();
    renderer.drawGroundLine();
    renderer.drawSkeleton(A, getCssVar("--blue"), proportionsA);
    renderer.drawSkeleton(B, getCssVar("--red"), proportionsB);
    overlayLabel.textContent = `Seed: ${options.seedString} — ${options.category} — ${interaction}`;
  }

  let options = readOptions();
  function regenerate(seedOverride) {
    options = readOptions(seedOverride);
    currentPose = generatePose(options);
    promptBox.value = describePose(currentPose, options);
    renderPose();
  }

  function getCssVar(name) { return getComputedStyle(document.documentElement).getPropertyValue(name).trim(); }

  // Initial seed and pose
  if (!seedInput.value) seedInput.value = genSeed();
  regenerate(seedInput.value);

  // Events
  randomSeedBtn.addEventListener("click", () => regenerate(genSeed()));
  newPoseBtn.addEventListener("click", () => regenerate());
  nudgeBtn.addEventListener("click", () => {
    // Slight seed mutation
    const mutated = options.seedString + "-" + Math.floor(Math.random() * 1000);
    regenerate(mutated);
  });
  resetViewBtn.addEventListener("click", () => {
    // No-op currently, canvas auto-resizes; we regenerate to reset
    regenerate(options.seedString);
  });

  for (const el of [categorySelect, heightDiff, closeness, complexity, mirror, swap]) {
    el.addEventListener("change", () => regenerate(options.seedString));
    if (el.tagName === "INPUT" && el.type === "range") {
      el.addEventListener("input", () => regenerate(options.seedString));
    }
  }

  copyPromptBtn.addEventListener("click", async () => {
    try { await navigator.clipboard.writeText(promptBox.value); copyPromptBtn.textContent = "Copied!"; }
    catch { /* ignore */ }
    finally { setTimeout(() => (copyPromptBtn.textContent = "Copy prompt"), 900); }
  });

  exportPngBtn.addEventListener("click", () => {
    const link = document.createElement("a");
    link.download = `couple-pose-${options.seedString}.png`;
    link.href = canvas.toDataURL("image/png");
    link.click();
  });

  exportJsonBtn.addEventListener("click", () => {
    const serialize = (m) => {
      const out = {}; for (const k of KEYPOINTS) out[k] = m.get(k);
      return out;
    };
    const payload = {
      options,
      interaction: currentPose.interaction,
      proportionsA: currentPose.proportionsA,
      proportionsB: currentPose.proportionsB,
      skeletonA: serialize(currentPose.A),
      skeletonB: serialize(currentPose.B),
      version: 1,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    const link = document.createElement("a");
    link.download = `couple-pose-${options.seedString}.json`;
    link.href = URL.createObjectURL(blob);
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 1000);
  });
}

window.addEventListener("DOMContentLoaded", main);
