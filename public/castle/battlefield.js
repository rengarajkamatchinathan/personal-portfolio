// The battlefield before the forest, and the ground under both: churned mud, wreckage, weapons, banners, smoke and crows. Used by walk.js.
window.makeCastleField = ({ THREE, group, land, stoneMaps, noise, cloudTex, sprite, flame, wind }) => {
const { FIELD, WRECKS, CRATERS, GRID, fieldHeight, stepHeight } = window.castleGround;
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const mix = (a, b, k) => a + (b - a) * k;
const smooth = (a, b, x) => { const k = clamp((x - a) / (b - a)); return k * k * (3 - 2 * k); };
let seed = 101; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647, spread = (a) => (rnd() - .5) * 2 * a;
const std = (o) => new THREE.MeshStandardMaterial({ roughness: .9, envMapIntensity: .5, ...o });

/* ---------- Surfaces ---------- */
const bumps = (size, fn) => { const c = document.createElement('canvas'); c.width = c.height = size; const g = c.getContext('2d'), im = g.createImageData(size, size); for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) { const v = fn(x / size, y / size); im.data.set([v, v, v, 255], (y * size + x) * 4); } g.putImageData(im, 0, 0); const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; return t; };
const dirt = bumps(512, (u, v) => { const n = noise(u * 9, v * 9, 9) * .4 + noise(u * 24, v * 24, 24) * .28 + noise(u * 70, v * 70, 70) * .2 + noise(u * 170, v * 170, 170) * .12, p = noise(u * 38 + 9, v * 38 + 4, 38); return 255 * clamp(n + (p > .74 ? (p - .74) * 1.6 : 0)); });
const grain = bumps(256, (u, v) => 90 + noise(u * 3, v * 60, 60) * 110 + noise(u * 9, v * 120, 120) * 50);
const wood = std({ color: 0x3b2a1c, bumpMap: grain, bumpScale: 1.2 }), burnt = std({ color: 0x15110e, bumpMap: grain, bumpScale: 1.6, roughness: .8 });
const iron = std({ color: 0x8d8f8c, metalness: 1, roughness: .5, bumpMap: dirt, bumpScale: .25, envMapIntensity: .9 }), rust = std({ color: 0x5a3a28, metalness: .7, roughness: .75, bumpMap: dirt, bumpScale: .5 });
const rock = std({ color: 0x57564f, map: stoneMaps.roughnessMap, normalMap: stoneMaps.normalMap });
const red = std({ color: 0x5b1212, roughness: .8, bumpMap: grain, bumpScale: .5 }), green = std({ color: 0x173f2c, roughness: .8, bumpMap: grain, bumpScale: .5 }), brass = std({ color: 0xa57a34, metalness: 1, roughness: .5 });
const NOISE = `float bh(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float bn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(bh(i),bh(i+vec2(1,0)),f.x),mix(bh(i+vec2(0,1)),bh(i+1.),f.x),f.y);}`;

/* ---------- Ground ---------- */
let groundM;
{
  const line = (a, b, step) => { const out = []; for (let v = a; v < b - 1e-6; v += step) out.push(v); return out; };
  const { x0, x1, z0, z1, cell } = GRID, xs = [...line(-260, x0, 12), ...line(x0, x1, cell), ...line(x1, 272, 12)], zs = [...line(130, z0, 5), ...line(z0, z1, cell), ...line(z1, 620, 9)];
  const p = [], uv = [], ix = [], n = xs.length;
  for (const z of zs) for (const x of xs) { p.push(x, fieldHeight(x, z), z); uv.push(x / 7, z / 7); }
  for (let j = 0; j < zs.length - 1; j++) for (let i = 0; i < n - 1; i++) { const a = j * n + i; ix.push(a, a + n, a + 1, a + 1, a + n, a + n + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(ix); g.computeVertexNormals();
  const m = std({ color: 0xffffff, bumpMap: dirt, bumpScale: 1.7, envMapIntensity: .6 });
  m.onBeforeCompile = (s) => {
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vW,vN;').replace('#include <project_vertex>', '#include <project_vertex>\nvW=(modelMatrix*vec4(transformed,1.)).xyz;vN=normal;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vW,vN;${NOISE}\nfloat pool,dampG;`)
      .replace('#include <map_fragment>', `{vec2 q=vW.xz;float big=bn(q*.06)*.6+bn(q*.17+9.)*.4,mid=bn(q*.55),fine=bn(q*3.1)*.6+bn(q*9.)*.4,slope=1.-normalize(vN).y;
vec3 mud=mix(vec3(.028,.019,.012),vec3(.085,.06,.038),fine*.7+mid*.3),grass=mix(vec3(.035,.04,.014),vec3(.115,.105,.04),fine),ash=vec3(.12,.11,.1)*(.5+fine*.6),cliff=mix(vec3(.03,.035,.033),vec3(.13,.135,.125),bn(vec2(q.x+q.y,vW.y*2.2)*.5)*.6+fine*.4);
float pk=clamp((q.y-196.)/126.,0.,1.);float px=q.x-sin(pk*9.42478)*sin(pk*3.14159)*9.,wood=smoothstep(334.,312.,q.y)*smoothstep(186.,200.,q.y);
float road=1.-smoothstep(mix(2.2,1.3,wood),mix(5.5,3.3,wood),abs(px)+(mid-.5)*3.);float life=smoothstep(.42,.62,big+mid*.18)*(1.-road);
vec3 c=mix(mud,grass,life);c=mix(c,ash,smoothstep(.62,.8,bn(q*.11+31.))*.7);
float ruts=smoothstep(.34,.0,abs(abs(px+sin(q.y*.05)*.5*(1.-wood))-1.05))*road*(1.-wood);c*=1.-ruts*.45;
vec3 needles=mix(vec3(.022,.014,.008),vec3(.075,.045,.022),fine),moss=mix(vec3(.014,.024,.007),vec3(.045,.075,.018),fine);c=mix(c,mix(mix(needles,moss,smoothstep(.45,.62,mid*.5+big*.5)),mud*1.25,road),wood);
c=mix(c,cliff,smoothstep(.22,.42,slope));
dampG=(1.-life)*(1.-wood*.55)*(1.-smoothstep(.1,.3,slope));pool=smoothstep(.592,.606,bn(q*.31+3.)*.62+bn(q*.95)*.38+ruts*.13)*dampG*(1.-smoothstep(.05,.14,slope));
diffuseColor.rgb=mix(c*.8,c*.3,pool);}`)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor=mix(mix(1.,.82,dampG),.06,pool);')
      .replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\nvec3 smoothN=normal;')
      .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\nnormal=normalize(mix(normal,smoothN,pool*.96));')
      .replace('#include <opaque_fragment>', 'outgoingLight=min(outgoingLight,vec3(1.5));\n#include <opaque_fragment>'); // the sun in a puddle must not blind the camera
  };
  groundM = m;
  const ground = new THREE.Mesh(g, m); ground.receiveShadow = true; land.add(ground);
  // Rainwater in the craters
  const water = std({ color: 0x0b0d0c, roughness: .16, metalness: .3, envMapIntensity: 1.3 });
  for (const [x, z, r, d] of CRATERS) { const w = new THREE.Mesh(new THREE.CircleGeometry(r * .62, 28), water); w.rotation.x = -Math.PI / 2; w.position.set(x, fieldHeight(x, z) + d * .3, z); w.receiveShadow = true; group.add(w); }
}

/* ---------- Building and scattering ---------- */
// Joins [geometry, x, y, z, rx, ry, rz] pieces into one geometry
const O = new THREE.Object3D();
const join = (pieces) => {
  const p = [], n = [], u = [];
  for (const [geo, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0] of pieces) { O.position.set(x, y, z); O.rotation.set(rx, ry, rz); O.scale.setScalar(1); O.updateMatrix(); const g = (geo.index ? geo.toNonIndexed() : geo.clone()).applyMatrix4(O.matrix); p.push(...g.attributes.position.array); n.push(...g.attributes.normal.array); u.push(...g.attributes.uv.array); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(u, 2)); return g;
};
// parts: [[pieces, material]]; places: [x, z, lift, rx, ry, rz, size]
const scatter = (parts, places, shadow = true) => {
  if (!places.length) return;
  for (const [pieces, mat] of parts) {
    const m = new THREE.InstancedMesh(Array.isArray(pieces) ? join(pieces) : pieces, mat, places.length); m.castShadow = shadow; m.receiveShadow = true;
    places.forEach(([x, z, lift = 0, rx = 0, ry = 0, rz = 0, size = 1], i) => { O.rotation.order = 'YXZ'; O.position.set(x, stepHeight(z, x) + lift, z); O.rotation.set(rx, ry, rz); O.scale.setScalar(size); O.updateMatrix(); O.rotation.order = 'XYZ'; m.setMatrixAt(i, O.matrix); });
    group.add(m);
  }
};
const box = (w, h, d) => new THREE.BoxGeometry(w, h, d), rod = (a, b, h, n = 7) => new THREE.CylinderGeometry(a, b, h, n);
const clear = (x, z) => WRECKS.every(([a, b, r]) => Math.hypot(x - a, z - b) > r + .6);
// Random spots off the road, thickest where the fighting was
const spots = (count, make, inner = 2.6, reach = 42) => { const out = []; for (let guard = 0; out.length < count && guard < count * 12; guard++) { const x = (rnd() < .5 ? -1 : 1) * mix(inner, reach, rnd() ** 1.5), z = mix(337, 468, rnd()); if (clear(x, z) && noise(x * .09 + 60, z * .09) > .34) out.push([x, z, ...make(x, z)]); } return out; };

/* ---------- Weapons left behind ---------- */
const blade = new THREE.CylinderGeometry(.052, .012, 1.35, 4); blade.scale(1, 1, .24);
const sword = [[[[blade, 0, .62, 0]], iron], [[[box(.5, .05, .07), 0, 1.33, 0], [rod(.026, .03, .3), 0, 1.5, 0], [new THREE.SphereGeometry(.05, 10, 8), 0, 1.69, 0]], brass]];
scatter(sword, spots(80, () => [-.18, spread(.35), rnd() * 6, spread(.35), .85 + rnd() * .35]));
scatter(sword, spots(45, () => [.06, Math.PI / 2, rnd() * 6, 0, .9]));
const spear = [[[[rod(.028, .032, 3.6), 0, 1.6, 0]], wood], [[[new THREE.ConeGeometry(.075, .5, 4), 0, 3.6, 0], [rod(.04, .035, .16), 0, 3.32, 0]], iron]];
scatter(spear, spots(75, () => [-.2, spread(.5), rnd() * 6, spread(.4)])); scatter(spear, spots(35, () => [.07, Math.PI / 2, rnd() * 6, 0]));
const arrow = [[[[rod(.011, .011, .95, 5), 0, .4, 0]], wood], [[[box(.09, .2, .004), 0, .8, 0], [box(.004, .2, .09), 0, .8, 0]], std({ color: 0xb9b2a0, side: THREE.DoubleSide })]];
{ const list = []; for (let c = 0; c < 26; c++) { const [x, z] = spots(1, () => [], 2)[0] || [9, 400]; for (let i = 0; i < 13; i++) { const a = x + spread(3.4), b = z + spread(3.4); if (Math.abs(a) > 1.6 && clear(a, b)) list.push([a, b, -.05, -.45 + spread(.2), .3 + spread(.3), 0]); } } scatter(arrow, list, false); }
const dome = new THREE.SphereGeometry(1.15, 30, 8, 0, Math.PI * 2, 0, .62); dome.translate(0, -.93, 0);
const shield = (paint) => [[[[dome]], paint], [[[new THREE.TorusGeometry(.667, .035, 8, 34), 0, .005, 0, Math.PI / 2], [new THREE.SphereGeometry(.15, 14, 8, 0, 7, 0, 1.5), 0, .16, 0], [box(1.2, .02, .06), 0, .13, 0], [box(.06, .02, 1.2), 0, .13, 0]], iron]];
for (const paint of [red, green]) scatter(shield(paint), [...spots(20, () => [.05, spread(.3), rnd() * 6, spread(.3)]), ...spots(12, () => [.35, 1.15 + spread(.2), rnd() * 6, 0])]);
const helm = new THREE.LatheGeometry([[.0, .34], [.04, .33], [.13, .28], [.18, .18], [.19, .04], [.23, .0], [.235, -.02]].map(([a, b]) => new THREE.Vector2(a, b)), 26);
const helmM = iron.clone(); helmM.side = THREE.DoubleSide;
scatter([[[[helm], [box(.03, .2, .05), 0, .02, .2]], helmM], [[[new THREE.TorusGeometry(.19, .014, 6, 26), 0, .045, 0, Math.PI / 2]], brass]], spots(40, () => [.08, spread(1.3), rnd() * 6, spread(1.2), 1.15]));

/* ---------- Rocks, stakes, wheels, wreckage ---------- */
{
  for (let kind = 0; kind < 3; kind++) {
    const g = new THREE.IcosahedronGeometry(1, 2), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = .7 + noise(x * 1.7 + 30 + kind * 9, y * 1.7 + z * 1.3 + 40) * .5 + noise(x * 5 + 60, y * 5 + z * 4 + 60) * .14; p.setXYZ(i, x * k * 1.25, y * k * .75, z * k); } g.computeVertexNormals();
    scatter([[g, rock]], [...spots(55, () => { const s = .12 + rnd() ** 3 * 1.1; return [s * .1, spread(.4), rnd() * 6, spread(.4), s]; }, 3.4), ...WRECKS.filter((w) => w[3] === 'rock' && w[4] === kind).map(([x, z, r]) => [x, z, .2, 0, kind * 2, 0, r * .95])]);
  }
  const stake = rod(.03, .1, 3.4), row = []; for (let i = 0; i < 5; i++) row.push([stake, i * .7 - 1.4, .85, 0, .85, 0, 0], [stake, i * .7 - 1.05, .85, 0, -.85, 0, 0]); row.push([rod(.09, .09, 3.8), 0, .85, 0, 0, 0, Math.PI / 2]);
  scatter([[row, wood]], WRECKS.filter((w) => w[3] === 'stakes').map(([x, z, , , ry]) => [x, z, 0, 0, ry, 0]));
  const spokes = [[new THREE.TorusGeometry(.8, .07, 8, 30)], [rod(.13, .13, .3, 12), 0, 0, 0, Math.PI / 2]]; for (let i = 0; i < 5; i++) spokes.push([box(.07, 1.55, .06), 0, 0, 0, 0, 0, i * Math.PI / 5]);
  const cart = [[box(3.2, .12, 1.7), 0, 1, 0, 0, 0, .16], [box(3.2, .5, .08), 0, 1.3, .82, 0, 0, .16], [box(3.2, .5, .08), 0, 1.3, -.82, 0, 0, .16], [box(2.6, .1, .1), 2.6, 1.1, .5, 0, .1, -.3], [box(2.6, .1, .1), 2.6, 1.1, -.5, 0, -.1, -.3], ...spokes.map(([g, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0]) => [g, x - .3, y + .82, z + 1, rx, ry, rz]), ...spokes.map(([g, x = 0, y = 0, , rx = 0, ry = 0, rz = 0]) => [g, x - .9, y + .55, -1.05, rx + .4, ry, rz])];
  scatter([[cart, wood]], WRECKS.filter((w) => w[3] === 'cart').map(([x, z, , , ry]) => [x, z, -.1, 0, ry, 0, 1.25]));
  scatter([[spokes, burnt]], spots(9, () => [.35, 1.2 + spread(.5), rnd() * 6, 0, 1.1], 5));
  // Siege engine: frame, throwing arm, counterweight
  const engine = [[box(.4, .4, 7), -1.6, .5, 0], [box(.4, .4, 7), 1.6, .5, 0], ...[-3, -1, 1, 3].map((z) => [box(3.6, .32, .32), 0, .5, z])];
  for (const s of [-1, 1]) engine.push([box(.32, 6.4, .32), s * 1.6, 3.4, 1.1, -.38], [box(.32, 6.4, .32), s * 1.6, 3.4, -1.1, .38], [box(.26, 4.4, .26), s * 1.6, 2, 0, Math.PI / 2 - .1]);
  engine.push([rod(.16, .16, 4, 10), 0, 6.2, 0, 0, 0, Math.PI / 2], [box(.36, 10.5, .36), 0, 7.6, -1.4, -.72], [box(1.7, 1.6, 1.5), 0, 4.1, 1.9, .1]);
  scatter([[engine, wood]], WRECKS.filter((w) => w[3] === 'engine').map(([x, z, , , ry]) => [x, z, -.1, .03, ry, .06, 1.15]));
  // Siege tower, burnt out and leaning
  const tower = []; for (const a of [-1, 1]) for (const b of [-1, 1]) tower.push([box(.4, 13, .4), a * 1.9, 6.5, b * 1.9, -b * .04, 0, a * .04]);
  for (let f = 0; f < 5; f++) { const y = 1.4 + f * 2.7; for (const s of [-1, 1]) { tower.push([box(4, .28, .28), 0, y, s * 1.85], [box(.28, .28, 4), s * 1.85, y, 0], [box(.2, 4.4, .2), 0, y + 1.3, s * 1.85, 0, 0, (f % 2 ? 1 : -1) * .93]); for (let i = 0; i < 6; i++) if (rnd() > .42) tower.push([box(.55, 2.3 + rnd() * .4, .09), -1.6 + i * .64, y + 1.3, s * 2, spread(.04), 0, spread(.05)], [box(.09, 2.3, .55), s * 2, y + 1.3, -1.6 + i * .64, 0, 0, spread(.06)]); } if (f % 2) tower.push([box(3.6, .12, 3.6), 0, y, 0]); }
  scatter([[tower, burnt]], WRECKS.filter((w) => w[3] === 'tower').map(([x, z, , , ry, lean]) => [x, z, -.3, 0, ry, lean, 1.1]));
  // Dead trees
  const branches = [], grow = (from, dir, len, r, depth) => { const end = from.clone().addScaledVector(dir, len), q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir), e = new THREE.Euler().setFromQuaternion(q), c = from.clone().lerp(end, .5); branches.push([rod(r * .68, r, len * 1.04, 7), c.x, c.y, c.z, e.x, e.y, e.z]); if (depth) for (let i = 0; i < (depth > 2 ? 3 : 2); i++) grow(end, dir.clone().add(new THREE.Vector3(spread(.85), spread(.35) + .12, spread(.85))).normalize(), len * (.62 + rnd() * .2), r * .62, depth - 1); };
  grow(new THREE.Vector3(0, -.3, 0), new THREE.Vector3(.1, 1, .05).normalize(), 3.4, .34, 5);
  scatter([[branches, burnt]], WRECKS.filter((w) => w[3] === 'tree').map(([x, z, , , ry]) => [x, z, 0, 0, ry, 0, .9 + (ry % 1) * .5]));
}
// Ruined gate where the road meets the bridge
{
  const parts = []; let y = 0;
  for (const s of [-1, 1]) { y = 0; const top = s < 0 ? 9 : 6; for (let i = 0; i < top; i++) { const h = .85 + rnd() * .25; parts.push([box(2.5 - i * .05 + spread(.08), h, 2.5 + spread(.08)), s * 6.4 + spread(.06), y + h / 2 - .4, 186 + spread(.06), 0, spread(.03), 0]); y += h; } }
  parts.push([box(2.9, .4, 2.9), -6.4, 8.4, 186], [box(3.4, 1, 1.9), -4.3, 9, 186, 0, 0, .12]);
  const g = join(parts), p = g.attributes.position, n = g.attributes.normal, u = g.attributes.uv; for (let i = 0; i < p.count; i++) Math.abs(n.getY(i)) > .7 ? u.setXY(i, p.getX(i) / 5, p.getZ(i) / 5) : Math.abs(n.getX(i)) > .7 ? u.setXY(i, p.getZ(i) / 5, p.getY(i) / 5) : u.setXY(i, p.getX(i) / 5, p.getY(i) / 5);
  const m = new THREE.Mesh(g, std({ ...stoneMaps, color: 0x7d6f62, roughness: 1, envMapIntensity: .3 })); m.castShadow = m.receiveShadow = true; land.add(m);
}

/* ---------- Banners and grass, moved by the wind ---------- */
const time = { value: 0 };
const windy = (mat, code, amount = '') => { mat.customProgramCacheKey = () => code; mat.onBeforeCompile = (s) => { s.uniforms.time = time; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform float time;' + amount).replace('#include <begin_vertex>', '#include <begin_vertex>\n' + code); }; return mat; };
const flagArt = (ground, ink) => { const c = document.createElement('canvas'); c.width = 256; c.height = 512; const g = c.getContext('2d'); g.fillStyle = ground; g.fillRect(0, 0, 256, 512); g.strokeStyle = g.fillStyle = ink; g.lineWidth = 9; g.strokeRect(14, 14, 228, 484); g.beginPath(); g.arc(128, 210, 62, 0, 7); g.stroke(); for (let i = 0; i < 16; i++) { const a = i / 16 * 6.283; g.beginPath(); g.moveTo(128 + Math.cos(a - .06) * 68, 210 + Math.sin(a - .06) * 68); g.lineTo(128 + Math.cos(a) * 100, 210 + Math.sin(a) * 100); g.lineTo(128 + Math.cos(a + .06) * 68, 210 + Math.sin(a + .06) * 68); g.fill(); } g.beginPath(); [[-36, 24], [-42, -24], [-20, 0], [0, -36], [20, 0], [42, -24], [36, 24]].forEach(([a, b]) => g.lineTo(128 + a, 210 + b)); g.fill();
  g.globalCompositeOperation = 'destination-out'; for (let i = 0; i < 26; i++) { const x = i / 25 * 256, h = 20 + rnd() * 110; g.beginPath(); g.moveTo(x - 12, 512); g.lineTo(x + spread(9), 512 - h); g.lineTo(x + 12, 512); g.fill(); } for (let i = 0; i < 7; i++) { g.beginPath(); g.ellipse(rnd() * 256, 120 + rnd() * 340, 4 + rnd() * 11, 9 + rnd() * 24, rnd(), 0, 7); g.fill(); }
  g.globalCompositeOperation = 'source-atop'; for (let i = 0; i < 40; i++) { g.fillStyle = 'rgba(12,8,5,.22)'; g.beginPath(); g.arc(rnd() * 256, 200 + rnd() * 312, 10 + rnd() * 46, 0, 7); g.fill(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
const flagGeo = new THREE.PlaneGeometry(1.5, 3.1, 14, 22); flagGeo.translate(.8, 3.75, 0);
const FLAG = 'float hang=clamp((5.3-position.y)/3.1,0.,1.),ph=instanceMatrix[3].x+instanceMatrix[3].z;float sw=sin(time*2.6+ph+position.y*2.1+position.x*1.6)*.5+sin(time*4.3+ph*2.+position.x*3.)*.22;transformed.z+=sw*.42*hang*(.4+position.x*.5)+hang*hang*.7;transformed.x+=cos(time*2.1+ph)*.08*hang;';
const poles = spots(30, () => [-.1, spread(.16), spread(.7), spread(.16), 1 + rnd() * .5], 7.5, 40);
[flagArt('#5e1216', '#c08c3a'), flagArt('#154030', '#d0a044')].forEach((map, k) => {
  const list = [...poles.filter((_, i) => i % 2 === k), ...[348, 366, 386, 408, 430].map((z, i) => [((i + k) % 2 ? 1 : -1) * 5.4, z, -.1, .03, k ? 0 : .1, (i % 3 - 1) * .07, 1.35])];
  scatter([[flagGeo, windy(std({ map, alphaTest: .5, side: THREE.DoubleSide }), FLAG)]], list); scatter([[[[rod(.045, .06, 5.9), 0, 2.7, 0], [rod(.03, .03, 1.7), .8, 5.3, 0, 0, 0, Math.PI / 2]], wood], [[[new THREE.ConeGeometry(.08, .4, 5), 0, 5.85, 0]], brass]], list);
});
{
  const p = [], c = [], n = []; for (let i = 0; i < 9; i++) { const a = i * 2.4, r = .05 + (i % 3) * .09, x = Math.cos(a) * r, z = Math.sin(a) * r, h = .16 + (i * 37 % 10) * .034, w = .011, bx = Math.cos(a) * (.1 + i % 4 * .06), bz = Math.sin(a) * (.1 + i % 4 * .06), sx = -Math.sin(a) * w, sz = Math.cos(a) * w; const A = [x - sx, -.04, z - sz], B = [x + sx, -.04, z + sz], C = [x + bx * .35 - sx * .7, h * .6, z + bz * .35 - sz * .7], D = [x + bx * .35 + sx * .7, h * .6, z + bz * .35 + sz * .7], E = [x + bx, h, z + bz]; for (const v of [A, B, D, A, D, C, C, D, E]) { p.push(...v); n.push(0, 1, 0); const k = .22 + Math.max(0, v[1]) * 1.7; c.push(k, k, k); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3));
  const COUNT = 9500, m = new THREE.InstancedMesh(g, windy(std({ vertexColors: true, side: THREE.DoubleSide, envMapIntensity: .3 }), 'float gs=time*1.9+instanceMatrix[3].x*.35+instanceMatrix[3].z*.2;transformed.xz+=vec2(sin(gs)+sin(gs*2.3)*.4,cos(gs*.8)*.4)*position.y*position.y*.4;'), COUNT), col = new THREE.Color(); let i = 0;
  for (let guard = 0; i < COUNT && guard < COUNT * 6; guard++) { const x = (rnd() < .5 ? -1 : 1) * mix(2.4, 46, rnd() ** 1.25), z = mix(328, 470, rnd()); if (noise(x * .14 + 80, z * .14 + 11) < mix(.55, .4, clamp(Math.abs(x) / 20)) || CRATERS.some(([a, b, r]) => Math.hypot(a - x, b - z) < r * .9)) continue; const y = stepHeight(z, x); if (y < -1.4) continue; O.position.set(x, y, z); O.rotation.set(0, rnd() * 6, 0); { const s = .7 + rnd() * 1.1; O.scale.set(s * 1.2, s * (.7 + rnd() * .6), s * 1.2); } O.updateMatrix(); m.setMatrixAt(i, O.matrix); m.setColorAt(i++, col.setRGB(mix(.1, .3, rnd() ** 2), mix(.13, .22, rnd()), .055)); }
  m.count = i; m.receiveShadow = true; group.add(m);
}

/* ---------- Fires, smoke, crows ---------- */
const smoke = [];
for (const [x, z, size, plume] of [[-19, 402, 1.5, 1], [22.5, 378, 2.2, 1], [9.5, 425, 1, 0], [-10.5, 362, 1.1, 0], [-31, 438, 1.7, 1], [33, 412, 1.4, 1], [13, 345, .9, 0]]) {
  const y = stepHeight(z, x) + .05; for (let i = 0; i < (size > 1.3 ? 3 : 1); i++) flame(x + spread(size * .7), y, z + spread(size * .7), size * (1 - i * .22));
  if (plume) for (let i = 0; i < 11; i++) smoke.push({ m: sprite(group, cloudTex, 0x2a2421, 0, 1, 1, x, y, z, false), x, y, z, k: i / 11, size });
}
const crowGeo = new THREE.BufferGeometry(); crowGeo.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, .3, 0, 0, -.3, .85, 0, -.1, 0, 0, .3, -.85, 0, -.1, 0, 0, -.3], 3));
const crows = new THREE.InstancedMesh(crowGeo, windy(new THREE.MeshBasicMaterial({ color: 0x050505, side: THREE.DoubleSide }), 'transformed.y+=abs(position.x)*sin(time*8.+instanceMatrix[3].y*3.)*.75;'), 30); crows.frustumCulled = false; group.add(crows);
const flock = Array.from({ length: 30 }, () => ({ r: 9 + rnd() * 38, y: 13 + rnd() * 18, a: rnd() * 6.3, v: (.1 + rnd() * .14), x: spread(14), z: 398 + spread(30) }));

return { ground: groundM, update: (t, tint) => {
  time.value = t;
  for (const s of smoke) { const k = (s.k + t * .03) % 1, w = 3 + k * 25 * s.size * .6; s.m.position.set(s.x + k * k * 26 + Math.sin(t * .3 + s.k * 9) * k * 2, s.y + 1.5 + k * 34, s.z - k * 7); s.m.scale.set(w, w, 1); s.m.material.opacity = smooth(0, .1, k) * (1 - k) ** 1.1 * 1.6; s.m.material.rotation = s.k * 6 + t * .04; s.m.material.color.copy(tint); }
  flock.forEach((c, i) => { const a = c.a + t * c.v; O.position.set(c.x + Math.cos(a) * c.r, c.y + Math.sin(t * .5 + i) * 1.5, c.z + Math.sin(a) * c.r); O.rotation.set(0, -a, .25); O.scale.setScalar(.9); O.updateMatrix(); crows.setMatrixAt(i, O.matrix); }); crows.instanceMatrix.needsUpdate = true;
} };
};
