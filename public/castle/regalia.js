// What the king wears: painted textures and the materials made from them. Used by king.js.
window.makeCastleRegalia = ({ THREE, noise, env }) => {
let seed = 23; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

/* ---------- Painting ---------- */
const canvas = (w, h, fn) => { const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d'), w, h); return c; };
const texture = (c, repeat = [1, 1], srgb = false) => { const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...repeat); t.anisotropy = 8; if (srgb) t.colorSpace = THREE.SRGBColorSpace; return t; };
const pixels = (size, fn) => canvas(size, size, (g) => { const im = g.createImageData(size, size); for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) { const v = fn(x / size, y / size, x, y); im.data.set([v, v, v, 255], (y * size + x) * 4); } g.putImageData(im, 0, 0); });

const dyed = (a, b) => (g, w, h) => { g.fillStyle = a; g.fillRect(0, 0, w, h); for (let i = 0; i < 260; i++) { const x = rnd() * w, y = rnd() * h, r = w * (.03 + rnd() * .1), q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, b); q.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = q; g.fillRect(x - r, y - r, r * 2, r * 2); } };

/* ---------- Shared surfaces ---------- */
const std = (o) => new THREE.MeshStandardMaterial(o);
const weave = pixels(256, (u, v, x, y) => (((x >> 1) + (y >> 1)) % 2 ? 150 : 95) + noise(u * 8, v * 8, 8) * 60 - 30);
const worn = pixels(512, (u, v) => 80 + noise(u * 7, v * 7, 7) * 80 + (noise(u * 160, v * 9, 9) > .77 ? 55 : 0) + (noise(u * 11 + 5, v * 190, 190) > .8 ? 40 : 0) + noise(u * 60, v * 60, 60) * 25);
const hammered = pixels(256, (u, v) => 110 + noise(u * 14, v * 14, 14) * 70 + noise(u * 64, v * 64, 64) * 22);
const wornT = (r) => texture(worn, r), metalBase = { metalness: 1, envMap: env };

const steel = std({ ...metalBase, color: 0x9aa09f, roughness: .55, roughnessMap: wornT([2, 2]), bumpMap: texture(hammered, [3, 3]), bumpScale: .35, envMapIntensity: .95 });
const gold = std({ ...metalBase, color: 0xd29a42, roughness: .46, roughnessMap: wornT([1, 1]), bumpMap: texture(hammered, [2, 1]), bumpScale: .3, envMapIntensity: 1.1, side: THREE.DoubleSide });

// Mail: rows of linked rings
const rings = canvas(256, 256, (g) => {
  g.fillStyle = '#0c0c0c'; g.fillRect(0, 0, 256, 256); g.lineWidth = 5;
  for (let y = -1; y < 9; y++) for (let x = -1; x < 9; x++) { const cx = x * 32 + (y % 2 ? 16 : 0), cy = y * 32, q = g.createLinearGradient(cx, cy - 20, cx, cy + 20); q.addColorStop(0, '#fff'); q.addColorStop(1, '#5a5a5a'); g.strokeStyle = q; g.beginPath(); g.ellipse(cx, cy, 15, 19, 0, 0, 7); g.stroke(); }
});
const mail = (repeat) => std({ ...metalBase, color: 0xa9adaa, map: texture(rings, repeat, true), bumpMap: texture(rings, repeat), bumpScale: 1.6, roughness: .42, envMapIntensity: 1 });

const hide = pixels(256, (u, v) => { const n = noise(u * 26, v * 26, 26), c = Math.abs(noise(u * 9, v * 9, 9) - .5); return 90 + n * 90 - (c < .03 ? 60 : 0); });

// The suit is drawn three times: as colour, as metal (white is silver) and as height
const PENS = { colour: { base: '#043425', raise: '#084231', groove: '#021a12', silver: '#b9bfbf' }, metal: { base: '#000', raise: '#000', groove: '#000', silver: '#fff' }, height: { base: '#777', raise: '#c4c4c4', groove: '#1c1c1c', silver: '#fff' } };
const suit = (w, h, draw, more) => {
  const make = (kind) => canvas(w, h, (g) => { const pen = PENS[kind], use = (role) => { g.fillStyle = g.strokeStyle = pen[role]; }; use('base'); g.fillRect(0, 0, w, h); if (kind === 'colour') dyed(pen.base, 'rgba(2,20,13,.05)')(g, w, h); draw(g, w, h, use); });
  return std({ map: texture(make('colour'), [1, 1], true), metalnessMap: texture(make('metal')), metalness: .9, bumpMap: texture(make('height')), bumpScale: 1.5, roughness: .86, envMap: env, envMapIntensity: .25, side: THREE.DoubleSide, ...more });
};
const tile = (g, x, y, s, use) => { // an embossed square with a diamond in it
  use('groove'); g.fillRect(x, y, s, s); use('raise'); g.fillRect(x + s * .07, y + s * .07, s * .86, s * .86);
  use('groove'); g.lineWidth = s * .05; g.strokeRect(x + s * .18, y + s * .18, s * .64, s * .64);
  const d = (r) => { g.beginPath(); for (const [a, b] of [[0, -r], [r, 0], [0, r], [-r, 0]]) g.lineTo(x + s * (.5 + a), y + s * (.5 + b)); g.closePath(); }; d(.27); g.stroke(); d(.12); g.fill();
};
// Tunic: tiled leather down the front between silver piping, ribbed leather round the sides. x = 0 is the middle of the chest.
const tunic = suit(2048, 1024, (g, w, h, use) => {
  use('groove'); g.lineWidth = 7;
  for (let x = -h; x < w / 2; x += 30) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x + h * .8, h); g.stroke(); g.beginPath(); g.moveTo(w - x, 0); g.lineTo(w - x - h * .8, h); g.stroke(); }
  for (const x of [0, w]) {
    const edge = (o) => { g.beginPath(); g.moveTo(x - w * .16 - o, 0); g.lineTo(x - w * .098 - o, h); g.lineTo(x + w * .098 + o, h); g.lineTo(x + w * .16 + o, 0); g.closePath(); };
    use('base'); edge(34); g.fill(); g.save(); edge(0); g.clip(); for (let i = -5; i < 5; i++) for (let j = 0; j < 14; j++) tile(g, x + i * 76, j * 76, 76, use); g.restore();
    use('silver'); g.lineWidth = 9; edge(6); g.stroke(); use('groove'); g.lineWidth = 5; edge(34); g.stroke();
  }
});
// Tails: open at the front, a tiled band down each front edge
const tails = suit(2048, 512, (g, w, h, use) => {
  use('groove'); g.lineWidth = 3; for (let x = -h; x < w; x += 44) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x + h, h); g.stroke(); }
  for (const x of [0, w - 128]) { use('base'); g.fillRect(x, 0, 128, h); for (let j = 0; j < 7; j++) tile(g, x + 28, j * 74, 72, use); use('silver'); g.fillRect(x + (x ? 121 : 0), 0, 7, h); g.fillRect(x + (x ? 6 : 116), 0, 6, h); }
  use('silver'); g.fillRect(0, h - 8, w, 8);
});
const skirt = suit(1024, 512, (g, w, h, use) => {
  use('raise'); g.lineWidth = 1.5; for (let y = 0; y < 18; y++) for (let x = 0; x < 36; x++) g.strokeRect((x + (y % 2) / 2) * w / 36, y * h / 18, w / 90, h / 45);
  use('silver'); g.fillRect(0, h - 12, w, 8);
});
const silver = std({ ...metalBase, color: 0x959ca0, metalness: .8, roughness: .6, roughnessMap: wornT([2, 2]), bumpMap: texture(hammered, [2, 2]), bumpScale: .12, envMapIntensity: 1.3, side: THREE.DoubleSide });
const croc = (() => { // crocodile hide: rounded scales in uneven rows
  const c = canvas(1024, 128, (g, w, h) => { g.fillStyle = '#111'; g.fillRect(0, 0, w, h); for (let y = 0; y < 5; y++) for (let x = 0; x < w;) { const s = 18 + rnd() * 20; g.fillStyle = `hsl(0,0%,${45 + rnd() * 35}%)`; g.beginPath(); g.roundRect(x + 2, y * 26 + 1, s - 3, 23, 7); g.fill(); x += s; } });
  return std({ color: 0x101112, roughness: .42, bumpMap: texture(c), bumpScale: 2.2, envMap: env, envMapIntensity: .6 });
})();

const wool = texture(canvas(256, 256, (g) => { const im = g.createImageData(256, 256); for (let y = 0; y < 256; y++) for (let x = 0; x < 256; x++) { const u = x / 256, v = y / 256, k = 175 + (noise(u * 5, v * 5, 5) * .3 + noise(u * 28, v * 28, 28) * .35 + noise(u * 90, v * 90, 90) * .35) * 80; im.data.set([k, k, k * .97, 255], (y * 256 + x) * 4); } g.putImageData(im, 0, 0); }), [1, 1], true);
const weaveT = texture(weave, [9, 9]), fine = (n) => { const t = weaveT.clone(); t.repeat.set(n, n); return t; };
const wove = (color, n) => std({ color, map: wool, bumpMap: n ? fine(n) : weaveT, bumpScale: .6, roughness: 1, side: THREE.DoubleSide });
const cloth = wove(0x043526), cape = wove(0x043526, 34), linen = wove(0x9d998f);
const glove = std({ color: 0x030405, roughness: .55, bumpMap: texture(hide, [1, 1]), bumpScale: .5 });
return { steel, gold, silver, mail, croc, glove, tunic, tails, skirt, cape, cloth, linen, wool, weave: weaveT };
};
