// The king's head: a stylised sculpted face, hair, glasses and crown. Used by king.js.
// Sizes are metres, measured from the middle of the head. The face looks along +z.
window.makeCastleFace = ({ THREE, noise, cloth, trim }) => {
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const mix = (a, b, k) => a + (b - a) * k;
const smooth = (a, b, x) => { const k = clamp((x - a) / (b - a)); return k * k * (3 - 2 * k); };
let seed = 11; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const std = (o) => new THREE.MeshStandardMaterial(o);
const srgb = (r, g, b) => new THREE.Color().setRGB(r / 255, g / 255, b / 255, THREE.SRGBColorSpace);
const head = new THREE.Group();
const add = (geo, mat, x = 0, y = 0, z = 0, parent = head) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; parent.add(m); return m; };
const H = .118, EYE = { x: .0305, y: .003, r: .0132 };

/* ---------- Sculpt ---------- */
const bump = (x, y, cx, cy, sx, sy) => Math.exp(-(((x - cx) / sx) ** 2) - ((y - cy) / sy) ** 2);
const pair = (x, y, cx, cy, sx, sy) => bump(Math.abs(x), y, cx, cy, sx, sy);
const width = (y) => .0755 * mix(1, .8, smooth(.0, 1, (-y - .012) / .1)) * mix(1, .95, smooth(.03, .1, y));
const features = (x, y) => {
  const t = clamp((.018 - y) / .05), nose = mix(.006, .0235, t ** 1.15) * Math.exp(-((x / mix(.0075, .0112, t)) ** 2)) * smooth(-.045, -.031, y) * (1 - smooth(.012, .034, y)) + .0042 * bump(x, y, 0, -.0275, .009, .0085);
  const line = y + .0585 - Math.abs(x) * .06 + bump(x, 0, 0, 0, .005, 1) * .0012;
  return nose + .0055 * pair(x, y, .03, .0245, .021, .0075) - .0125 * pair(x, y, EYE.x, .002, .0165, .0115) + .0075 * pair(x, y, .0125, -.0325, .0058, .0062)
    + .0055 * pair(x, y, .042, -.022, .02, .018) + .0065 * bump(x, y, 0, -.057, .029, .018) - .0016 * bump(x, y, 0, -.0465, .0028, .005)
    + .0048 * pair(x, y, .006, -.0535, .011, .0036) + .0062 * bump(x, y, 0, -.0645, .0145, .0048) - .0042 * Math.exp(-((line / .0014) ** 2)) * Math.exp(-((x / .022) ** 4))
    - .0035 * bump(x, y, 0, -.0745, .016, .005) + .0075 * bump(x, y, 0, -.093, .019, .012) + .003 * pair(x, y, .045, -.075, .016, .02);
};
const front = (x, y) => { const a = x / width(y), b = y / H, d = Math.max(0, Math.max(0, 1 - b * b) ** .8 - a * a); return .09 * Math.sqrt(d) ** .78 + features(x, y); };
const skin = srgb(143, 91, 63), lip = srgb(126, 66, 57), warm = srgb(148, 78, 56), shade = srgb(78, 46, 33), dark = srgb(30, 21, 17);
const skinM = std({ vertexColors: true, roughness: .58 });
{
  const NU = 170, NV = 210, p = [], c = [], ix = [], q = new THREE.Color();
  for (let j = 0; j <= NV; j++) for (let i = 0; i <= NU; i++) {
    const u = i / NU * 2 - 1, az = Math.PI * (.42 * u + .58 * u ** 3), pol = Math.PI * j / NV, ring = Math.sin(pol) ** .8, dx = Math.sin(az) * ring, dy = Math.cos(pol), dz = Math.cos(az) * ring;
    const y = H * dy, x = width(y) * dx; let z;
    if (dz > 0) { const k = smooth(.04, .4, dz); z = .09 * dz ** .78 + features(x, y) * k; } else z = .102 * dz * mix(1, .72, smooth(.02, .11, -y));
    p.push(x, y, z);
    const n = noise(x * 420 + 50, y * 420 + 50) - .5, big = noise(x * 60 + 90, y * 60 + 20) - .5, f = dz > .05 ? 1 : 0;
    q.copy(skin).lerp(warm, f * clamp(.45 * pair(x, y, .04, -.02, .018, .016) + .5 * bump(x, y, 0, -.03, .013, .01)));
    q.lerp(shade, f * clamp(.55 * pair(x, y, EYE.x, -.003, .019, .013) + .16 * big));
    const jaw = f * smooth(-.028, -.075, y) * (.32 + .1 * smooth(.02, .05, Math.abs(x))), tache = f * bump(x, y, 0, -.0475, .024, .0055);
    q.lerp(dark, clamp((jaw + tache * .42) * (.8 + n * .7)) * .75);
    const lips = f * clamp(1.35 * Math.exp(-((x / .0235) ** 4)) * Math.exp(-(((y + .0595) / mix(.0095, .003, clamp(Math.abs(x) / .024))) ** 4)));
    q.lerp(lip, lips * .9); q.lerp(shade, f * .75 * Math.exp(-(((y + .0585 - Math.abs(x) * .06) / .0011) ** 2)) * Math.exp(-((x / .021) ** 4)));
    q.lerp(shade, f * .8 * pair(x, y, .0072, -.0415, .0036, .0024)); q.multiplyScalar(1 + n * .1); c.push(q.r, q.g, q.b);
  }
  for (let j = 0; j < NV; j++) for (let i = 0; i < NU; i++) { const a = j * (NU + 1) + i, b = a + NU + 1; ix.push(a, b, a + 1, b, b + 1, a + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); g.setIndex(ix); g.computeVertexNormals(); add(g, skinM);
}
const plainSkin = std({ color: skin.clone().lerp(shade, .22), roughness: .6 }), lidSkin = std({ color: skin.clone().lerp(shade, .75), roughness: .8 });
add(new THREE.CylinderGeometry(.05, .064, .15, 24), plainSkin, 0, -.135, -.022).rotation.x = .12;
for (const s of [-1, 1]) {
  const ear = add(new THREE.SphereGeometry(.028, 16, 14), plainSkin, s * .0765, -.008, -.01); ear.scale.set(.3, 1.05, .62); ear.rotation.set(-.12, s * .35, s * .1);
  const rim = add(new THREE.TorusGeometry(.0185, .0038, 8, 20), plainSkin, s * .083, -.005, -.01); rim.scale.set(.7, 1.15, 1); rim.rotation.y = Math.PI / 2 + s * .35;
}

/* ---------- Eyes ---------- */
const white = std({ color: 0xa39a8e, roughness: .3 }), iris = std({ color: 0x2c170b, roughness: .2, emissive: 0x30ff70, emissiveIntensity: 0 }), pupil = std({ color: 0x050303, roughness: .15, emissive: 0x9dffb8, emissiveIntensity: 0 });
const eyes = [-1, 1].map((s) => {
  const z = front(s * EYE.x, EYE.y) - .0072, ball = new THREE.Group(); ball.position.set(s * EYE.x, EYE.y, z); head.add(ball);
  add(new THREE.SphereGeometry(EYE.r, 24, 18), white, 0, 0, 0, ball);
  for (const [r, a, m] of [[.00025, .47, iris], [.0005, .21, pupil]]) add(new THREE.SphereGeometry(EYE.r + r, 24, 6, 0, Math.PI * 2, 0, a), m, 0, 0, 0, ball).rotation.x = Math.PI / 2;
  const glint = add(new THREE.SphereGeometry(.0011, 8, 6), new THREE.MeshBasicMaterial({ color: 0xd8d4c8 }), s * EYE.x - .0024, EYE.y + .0022, z + EYE.r - .0002); glint.castShadow = false;
  const lid = (start, len, r, mat = lidSkin) => { const m = add(new THREE.SphereGeometry(EYE.r + r * .7, 28, 14, 0, Math.PI * 2, start, len), mat, s * EYE.x, EYE.y, z); m.scale.set(1.12, 1, 1); m.rotation.z = s * .05; return m; };
  const upper = lid(0, Math.PI / 2, .0013), lash = add(new THREE.TorusGeometry(EYE.r + .0015, .0007, 6, 30, Math.PI), new THREE.MeshBasicMaterial({ color: 0x070504 }), 0, 0, 0, upper); lash.rotation.x = Math.PI / 2;
  const lower = lid(Math.PI / 2, Math.PI / 2, .001); lower.rotation.x = .5;
  return { ball, upper, glint };
});

/* ---------- Hair: many tapering locks merged into one mesh ---------- */
const hairM = std({ color: 0x050404, roughness: .78, metalness: 0, envMapIntensity: .35 });
const strands = (list, sides = 5) => { // each: [points, radius]
  const p = [], n = [], ix = [], T = new THREE.Vector3(), A = new THREE.Vector3(), B = new THREE.Vector3(), P = new THREE.Vector3(), UPV = new THREE.Vector3(.31, .9, .3).normalize();
  for (const [pts, r0, segs] of list) {
    const curve = new THREE.CatmullRomCurve3(pts), base = p.length / 3;
    for (let k = 0; k <= segs; k++) {
      const u = k / segs; curve.getPoint(u, P); curve.getTangent(u, T); A.crossVectors(T, UPV).normalize(); B.crossVectors(T, A);
      const r = r0 * (k === segs ? .12 : Math.pow(Math.sin(Math.PI * (.3 + .6 * u)), .8));
      for (let i = 0; i < sides; i++) { const a = i / sides * Math.PI * 2, x = Math.cos(a), y = Math.sin(a) * .62; p.push(P.x + (A.x * x + B.x * y) * r, P.y + (A.y * x + B.y * y) * r, P.z + (A.z * x + B.z * y) * r); n.push(A.x * x + B.x * y, A.y * x + B.y * y, A.z * x + B.z * y); }
      if (k < segs) for (let i = 0; i < sides; i++) { const a = base + k * sides + i, b = base + k * sides + (i + 1) % sides; ix.push(a, a + sides, b, b, a + sides, b + sides); }
    }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3)); g.setIndex(ix); return g;
};
const v3 = (x, y, z) => new THREE.Vector3(x, y, z);
// Lowest hair line at each side angle: high over the forehead, past the ears, down to the nape
const hairline = (az) => { const a = Math.abs(az); return a < .75 ? .066 : a < 1.35 ? mix(.066, -.004, smooth(.75, 1.35, a)) : a < 1.75 ? .022 : mix(.0, -.075, smooth(1.75, 2.3, a)); };
{
  const cap = new THREE.SphereGeometry(1, 60, 44), p = cap.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i), az = Math.atan2(x, z), over = smooth(-.012, .014, y * H - hairline(az)), k = mix(.86, 1.045 + (noise(az * 9 + 40, y * 9 + 40) - .5) * .05, over);
    p.setXYZ(i, x * .079 * k, y * H * mix(.9, 1.1, over), z * (z > 0 ? .088 : .104) * k);
  }
  cap.computeVertexNormals(); add(cap, hairM);
  const locks = [];
  // Under the crown the hair is pressed in; above and below it the waves spring out
  const press = (p) => { const band = smooth(.05, .064, p.y) * (1 - smooth(.09, .108, p.y)), e = Math.hypot(p.x, p.z / 1.13), max = mix(1, .106 / Math.max(e, .106), band); p.x *= max; p.z *= max; return p; };
  for (let i = 0; i < 760; i++) {
    const az = (rnd() * 2 - 1) * Math.PI, low = hairline(az) / H, dy = mix(clamp(low + .04, -.9, .98), 1, 1 - Math.sqrt(1 - rnd() * .999)), s = Math.sqrt(1 - dy * dy), n = v3(Math.sin(az) * s, dy, Math.cos(az) * s);
    const root = v3(n.x * .08, n.y * H * 1.05, n.z * (n.z > 0 ? .089 : .103)), top = smooth(.1, .85, dy);
    const wave = (k) => noise(n.x * 3.2 + 30 + k, n.y * 3.2 + n.z * 3.2 + 60 + k * 3) * 2 - 1, turn = wave(0) * 2.1 + (rnd() - .5) * .5;
    // Swept to one side on top, falling at the sides and back
    const down = v3(n.x * .55, -1, n.z * .55), across = v3(n.x * 1.1 + .3 + Math.cos(turn) * .45, .05, n.z * .9 + Math.sin(turn) * .45 + (n.z > .2 ? .25 : 0)), flow = down.multiplyScalar(1 - top).addScaledVector(across, top + .15).addScaledVector(v3(wave(7), wave(9) * .5, wave(11)), .35).normalize();
    const side = new THREE.Vector3().crossVectors(n, flow).normalize(), len = mix(.05, .07, top) * (.8 + rnd() * .45), lift = mix(.008, .027, top) * (.65 + rnd() * .6), ph = wave(4) * 3 + rnd() * .8, pts = [];
    for (let k = 0; k <= 6; k++) { const u = k / 6; pts.push(press(root.clone().addScaledVector(n, lift * Math.sin(Math.min(1, u * 1.5 + .05) * Math.PI * .62) - (u > .6 ? (u - .6) * lift * 1.1 : 0)).addScaledVector(flow, len * u).addScaledVector(side, Math.sin(u * 7.5 + ph) * .0105 * u ** .7).addScaledVector(n, Math.cos(u * 7.5 + ph) * .006 * u))); }
    locks.push([pts, .0052 + rnd() * .004, 12]);
  }
  for (let i = 0; i < 30; i++) { // loose fringe over the forehead
    const x = mix(-.05, .055, rnd()), y = .076 + rnd() * .014, side = (rnd() - .35) * .03, drop = .018 + rnd() * .024, z = (q, w) => front(clamp(q, -.06, .06), w) + .006 + rnd() * .008;
    locks.push([[v3(x, y + .012, z(x, y) - .012), v3(x + side * .3, y + .012, z(x, y) + .012), v3(x + side * .9, y - drop * .5, z(x + side, y - drop * .5) + .006), v3(x + side * 1.1 + (rnd() - .5) * .01, y - drop, z(x + side, y - drop))], (.0036 + rnd() * .0026), 10]);
  }
  add(strands(locks, 7), hairM);
}
// Brows and a light moustache
{
  const hairs = [];
  for (const s of [-1, 1]) for (let i = 0; i < 130; i++) {
    const u = rnd(), x = mix(.0115, .054, u), y = .0228 + .0062 * Math.sin(Math.min(1, u * 1.25) * 1.9) - .0055 * smooth(.6, 1, u) + (rnd() - .5) * .0068 * (1 - u * .62), l = .0065, z = front(s * x, y) + .0004;
    hairs.push([[v3(s * x, y, z), v3(s * (x + l * .5), y + .0016 * (1 - u), front(s * (x + l * .5), y) + .0016), v3(s * (x + l), y + .0008 - u * .0016, front(s * (x + l), y) + .0009)], .00068, 3]);
  }
  for (let i = 0; i < 170; i++) { const x = (rnd() * 2 - 1) * .023, y = -.0475 + (rnd() - .5) * .006 - Math.abs(x) * .16, z = front(x, y), d = Math.sign(x) * .0018; hairs.push([[v3(x, y, z - .0003), v3(x + d * .5, y - .0014, z + .0007), v3(x + d, y - .0027, front(x + d, y - .0027) + .0004)], .00022, 2]); }
  const m = add(strands(hairs, 3), std({ color: 0x120d0a, roughness: .8 })); m.castShadow = false;
}

/* ---------- Glasses: thin metal, rounded-square lenses, double bridge ---------- */
{
  const wire = std({ color: 0xb59a78, metalness: 1, roughness: .28, envMap: trim.envMap, envMapIntensity: 1.3 }), glass = std({ color: 0x9fb8b0, transparent: true, opacity: .03, roughness: .05, metalness: .2, envMap: trim.envMap, envMapIntensity: .9, depthWrite: false });
  const G = .1015, bend = (x) => G - Math.max(0, Math.abs(x) - .012) ** 2 * 5.5, tube = (pts, closed, r = .00095) => { const m = add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, closed), closed ? 72 : 20, r, 7, closed), wire); m.castShadow = false; return m; };
  for (const s of [-1, 1]) {
    const pts = [], shape = new THREE.Shape();
    for (let i = 0; i < 40; i++) {
      const a = i / 40 * Math.PI * 2, c = Math.cos(a), q = Math.sin(a), e = .72, px = Math.sign(c) * Math.abs(c) ** e * .0255, py = Math.sign(q) * Math.abs(q) ** e * .0215, x = .0325 + px - (py < 0 ? (-py / .0215) * .0015 * Math.sign(px) * Math.abs(px / .0255) * 2.2 : 0), y = -.003 + py;
      pts.push(v3(s * x, y, bend(x))); if (i) shape.lineTo(s * x, y); else shape.moveTo(s * x, y);
    }
    tube(pts, true); const lens = add(new THREE.ShapeGeometry(shape), glass); lens.material.side = THREE.DoubleSide; const lp = lens.geometry.attributes.position; for (let i = 0; i < lp.count; i++) lp.setZ(i, bend(lp.getX(i))); lens.castShadow = lens.receiveShadow = false;
    tube([v3(s * .0575, .009, bend(.0575)), v3(s * .068, .009, .078), v3(s * .0785, .007, .045), v3(s * .081, .004, -.004)], false);
  }
  tube([v3(-.0085, .0015, G), v3(0, .0045, G + .001), v3(.0085, .0015, G)], false); tube([v3(-.018, .0175, bend(.018)), v3(0, .0185, G + .001), v3(.018, .0175, bend(.018))], false);
}

/* ---------- Crown, set into the hair ---------- */
{
  const crown = new THREE.Group(); crown.position.set(0, .077, -.002); crown.rotation.x = -.07; crown.scale.set(1, 1, 1.13); head.add(crown); const R = .1165;
  add(new THREE.CylinderGeometry(R, R * .985, .021, 60, 1, true), trim, 0, 0, 0, crown);
  for (const y of [-.0105, .0105]) add(new THREE.TorusGeometry(R, .0022, 8, 64), trim, 0, y, 0, crown).rotation.x = Math.PI / 2;
  const gem = std({ color: 0x0c4a2c, roughness: .12, metalness: .2, envMap: trim.envMap, envMapIntensity: 1.2 });
  for (let i = 0; i < 12; i++) {
    const a = i / 12 * Math.PI * 2, tall = i % 2 === 0, x = Math.sin(a) * R, z = Math.cos(a) * R, m = add(new THREE.ConeGeometry(tall ? .0095 : .006, tall ? .052 : .026, 4), trim, x, tall ? .036 : .023, z, crown); m.rotation.y = a; m.scale.z = .5;
    if (tall) { add(new THREE.SphereGeometry(.0035, 10, 8), trim, x, .064, z, crown); const j = add(new THREE.OctahedronGeometry(.0062), gem, x * 1.015, 0, z * 1.015, crown); j.rotation.y = a; j.scale.z = .5; }
  }
}

/* ---------- Hood, lowered onto the shoulders ---------- */
{
  const g = new THREE.TorusGeometry(.118, .042, 20, 72), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i), a = Math.atan2(x, -y), back = smooth(-.3, 1, Math.cos(a)), f = 1 + .12 * Math.sin(a * 6 + z * 60) + .07 * Math.sin(a * 13 + z * 30); // torus lies in xy; -y becomes the back
    p.setXYZ(i, x * 1.12, y * mix(.6, 1.22, back) - back * .012 - (1 - back) * .03, z * f * mix(.3, 1.25, back) + back * .012 - (1 - back) * .008);
  }
  g.rotateX(Math.PI / 2); g.computeVertexNormals(); const m = add(g, cloth, 0, -.158, -.03); m.rotation.x = -.1;
  const bag = new THREE.SphereGeometry(.1, 36, 24), q = bag.attributes.position;
  for (let i = 0; i < q.count; i++) { const x = q.getX(i), y = q.getY(i), z = q.getZ(i), f = 1 + .07 * Math.sin(x * 70 + y * 25) + .05 * Math.sin(y * 80); q.setXYZ(i, x * 1.15 * f * (y < 0 ? 1 + y * 3.4 : 1), y * 1.1, z * .5 * f); }
  bag.computeVertexNormals(); const b = add(bag, cloth, 0, -.185, -.165); b.rotation.x = .3;
}

let blinkAt = 3;
// open: 0 closed to 1 calm and open. glow: 0 human eyes to 1 burning green.
const update = (time, open, glow, still) => {
  let k = open;
  if (!still) { if (time > blinkAt + .2) blinkAt = time + 2.4 + Math.random() * 3.6; if (time > blinkAt) k *= 1 - Math.sin(Math.min(1, (time - blinkAt) / .2) * Math.PI); }
  const dart = still ? 0 : Math.sin(Math.floor(time * .7) * 12.9) * .07 * (1 - glow);
  for (const e of eyes) { e.upper.rotation.x = mix(.5, -.33, k); e.ball.rotation.y = dart; e.glint.visible = k > .6 && glow < .5; }
  iris.emissiveIntensity = glow * 3.2; pupil.emissiveIntensity = glow * 4;
};
return { head, update };
};
