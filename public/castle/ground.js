// The shape of the walk: how high the stone is, and where the king and the camera cannot go.
// The route runs along z: battlefield (472 to 326), forest (326 to 192), bridge (182 to 30), great stairs (30 to 2), doors (-3), hall, dais, throne (-80.6).
{
const STEPS = 28, S0 = 30, S1 = 2, FLOOR = 10, D0 = -68, D1 = -75.7, DSTEPS = 7, DH = .5, HALL_END = -92;
const DAIS_CORNER = 3.4; // the dais has angled front corners
const daisWidth = (i) => 21 - i * 1.7;
const stairWidth = (z) => 15 + 15 * (z - S1) / (S0 - S1);

/* ---------- Battlefield and forest: rolling ground, craters, a ridge round the edge and a cliff at the chasm ---------- */
const FIELD = 182, FIELD_END = 472, WOOD = { from: 196, to: 326 };
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const smooth = (a, b, x) => { const k = clamp((x - a) / (b - a)); return k * k * (3 - 2 * k); };
const hash = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
const lump = (x, y) => { const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v); return (hash(i, j) * (1 - a) + hash(i + 1, j) * a) * (1 - b) + (hash(i, j + 1) * (1 - a) + hash(i + 1, j + 1) * a) * b; };
// The path runs straight, except where it winds through the forest (battlefield.js draws the same curve)
const pathX = (z) => { const k = clamp((z - 196) / 126); return Math.sin(k * Math.PI * 3) * Math.sin(k * Math.PI) * 9; };
// Things the king walks round: x, z, radius, kind, then how it is turned
const WRECKS = [
  [-20, 398, 4.2, 'engine', .5], [27, 436, 4.2, 'engine', -2.2], [23, 373, 3.4, 'tower', .4, -.1], [-32, 444, 3.4, 'tower', 1.1, .16],
  [10, 422, 2.4, 'cart', .7], [-11, 359, 2.4, 'cart', -2], [-27, 376, 2.4, 'cart', 1.4],
  [-9, 437, 1.6, 'stakes', .4], [-13, 417, 1.6, 'stakes', -.3], [12, 402, 1.6, 'stakes', .3], [17, 397, 1.6, 'stakes', .2], [9.5, 352, 1.6, 'stakes', -.5], [-16, 346, 1.6, 'stakes', .2], [31, 392, 1.6, 'stakes', 1.2],
  [16, 451, .7, 'tree', 1.4], [-24, 424, .7, 'tree', 3.7], [30, 356, .7, 'tree', 5.2], [-34, 358, .7, 'tree', .6],
  [15, 362, 1.9, 'rock', 0], [-28, 408, 2.2, 'rock', 1], [35, 423, 2.6, 'rock', 2], [-18, 456, 2, 'rock', 0], [8, 460, 1.4, 'rock', 1], [-21, 339, 1.7, 'rock', 2],
  [-6.4, 186, 1.7, 'gate'], [6.4, 186, 1.7, 'gate']
];
const CRATERS = [[-8, 402, 4, 1.3], [14, 412, 5, 1.6], [7.5, 383, 3.2, 1], [-17, 380, 5.5, 1.7], [24, 354, 4, 1.3], [-8, 449, 3.4, 1.1], [21, 462, 4.4, 1.4], [-30, 392, 4.6, 1.5]]; // x, z, radius, depth
const fieldHeight = (x, z) => {
  const side = Math.abs(x), off = smooth(2.5, 14, Math.abs(x - pathX(z)));
  let h = ((lump(x * .07 + 9, z * .07) - .5) * 2.6 + (lump(x * .21, z * .21 + 5) - .5) * .8) * (.16 + off * .84) + (lump(x * .7 + 3, z * .7) - .5) * .14;
  for (const [a, b, r, d] of CRATERS) { const q = Math.hypot(x - a, z - b) / r; if (q < 1.5) h += -d * (1 - smooth(0, 1, q)) + d * .28 * Math.exp(-(((q - 1.05) / .22) ** 2)); }
  h *= smooth(183, 197, z);
  const rough = lump(x * .035 + 4, z * .035) * .65 + lump(x * .1, z * .1 + 8) * .25 + lump(x * .3, z * .3) * .1;
  h += (smooth(38, 130, side) * 62 + smooth(466, 570, z) * 48) * (.3 + rough * 1.15);
  const edge = 181 + lump(x * .11 + 2, 7) * 9 * smooth(9, 24, side);
  return h - smooth(0, 13, edge - z) * (118 + smooth(38, 130, side) * 60) - .03;
};
// Sampled once on the same grid the ground is drawn from, so his feet meet what you see
const GRID = { x0: -45, x1: 45, z0: 176, z1: 472, cell: .9 };
GRID.w = Math.round((GRID.x1 - GRID.x0) / GRID.cell) + 1; GRID.d = Math.floor((GRID.z1 - GRID.z0) / GRID.cell) + 2;
const heights = new Float32Array(GRID.w * GRID.d);
for (let j = 0; j < GRID.d; j++) for (let i = 0; i < GRID.w; i++) heights[j * GRID.w + i] = fieldHeight(GRID.x0 + i * GRID.cell, GRID.z0 + j * GRID.cell);
const onField = (x, z) => {
  const u = (x - GRID.x0) / GRID.cell, v = (z - GRID.z0) / GRID.cell, i = Math.floor(u), j = Math.floor(v);
  if (i < 0 || j < 0 || i > GRID.w - 2 || j > GRID.d - 2) return fieldHeight(x, z);
  const a = u - i, b = v - j, n = j * GRID.w + i, h10 = heights[n + 1], h01 = heights[n + GRID.w];
  return a + b < 1 ? heights[n] + (h10 - heights[n]) * a + (h01 - heights[n]) * b : heights[n + GRID.w + 1] + (h01 - heights[n + GRID.w + 1]) * (1 - a) + (h10 - heights[n + GRID.w + 1]) * (1 - b);
};

// Forest trees: x, z, size, kind (0 and 1 spruce, 2 pine), turn. Thick at the sides, clear along the path.
const TREES = [];
{
  let seed = 77; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 6000 && TREES.length < 330; i++) {
    const size = 1.35 + rnd() ** 1.6 * 1.1, z = WOOD.from + rnd() * (WOOD.to - WOOD.from), x = (rnd() - .5) * 92, off = Math.abs(x - pathX(z)), edge = smooth(326, 306, z) * smooth(194, 206, z);
    if (off < 3.2 + size * 1.9 || rnd() > .25 + edge * .75 || fieldHeight(x, z) < -1.6 || TREES.some((t) => Math.hypot(t[0] - x, t[1] - z) < 3.3)) continue;
    TREES.push([x, z, size, rnd() < .16 ? 2 : rnd() * 2 | 0, rnd() * 6]);
  }
}

// Exact height of the ground at a point
const stepHeight = (z, x = 0) => {
  if (z > FIELD) return onField(x, z);
  if (z > S0) return 0;
  if (z > S1) return Math.min(STEPS, Math.floor((S0 - z) * STEPS / (S0 - S1)) + 1) * FLOOR / STEPS;
  if (z > D0) return FLOOR;
  const side = Math.abs(x), depth = (D0 - D1) / DSTEPS;
  let up = 0;
  while (up < DSTEPS) {
    const half = daisWidth(up) / 2, front = D0 - up * depth - Math.max(0, side - (half - DAIS_CORNER));
    if (side > half || z > front) break;
    up++;
  }
  return FLOOR + up * DH;
};
// The middle of the step a foot would land on
const snapToStep = (z) => {
  for (const [a, b, n] of [[S0, S1, STEPS], [D0, D1, DSTEPS]]) if (z < a && z > b) { const d = (a - b) / n; return a - (Math.floor((a - z) / d) + .45) * d; }
  return z;
};

const COLUMN = { x: 10.4, first: -10, gap: 11, count: 8 };
const GUARD = { x: 6.2, first: -35, gap: 9.5, count: 4 };
const nearest = ({ first, gap, count }, z) => first - gap * Math.min(count - 1, Math.max(0, Math.round((first - z) / gap)));

// doorOpen: 0 shut, 1 open
const blocked = (x, z, doorOpen) => {
  const side = Math.abs(x);
  if (z > FIELD) return z > FIELD_END - 4 || side > Math.min(40, 3.5 + (z - FIELD) * 1.2) || WRECKS.some(([a, b, r]) => Math.hypot(x - a, z - b) < r + .5) || (z < WOOD.to + 1 && TREES.some(([a, b, size]) => Math.hypot(x - a, z - b) < size * .17 + .45));
  if (z > S0) return side > 3.5;
  if (z > S1) return side > stairWidth(z) / 2 - .7;
  if (z > 0) return side > 6.8;
  if (z > -9) return side > 3.8 || (doorOpen < .75 && z < -1.4 && z > -4);
  if (side > 12.9 || z < -80.2) return true;
  if (Math.abs(side - COLUMN.x) < 1.85 && Math.abs(z - nearest(COLUMN, z)) < 1.85) return true;
  if (Math.hypot(side - GUARD.x, z - nearest(GUARD, z)) < 1.25) return true;
  if (Math.hypot(side - 6.2, z + 77.5) < 1.4) return true; // fires beside the throne
  return side < 2.4 && z < -79.25;
};

const cameraBlocked = (x, y, z) => {
  const side = Math.abs(x);
  if (z > FIELD) return y < stepHeight(z, x) + .45;
  if (z > S0 ? side < 5 : z > S1 ? side < stairWidth(z) / 2 : true) if (y < stepHeight(z, x) + .4) return true;
  if (z > -.2) return z < 1.5 && side > 5 && side < 7.5 && y > FLOOR + 2.6 && y < FLOOR + 5 ? true : false;
  if (z > -8.4) return side > 3.9 || y > 25;
  if (side > 13.2 || y > 42 || z < HALL_END + 1) return true;
  if (Math.abs(side - COLUMN.x) < 1.6 && Math.abs(z - nearest(COLUMN, z)) < 1.6) return true;
  return side < 2.6 && z < -79.6 && y < FLOOR + DSTEPS * DH + 13.5;
};

window.castleGround = { WOOD, TREES, pathX, FIELD, FIELD_END, WRECKS, CRATERS, GRID, fieldHeight, STEPS, S0, S1, FLOOR, D0, D1, DSTEPS, DH, HALL_END, DAIS_CORNER, daisWidth, stepHeight, snapToStep, blocked, cameraBlocked };
}
