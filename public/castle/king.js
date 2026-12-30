// The king: body, walk with planted feet, and a simulated cape. Used by walk.js.
// Units inside the figure are metres; the whole figure is scaled up to suit the castle.
window.makeCastleKing = ({ THREE, renderer, scene, stepHeight, snapToStep, seat, noise }) => {
const SCALE = 1.62, THIGH = .47, SHIN = .46, HIP = .98, ANKLE = .09;
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const mix = (a, b, k) => a + (b - a) * k;
const smooth = (a, b, x) => { const k = clamp((x - a) / (b - a)); return k * k * (3 - 2 * k); };

/* ---------- Materials ---------- */
const std = (o) => new THREE.MeshStandardMaterial(o);
const envScene = new THREE.Scene();
for (const [c, x, y, z, w] of [[[4, 5, 3.4], 0, 5, -8, 5], [[4, 2.6, 1], 8, 1, 2, 1.6], [[.8, 2, 2], -8, 3, 2, 2.4], [[.12, .16, .15], 0, -8, 0, 8], [[.3, .5, .5], 0, 9, 3, 3]]) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, w * 1.6, w), new THREE.MeshBasicMaterial({ color: new THREE.Color(...c) })); m.position.set(x, y, z); envScene.add(m);
}
const env = new THREE.PMREMGenerator(renderer).fromScene(envScene, .02).texture;
const canvasTex = (size, pixel, repeat, srgb) => {
  const c = document.createElement('canvas'); c.width = c.height = size;
  const g = c.getContext('2d'), im = g.createImageData(size, size);
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) { const [r, gg, b] = pixel(x / size, y / size, x, y); im.data.set([r, gg, b, 255], (y * size + x) * 4); }
  g.putImageData(im, 0, 0);
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...repeat); t.anisotropy = 4;
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  return t;
};
// Heavy wool: weave plus worn, muddy patches
const weave = canvasTex(256, (u, v, x, y) => { const k = ((x >> 1) + (y >> 1)) % 2 ? 150 : 95, n = noise(u * 8, v * 8, 8) * 60; return [k + n - 30, k + n - 30, k + n - 30]; }, [9, 9]);
const wool = canvasTex(256, (u, v) => { const n = noise(u * 5, v * 5, 5) * .3 + noise(u * 28, v * 28, 28) * .35 + noise(u * 90, v * 90, 90) * .35, k = 175 + n * 80; return [k, k, k * .97]; }, [1, 1], true);
const cloth = std({ color: 0x2a4438, map: wool, bumpMap: weave, bumpScale: .6, roughness: .95, side: THREE.DoubleSide });
const lining = std({ color: 0x26352c, map: wool, bumpMap: weave, bumpScale: .5, roughness: 1, side: THREE.DoubleSide });
// Battered plate: scratches change how rough the metal is
const scratch = canvasTex(256, (u, v) => { const n = noise(u * 6, v * 6, 6), s = noise(u * 90, v * 7, 7) > .74 ? 60 : 0, k = 95 + n * 95 + s; return [k, k, k]; }, [2, 2]);
const metal = std({ color: 0x70766f, metalness: 1, roughness: .72, roughnessMap: scratch, bumpMap: scratch, bumpScale: .25, envMap: env, envMapIntensity: .55 });
const trim = std({ color: 0xa87a35, metalness: 1, roughness: .62, roughnessMap: scratch, envMap: env, envMapIntensity: .6, side: THREE.DoubleSide });
const maskM = std({ color: 0x2c302d, metalness: 1, roughness: .8, roughnessMap: scratch, envMap: env, envMapIntensity: .22 });
const leather = std({ color: 0x1b1611, roughness: .7, bumpMap: weave, bumpScale: .2 });
const furM = std({ color: 0x2b2927, roughness: 1 });

/* ---------- Helpers ---------- */
const part = (parent, geo, mat, x = 0, y = 0, z = 0) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; parent.add(m); return m; };
const pivot = (parent, x, y, z) => { const g = new THREE.Group(); g.position.set(x, y, z); parent.add(g); return g; };
const lathe = (pts, n = 24) => new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(r, y)), n);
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
limb(torso, leather, [[.001, -.02], [.165, -.02], [.17, .06], [.16, .16], [.19, .3]]).scale.z = .74;
limb(chest, metal, [[.172, .13], [.182, .16], [.2, .25], [.222, .36], [.215, .45], [.16, .53], [.08, .56]]).scale.z = .78;
for (let i = 0; i < 3; i++) limb(torso, metal, [[.172 + i * .008, .02], [.185 + i * .008, -.02], [.18 + i * .008, -.035]], .1 - i * .045).scale.z = .8;
limb(torso, leather, [[.186, .025], [.196, .02], [.196, -.02], [.186, -.025]], .015).scale.z = .82;
part(torso, new THREE.CylinderGeometry(.035, .035, .015, 20), trim, 0, .015, .165).rotation.x = Math.PI / 2;
// Fur collar: many thin tufts over the shoulders
{
  const pos = [], cone = new THREE.ConeGeometry(.0055, .095, 3).toNonIndexed(), q = new THREE.Quaternion(), e = new THREE.Euler(), v = new THREE.Vector3();
  let s = 3; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 1900; i++) {
    const a = rnd() * Math.PI * 2, k = rnd(), r = mix(.12, .3, k), front = Math.max(0, Math.cos(a));
    const cx = Math.sin(a) * r * 1.06, cz = Math.cos(a) * r * .68, cy = mix(.6, .485, k * k) - front * k * .06;
    e.set(Math.cos(a) * (1.7 + rnd() * .7), rnd() * 6, -Math.sin(a) * (1.7 + rnd() * .7)); q.setFromEuler(e);
    for (let j = 0; j < cone.attributes.position.count; j++) { v.fromBufferAttribute(cone.attributes.position, j).multiplyScalar(.75 + rnd() * .12 + k * .4).applyQuaternion(q); pos.push(v.x + cx, v.y + cy, v.z + cz); }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.computeVertexNormals(); part(chest, g, furM);
  limb(chest, furM, [[.31, .46], [.27, .52], [.18, .575], [.09, .62]]).scale.z = .68;
}
const head = { h: pivot(chest, 0, .625, 0) }, face = window.makeCastleFace({ THREE, noise, cloth, trim });
face.head.position.set(0, .122, .022); face.head.scale.setScalar(1.06); head.h.add(face.head);

const arms = [-1, 1].map((s) => {
  const a = pivot(chest, s * .26, .455, -.012);
  for (let i = 0; i < 3; i++) { const p = part(a, new THREE.SphereGeometry(.105 - i * .008, 22, 12, 0, Math.PI * 2, 0, Math.PI * .5), metal, s * (.018 + i * .008), .02 - i * .038, 0); p.rotation.z = -s * .45; p.scale.set(1, .85, 1.1); }
  limb(a, lining, [[.074, .03], [.084, -.06], [.08, -.14], [.072, -.22], [.06, -.29]]);
  const f = pivot(a, 0, -.29, 0); part(f, ball(.058), metal);
  limb(f, lining, [[.06, .02], [.066, -.05], [.05, -.2]]); limb(f, metal, [[.064, -.045], [.07, -.07], [.063, -.15], [.047, -.225], [.057, -.24]]);
  const hand = pivot(f, 0, -.245, 0); const palm = part(hand, ball(.042), leather, 0, -.035, .004); palm.scale.set(.6, 1.05, 1);
  for (let i = 0; i < 4; i++) { const b = pivot(hand, 0, -.07, -.027 + i * .019); b.rotation.x = -.1; part(b, new THREE.CapsuleGeometry(.0095, .035, 3, 7), leather, 0, -.018, 0); const c = pivot(b, 0, -.042, 0); c.rotation.z = s * -.7; part(c, new THREE.CapsuleGeometry(.0085, .026, 3, 7), leather, 0, -.014, 0); }
  const th = part(hand, new THREE.CapsuleGeometry(.011, .035, 3, 7), leather, -s * .012, -.04, .042); th.rotation.x = -.5;
  return { a, f, s, hand };
});
const POLE = new THREE.Vector3(.75, -.1, -1);
const HILT = new THREE.Vector3(.235, -.03, .13); // pommel, measured from the waist
const sword = pivot(torso, .215, -.06, .06); sword.rotation.set(.62, 0, .1);
{
  const sheath = part(sword, new THREE.CylinderGeometry(.021, .014, .8, 10), leather, 0, -.42, 0); sheath.scale.x = .55;
  part(sword, new THREE.CylinderGeometry(.024, .022, .05, 10), trim, 0, -.05, 0).scale.x = .6; part(sword, new THREE.ConeGeometry(.018, .07, 8), trim, 0, -.84, 0).rotation.x = Math.PI;
  part(sword, new THREE.CapsuleGeometry(.011, .19, 4, 8), trim, 0, -.005, 0).rotation.x = Math.PI / 2;
  part(sword, new THREE.CylinderGeometry(.013, .015, .12, 10), leather, 0, .06, 0); part(sword, ball(.026, 14), trim, 0, .135, 0);
}
// Places a hand: finds the elbow from the two arm lengths, with the elbow pointing towards "pole"
const UP = .29, LOW = .275, DOWN = new THREE.Vector3(0, -1, 0), T1 = new THREE.Vector3(), T2 = new THREE.Vector3(), T3 = new THREE.Vector3(), Q1 = new THREE.Quaternion(), Q2 = new THREE.Quaternion();
const reach = (arm, target, pole, k) => {
  T1.copy(target).sub(arm.a.position); const d = clamp(T1.length(), .1, UP + LOW - .003); T1.normalize();
  T2.copy(pole).addScaledVector(T1, -pole.dot(T1)).normalize();
  const c = clamp((UP * UP + d * d - LOW * LOW) / (2 * UP * d), -1, 1);
  T3.copy(T1).multiplyScalar(c).addScaledVector(T2, Math.sqrt(1 - c * c)); // upper arm direction
  T2.copy(T1).multiplyScalar(d).addScaledVector(T3, -UP).normalize(); // forearm direction
  Q1.setFromUnitVectors(DOWN, T3); T2.applyQuaternion(Q2.copy(Q1).invert()); Q2.setFromUnitVectors(DOWN, T2);
  arm.a.quaternion.slerp(Q1, k); arm.f.quaternion.slerp(Q2, k);
};
const legs = [-1, 1].map((s) => {
  const h = pivot(pelvis, s * .095, 0, 0); limb(h, leather, [[.001, .05], [.085, .03], [.09, -.08], [.076, -.28], [.06, -THIGH]]);
  const k = pivot(h, 0, -THIGH, 0); const cap = part(k, ball(.066), metal, 0, 0, .014); cap.scale.set(.95, 1.1, .95);
  limb(k, metal, [[.058, .01], [.068, -.08], [.07, -.15], [.052, -.32], [.046, -.41], [.056, -.43]]);
  const f = pivot(k, 0, -SHIN, 0); part(f, ball(.05), leather, 0, .005, 0);
  const boot = part(f, new THREE.CapsuleGeometry(.043, .15, 6, 14), metal, 0, -.043, .062); boot.rotation.x = Math.PI / 2; boot.scale.set(1.05, 1, .9);
  part(f, new THREE.BoxGeometry(.082, .018, .245), leather, 0, -.081, .055);
  return { h, k, f, s, side: s > 0 ? .5 : 0, plant: 0, from: 0, stance: true, footZ: 0, last: 0 };
});
// Long coat from belt to shin; its cloth is pushed by the knees
const CU = 40, CV = 9, coatGeo = new THREE.CylinderGeometry(1, 1, 1, CU, CV, true), coat = part(body, coatGeo, lining); coat.frustumCulled = false;
// Cloth over the lap when seated
const lap = pivot(pelvis, 0, 0, 0);
{ const g = new THREE.PlaneGeometry(.46, 1, 30, 30), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), v = .5 - p.getY(i), run = v * 1.0, bendAt = .47, over = Math.max(0, run - bendAt), c = Math.min(over / .09, 1.57), knee = Math.cos((Math.abs(x) - .1) * 14); const fold = Math.sin(x * 38 + 1) * .014 * smooth(0, .25, over) + Math.sin(x * 61) * .006 * smooth(0, .2, over); const drop = over < .14 ? .09 * (1 - Math.cos(c)) : .09 + over - .14, out = over < .14 ? .09 * Math.sin(c) : .09; p.setXYZ(i, x * (1 + over * .12), .085 + knee * .03 - drop - Math.max(0, Math.abs(x) - .17) * 1.1, Math.min(run, bendAt) + out + knee * .012 + fold); }
  g.computeVertexNormals(); part(lap, g, lining); }

/* ---------- Cape: particles joined by stretch limits ---------- */
const NU = 44, NV = 18, COUNT = (NU + 1) * (NV + 1), LEN = 1.47;
const pos = new Float32Array(COUNT * 3), old = new Float32Array(COUNT * 3), rest = new Float32Array(COUNT * 3), links = [];
const id = (i, j) => j * (NU + 1) + i;
for (let j = 0; j <= NV; j++) for (let i = 0; i <= NU; i++) {
  const u = i / NU * 2 - 1, v = j / NV, a = u * mix(1.6, 1.9, v), gather = smooth(0, .3, v), deep = .75 + .25 * Math.sin(u * 5 + 1), r = mix(.285, .56, v), pleat = 1 + gather * mix(.13, .17, v) * deep * Math.cos(u * 23 + Math.sin(u * 4) * 1.2);
  rest.set([Math.sin(a) * r * 1.05 * pleat, 1.5 - Math.abs(u) ** 2 * .05 - v * LEN, -Math.cos(a) * r * mix(.7, 1, v) * pleat - .02 - v * .05], id(i, j) * 3);
}
{
  const add = (a, b, k) => { const d = Math.hypot(rest[a * 3] - rest[b * 3], rest[a * 3 + 1] - rest[b * 3 + 1], rest[a * 3 + 2] - rest[b * 3 + 2]) * SCALE; links.push([a, b, d, k]); };
  for (let j = 0; j <= NV; j++) for (let i = 0; i <= NU; i++) {
    if (j < NV) add(id(i, j), id(i, j + 1), 1); if (i < NU) add(id(i, j), id(i + 1, j), .9);
    if (i < NU && j < NV) { add(id(i, j), id(i + 1, j + 1), .35); add(id(i + 1, j), id(i, j + 1), .35); }
    if (j < NV - 1) add(id(i, j), id(i, j + 2), .3); if (i < NU - 1) add(id(i, j), id(i + 2, j), .45); if (i < NU - 3 && j > 3) add(id(i, j), id(i + 4, j), .3);
  }
}
const capeGeo = new THREE.PlaneGeometry(1, 1, NU, NV), cape = new THREE.Mesh(capeGeo, cloth);
capeGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(COUNT * 3), 3)); capeGeo.attributes.uv.array.forEach((v, i, a) => { a[i] = v * 1.5; });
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
  const fl = floorAt(V.z) + .035; if (V.y < fl) V.y = fl;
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
      if (V.y <= stepHeight(V.z) + .036) { old[i * 3] += (V.x - old[i * 3]) * .5; old[i * 3 + 2] += (V.z - old[i * 3 + 2]) * .5; } // drags on stone
      V.toArray(pos, i * 3);
    }
  }
};
const moveCape = (dt, time, wind, still) => {
  const dx = root.position.x - was.x, dy = root.position.y - was.y, dz = root.position.z - was.z, dist = Math.hypot(dx, dy, dz);
  root.updateMatrixWorld(true);
  if (dist > 5 || still) { resetCape(); if (still) for (let i = 0; i < 70; i++) stepCape(1 / 60, 2 + i / 60, wind * .5); else for (let i = 0; i < 20; i++) stepCape(1 / 60, time, wind); }
  else {
    // The cloth only feels a natural walking speed, however fast the page is scrolled
    const feel = Math.min(dist, 2.3 * dt), k = dist ? 1 - feel / dist : 0;
    for (let i = 0; i < COUNT; i++) { const n = i * 3; pos[n] += dx * k; pos[n + 1] += dy * k; pos[n + 2] += dz * k; old[n] += dx * k; old[n + 1] += dy * k; old[n + 2] += dz * k; }
    bank = Math.min(bank + dt, 3 / 60); while (bank >= 1 / 60) { bank -= 1 / 60; stepCape(1 / 60, time, wind); }
  }
  was.copy(root.position);
  capeGeo.attributes.position.array.set(pos); capeGeo.attributes.position.needsUpdate = true; capeGeo.computeVertexNormals();
};

/* ---------- Walk ---------- */
// Phase 0 is the right heel landing (s = -1). A slow, heavy, upright walk: long steps, weight carried
// over the standing leg, hips and chest turning against each other, head kept level.
const STANCE = .64, PACE = 2.75; // PACE: fastest he strides; beyond it he is carried along rather than hurrying
let phase = 0, amp = 0, speed = 0, facing = -1, turnBack = 0, lastZ = null, moveDir = -1, hurry = 0;
const update = (dt, time, { z, turn, sit, wake, wind, glow, still }) => {
  if (lastZ === null || Math.abs(z - lastZ) > 8) { lastZ = z; for (const l of legs) { l.plant = l.from = z; l.footZ = z; } }
  // Body height: the average of the steps around him, so he rises smoothly on stairs
  let groundY = 0; for (let i = -6; i <= 6; i++) groundY += stepHeight(z + i * .2) / 13;
  groundY += Math.min(.1, Math.abs(stepHeight(z - 1.2) - stepHeight(z + 1.2)) * .1);
  const dz = z - lastZ; lastZ = z;
  const v = dt ? Math.abs(dz) / dt : 0; speed += (v - speed) * clamp(dt * 7);
  if (Math.abs(dz) > 1e-4) moveDir = Math.sign(dz);
  amp += ((speed > .25 && !still ? 1 : 0) - amp) * clamp(dt * (speed > .25 ? 7 : 4));
  const A = smooth(0, 1, amp) * (1 - sit);
  // Walking back up the page, he turns round and walks the other way
  turnBack += ((moveDir > 0 && speed > .3 ? 1 : moveDir < 0 && speed > .3 ? 0 : turnBack) - turnBack) * clamp(dt * 4.5);
  const yaw = Math.PI * (1 - Math.max(turn, smooth(0, 1, turnBack))); facing = Math.cos(yaw); // -1 looks at the throne, 1 looks back
  const step = dt ? Math.sign(dz) * Math.min(Math.abs(dz), PACE * dt) : 0, slip = dz - step;
  hurry += (clamp((speed - PACE) / 3) - hurry) * clamp(dt * 6);
  const stride = mix(2.3, 2.75, clamp((Math.min(speed, PACE) - 1.4) / 1.3)), climb = Math.abs(stepHeight(z - 1.2) - stepHeight(z + 1.2)) > .1 ? 1 : 0;
  phase = (phase + Math.abs(step) / stride) % 1;
  for (const l of legs) { l.plant += slip; l.from += slip; }
  const seatDrop = sit * (HIP - seat.hip / SCALE);
  root.position.set(0, groundY, z - sit * .72); root.rotation.y = yaw;
  const w = phase * Math.PI * 2;
  const sway = -Math.cos(w - 1.75), twist = Math.cos(w - .1), list = -Math.cos(w - 1.45);
  body.position.set(sway * .034 * A, -seatDrop - (.034 + climb * .015) * A - Math.cos(2 * (w - .4)) * .019 * A, 0);
  pelvis.rotation.set(0, twist * .13 * A, list * .062 * A);
  // Height under a foot; when he is carried along quickly, follow the slope instead of every step
  const under = (q) => mix(stepHeight(q), groundY + (stepHeight(q - .6) + stepHeight(q + .6)) / 2 - (stepHeight(z - .6) + stepHeight(z + .6)) / 2, hurry);

  for (const l of legs) {
    const f = (phase + l.side) % 1, stance = f < STANCE;
    if (stance && !l.stance) { l.plant = snapToStep(z + moveDir * stride * STANCE * .5); }
    if (!stance && l.stance) l.from = l.plant;
    l.stance = stance;
    const reach = stride * .5; if (Math.abs(l.plant - z) > reach) l.plant = z + Math.sign(l.plant - z) * reach;
    let fz, fy, pitch;
    if (stance) {
      fz = l.plant; fy = under(l.plant);
      pitch = f < .12 ? -.3 * (1 - smooth(0, .12, f)) : .82 * smooth(.38, STANCE, f) ** 1.5;
    } else {
      const u = (f - STANCE) / (1 - STANCE), to = snapToStep(z + moveDir * (stride * STANCE * .5 + (1 - f) * stride)), e = u * u * (3 - 2 * u), a = under(l.from), b = under(to);
      fz = mix(l.from, to, e); fy = mix(a, b, smooth(0, .62, u)) + Math.sin(Math.PI * Math.min(1, u * 1.08)) ** 1.2 * (.075 + Math.abs(b - a) * .18);
      pitch = u < .5 ? mix(.82, .05, smooth(0, .5, u)) : mix(.05, -.3, smooth(.5, 1, u));
    }
    // Stand with feet together when he stops; sit with feet flat in front of the seat
    const standZ = z - facing * l.s * .05, lift = 4 * amp * (1 - amp) * .06;
    fz = mix(standZ, fz, A); fy = mix(stepHeight(z), fy, A) + lift; pitch *= A;
    const local = (fz - z) * Math.sign(facing || 1) * Math.abs(facing) / SCALE;
    const hipZ = -l.s * .095 * Math.sin(pelvis.rotation.y), hipY = l.s * .095 * Math.sin(pelvis.rotation.z);
    let az = mix(local - hipZ - Math.sin(Math.max(0, pitch)) * .02, .5 + l.s * .045, sit), ay = mix((fy - groundY) / SCALE + ANKLE + Math.max(0, Math.sin(pitch)) * .15 + Math.max(0, -Math.sin(pitch)) * .03, ANKLE - .02, sit);
    const hy = HIP + body.position.y + hipY, dy = hy - ay, d = Math.min(Math.hypot(dy, az), THIGH + SHIN - .004), line = Math.atan2(az, dy);
    const up = Math.acos(clamp((THIGH * THIGH + d * d - SHIN * SHIN) / (2 * THIGH * d), -1, 1)), bend = Math.PI - Math.acos(clamp((THIGH * THIGH + SHIN * SHIN - d * d) / (2 * THIGH * SHIN), -1, 1));
    const lean = (l.s * .062 - l.s * .095 - body.position.x) / .9; // feet land close to one line
    l.h.rotation.set(-(line + up), -pelvis.rotation.y, mix(lean * A - l.s * .02 * (1 - A), l.s * .16, sit) - pelvis.rotation.z); l.k.rotation.x = bend; l.f.rotation.x = pitch - bend + line + up; l.f.rotation.y = l.s * (.12 + sit * .15);
    l.kneeZ = Math.sin(line + up) * THIGH + hipZ; l.kneeY = hy - Math.cos(line + up) * THIGH; l.toeZ = az; l.toeY = ay;
  }

  behind = turn > .6 || sit > 0 ? mix(.6, .06, Math.max(sit, smooth(.6, 1, turn))) * SCALE : 9;
  const breathe = still ? 0 : Math.sin(time * 1.5) * .008;
  const look = still ? 0 : (Math.sin(time * .37) + Math.sin(time * .23 + 2)) * .05 * (1 - sit) + Math.sin(time * .3) * .05 * wake;
  const up1 = climb * .05 * A + hurry * .035, waistYaw = twist * .035 * A, chestYaw = -Math.cos(w - .35) * .115 * A;
  const waistRoll = -list * .03 * A, chestRoll = -list * .034 * A * Math.cos(.25);
  torso.rotation.set(mix(.005 + up1, mix(.2, .02, wake), sit) + Math.cos(2 * w - .9) * .012 * A, waistYaw, waistRoll);
  spine.rotation.set(mix(-.05, mix(.2, -.03, wake), sit) - breathe + Math.cos(2 * w - 1.7) * .014 * A, chestYaw, chestRoll);
  torso.position.z = -sit * .03;
  // The head stays level and faces where he is going
  head.h.rotation.set(mix(.015 - up1, mix(.5, -.06, wake), sit) - Math.cos(2 * w - 2.2) * .014 * A, -(waistYaw + chestYaw) * .88 + look, -(waistRoll + chestRoll) * .8);
  for (const arm of arms) {
    const { a, f, s, hand } = arm, back = Math.cos(w - .12 + (s > 0 ? Math.PI : 0)), late = Math.cos(w - .6 + (s > 0 ? Math.PI : 0));
    // Free arm: swings from the shoulder, the elbow and hand follow a moment later
    a.rotation.set(mix(.05 + (back * .25 - .03) * A + breathe, -.42, sit), mix(-s * .12, -s * .1, sit), s * mix(.15 + breathe * 2, .3, sit));
    f.rotation.set(mix(-.24 - (.14 - late * .17) * A, -1.1, sit), 0, mix(-s * .1, s * .1, sit)); hand.rotation.set(late * .14 * A, 0, 0);
    // Other hand rests on the sword
    if (s > 0 && sit < 1) { V.copy(HILT).applyEuler(spine.rotation.clone().set(-spine.rotation.x, -spine.rotation.y, -spine.rotation.z)); V.y += .075; reach(arm, V, POLE, 1 - smooth(0, .6, sit)); hand.rotation.x = -.5 * (1 - sit); }
  }
  sword.rotation.set(.62 + Math.cos(w - .8) * .05 * A - sit * .35, 0, .1 + Math.cos(w - 1.2) * .035 * A);
  // Eyes closed while he rests on the throne; they open, then burn green
  face.update(time, mix(1, smooth(.1, .5, wake), sit), clamp(smooth(.5, 1, wake) + glow - wake), still);

  // Coat follows the knees and shins
  coat.visible = sit < .55; lap.visible = !coat.visible;
  if (coat.visible) {
    const p = coatGeo.attributes.position, L = legs[0], Rr = legs[1];
    for (let j = 0; j <= CV; j++) for (let i = 0; i <= CU; i++) {
      const v2 = j / CV, a = i / CU * Math.PI * 2, sx = Math.sin(a), cz = Math.cos(a), side = smooth(-.4, .4, sx), yv = 1.02 - v2 * .74;
      // Where each leg is at this height; below a raised knee the cloth hangs down from it
      const at = (l) => yv > l.kneeY ? l.kneeZ * clamp((1.02 - yv) / Math.max(.05, 1.02 - l.kneeY)) : mix(l.kneeZ, l.toeZ, clamp((l.kneeY - yv) / Math.max(.05, l.kneeY - l.toeY)));
      const drape = (l) => { const z = at(l); return cz > 0 && yv < l.kneeY ? Math.max(z, l.kneeZ * .72) : z; };
      const leg = mix(drape(L), drape(Rr), side);
      const push = cz > 0 ? Math.max(leg, -.04) + .02 * v2 + .075 * clamp(leg / .2) * Math.min(1, v2 * 3) : Math.min(leg, .04) - .02 * v2, pleat = 1 + .055 * v2 * Math.sin(a * 11), r = mix(.185, .25, Math.min(1, v2 * 1.5)) * pleat;
      p.setXYZ(j * (CU + 1) + i, sx * r * mix(1, 1.05, v2), 1.02 - v2 * .74 * (1 - sit * .5), cz * r * .84 + push * Math.abs(cz) ** .6);
    }
    p.needsUpdate = true; coatGeo.computeVertexNormals();
  }
  moveCape(dt, time, wind, still);
  return facing;
};
return { root, face: face.head, update, makeHead, metal, trim, wool, weave };
};
