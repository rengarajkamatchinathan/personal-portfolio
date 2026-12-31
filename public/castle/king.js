// The king: body, walk with planted feet, and a simulated cape. Used by walk.js.
// Units inside the figure are metres; the whole figure is scaled up to suit the castle.
window.makeCastleKing = ({ THREE, env, scene, stepHeight, snapToStep, seat, noise }) => {
const SCALE = 1.62, THIGH = .47, SHIN = .46, HIP = .98, ANKLE = .09;
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const mix = (a, b, k) => a + (b - a) * k;
const smooth = (a, b, x) => { const k = clamp((x - a) / (b - a)); return k * k * (3 - 2 * k); };

/* ---------- Materials ---------- */
const std = (o) => new THREE.MeshStandardMaterial(o);
const wear = window.makeCastleRegalia({ THREE, noise, env });
const { steel: metal, gold: trim, silver, croc, glove, cloth, linen } = wear;
const maskM = std({ color: 0x2c302d, metalness: 1, roughness: .8, envMap: env, envMapIntensity: .22 });

/* ---------- Helpers ---------- */
const part = (parent, geo, mat, x = 0, y = 0, z = 0) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; parent.add(m); return m; };
const pivot = (parent, x, y, z) => { const g = new THREE.Group(); g.position.set(x, y, z); parent.add(g); return g; };
const lathe = (pts, n = 24) => new THREE.LatheGeometry((pts[0][1] > pts[pts.length - 1][1] ? [...pts].reverse() : pts).map(([r, y]) => new THREE.Vector2(r, y)), n); // upwards, so it faces out
const ball = (r, n = 20) => new THREE.SphereGeometry(r, n, Math.round(n * .7));
const limb = (parent, mat, pts, y = 0) => part(parent, lathe(pts, 18), mat, 0, y, 0);

/* ---------- Guards' hood and mask ---------- */
const hoodGeo = (() => {
  const g = new THREE.SphereGeometry(.19, 40, 30, Math.PI / 2 + .6, Math.PI * 2 - 1.2, 0, Math.PI * .9), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i), up = Math.max(0, y) / .19, a = Math.atan2(x, z);
    const fold = 1 + .035 * Math.sin(a * 7 + y * 22) * (1 - up) + .02 * Math.sin(a * 13 - y * 30);
    const back = clamp(-z / .19), front = clamp(z / .19), low = Math.max(0, -y) / .19;
    p.setXYZ(i, x * fold * (.9 + low * .28), y * 1.16 + back * up * .02 - front * up * .012, z * fold * 1.1 + front * (.045 * (1 - low) + .01) - back * (.05 * up * (1.6 - up) + .02) - low * low * .02);
  }
  g.computeVertexNormals(); return g;
})();
const makeHead = (parent, y, mat) => {
  const h = pivot(parent, 0, y, 0); part(h, hoodGeo, mat, 0, .13, 0);
  part(h, lathe([[.125, .075], [.142, .02], [.16, -.03], [.215, -.085], [.27, -.12]], 36), mat).scale.z = .82;
  h.scale.setScalar(.9);
  const v = part(h, ball(.15), new THREE.MeshBasicMaterial({ color: new THREE.Color(.003, .005, .004) }), 0, .1, 0); v.scale.set(.88, 1.12, .98);
  // A hint of a steel mask deep in the hood
  const mask = part(h, ball(.115, 24), maskM, 0, .1, .052); mask.scale.set(.82, 1.12, .95); mask.castShadow = false;
  const eyes = [-1, 1].map((s) => { const e = part(h, ball(.0135, 10), new THREE.MeshBasicMaterial({ color: 0x113311 }), s * .04, .125, .148); e.scale.set(1.7, .5, .5); e.rotation.z = s * .18; e.castShadow = false; return e.material; });
  return { h, eyes };
};

/* ---------- Body ---------- */
const root = new THREE.Group(); root.scale.setScalar(SCALE); scene.add(root);
const body = pivot(root, 0, 0, 0), pelvis = pivot(body, 0, HIP, 0), torso = pivot(body, 0, 1.0, 0);
// The chest bends above the waist; "chest" keeps the same measurements as the torso
const spine = pivot(torso, 0, .14, 0), chest = pivot(spine, 0, -.14, 0);
const even = (pts, n) => new THREE.SplineCurve(pts.map(([r, y]) => new THREE.Vector2(r, y))).getSpacedPoints(n).map((p) => [p.x, p.y]);
// A curved plate: part of a tube, with its edges turned in. "at" is the angle it faces, 0 being the front.
const plate = (parent, pts, at, span, y = 0, n = 14) => { const p = [...pts].sort((a, b) => a[1] - b[1]), [a, b] = [p[0], p[p.length - 1]]; return part(parent, new THREE.LatheGeometry([[a[0] - .006, a[1] + .002], ...p, [b[0] - .006, b[1] - .002]].map(([r, h]) => new THREE.Vector2(r, h)), n, at - span / 2, span), silver, 0, y, 0); };
const rivet = (parent, r, at, y, flat = 1, size = .0042) => { const m = part(parent, ball(size, 8), silver, Math.sin(at) * r, y, Math.cos(at) * r * flat); m.castShadow = false; return m; };
{
  const g = lathe(even([[.184, .02], [.186, .1], [.196, .19], [.21, .28], [.224, .37], [.222, .43], [.2, .49], [.155, .535], [.085, .565]], 30), 64), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i); if (z > 0) p.setZ(i, z * (1 + .1 * Math.exp(-(((Math.abs(x) - .085) / .07) ** 2) - ((y - .385) / .075) ** 2))); }
  g.computeVertexNormals(); part(chest, g, wear.tunic).scale.z = .8;
}
part(pelvis, ball(.17, 24), cloth, 0, .0, 0).scale.set(1, .7, .78);
// Broad belt of black crocodile hide with silver keepers and a framed buckle
{
  limb(torso, croc, [[.2, -.05], [.21, -.046], [.211, 0], [.21, .046], [.2, .05]]).scale.z = .84;
  const frame = new THREE.Shape(), hole = new THREE.Path(), W = .066, T = .053;
  [[-W, -T + .012], [-W + .012, -T], [W - .012, -T], [W, -T + .012], [W, T - .012], [W - .012, T], [-W + .012, T], [-W, T - .012]].forEach(([x, y], i) => frame[i ? 'lineTo' : 'moveTo'](x, y));
  [[-.044, -.031], [.044, -.031], [.044, .031], [-.044, .031]].forEach(([x, y], i) => hole[i ? 'lineTo' : 'moveTo'](x, y)); frame.holes.push(hole);
  part(torso, new THREE.ExtrudeGeometry(frame, { depth: .007, bevelSize: .003, bevelThickness: .004, bevelSegments: 2 }), silver, 0, 0, .177);
  for (const s of [-1, 1]) { for (const y of [-.042, 0, .042]) { const d = part(torso, new THREE.OctahedronGeometry(.0068), silver, s * .055, y, .189); d.scale.z = .5; } plate(torso, [[.215, -.053], [.217, 0], [.215, .053]], s * .62, .06, 0, 3).scale.z = .84; }
}
// The cloak's clasps, a star and a tower, with a heavy chain between them
const clasp = (s) => {
  const g = pivot(chest, s * .152, .468, .168); g.rotation.set(-.3, s * .42, 0); const face = part(g, new THREE.CylinderGeometry(.05, .054, .012, 40), silver); face.rotation.x = Math.PI / 2;
  for (const [r, t] of [[.047, .0036], [.038, .0016]]) part(g, new THREE.TorusGeometry(r, t, 8, 40), silver, 0, 0, .007);
  if (s < 0) { for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, l = i % 2 ? .022 : .034, m = part(g, new THREE.ConeGeometry(.0068, l, 4), silver, Math.sin(a) * l * .5, Math.cos(a) * l * .5, .008); m.rotation.z = -a; } part(g, ball(.007, 12), silver, 0, 0, .009); }
  else { for (const [w, h, y] of [[.013, .05, 0], [.034, .009, .008], [.024, .007, -.02], [.02, .01, .024]]) part(g, new THREE.BoxGeometry(w, h, .008), silver, 0, y, .008); }
};
clasp(-1); clasp(1);
{
  const n = 17, chain = new THREE.InstancedMesh(new THREE.TorusGeometry(.0115, .0034, 8, 16), silver, n), o = new THREE.Object3D();
  for (let i = 0; i < n; i++) { const u = i / (n - 1) * 2 - 1, slope = Math.atan2(2 * u * .062, .125); o.position.set(u * .125, .4 + u * u * .062, .212 - u * u * .022); o.rotation.set(0, 0, 0); o.rotateY(u * .35); o.rotateZ(slope); o.rotateX(i % 2 ? 1.15 : -.2); o.scale.set(1.25, .82, 1); o.updateMatrix(); chain.setMatrixAt(i, o.matrix); }
  chain.castShadow = true; chest.add(chain);
}
// Cowl: the hood's cloth lying in folds round the neck and over the shoulders, down to the cape
{
  const NA = 120, NR = 32, g = new THREE.PlaneGeometry(1, 1, NA, NR), p = g.attributes.position;
  for (let j = 0; j <= NR; j++) for (let i = 0; i <= NA; i++) {
    const a = (i / NA * 2 - 1) * Math.PI, k = j / NR, sx = Math.sin(a), cz = Math.cos(a), fr = Math.max(0, cz) ** 1.5, bk = Math.max(0, -cz), sd = sx * sx;
    const edge = .215 + sd * .035 + bk * .055 - fr * .012, fold = Math.sin(k * 15 + Math.cos(a * 2) * 1.4 + sx * 1.8) * .0075 * Math.sin(Math.PI * Math.min(1, k * 1.15)) + Math.sin(a * 13 + k * 5) * .004 * k * (1 - fr * .7);
    // It starts against the neck, rises into a rolled collar and then falls
    const roll = Math.min(1, k / .16), q = clamp((k - .16) / .84);
    const r = mix(mix(.07, .118, roll), edge, q ** .85) + fold, y = mix(.59 + .056 * Math.sin(roll * 1.57) + bk * .02 * roll, .484 - fr * .024 + sd * .012 - bk * .012, q ** 1.3) + .012 * Math.sin(Math.PI * q) + fold * .8;
    p.setXYZ(j * (NA + 1) + i, sx * r, y, cz * r * mix(.98, cz > 0 ? .83 : .76, k) + .01 * (1 - k));
  }
  g.computeVertexNormals(); part(chest, g, cloth);
}
const head = { h: pivot(chest, 0, .625, 0) }, face = window.makeCastleFace({ THREE, noise, cloth, trim });
face.head.position.set(0, .122, .022); face.head.scale.setScalar(1.06); head.h.add(face.head);

const arms = [-1, 1].map((s) => {
  const a = pivot(chest, s * .26, .455, -.012), out = s * Math.PI / 2;
  // Shoulder: a domed plate over two riveted ones that flare outwards
  { const g = pivot(a, s * .008, .008, 0); g.rotation.z = -s * .3; g.scale.z = 1.12;
    part(g, new THREE.SphereGeometry(.104, 32, 12, 0, Math.PI * 2, 0, Math.PI * .5), silver).scale.y = .82;
    plate(g, [[.103, .012], [.111, -.03], [.112, -.05]], out, 3.5, 0, 22); plate(g, [[.104, -.04], [.108, -.075], [.117, -.1]], out, 2.7, 0, 18);
    for (let i = 0; i < 7; i++) rivet(g, .111, out + (i - 3) * .42, -.036); for (let i = 0; i < 5; i++) rivet(g, .114, out + (i - 2) * .5, -.09);
    for (const q of [-1, 1]) plate(g, [[.107, .02], [.115, -.03], [.115, -.052]], out + q * .62, .07, 0, 2);
  }
  limb(a, wear.mail([11, 7]), [[.066, .03], [.078, -.06], [.075, -.14], [.066, -.22], [.06, -.29]]);
  const f = pivot(a, 0, -.29, 0); part(f, ball(.0615), wear.mail([10, 4]));
  limb(f, wear.mail([10, 4]), [[.06, .01], [.063, -.05], [.05, -.2]]);
  // Silver bars across the outside of the arm, above and below the elbow
  plate(a, [[.079, -.176], [.079, -.19]], out, 2.3); plate(a, [[.075, -.216], [.075, -.23]], out, 2.3); plate(a, [[.07, -.256], [.07, -.27]], out, 2.3);
  plate(f, [[.069, -.012], [.069, -.026]], out, 2.3);
  if (s > 0) for (const [y, r, x, z] of [[-.125, .0785, .1, .12], [-.143, .0785, -.12, .06], [-.158, .0775, .16, -.14], [-.147, .08, -.3, -.2]]) { const w = limb(a, linen, [[r - .003, -.012], [r, -.009], [r + .001, 0], [r, .009], [r - .003, .012]], y); w.rotation.set(x, 0, z); } // bound with linen
  // Long gauntlet, flared at the elbow, with a square cuff over the hand
  limb(f, silver, [[.071, -.046], [.075, -.044], [.074, -.06], [.066, -.12], [.054, -.2], [.05, -.225]]);
  plate(f, [[.079, -.05], [.071, -.12], [.059, -.205]], out, 1.5, 0, 8); for (const q of [-1, 1]) for (let i = 0; i < 5; i++) rivet(f, mix(.079, .06, i / 4), out + q * .62, mix(-.062, -.195, i / 4), 1, .0032);
  { const seam = plate(f, [[.0768, -.05], [.0685, -.12], [.0567, -.205]], out + Math.PI, .05, 0, 2); seam.castShadow = false; }
  plate(f, [[.053, -.212], [.056, -.24], [.061, -.29]], out, 3.1, 0, 10); { const d = part(f, new THREE.TorusGeometry(.013, .0026, 8, 20), silver, s * .0595, -.258, 0); d.rotation.y = Math.PI / 2; for (let i = 0; i < 6; i++) part(f, ball(.0045, 8), silver, s * .0595, -.258 + Math.cos(i * Math.PI / 3) * .0075, Math.sin(i * Math.PI / 3) * .0075); }
  const hand = pivot(f, 0, -.245, 0); const palm = part(hand, ball(.042), glove, 0, -.035, .004); palm.scale.set(.6, 1.05, 1);
  part(hand, new THREE.CylinderGeometry(.036, .034, .05, 16), glove, 0, .005, 0);
  for (let i = 0; i < 4; i++) {
    const b = pivot(hand, 0, -.07, -.027 + i * .019); b.rotation.x = -.1; part(b, new THREE.CapsuleGeometry(.0098, .035, 4, 9), glove, 0, -.018, 0); part(b, ball(.0112, 10), glove, s * .002, .002, 0);
    const c = pivot(b, 0, -.042, 0); c.rotation.z = s * -.7; part(c, new THREE.CapsuleGeometry(.0089, .026, 4, 9), glove, 0, -.014, 0);
  }
  const th = part(hand, new THREE.CapsuleGeometry(.011, .035, 3, 7), glove, -s * .012, -.04, .042); th.rotation.x = -.5;
  return { a, f, s, hand };
});
const legs = [-1, 1].map((s) => {
  const h = pivot(pelvis, s * .095, 0, 0); limb(h, cloth, [[.001, .05], [.088, .03], [.094, -.08], [.082, -.28], [.066, -THIGH], [.06, -THIGH - .03]]);
  const k = pivot(h, 0, -THIGH, 0); part(k, ball(.062), cloth);
  // Knee: a faceted plate with a raised middle and a flared top
  plate(k, [[.086, .075], [.078, .05], [.081, 0], [.074, -.05], [.07, -.068]], 0, 2.5, 0, 5); plate(k, [[.089, .058], [.09, 0], [.079, -.056]], 0, .85, 0, 2);
  for (const q of [-1, 1]) for (const y of [.05, .0, -.045]) rivet(k, .082, q * .85, y, 1, .0036);
  // Greave: closed round the calf, a long raised panel in front, a riveted one on the outside
  limb(k, silver, [[.066, -.05], [.071, -.09], [.073, -.15], [.06, -.28], [.05, -.38], [.054, -.42]]);
  plate(k, [[.077, -.078], [.0795, -.15], [.067, -.28], [.057, -.375]], 0, 1.15, 0, 3); plate(k, [[.0815, -.1], [.0835, -.15], [.071, -.27]], 0, .5, 0, 2);
  plate(k, [[.075, -.1], [.077, -.15], [.064, -.29]], s * 1.6, 1.1, 0, 5); for (const q of [-1, 1]) for (let i = 0; i < 5; i++) rivet(k, mix(.0785, .066, i / 4), s * 1.6 + q * .44, mix(-.112, -.278, i / 4), 1, .0032);
  const f = pivot(k, 0, -SHIN, 0); part(f, ball(.052), silver, 0, .005, 0); plate(f, [[.06, .07], [.058, .03], [.066, -.03]], 0, 2.6, 0, 7);
  // Armoured shoe: overlapping plates down to a rounded toe
  for (let i = 0; i < 6; i++) { const u = i / 5; part(f, new THREE.SphereGeometry(.052, 22, 12, 0, Math.PI * 2, 0, Math.PI * .55), silver, 0, -.082, mix(-.012, .148, u)).scale.set(mix(.98, .7, u), mix(1.35, .68, u), .92); }
  part(f, ball(.045), silver, 0, -.052, -.03).scale.set(.95, .8, .9);
  part(f, new THREE.BoxGeometry(.088, .016, .25), glove, 0, -.083, .055);
  return { h, k, f, s, side: s > 0 ? .5 : 0, x: 0, z: 0, fromX: 0, fromZ: 0, toX: 0, toZ: 0, yaw: 0, down: true };
});
// Below the belt: a short skirt, longer tails open at the front, and the loose end of a sash.
// Each is a sheet from angle "from" to "to" (0 is the front), pushed by the knees.
const sheets = [
  { nu: 48, nv: 7, mat: wear.skirt, off: 0, from: () => -Math.PI, to: () => Math.PI, len: () => .34 },
  { nu: 56, nv: 8, mat: wear.tails, off: .02, from: (v) => .33 + v * .36, to: (v) => Math.PI * 2 - .33 - v * .36, len: (u) => .4 + .1 * Math.abs(u * 2 - 1) ** 5 },
  { nu: 6, nv: 12, mat: cloth, off: .036, from: (v) => .5 + v * .08, to: (v) => .5 + v * .08 + .4 * (1 - smooth(.6, 1.02, v)), len: (u) => .6 + .1 * u },
].map((s) => { s.geo = new THREE.PlaneGeometry(1, 1, s.nu, s.nv); s.mesh = part(body, s.geo, s.mat); s.mesh.frustumCulled = false; return s; });
// Cloth over the lap when seated
const lap = pivot(pelvis, 0, 0, 0);
{ const g = new THREE.PlaneGeometry(.46, 1, 30, 30), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), v = .5 - p.getY(i), run = v * .64, bendAt = .47, over = Math.max(0, run - bendAt), c = Math.min(over / .09, 1.57), knee = Math.cos((Math.abs(x) - .1) * 14); const fold = Math.sin(x * 38 + 1) * .014 * smooth(0, .25, over) + Math.sin(x * 61) * .006 * smooth(0, .2, over); const drop = over < .14 ? .09 * (1 - Math.cos(c)) : .09 + over - .14, out = over < .14 ? .09 * Math.sin(c) : .09; p.setXYZ(i, x * (1 + over * .12), .085 + knee * .03 - drop - Math.max(0, Math.abs(x) - .17) * 1.1, Math.min(run, bendAt) + out + knee * .012 + fold); }
  g.computeVertexNormals(); part(lap, g, wear.skirt); }

/* ---------- Cape: particles joined by stretch limits ---------- */
const NU = 44, NV = 18, COUNT = (NU + 1) * (NV + 1), LEN = 1.47;
const pos = new Float32Array(COUNT * 3), old = new Float32Array(COUNT * 3), rest = new Float32Array(COUNT * 3), links = [];
const id = (i, j) => j * (NU + 1) + i;
for (let j = 0; j <= NV; j++) for (let i = 0; i <= NU; i++) {
  const u = i / NU * 2 - 1, v = j / NV, a = u * mix(1.3, 1.9, smooth(0, .4, v)), gather = smooth(0, .3, v), deep = .75 + .25 * Math.sin(u * 5 + 1), r = mix(.262, .62, v), pleat = 1 + gather * mix(.13, .17, v) * deep * Math.cos(u * 23 + Math.sin(u * 4) * 1.2);
  rest.set([Math.sin(a) * r * 1.05 * pleat, 1.5 - Math.abs(u) ** 2 * .05 - v * LEN, -Math.cos(a) * r * mix(.7, 1, v) * pleat - .02 - v * .05 - u * u * .06 * (1 - v)], id(i, j) * 3);
}
{
  const add = (a, b, k) => { const d = Math.hypot(rest[a * 3] - rest[b * 3], rest[a * 3 + 1] - rest[b * 3 + 1], rest[a * 3 + 2] - rest[b * 3 + 2]) * SCALE; links.push([a, b, d, k]); };
  for (let j = 0; j <= NV; j++) for (let i = 0; i <= NU; i++) {
    if (j < NV) add(id(i, j), id(i, j + 1), 1); if (i < NU) add(id(i, j), id(i + 1, j), .9);
    if (i < NU && j < NV) { add(id(i, j), id(i + 1, j + 1), .35); add(id(i + 1, j), id(i, j + 1), .35); }
    if (j < NV - 1) add(id(i, j), id(i, j + 2), .3); if (i < NU - 1) add(id(i, j), id(i + 2, j), .45); if (i < NU - 3 && j > 3) add(id(i, j), id(i + 4, j), .3);
  }
}
const capeGeo = new THREE.PlaneGeometry(1, 1, NU, NV), cape = new THREE.Mesh(capeGeo, wear.cape);
capeGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(COUNT * 3), 3));
cape.castShadow = cape.receiveShadow = true; cape.frustumCulled = false; scene.add(cape);
const V = new THREE.Vector3(), was = new THREE.Vector3(1e9, 0, 0);
let bank = 0, behind = 9; // how far forward the cape may swing; he sits with it behind him
const resetCape = () => { for (let i = 0; i < COUNT; i++) { V.fromArray(rest, i * 3); root.localToWorld(V); V.toArray(pos, i * 3); V.toArray(old, i * 3); } };
const inside = (V, k, floorAt) => { // keep a particle out of the body, seat and ground
  V.x -= root.position.x; V.z -= root.position.z;
  const y = (V.y - root.position.y) / SCALE, c = Math.cos(root.rotation.y), s = Math.sin(root.rotation.y);
  let lx = V.x * c - V.z * s, lz = V.x * s + V.z * c;
  if (lz > behind) lz = behind;
  const rx = (y > 1.32 ? .3 : y > .95 ? .27 : .235) * SCALE, rz = (y > .95 ? .2 : .19) * SCALE, d = Math.hypot(lx / rx, lz / rz);
  if (d < 1 && y < 1.5) { const q = 1 / Math.max(d, .05); lx *= q; lz *= q; }
  V.x = lx * c + lz * s + root.position.x; V.z = -lx * s + lz * c + root.position.z;
  if (Math.abs(V.x) < seat.half && V.z < seat.front && V.z > seat.back - 1.5) {
    if (V.y < seat.top + .03) { if (seat.front - V.z < seat.top - V.y) V.z = seat.front + .02; else V.y = seat.top + .03; }
    if (V.z < seat.back + .04 && V.y > seat.top) V.z = seat.back + .04;
  }
  const fl = floorAt(V.z, V.x) + .035; if (V.y < fl) V.y = fl;
  return V;
};
const stepCape = (h, time, wind) => {
  const damp = .982, gust = Math.sin(time * .9) * .5 + Math.sin(time * 2.3 + 1) * .3 + .6;
  for (let i = NU + 1; i < COUNT; i++) {
    const n = i * 3, ph = pos[n] * 1.7 + pos[n + 1] * 1.3;
    const fx = wind * (gust * 2.6 + Math.sin(time * 3.1 + ph) * 1.5), fz = wind * (1.8 * gust + Math.cos(time * 2.7 + ph * 1.4) * 1.6), fy = -11 + wind * Math.sin(time * 4 + ph) * 1.2;
    const f = [fx, fy, fz];
    for (let a = 0; a < 3; a++) { const p = pos[n + a]; pos[n + a] = p + clamp((p - old[n + a]) * damp, -.09, .09) + f[a] * h * h; old[n + a] = p; }
  }
  for (let j = 0; j <= 0; j++) for (let i = 0; i <= NU; i++) { V.fromArray(rest, id(i, j) * 3); V.y -= 1; chest.localToWorld(V); V.toArray(pos, id(i, j) * 3); }
  for (let it = 0; it < 6; it++) {
    for (const [a, b, d, k] of links) {
      const p = a * 3, q = b * 3, x = pos[q] - pos[p], y = pos[q + 1] - pos[p + 1], z = pos[q + 2] - pos[p + 2], l = Math.sqrt(x * x + y * y + z * z) || 1e-6;
      const wa = a > NU ? 1 : 0, wb = b > NU ? 1 : 0; if (!(wa + wb)) continue;
      const e = (l - d) / l * k / (wa + wb);
      pos[p] += x * e * wa; pos[p + 1] += y * e * wa; pos[p + 2] += z * e * wa; pos[q] -= x * e * wb; pos[q + 1] -= y * e * wb; pos[q + 2] -= z * e * wb;
    }
    if (it % 3 === 0) for (let i = NU + 1; i < COUNT; i++) {
      inside(V.fromArray(pos, i * 3), i, stepHeight);
      const n = i * 3; if (Math.abs(V.x - pos[n]) + Math.abs(V.y - pos[n + 1]) + Math.abs(V.z - pos[n + 2]) > .015) { old[n] = V.x; old[n + 1] = V.y; old[n + 2] = V.z; } // a push must not become speed
      if (V.y <= stepHeight(V.z, V.x) + .036) { old[i * 3] += (V.x - old[i * 3]) * .5; old[i * 3 + 2] += (V.z - old[i * 3 + 2]) * .5; } // drags on stone
      V.toArray(pos, i * 3);
    }
  }
};
const moveCape = (dt, time, wind, still) => {
  const dx = root.position.x - was.x, dy = root.position.y - was.y, dz = root.position.z - was.z, dist = Math.hypot(dx, dy, dz);
  root.updateMatrixWorld(true);
  if (dist > 5 || still) { resetCape(); if (still) for (let i = 0; i < 70; i++) stepCape(1 / 60, 2 + i / 60, wind * .5); else for (let i = 0; i < 20; i++) stepCape(1 / 60, time, wind); }
  else {
    // The cloth only feels part of a run, or it would fly flat out behind him
    const feel = Math.min(dist, 3.4 * dt), k = dist ? 1 - feel / dist : 0;
    for (let i = 0; i < COUNT; i++) { const n = i * 3; pos[n] += dx * k; pos[n + 1] += dy * k; pos[n + 2] += dz * k; old[n] += dx * k; old[n + 1] += dy * k; old[n + 2] += dz * k; }
    bank = Math.min(bank + dt, 3 / 60); while (bank >= 1 / 60) { bank -= 1 / 60; stepCape(1 / 60, time, wind); }
  }
  was.copy(root.position);
  capeGeo.attributes.position.array.set(pos); capeGeo.attributes.position.needsUpdate = true; capeGeo.computeVertexNormals();
};

/* ---------- Fewer, larger meshes: pieces that never move against each other are joined, by material ---------- */
const bake = (top, moving) => {
  const M = new THREE.Matrix4(), up = new THREE.Matrix4(), spent = [];
  top.updateMatrixWorld(true);
  for (const owner of [top, ...moving]) {
    if (owner.isMesh) continue;
    const kinds = new Map();
    const collect = (node) => { for (const c of node.children) { if (moving.has(c)) continue; if (c.isMesh && !c.isInstancedMesh && c.visible) { const key = [c.material.uuid, c.castShadow, Object.keys(c.geometry.attributes).sort()].join(); if (!kinds.has(key)) kinds.set(key, []); kinds.get(key).push(c); } collect(c); } };
    collect(owner); up.copy(owner.matrixWorld).invert();
    for (const list of kinds.values()) {
      if (list.length < 2) continue;
      const geos = list.map((m) => (m.geometry.index ? m.geometry.toNonIndexed() : m.geometry.clone()).applyMatrix4(M.multiplyMatrices(up, m.matrixWorld))), g = new THREE.BufferGeometry();
      for (const [name, a] of Object.entries(geos[0].attributes)) { const all = new Float32Array(geos.reduce((n, q) => n + q.attributes[name].array.length, 0)); let i = 0; for (const q of geos) { all.set(q.attributes[name].array, i); i += q.attributes[name].array.length; } g.setAttribute(name, new THREE.BufferAttribute(all, a.itemSize)); }
      const m = new THREE.Mesh(g, list[0].material); m.castShadow = list[0].castShadow; m.receiveShadow = true; owner.add(m); spent.push(...list);
    }
  }
  spent.forEach((m) => m.parent.remove(m));
};
bake(face.head, new Set(face.moving));
bake(root, new Set([body, pelvis, torso, spine, chest, head.h, face.head, lap, ...sheets.map((s) => s.mesh), ...arms.flatMap((l) => [l.a, l.f, l.hand]), ...legs.flatMap((l) => [l.h, l.k, l.f])]));

/* ---------- Walk ---------- */
// Phase 0 is the right heel landing (s = -1). A slow, heavy, upright walk: long steps, weight carried
// over the standing leg, hips and chest turning against each other, head kept level. Faster, it opens
// into a run with both feet off the ground. A foot on the ground never moves until it is lifted.
const REACH = 1.4; // furthest a foot may be from under him
const angle = (a) => Math.atan2(Math.sin(a), Math.cos(a));
const ease = (rate, dt) => 1 - Math.exp(-rate * dt);
let phase = .6, amp = 0, headTurn = 0, roll = 0, lastX = 1e9, lastZ = 0;
const update = (dt, time, { x, z, yaw, speed, turnRate, accel, rise, sit, wake, align, look, wind, glow, still }) => {
  const fx = Math.sin(yaw), fz = Math.cos(yaw), stairs = Math.abs(rise); // forward; his left is (fz, -fx)
  const moved = Math.hypot(x - lastX, z - lastZ), jumped = moved > 5; lastX = x; lastZ = z;
  // Body height: the average of the steps around him, so he rises smoothly on stairs
  let groundY = 0; for (let i = -6; i <= 6; i++) groundY += stepHeight(z + fz * i * .2, x + fx * i * .2) / 13;
  groundY += Math.min(.1, stairs * .086);

  // Turning on the spot takes small steps too
  const pace = Math.max(speed, Math.abs(turnRate) * .5 * (1 - sit)), ahead = pace > .01 ? speed / pace : 0;
  amp += ((pace > .22 && !still ? 1 : 0) - amp) * ease(pace > .22 ? 8 : 5, dt);
  const A = smooth(0, 1, amp) * (1 - sit), run = smooth(3.2, 5.6, speed * (1 + stairs * .5));
  const stance = mix(.64, .42, run);
  // On stairs each foot passes one step and lands on the next; running, he takes them two at a time
  const flat = mix(mix(1.3, 2.8, clamp(speed / 2.9)), 4.7, run), stride = mix(flat, mix(2.05, 4.1, run), smooth(.3, .8, stairs));
  phase = (phase + (jumped ? 0 : Math.max(moved, Math.abs(turnRate) * .5 * dt * (1 - sit))) / stride) % 1;

  root.position.set(x - fx * sit * .72, groundY, z - fz * sit * .72); root.rotation.y = yaw;
  const seatDrop = sit * (HIP - seat.hip / SCALE), w = phase * Math.PI * 2;
  const sway = -Math.cos(w - 1.75), twist = Math.cos(w - .1), list = -Math.cos(w - 1.45);
  const bounce = mix(-Math.cos(2 * (w - .4)) * .019, -Math.cos(2 * (w - 1.32)) * .042, run);
  body.position.set(sway * mix(.034, .016, run) * A, -seatDrop - (.034 + stairs * .02 + run * .035) * A + bounce * A, 0);
  pelvis.rotation.set(0, twist * mix(.13, .2, run) * A, list * .062 * A);

  for (const l of legs) {
    const f = (phase + l.side) % 1, down = f < stance, wide = l.s * mix(.062, .04, run) * SCALE;
    const standX = l.s * .1 * SCALE, standZ = l.s * .05 * SCALE; // feet together when he stops
    if (amp < .04 || jumped) { // ready to set off from where he stands
      l.x = l.fromX = l.toX = x + fz * standX + fx * standZ; l.z = l.fromZ = l.toZ = z - fx * standX + fz * standZ; l.yaw = yaw; l.down = down;
      if (l.side) phase = .6;
    }
    let y, pitch;
    if (down) {
      if (!l.down) { l.x = l.toX; l.z = l.toZ; }
      y = stepHeight(l.z, l.x);
      pitch = f < .12 ? mix(-.3, -.12, run) * (1 - smooth(0, .12, f)) : .82 * smooth(stance * .6, stance, f) ** 1.5;
    } else {
      const u = (f - stance) / (1 - stance);
      if (u < .7) { // aim for where he will be; after that he is committed to the step
        const far = stride * ahead * (stance * .5 + 1 - f), turned = yaw + turnRate * .12;
        const tx = x + Math.sin(turned) * far + Math.cos(turned) * wide, tz = snapToStep(z + Math.cos(turned) * far - Math.sin(turned) * wide);
        const k = l.down ? 1 : ease(22, dt); // l.down here: this is the moment he lifts it
        l.toX += (tx - l.toX) * k; l.toZ += (tz - l.toZ) * k;
      }
      if (l.down) { l.fromX = l.x; l.fromZ = l.z; }
      const e = u * u * (3 - 2 * u), a = stepHeight(l.fromZ, l.fromX), b = stepHeight(l.toZ, l.toX);
      l.x = mix(l.fromX, l.toX, e); l.z = mix(l.fromZ, l.toZ, e);
      // Up a step he lifts first and then reaches; down a step he reaches first
      const height = b > a ? smooth(0, .55, u) : smooth(.35, 1, u);
      y = mix(a, b, height) + Math.sin(Math.PI * Math.min(1, u * 1.08)) ** 1.2 * (.075 + Math.abs(b - a) * .2 + run * .3);
      y = Math.max(y, stepHeight(l.z, l.x) + .01);
      pitch = u < .5 ? mix(.82, .05 + run * .5, smooth(0, .5, u)) : mix(.05 + run * .5, mix(-.3, -.12, run), smooth(.5, 1, u));
      l.yaw += angle(yaw - l.yaw) * ease(12, dt);
    }
    l.down = down;
    // From the world into the king's own directions
    let dx = l.x - x, dz = l.z - z; const long = Math.hypot(dx, dz);
    if (long > REACH) { dx *= REACH / long; dz *= REACH / long; }
    const lift = 4 * amp * (1 - amp) * .06;
    const side = mix(standX, dx * fz - dz * fx, A) / SCALE, local = mix(standZ, dx * fx + dz * fz, A) / SCALE;
    y = mix(stepHeight(z + fz * standZ, x + fx * standZ), y, A) + lift; pitch *= A;

    const hipZ = -l.s * .095 * Math.sin(pelvis.rotation.y), hipY = l.s * .095 * Math.sin(pelvis.rotation.z);
    const az = mix(local - hipZ - Math.sin(Math.max(0, pitch)) * .02, .5 + l.s * .045, sit), ay = mix((y - groundY) / SCALE + ANKLE + Math.max(0, Math.sin(pitch)) * .15 + Math.max(0, -Math.sin(pitch)) * .03, ANKLE - .02, sit);
    const hy = HIP + body.position.y + hipY, dy = hy - ay, d = Math.min(Math.hypot(dy, az), THIGH + SHIN - .004), line = Math.atan2(az, dy);
    const up = Math.acos(clamp((THIGH * THIGH + d * d - SHIN * SHIN) / (2 * THIGH * d), -1, 1)), bend = Math.PI - Math.acos(clamp((THIGH * THIGH + SHIN * SHIN - d * d) / (2 * THIGH * SHIN), -1, 1));
    const lean = clamp((side - l.s * .095 - body.position.x) / Math.max(.5, dy), -.4, .4);
    l.h.rotation.set(-(line + up), -pelvis.rotation.y, mix(lean, l.s * .16, sit) - pelvis.rotation.z); l.k.rotation.x = bend;
    l.f.rotation.x = pitch - bend + line + up; l.f.rotation.y = l.s * (.12 + sit * .15) + clamp(angle(l.yaw - yaw), -.6, .6) * A;
    l.kneeZ = Math.sin(line + up) * THIGH + hipZ; l.kneeY = hy - Math.cos(line + up) * THIGH; l.toeZ = az; l.toeY = ay;
  }

  behind = align > .3 || sit > 0 ? mix(.6, .06, Math.max(sit, align)) * SCALE : 9;
  const breathe = still ? 0 : Math.sin(time * 1.5) * .008;
  // He looks where he is about to go before his body gets there
  headTurn += (clamp(look + turnRate * .16, -.75, .75) * (1 - sit) - headTurn) * ease(5, dt);
  const glance = still ? 0 : (Math.sin(time * .37) + Math.sin(time * .23 + 2)) * .05 * (1 - sit) + Math.sin(time * .3) * .05 * wake;
  // Weight: into a turn, forward to set off, back to stop, into the climb
  roll += (clamp(-turnRate * speed * .0085, -.13, .13) - roll) * ease(7, dt);
  const tilt = (clamp(accel * .017, -.09, .08) + run * .11 + (rise > 0 ? rise * .075 : rise * .03)) * (1 - sit);
  const waistYaw = twist * .035 * A, chestYaw = -Math.cos(w - .35) * mix(.115, .2, run) * A;
  const waistRoll = -list * .03 * A + roll, chestRoll = -list * .034 * A * Math.cos(.25) + roll * .4;
  torso.rotation.set(mix(.005 + tilt, mix(.2, .02, wake), sit) + Math.cos(2 * w - .9) * .012 * A, waistYaw, waistRoll);
  spine.rotation.set(mix(-.05, mix(.2, -.03, wake), sit) - breathe + Math.cos(2 * w - 1.7) * .014 * A, chestYaw, chestRoll);
  torso.position.z = -sit * .03;
  // The head stays level
  head.h.rotation.set(mix(.015 - tilt * .85, mix(.5, -.06, wake), sit) - Math.cos(2 * w - 2.2) * .014 * A, -(waistYaw + chestYaw) * .88 + glance + headTurn, -(waistRoll + chestRoll) * .8);
  for (const arm of arms) {
    const { a, f, s, hand } = arm, back = Math.cos(w - .12 + (s > 0 ? Math.PI : 0)), late = Math.cos(w - .6 + (s > 0 ? Math.PI : 0));
    // Free arm: swings from the shoulder, the elbow and hand follow a moment later
    a.rotation.set(mix(.05 + (back * mix(.25, .5, run) - .03) * A + breathe, -.42, sit), mix(-s * .12, -s * .1, sit), s * mix(.15 + breathe * 2, .3, sit));
    f.rotation.set(mix(-.24 - (.14 - late * .17) * A - run * .85 * A, -1.1, sit), 0, mix(-s * .1, s * .1, sit)); hand.rotation.set(late * .14 * A, 0, 0);
  }
  // Eyes closed while he rests on the throne; they open, then burn green
  face.update(time, mix(1, smooth(.1, .5, wake), sit), clamp(smooth(.5, 1, wake) + glow - wake), still);

  // The skirt and tails follow the knees and shins
  const worn = sit < .55; lap.visible = !worn; for (const s of sheets) s.mesh.visible = worn;
  if (worn) for (const { geo, nu, nv, off, from, to, len } of sheets) {
    const p = geo.attributes.position, [L, Rr] = legs;
    for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) {
      const v = j / nv, u = i / nu, a = mix(from(v), to(v), u), sx = Math.sin(a), cz = Math.cos(a), side = smooth(-.4, .4, sx), yv = 1.01 - v * len(u), t = (1.02 - yv) / .74;
      // Where each leg is at this height; below a raised knee the cloth hangs down from it
      const at = (l) => yv > l.kneeY ? l.kneeZ * clamp((1.02 - yv) / Math.max(.05, 1.02 - l.kneeY)) : mix(l.kneeZ, l.toeZ, clamp((l.kneeY - yv) / Math.max(.05, l.kneeY - l.toeY)));
      const drape = (l) => { const z = at(l); return cz > 0 && yv < l.kneeY ? Math.max(z, l.kneeZ * .72) : z; };
      const leg = mix(drape(L), drape(Rr), side);
      const push = cz > 0 ? Math.max(leg, -.04) + .02 * t + .075 * clamp(leg / .2) * Math.min(1, t * 3) : Math.min(leg, .04) - .02 * t, r = (mix(.185, .26, Math.min(1, t * 1.5)) + off * (.4 + v)) * (1 + .035 * t * Math.sin(a * 9));
      p.setXYZ(j * (nu + 1) + i, sx * r * (1 + .05 * t), yv, cz * r * .84 + push * Math.abs(cz) ** .6);
    }
    p.needsUpdate = true; geo.computeVertexNormals();
  }
  moveCape(dt, time, wind, still);
};
return { root, face: face.head, update, gait: () => phase, makeHead, metal, trim, wool: wear.wool, weave: wear.weave };
};
