// The forest between the battlefield and the castle, and the wooded hills around all three. Used by walk.js.
// Trees are real branches near the camera and flat pictures of the same trees further away.
window.makeCastleForest = ({ THREE, renderer, near, outer, noise, cloudTex, glowTex, sprite }) => {
const { WOOD, TREES, pathX, fieldHeight, stepHeight } = window.castleGround;
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const mix = (a, b, k) => a + (b - a) * k;
const smooth = (a, b, x) => { const k = clamp((x - a) / (b - a)); return k * k * (3 - 2 * k); };
let seed = 409; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647, spread = (a) => (rnd() - .5) * 2 * a;
const time = { value: 0 }, O = new THREE.Object3D(), TALL = 10; // every tree is modelled 10 high, then scaled

/* ---------- Textures ---------- */
const canvas = (w, h, fn) => { const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.anisotropy = 4; return t; };
// One bough seen from above: a stem, side twigs, and thousands of needles
const bough = canvas(512, 256, (g, w, h) => {
  g.lineCap = 'round';
  const needles = (x0, y0, x1, y1, len) => { const l = Math.hypot(x1 - x0, y1 - y0), a = Math.atan2(y1 - y0, x1 - x0); for (let d = 0; d < l; d += 3.6) for (const s of [-1, 1]) { const k = d / l, q = a + s * (.75 + rnd() * .35), n = len * (.7 + rnd() * .5) * (1 - k * .45), x = x0 + (x1 - x0) * k, y = y0 + (y1 - y0) * k, v = rnd(); g.strokeStyle = `rgb(${mix(14, 50, v)},${mix(38, 86, v)},${mix(24, 50, v)})`; g.lineWidth = 1.7; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(q) * n, y + Math.sin(q) * n); g.stroke(); } g.strokeStyle = '#2c2117'; g.lineWidth = 2.4; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); };
  for (let i = 0; i < 12; i++) { const k = i / 12, x = 14 + k * w * .86, l = h * .52 * Math.sin(Math.PI * (.16 + k * .8)) ** .7; for (const s of [-1, 1]) { const a = s * (.95 - k * .3 + spread(.12)), q = l * (.8 + rnd() * .3); needles(x, h / 2, Math.min(w - 6, x + Math.cos(a) * q), clamp(h / 2 + Math.sin(a) * q, 6, h - 6), 17); } }
  needles(4, h / 2, w - 16, h / 2, 14);
}); bough.colorSpace = THREE.SRGBColorSpace;
const bark = canvas(128, 256, (g, w, h) => { const im = g.createImageData(w, h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const v = 70 + noise(x / w * 14, y / h * 7, 7) * 120 + noise(x / w * 28, y / h * 28, 28) * 60; im.data.set([v, v, v, 255], (y * w + x) * 4); } g.putImageData(im, 0, 0); }); bark.wrapS = bark.wrapT = THREE.RepeatWrapping; bark.repeat.set(1, 5);

/* ---------- Modelling ---------- */
const buffer = () => ({ p: [], n: [], u: [], c: [] });
const geometry = ({ p, n, u, c }) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(u, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); return g; };
// A bough folded like a shallow roof, drooping and lifting again at its tip
const addBough = (b, x, y, z, angle, len, wide, rise, droop, lift, shade = 1, steps = 2) => {
  const cx = Math.sin(angle), cz = Math.cos(angle), at = (k, s) => { const r = len * k, half = wide * s, h = y + rise * r - droop * len * Math.sin(k * 2.2) + lift * len * k * k * k - Math.abs(s) * wide * .5; return [x + cx * r + cz * half, h, z + cz * r - cx * half]; };
  for (let i = 0; i < steps; i++) for (const s of [-1, 0]) {
    const a = i / steps, e = (i + 1) / steps;
    for (const [k, q] of [[a, s], [e, s], [e, s + 1], [a, s], [e, s + 1], [a, s + 1]]) { const v = at(k, q), l = shade * mix(.34, 1.15, k), o = Math.hypot(v[0], v[2]) || 1; b.p.push(...v); b.n.push(v[0] / o * .62, .72, v[2] / o * .62); b.u.push(k, q * .5 + .5); b.c.push(l, l, l); }
  }
};
const trunk = (bend, thick) => { const g = new THREE.CylinderGeometry(thick * .12, thick, TALL * .97, 8, 8); g.translate(0, TALL * .485 - .15, 0); const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const k = p.getY(i) / TALL; p.setX(i, p.getX(i) + Math.sin(k * 3.1) * bend); if (k < .02) { p.setX(i, p.getX(i) * 1.5); p.setZ(i, p.getZ(i) * 1.5); } } g.computeVertexNormals(); return g; };
const spruce = (reach, whorls, droop) => {
  const b = buffer();
  for (let i = 0; i < whorls; i++) { const k = i / (whorls - 1), y = mix(1.95, 9.75, k ** .92), len = reach * (1 - k) ** .8 * (.86 + rnd() * .28) + .2, n = Math.round(mix(9, 5, k)); for (let j = 0; j < n; j++) addBough(b, 0, y + spread(.12), 0, j / n * 6.283 + i * 1.9 + spread(.25), len * (.8 + rnd() * .35), len * mix(.3, .42, k), mix(-.12, .55, k * k), droop * (1 - k * .7), .24, mix(.6, 1.1, k)); }
  addBough(b, 0, 9.3, 0, 0, .55, .12, 1.6, 0, 0); addBough(b, 0, 9.3, 0, 2.6, .5, .12, 1.7, 0, 0);
  return { leaves: geometry(b), wood: trunk(0, .17), bark: 0x33271f };
};
const pine = () => { // bare reddish trunk with clouds of needles near the top
  const b = buffer(), bend = .42;
  for (let i = 0; i < 17; i++) { const k = i / 16, y = mix(5.2, 9.5, k), a = i * 2.4, r = mix(1.7, .25, k) * (.7 + rnd() * .5), cx = Math.sin(a) * r + Math.sin(y / TALL * 3.1) * bend, cz = Math.cos(a) * r; for (let j = 0; j < 6; j++) addBough(b, cx, y + spread(.2), cz, j / 6 * 6.283 + rnd(), .78 + rnd() * .3, .34, .28, .1, .1, mix(.65, 1.1, k)); }
  const w = [trunk(bend, .16)]; for (let i = 0; i < 9; i++) { const y = 4.2 + i * .55, a = i * 2.4, l = 1 + rnd() * .5, g = new THREE.CylinderGeometry(.018, .045, l, 5); g.translate(0, l / 2, 0); g.rotateX(1.15); g.rotateY(a); g.translate(Math.sin(y / TALL * 3.1) * bend, y, 0); w.push(g); }
  const flat = w.map((g) => g.toNonIndexed()), g = new THREE.BufferGeometry(); for (const [name, size] of [['position', 3], ['normal', 3], ['uv', 2]]) g.setAttribute(name, new THREE.Float32BufferAttribute(flat.flatMap((q) => Array.from(q.attributes[name].array)), size));
  return { leaves: geometry(b), wood: g, bark: 0x5a3422 };
};
const KINDS = [spruce(1.75, 19, .2), spruce(2.25, 17, .3), pine()];

const SWAY = 'float bend=position.y*position.y*.0016,ph=instanceMatrix[3].x*.13+instanceMatrix[3].z*.09;transformed.x+=sin(time*.9+ph)*bend;transformed.z+=cos(time*.7+ph*1.7)*bend;';
const leafy = (o) => {
  const m = new THREE.MeshLambertMaterial({ map: bough, alphaTest: .36, side: THREE.DoubleSide, vertexColors: true, ...o });
  m.onBeforeCompile = (s) => {
    s.uniforms.time = time; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform float time;').replace('#include <begin_vertex>', '#include <begin_vertex>\n' + SWAY);
    // Both sides of a bough are lit alike, and boughs right against the lens dissolve
    s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\nnormal=normalize(vNormal);')
      .replace('#include <alphatest_fragment>', '#include <alphatest_fragment>\nif(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)>smoothstep(2.5,6.5,length(vViewPosition)))discard;');
  };
  return m;
};
const needleM = leafy({ color: 0xa9bfae });

/* ---------- Pictures of the trees, for the distance ---------- */
const HALF = 2.6, pictures = KINDS.map((kind) => {
  const rt = new THREE.WebGLRenderTarget(256, 512, { type: THREE.HalfFloatType, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter }), s = new THREE.Scene(), cam = new THREE.OrthographicCamera(-HALF, HALF, TALL + .15, -.15, .1, 40), old = renderer.getClearColor(new THREE.Color()), alpha = renderer.getClearAlpha();
  s.add(new THREE.Mesh(kind.leaves, new THREE.MeshBasicMaterial({ map: bough, alphaTest: .36, side: THREE.DoubleSide, vertexColors: true })), new THREE.Mesh(kind.wood, new THREE.MeshBasicMaterial({ color: new THREE.Color(kind.bark).multiplyScalar(.7) })));
  cam.position.z = 20; renderer.setClearColor(0x0c1a10, 0); renderer.setRenderTarget(rt); renderer.clear(); renderer.render(s, cam); renderer.setRenderTarget(null); renderer.setClearColor(old, alpha);
  return new THREE.MeshLambertMaterial({ map: rt.texture, alphaTest: .4, side: THREE.DoubleSide });
});
pictures.forEach((m) => { m.onBeforeCompile = (s) => { s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\nnormal=normalize(vNormal);'); }; });
const cross = (() => { const b = buffer(); for (const a of [0, Math.PI / 2]) { const x = Math.cos(a) * HALF, z = Math.sin(a) * HALF; for (const [s, v] of [[-1, 0], [1, 0], [1, 1], [-1, 0], [1, 1], [-1, 1]]) { b.p.push(x * s, mix(-.15, TALL + .15, v), z * s); b.n.push(0, 1, 0); b.u.push(s * .5 + .5, v); b.c.push(1, 1, 1); } } const g = geometry(b); g.deleteAttribute('color'); return g; })();

const colour = new THREE.Color();
// list: [x, y, z, size, kind, turn]
const plant = (group, geo, mat, list, shadow) => {
  const m = new THREE.InstancedMesh(geo, mat, list.length); m.castShadow = shadow; m.receiveShadow = shadow;
  list.forEach(([x, y, z, size, , turn], i) => { O.position.set(x, y, z); O.rotation.set(Math.sin(turn * 7) * .03, turn, Math.cos(turn * 5) * .03); O.scale.set(size * (.9 + (turn * 3 % 1) * .2), size, size * (.9 + (turn * 3 % 1) * .2)); O.updateMatrix(); m.setMatrixAt(i, O.matrix); const k = .72 + (turn * 11 % 1) * .5; m.setColorAt(i, colour.setRGB(k * (.92 + (turn * 5 % 1) * .2), k, k * .95)); });
  group.add(m); return m;
};
const plantAll = (group, list, far) => KINDS.forEach((kind, k) => {
  const mine = list.filter((t) => t[4] === k); if (!mine.length) return;
  if (far) { plant(group, cross, pictures[k], mine, false); return; }
  plant(group, kind.leaves, needleM, mine, true); plant(group, kind.wood, woods[k], mine, true);
});
const woods = KINDS.map(({ bark: c }) => new THREE.MeshStandardMaterial({ color: c, roughness: .95, bumpMap: bark, bumpScale: 2, envMapIntensity: .3 }));

// The walkable forest, in strips: each shows real trees while the camera is close
const strips = [], STRIP = 26;
for (let z = WOOD.from; z < WOOD.to; z += STRIP) {
  const list = TREES.filter((t) => t[1] >= z && t[1] < z + STRIP).map(([x, q, size, kind, turn]) => [x, stepHeight(q, x) - .12, q, size, kind, turn]), real = new THREE.Group(), flat = new THREE.Group();
  plantAll(real, list, false); plantAll(flat, list, true); near.add(real, flat); strips.push({ real, flat, z: z + STRIP / 2 });
}

/* ---------- Wooded hills all round ---------- */
{
  const list = [], slope = (f, x, z) => Math.hypot(f(x + 2, z) - f(x - 2, z), f(x, z + 2) - f(x, z - 2)) / 4;
  for (let i = 0; i < 9000 && list.length < 3600; i++) { const s = rnd() < .5 ? -1 : 1, x = s * mix(45, 215, rnd() ** 1.35), z = mix(188, 575, rnd()); if (noise(x * .05 + 90, z * .05 + 7) < .3 || slope(fieldHeight, x, z) > 1.5) continue; const y = fieldHeight(x, z); if (y > -6) list.push([x, y - .3, z, mix(1.2, 2.3, rnd()), rnd() < .13 ? 2 : rnd() * 2 | 0, rnd() * 6]); }
  for (let i = 0; i < 900; i++) { const x = spread(60), z = mix(488, 575, rnd()); list.push([x, fieldHeight(x, z) - .3, z, mix(1.2, 2.2, rnd()), rnd() * 2 | 0, rnd() * 6]); }
  plantAll(near, list, true);

  // Hills either side of the chasm, rising out of the mist beside the castle
  const hill = (x, z) => { const a = Math.abs(x), rough = noise(x * .016 + 60, z * .016 + 60) * .62 + noise(x * .05 + 30, z * .05 + 90) * .28 + noise(x * .16 + 9, z * .16 + 40) * .1; return -112 + smooth(74, 190, a) * (62 + rough * 105) + smooth(190, 330, a) * 45 * rough + rough * 14; };
  const rock = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, envMapIntensity: .3 }), wood = [];
  for (const s of [-1, 1]) {
    const g = new THREE.PlaneGeometry(290, 400, 58, 80); g.rotateX(-Math.PI / 2); g.translate(s * 205, 0, -5); const p = g.attributes.position, c = [];
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), k = noise(x * .3 + 50, z * .3 + 200) * .6 + .5; p.setY(i, hill(x, z)); c.push(.03 * k, .042 * k, .03 * k); }
    g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); g.computeVertexNormals(); outer.add(new THREE.Mesh(g, rock));
    for (let i = 0; i < 2300; i++) { const x = s * mix(84, 335, rnd() ** 1.2), z = mix(-195, 178, rnd()), y = hill(x, z); if (y > -78 && slope(hill, x, z) < 1.7) wood.push([x, y - .4, z, mix(1.3, 2.5, rnd()), rnd() < .1 ? 2 : rnd() * 2 | 0, rnd() * 6]); }
  }
  plantAll(outer, wood, true);
}

/* ---------- Forest floor ---------- */
const std = (o) => new THREE.MeshStandardMaterial({ roughness: .95, envMapIntensity: .35, ...o });
const inWood = () => { const z = mix(WOOD.from + 2, WOOD.to - 2, rnd()); return [pathX(z) + (rnd() < .5 ? -1 : 1) * mix(2.7, 26, rnd() ** 1.5), z]; };
const free = (x, z, r) => TREES.every((t) => Math.hypot(t[0] - x, t[1] - z) > r);
{
  const fern = buffer(); for (let i = 0; i < 8; i++) addBough(fern, 0, 0, 0, i / 8 * 6.283, .95, .2, .95, 0, -.75, 1.1);
  const ferns = []; for (let i = 0; i < 1500; i++) { const [x, z] = inWood(); if (noise(x * .2 + 70, z * .2) > .42) ferns.push([x, stepHeight(z, x) - .03, z, .6 + rnd() * .75, 0, rnd() * 6]); }
  plant(near, geometry(fern), leafy({ color: 0x9db57c }), ferns, false);
  const stone = new THREE.IcosahedronGeometry(1, 2), p = stone.attributes.position, c = []; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = .72 + noise(x * 1.8 + 30, y * 1.8 + z * 1.4 + 40) * .5, moss = smooth(.05, .5, y + noise(x * 4 + 20, z * 4 + 20) * .5 - .2); p.setXYZ(i, x * k * 1.2, y * k * .7, z * k); c.push(mix(.1, .05, moss), mix(.105, .1, moss), mix(.1, .025, moss)); } stone.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); stone.computeVertexNormals();
  const stones = []; for (let i = 0; i < 110; i++) { const [x, z] = inWood(), s = .2 + rnd() ** 3 * 1.2; if (Math.abs(x - pathX(z)) > 3 + s) stones.push([x, stepHeight(z, x), z, s, 0, rnd() * 6]); }
  plant(near, stone, std({ vertexColors: true }), stones, true);
  const log = new THREE.CylinderGeometry(.26, .36, 7, 12, 6); log.rotateZ(Math.PI / 2 - .03); const logs = []; for (let i = 0; i < 70 && logs.length < 13; i++) { const [x, z] = inWood(); if (Math.abs(x - pathX(z)) > 7 && free(x, z, 2)) logs.push([x, stepHeight(z, x) + .22, z, .8 + rnd() * .5, 0, rnd() * 6]); }
  plant(near, log, std({ color: 0x37392a, bumpMap: bark, bumpScale: 2 }), logs, true);
}

/* ---------- Green lanterns along the path, mist and fireflies ---------- */
const lanterns = [];
{
  const post = new THREE.CylinderGeometry(.05, .08, 2.7, 7); post.translate(0, 1.25, 0); const arm = new THREE.BoxGeometry(.75, .06, .06); arm.translate(.3, 2.5, 0); const cap = new THREE.ConeGeometry(.21, .2, 6); cap.translate(.6, 2.42, 0); const foot = new THREE.CylinderGeometry(.14, .16, .05, 6); foot.translate(.6, 1.93, 0); const glass = new THREE.CylinderGeometry(.13, .11, .36, 6); glass.translate(.6, 2.14, 0);
  const spots = []; for (let z = WOOD.from + 4, i = 0; z < WOOD.to; z += 11, i++) { const s = i % 2 ? 1 : -1, x = pathX(z) + s * 3; spots.push([x, stepHeight(z, x), z, 1, 0, s > 0 ? Math.PI : 0]); }
  for (const part of [post, arm, cap, foot]) plant(near, part, std({ color: 0x1a1c1b, metalness: .7, roughness: .6 }), spots, true);
  const light = plant(near, glass, new THREE.MeshBasicMaterial({ color: new THREE.Color(.3, 2, .7) }), spots, false); for (let i = 0; i < spots.length; i++) light.setColorAt(i, colour.setRGB(1, 1, 1));
  for (const [x, y, z, , , turn] of spots) { const q = x + (turn ? -.6 : .6); lanterns.push({ x: q, y: y + 2.14, z, glow: sprite(near, glowTex, 0x2fe07a, .32, 2.6, 2.6, q, y + 2.14, z) }); }
}
const mist = []; for (let i = 0; i < 34; i++) { const z = mix(WOOD.from - 4, WOOD.to + 8, rnd()), x = pathX(z) + (rnd() < .5 ? -1 : 1) * mix(7, 36, rnd()), w = 20 + rnd() * 18; mist.push({ m: sprite(near, cloudTex, 0x7f95a0, .5, w, w * .34, x, stepHeight(z, x) + 1.4 + rnd() * 1.6, z, false), x, k: rnd() * 9 }); }
{
  const p = [], s = []; for (let i = 0; i < 260; i++) { const [x, z] = inWood(); p.push(x, stepHeight(z, x) + .4 + rnd() * 3.2, z); s.push(rnd()); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('s', new THREE.Float32BufferAttribute(s, 1));
  near.add(new THREE.Points(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { time }, vertexShader: 'attribute float s;uniform float time;varying float a;void main(){vec3 p=position+vec3(sin(time*.5+s*40.),sin(time*.8+s*70.)*.4,cos(time*.4+s*90.))*.9;a=pow(max(0.,sin(time*(.7+s)+s*50.)),3.);vec4 v=modelViewMatrix*vec4(p,1.);gl_PointSize=min(70./-v.z,9.);gl_Position=projectionMatrix*v;}', fragmentShader: 'varying float a;void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(.75,1.5,.4,a*smoothstep(.5,.05,d));}' })));
}

return { lanterns, update: (t, eye, tint) => {
  time.value = t;
  for (const s of strips) { s.real.visible = Math.abs(eye.z - s.z) < 44; s.flat.visible = !s.real.visible; }
  for (const { m, x, k } of mist) { m.position.x = x + Math.sin(t * .07 + k) * 4; m.material.color.copy(tint); m.material.opacity = .5 * smooth(9, 26, m.position.distanceTo(eye)); }
} };
};
