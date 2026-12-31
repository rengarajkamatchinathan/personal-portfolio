// 3D castle behind the story page, loaded by src/components/castle/Castle.jsx.
// Scroll position -> t (0 battlefield, 1 forest, 1.5 bridge ... 4 doors ... 7 throne, 7.6 end) -> where the king should be.
// He walks there himself (player.js); the camera and lights follow him, not the page.
// In play mode the visitor steers him instead (input.js).
{
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const mix = (a, b, k) => a + (b - a) * k;
const smooth = (a, b, x) => { const k = clamp((x - a) / (b - a)); return k * k * (3 - 2 * k); };
let seed = 7;
const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

/* ---------- Scroll mapping: the middle of each part of the story is one stop on the route ---------- */
const STOPS = ['.story__intro', ...['origin', 'now', 'habit', 'edge', 'philosophy', 'influences'].map((id) => `[data-chapter="${id}"]`)];
// Route position at each stop, then two more: last cards leaving the screen, throne in full view.
// The king climbs behind the last cards and sits down in the open space after them (castle.css).
const ROUTE = [0, 1, 2, 3, 4.2, 5.3, 6.3, 6.5, 7.6];
let anchors = [];
const measure = () => {
  const vh = window.innerHeight, max = Math.max(1, document.documentElement.scrollHeight - vh);
  const box = (el) => { const b = el.getBoundingClientRect(); return { top: b.top + window.scrollY, bottom: b.bottom + window.scrollY, height: b.height }; };
  anchors = STOPS.map((selector, i) => {
    const el = document.querySelector(selector);
    if (!el || i === 0) return 0;
    const { top, height } = box(el);
    return top + (height - vh) / 2;
  });
  const last = document.querySelector(STOPS[STOPS.length - 1]), footer = document.querySelector('footer');
  anchors.push(last ? box(last).bottom - vh * 0.4 : max, Math.min(max, footer ? box(footer).top - vh : max));
  // Keep the stops in order when sections are short or close to the page end
  for (let i = anchors.length - 2; i > 0; i--) anchors[i] = Math.min(anchors[i], anchors[i + 1] - 60);
};
const scrollToT = () => {
  const y = window.scrollY;
  for (let i = 1; i < anchors.length; i++) if (y <= anchors[i]) return mix(ROUTE[i - 1], ROUTE[i], clamp((y - anchors[i - 1]) / (anchors[i] - anchors[i - 1])));
  return 7.6;
};

// Stone textures are image files, because drawing them in the browser froze the page for seconds
const folder = document.currentScript.src.replace(/[^/]*$/, '');
window.loadCastleStone = () => {
  const loader = new THREE.TextureLoader(), get = (name, srgb) => loader.loadAsync(folder + name).then((t) => {
    t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; if (srgb) t.colorSpace = THREE.SRGBColorSpace; return t;
  });
  return Promise.all([get('stone-colour.webp', true), get('stone-normal.webp'), get('stone-rough.webp')])
    .then(([map, normalMap, roughnessMap]) => { window.castleStone = { map, normalMap, roughnessMap }; });
};

// Returns { ready, setActive, setPlaying, sit, stop }, or throws if WebGL is not available.
// light: a smaller picture and simpler shadows, used after the graphics card has given up once.
window.startCastle = (canvas, { onLeave, onPrompt, light = false }) => {
const stopped = new AbortController(), listen = { passive: true, signal: stopped.signal };
measure();
/* ---------- Renderer ---------- */
const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' });
renderer.useLegacyLights = true;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFShadowMap;
renderer.shadowMap.autoUpdate = false; // drawn every other frame, see draw()
const scene = new THREE.Scene();
scene.fog = new THREE.FogExp2(0x0b1f1c, 0.004);
const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 2000);
const outside = new THREE.Group(), hall = new THREE.Group();
const base = new THREE.Group(); // rock under the hall: hidden from inside, where it would cover the floor's reflections
const field = new THREE.Group(), land = new THREE.Group(); // battlefield; ground and forest
scene.add(outside, base, hall, field, land);

/* ---------- Noise, and fog that gathers in the valley ---------- */
const grid = Float32Array.from({ length: 65536 }, () => rnd());
const noise = (x, y, per = 256) => { // tiles every "per" units
  const xi = Math.floor(x), yi = Math.floor(y), u = x - xi, v = y - yi, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v);
  const at = (i, j) => grid[(((i % per) + per) % per) + (((j % per) + per) % per) * 256];
  return mix(mix(at(xi, yi), at(xi + 1, yi), a), mix(at(xi, yi + 1), at(xi + 1, yi + 1), a), b);
};
const fbm = (x, y, per, oct = 5) => { let s = 0, a = .5; for (let i = 0; i < oct; i++) { s += a * noise(x, y, per); x *= 2; y *= 2; per *= 2; a *= .5; } return s; };
THREE.ShaderChunk.fog_pars_vertex = '#ifdef USE_FOG\nvarying float vFogDepth;varying float vFogY;\n#endif';
THREE.ShaderChunk.fog_vertex = '#ifdef USE_FOG\nvFogDepth=-mvPosition.z;{vec4 fp=vec4(transformed,1.);\n#ifdef USE_INSTANCING\nfp=instanceMatrix*fp;\n#endif\nvFogY=(modelMatrix*fp).y;}\n#endif';
THREE.ShaderChunk.fog_pars_fragment = '#ifdef USE_FOG\nuniform vec3 fogColor;varying float vFogDepth;varying float vFogY;uniform float fogDensity;\n#endif';
THREE.ShaderChunk.fog_fragment = '#ifdef USE_FOG\nfloat ff=1.-exp(-fogDensity*fogDensity*vFogDepth*vFogDepth);ff=max(ff,smoothstep(2.,-46.,vFogY)*.96);gl_FragColor.rgb=mix(gl_FragColor.rgb,fogColor*(1.+.5*smoothstep(0.,-40.,vFogY)),ff);\n#endif';

/* ---------- Reflections: a sky worked out in the shader ---------- */
// three.js normally looks reflections up in a prepared picture. That code is slow to compile, and it is
// repeated in every shader, so this simple sky (gradient, low sun, three soft lights) replaces it.
// The blank texture only tells three.js that there are reflections.
const env = new THREE.DataTexture(new Uint8Array([0, 0, 0, 255]), 1, 1); env.mapping = THREE.CubeUVReflectionMapping; env.needsUpdate = true;
THREE.ShaderChunk.cube_uv_reflection_fragment = '';
THREE.ShaderChunk.envmap_physical_pars_fragment = `#ifdef USE_ENVMAP
float lobe(vec3 d,vec3 at,float n){return pow(max(dot(d,at),0.),n);}
vec3 getIBLIrradiance(const in vec3 normal){float y=inverseTransformDirection(normal,viewMatrix).y;return PI*mix(vec3(.05,.055,.05),vec3(.12,.17,.17),y*.5+.5)*envMapIntensity;}
vec3 getIBLRadiance(const in vec3 viewDir,const in vec3 normal,const in float roughness){
vec3 d=inverseTransformDirection(normalize(mix(reflect(-viewDir,normal),normal,roughness*roughness)),viewMatrix);
float n=mix(26.,1.6,sqrt(roughness)),k=mix(1.,.3,roughness),blur=mix(.03,.6,roughness);
vec3 c=mix(vec3(.15,.23,.22),vec3(.05,.1,.12),smoothstep(0.,.7,d.y))+vec3(.12,.06,.04)*exp(-abs(d.y)*mix(7.,2.,roughness));
c=mix(vec3(.025,.03,.027),c,smoothstep(-blur,blur,d.y));
c+=(vec3(2.6,2.1,1.3)*lobe(d,vec3(0.,.5,-.866),n)+vec3(2.2,1.3,.5)*lobe(d,vec3(.955,.12,.27),n*1.6)+vec3(.45,1.,1.)*lobe(d,vec3(-.9,.35,.26),n)+vec3(.5,.6,.55)*lobe(d,vec3(0.,.55,.835),n))*k;
return c*envMapIntensity;}
#endif`;

/* ---------- Canvas textures ---------- */
const paint = (w, h, fn) => {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  fn(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  return t;
};
const stoneMaps = window.castleStone;
const glassTex = (cols, rows) => paint(cols * 48, rows * 40, (g, w, h) => {
  const greens = ['#4fae7c', '#79c98f', '#a9dba0', '#3b8f7d', '#8fc7b0', '#cfe39a'], golds = ['#ffd257', '#f3a92c', '#ffe58a', '#d98418'];
  g.fillStyle = '#050806'; g.fillRect(0, 0, w, h);
  const cw = w / cols, mid = (cols - 1) / 2;
  for (let c = 0; c < cols; c++) {
    let y = 0;
    const gold = Math.abs(c - mid) < cols * .17;
    while (y < h) {
      const ch = (gold ? 22 : 40) + rnd() * (gold ? 34 : 110), p = gold || rnd() < .12 ? golds : greens;
      const grd = g.createLinearGradient(0, y, cw, y + ch), a = p[rnd() * p.length | 0];
      grd.addColorStop(0, a); grd.addColorStop(1, p[rnd() * p.length | 0]);
      g.fillStyle = grd; g.fillRect(c * cw + 2.5, y + 2.5, cw - 5, ch - 5);
      if (gold) { g.strokeStyle = '#0a0904'; g.lineWidth = 3; g.beginPath(); g.ellipse((c + .5) * cw, y + ch / 2, cw * .3, ch * .36, 0, 0, 7); g.moveTo(c * cw, y); g.lineTo((c + .5) * cw, y + ch * .3); g.lineTo((c + 1) * cw, y); g.stroke(); }
      y += ch;
    }
  }
  g.strokeStyle = '#050806'; g.lineWidth = 5;
  for (let i = 0; i < cols / 2; i++) { const x = rnd() * w; g.beginPath(); g.moveTo(x, 0); g.bezierCurveTo(x + 90, h * .3, x - 110, h * .6, x + 30, h); g.stroke(); }
});
const glowTex = paint(128, 128, (g) => {
  const r = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  r.addColorStop(0, '#fff'); r.addColorStop(.25, '#ffffff80'); r.addColorStop(.6, '#ffffff1c'); r.addColorStop(1, '#fff0');
  g.fillStyle = r; g.fillRect(0, 0, 128, 128);
});
const cloudTex = paint(256, 256, (g) => {
  for (let i = 0; i < 46; i++) {
    const x = 60 + rnd() * 136, y = 95 + rnd() * 66, q = 22 + rnd() * 38, r = g.createRadialGradient(x, y, 0, x, y, q);
    r.addColorStop(0, '#ffffff20'); r.addColorStop(1, '#fff0'); g.fillStyle = r; g.fillRect(0, 0, 256, 256);
  }
});
const rayTex = paint(256, 64, (g, w, h) => {
  const im = g.createImageData(w, h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const v = y / h, u = x / w, a = Math.pow(Math.sin(v * Math.PI), 1.2) * Math.pow(1 - u, 1.1) * smooth(0, .06, u) * (.75 + .25 * Math.sin(v * 31));
    im.data.set([255, 255, 255, a * 255], (y * w + x) * 4);
  }
  g.putImageData(im, 0, 0);
});
const floorTex = paint(1024, 2048, (g, w, h) => {
  for (let y = 0; y < 16; y++) for (let x = 0; x < 8; x++) { const v = 34 + rnd() * 22 | 0; g.fillStyle = `rgb(${v},${v + 5},${v})`; g.fillRect(x * 128 + 1, y * 128 + 1, 126, 126); }
  g.strokeStyle = '#a8812f';
  for (const [cy, R] of [[420, 400], [1300, 330], [1850, 190]]) {
    g.lineWidth = 7; for (const k of [1, .9, .45]) { g.beginPath(); g.arc(512, cy, R * k, 0, 7); g.stroke(); }
    g.lineWidth = 5; g.beginPath();
    for (let i = 0; i <= 8; i++) { const a = i * 3 * Math.PI / 4 - Math.PI / 2; g.lineTo(512 + Math.cos(a) * R * .9, cy + Math.sin(a) * R * .9); }
    g.stroke();
  }
  g.fillStyle = '#a8812f'; for (const x of [60, 958]) g.fillRect(x, 0, 6, h);
});
const doorTex = paint(256, 768, (g, w, h) => {
  g.fillStyle = '#20241c'; g.fillRect(0, 0, w, h); g.strokeStyle = '#b98d35'; g.lineWidth = 6;
  g.strokeRect(14, 14, w - 28, h - 28); g.lineWidth = 3;
  for (let i = 0; i < 6; i++) { const y = 40 + i * 118; g.strokeRect(34, y, w - 68, 98); for (let k = 0; k < 5; k++) { g.beginPath(); g.moveTo(34, y + 98 - k * 18); g.lineTo(w / 2, y + 50 - k * 10); g.lineTo(w - 34, y + 98 - k * 18); g.stroke(); } }
});

/* ---------- Materials ---------- */
const std = (o) => new THREE.MeshStandardMaterial(Object.assign({ roughness: .9, metalness: 0 }, o));
const hdr = (r, g, b, o) => new THREE.MeshBasicMaterial(Object.assign({ color: new THREE.Color(r, g, b) }, o));
const rainTime = { value: 0 };
const SUN = new THREE.Vector3(-.3, .115, -1).normalize(), duskU = { value: 0 };
// Weather: large stains, drips under ledges and damp, so the repeated texture never looks tiled
const weather = (mat, wet, puddles = false) => {
  mat.customProgramCacheKey = () => 'weather' + puddles; // three.js cannot tell these apart by itself
  mat.onBeforeCompile = (s) => {
    s.uniforms.wet = { value: +wet };
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vW;').replace('#include <project_vertex>', '#include <project_vertex>\nvW=(modelMatrix*vec4(transformed,1.)).xyz;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
varying vec3 vW;uniform float wet;
float wh(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float wn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(wh(i),wh(i+vec2(1,0)),f.x),mix(wh(i+vec2(0,1)),wh(i+1.),f.x),f.y);}
float damp;`).replace('#include <map_fragment>', `#include <map_fragment>
{vec2 q=vec2(vW.x+vW.z*.73,vW.y);float big=wn(q*.09)*.6+wn(q*.31+7.)*.4;float drip=wn(vec2(q.x*1.7,q.y*.09))*wn(vec2(q.x*4.1+3.,q.y*.05));
damp=smoothstep(.18,.55,drip+big*.25);diffuseColor.rgb*=mix(.5,1.25,big)*mix(1.,.5,damp);}`)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor=mix(roughnessFactor,.34,damp*wet);');
    if (puddles) s.fragmentShader = s.fragmentShader
      .replace('damp=smoothstep', `vec3 up=normalize(cross(dFdx(vW),dFdy(vW)));pool=smoothstep(.56,.58,wn(vW.xz*.36)*.62+wn(vW.xz*1.15+4.)*.38)*step(.9,abs(up.y));diffuseColor.rgb*=1.-pool*.55;damp=smoothstep`).replace('float damp;', 'float damp,pool;uniform float rainTime;\nvec2 ripple(vec2 p){vec2 c=floor(p),f=fract(p)-.5;float h=wh(c),t=fract(rainTime*.9+h);f-=(vec2(h,wh(c+9.))-.5)*.5;float d=length(f),w=sin((d-t*.45)*46.)*smoothstep(.07,.0,abs(d-t*.45))*(1.-t);return f/max(d,.01)*w;}')
      .replace("roughnessFactor=mix(roughnessFactor,.34,", 'roughnessFactor=mix(roughnessFactor,.04,pool);roughnessFactor=mix(roughnessFactor,min(roughnessFactor,.34),')
      .replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\nvec3 smoothN=normal;')
      .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n{vec2 rp=ripple(vW.xz*1.6)+ripple(vW.xz*2.3+5.);normal=normalize(mix(normal,smoothN+(viewMatrix*vec4(rp.x,0.,rp.y,0.)).xyz*.3,pool));}')
      .replace('#include <opaque_fragment>', 'outgoingLight=min(outgoingLight,vec3(1.5));\n#include <opaque_fragment>');
    if (puddles) s.uniforms.rainTime = rainTime;
  };
  return mat;
};
const stone = weather(std({ ...stoneMaps, color: 0x8b9c96, normalScale: new THREE.Vector2(.9, .9), roughness: 1 }), '.75');
const stoneIn = weather(std({ ...stoneMaps, color: 0xa09c86, normalScale: new THREE.Vector2(.8, .8), roughness: 1 }), '.35');
// Bridge and stairs shine with rain
const paving = weather(std({ ...stoneMaps, color: 0x76827f, normalScale: new THREE.Vector2(.7, .7), roughness: .62 }), '1.', true);
const plain = weather(std({ map: stoneMaps.map, normalMap: stoneMaps.normalMap, normalScale: new THREE.Vector2(.35, .35), color: 0x5c6054, roughness: .7 }), '.5');
const bannerM = std({ color: 0x173a29, roughness: 1, side: THREE.DoubleSide });
const goldM = std({ color: 0xb98a34, roughness: .38, metalness: .5, emissive: 0x3a2606 });
const roofM = weather(std({ map: stoneMaps.map, normalMap: stoneMaps.normalMap, color: 0x4a5c5e, roughness: .6 }), '1.');
const leadM = std({ color: 0x0a0b0a, roughness: .6 });
const slitGold = hdr(1.7, .82, .16), slitGreen = hdr(.22, 1.1, .42);

/* ---------- Merged static geometry, UVs projected from world position ---------- */
const bins = new Map();
const put = (group, mat, geo, x = 0, y = 0, z = 0, ry = 0, rz = 0) => {
  const g = geo.index ? geo.toNonIndexed() : geo.clone();
  g.rotateZ(rz); g.rotateY(ry); g.translate(x, y, z); g.computeVertexNormals();
  const key = group.id + '-' + mat.id;
  if (!bins.has(key)) bins.set(key, { group, mat, p: [], n: [], u: [] });
  const b = bins.get(key), P = g.attributes.position, N = g.attributes.normal;
  for (let i = 0; i < P.count; i++) {
    const a = P.getX(i), c = P.getY(i), d = P.getZ(i), nx = Math.abs(N.getX(i)), ny = Math.abs(N.getY(i)), nz = Math.abs(N.getZ(i));
    b.p.push(a, c, d); b.n.push(N.getX(i), N.getY(i), N.getZ(i));
    if (ny > nx && ny > nz) b.u.push(a / 9, d / 9); else if (nx > nz) b.u.push(d / 9, c / 9); else b.u.push(a / 9, c / 9);
  }
};
const box = (group, mat, w, h, d, x, y, z, ry, rz) => put(group, mat, new THREE.BoxGeometry(w, h, d), x, y, z, ry, rz); // y is the centre
const block = (group, mat, w, y0, y1, d, x, z) => box(group, mat, w, y1 - y0, d, x, (y0 + y1) / 2, z);
const flush = () => bins.forEach(({ group, mat, p, n, u }) => {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(u, 2));
  const m = new THREE.Mesh(g, mat); m.receiveShadow = true; m.castShadow = !(mat.isMeshBasicMaterial); group.add(m);
});
const lancetShape = (w, h) => {
  const s = new THREE.Shape(), k = Math.min(w * 1.5, h * .4);
  s.moveTo(-w / 2, 0); s.lineTo(w / 2, 0); s.lineTo(w / 2, h - k); s.quadraticCurveTo(w / 2, h - k * .35, 0, h); s.quadraticCurveTo(-w / 2, h - k * .35, -w / 2, h - k);
  return s;
};
const lancet = (w, h) => {
  const g = new THREE.ShapeGeometry(lancetShape(w, h), 10), p = g.attributes.position, u = g.attributes.uv;
  for (let i = 0; i < p.count; i++) u.setXY(i, p.getX(i) / w + .5, p.getY(i) / h);
  return g;
};
const sprite = (parent, tex, color, opacity, sx, sy, x, y, z, additive = true) => {
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, color, opacity, transparent: true, depthWrite: false, fog: false, blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending }));
  s.scale.set(sx, sy, 1); s.position.set(x, y, z); parent.add(s); return s;
};

// Glowing window: pointed pane, stone surround, lead bars
const slit = (group, mat, w, h, x, y, z) => {
  const frame = lancetShape(w * 1.9, h + w * .9); frame.holes.push(lancetShape(w, h));
  const g = new THREE.ExtrudeGeometry(frame, { depth: .45, bevelEnabled: false, curveSegments: 5 }); g.translate(0, 0, -.1);
  put(group, stone, g, x, y - h / 2, z);
  put(group, mat, lancet(w, h), x, y - h / 2, z + .04);
  box(group, leadM, w * .09, h * .96, .08, x, y - h * .02, z + .08);
  for (let i = 1; i < h / 1.6; i++) if (i * 1.6 < h - w) box(group, leadM, w, .09, .08, x, y - h / 2 + i * 1.6, z + .08);
};

/* ---------- Heights along the walk ---------- */
const { FIELD, WOOD, pathX, STEPS, S0, S1, FLOOR, D0, D1, DSTEPS, DH, HALL_END: HZ, DAIS_CORNER, daisWidth, stepHeight, snapToStep, blocked, cameraBlocked } = window.castleGround;

/* ---------- Castle outside ---------- */
const tower = (x, z, w, y0, y1, tip, glow = slitGold) => {
  const y2 = mix(y0, y1, .72);
  block(outside, stone, w, y0, y2, w, x, z); block(outside, stone, w * .78, y2, y1, w * .78, x, z);
  for (const [yy, ww] of [[y2, w * 1.1], [y1, w * .92]]) {
    box(outside, stone, ww, 1.6, ww, x, yy, z);
    for (let i = -2; i <= 2; i++) box(outside, stone, ww * .11, 1.5, ww, x + i * ww * .22, yy + 1.5, z);
  }
  for (const s of [-1, 1]) for (const q of [.5, .2]) block(outside, stone, w * .09, y0, mix(y0, y2, q === .5 ? .9 : 1.04), w * 1.09, x + s * w * q, z);
  put(outside, roofM, new THREE.ConeGeometry(w * .56, tip - y1, 8), x, (tip + y1) / 2 + .6, z, Math.PI / 8);
  put(outside, goldM, new THREE.ConeGeometry(.22, 5, 6), x, tip + 2, z);
  const rows = Math.max(2, (y2 - y0) / 13 | 0);
  for (let r = 0; r < rows; r++) if (rnd() > .2) slit(outside, rnd() > .3 ? glow : slitGreen, w * .085, 4.6, x + (r % 2 ? .05 : -.05) * w, y0 + 9 + r * 12, z + w / 2 + .1);
  slit(outside, glow, w * .075, (y1 - y2) * .5, x, (y1 + y2) / 2, z + w * .39 + .1);
};
for (const s of [-1, 1]) {
  tower(s * 22, -7, 13, -40, 68, 112); tower(s * 40, -18, 14, -40, 46, 80); tower(s * 58, -34, 12, -45, 32, 62);
  tower(s * 30, -58, 15, 0, 92, 146, slitGreen); tower(s * 13, -30, 8, 45, 96, 132);
  block(outside, stone, 20, -40, 30, 8, s * 31, -12); block(outside, stone, 16, -40, 22, 8, s * 49, -26);
  for (let i = 0; i < 6; i++) { box(outside, stone, 1.6, 2, 8, s * (27 + i * 3.4), 31, -12); }
  block(outside, stone, 11, -40, 52, 7, s * 10.2, -5.5);          // facade either side of the door
  for (const q of [6.2, 9.4, 12.8]) block(outside, stone, 1, 0, q === 6.2 ? 56 : 49, 2.4, s * q, -1.6);
  for (const q of [8, 11.2]) slit(outside, slitGold, .95, 12, s * q, 36, -1.85);
  block(outside, goldM, .35, FLOOR, 26, .5, s * 4.75, -1.5);
}
block(outside, stone, 10, 25.5, 52, 7, 0, -5.5);                    // over the door
box(outside, goldM, 10.4, .5, .8, 0, 25.6, -1.6);
for (let i = 0; i < 4; i++) box(outside, stone, 10 - i * 2.4, 1.4, 1.8 + i * .4, 0, 26.8 + i * 1.4, -1.8);
block(outside, stone, 24, 50, 78, 22, 0, -20); block(outside, stone, 16, 78, 104, 15, 0, -20);
for (let i = -3; i <= 3; i++) block(outside, stone, 1, 50, 84 - Math.abs(i) * 3, 1.6, i * 3.5, -8.6);
put(outside, roofM, new THREE.ConeGeometry(9.5, 62, 8), 0, 135, -20, Math.PI / 8);
for (let i = -2; i <= 2; i++) if (i) slit(outside, slitGold, 1, 17 - Math.abs(i) * 4, i * 3.5 - Math.sign(i) * 1.75, 64, -8.9);
block(base, stone, 30, -60, 9.8, 92, 0, -48);
const frontGlass = glassTex(5, 22);
const mainWin = new THREE.Mesh(lancet(4.6, 15), new THREE.MeshBasicMaterial({ map: frontGlass, color: new THREE.Color(1.9, 1.6, .9) }));
mainWin.position.set(0, 34, -1.7); outside.add(mainWin);
sprite(outside, glowTex, 0xb9b040, .13, 46, 60, 0, 42, 2);

// Cliff under the castle: ledges and cracks from ridged noise
{
  const g = new THREE.CylinderGeometry(64, 104, 112, 150, 60, true), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const y = p.getY(i), a = Math.atan2(p.getZ(i), p.getX(i)) / (Math.PI * 2) + .5, u = a * 16, v = y * .045 + 20;
    const ridge = 1 - Math.abs(fbm(u, v, 16, 5) * 2.06 - 1), crack = noise(a * 64, y * .03 + 4, 64), k = .86 + ridge * .24 + crack * .07 + Math.floor(y / 9 + ridge * 2) * .006;
    p.setX(i, p.getX(i) * k); p.setZ(i, p.getZ(i) * k * .8); p.setY(i, y + (y < 54 ? noise(u * 2, v * 2, 32) * 4 : 0));
  }
  put(outside, weather(std({ map: stoneMaps.roughnessMap, color: 0x33403d, roughness: .95 }), '.8'), g, 0, -58, -52);
}
// Bridge
block(outside, paving, 10, -2, 0, 152, 0, 106);
for (const s of [-1, 1]) {
  block(outside, stone, .7, 0, 1.15, 152, s * 4.7, 106);
  for (let z = 34; z < 182; z += 4) block(outside, stone, .95, 0, 1.6, .8, s * 4.7, z);
}
for (let z = 48; z < 182; z += 27) {
  block(outside, stone, 8, -90, -2, 5, 0, z);
  for (const s of [-1, 1]) for (let i = 1; i < 7; i++) box(outside, stone, 8, 2.2, 2.4, 0, -2.6 - i * i * .32, z + s * (13.5 - i * 1.85));
}
// Great stairs
const stepGlow = new THREE.InstancedMesh(new THREE.BoxGeometry(1, .07, .07), hdr(1, 1, 1), STEPS + DSTEPS);
{
  const m = new THREE.Matrix4(), r = FLOOR / STEPS, d = (S0 - S1) / STEPS;
  for (let i = 0; i < STEPS; i++) {
    const w = mix(30, 15, i / STEPS), z = S0 - i * d;
    block(outside, paving, w, -6, (i + 1) * r, d + .02, 0, z - d / 2);
    m.makeScale(w - .5, 1, 1).setPosition(0, (i + 1) * r - .06, z + .03); stepGlow.setMatrixAt(i, m);
  }
  block(outside, paving, 22, -6, FLOOR, 5, 0, -.4);
  for (const s of [-1, 1]) for (let i = 0; i < 5; i++) {
    const k = i / 4, z = mix(30, 3, k), y = FLOOR * k;
    block(outside, stone, 2, -8, y + 2.6, 2, s * (mix(30, 15, k) / 2 + 1.4), z); box(outside, stone, 2.5, .4, 2.5, s * (mix(30, 15, k) / 2 + 1.4), y + 2.7, z);
  }
}
// Braziers: bowl, coals, a shader flame and its glow
const fires = [], flameGeo = new THREE.PlaneGeometry(1, 1); flameGeo.translate(0, .5, 0);
const brazier = (g, x, y, z, k = 1) => {
  put(g, goldM, new THREE.LatheGeometry([[.12, -.3], [.3, -.26], [.52, -.02], [.62, .2], [.66, .24], [.6, .25], [.5, .1], [.001, .06]].map(([a, b]) => new THREE.Vector2(a * k, b * k)), 20), x, y, z);
  flameAt(g, x, y, z, k);
};
// always: burns whether or not the king is near
const flameAt = (g, x, y, z, k, always = false) => {
  const f = sprite(g, glowTex, 0xff7a24, 1, 4.6 * k, 4.6 * k, x, y + .9 * k, z);
  const m = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { time: { value: 0 }, lit: { value: 0 }, seed: { value: rnd() * 50 }, s: { value: new THREE.Vector2(1.5 * k, 2.5 * k) } },
    vertexShader: 'uniform vec2 s;uniform float lit;varying vec2 u;void main(){u=uv;vec4 c=modelViewMatrix*vec4(0.,0.,0.,1.);c.xy+=position.xy*s*vec2(1.,.25+.75*lit);gl_Position=projectionMatrix*c;}',
    fragmentShader: `varying vec2 u;uniform float time,lit,seed;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
void main(){vec2 p=vec2(u.x*2.-1.,u.y);float t=time*2.3+seed;
float a=n(vec2(p.x*2.+seed,p.y*2.4-t))*.6+n(vec2(p.x*5.,p.y*5.-t*1.9))*.4;
p.x+=(a-.5)*1.1*p.y;float w=.62*pow(1.-p.y,.7)*smoothstep(-.05,.18,p.y);
float body=1.-abs(p.x)/max(w,.001);float f=clamp(body*1.5+(a-.62)*2.4*(p.y+.25),0.,1.);
vec3 c=mix(vec3(1.3,.16,.02),vec3(2.4,.85,.14),smoothstep(.1,.55,f));c=mix(c,vec3(3.2,2.1,.8),smoothstep(.55,1.,f)*(1.-p.y));
gl_FragColor=vec4(c*lit,smoothstep(.02,.35,f)*lit);}`
  });
  const flame = new THREE.Mesh(flameGeo, m); flame.position.set(x, y + .05 * k, z); flame.frustumCulled = false; g.add(flame);
  fires.push({ f, m, x, z, k, always, seed: rnd() * 9 });
};
for (let z = 46; z < 180; z += 16) for (const s of [-1, 1]) { block(outside, stone, 1.1, 0, 2.6, 1.1, s * 4.6, z); brazier(outside, s * 4.6, 2.9, z); }
for (const s of [-1, 1]) { brazier(outside, s * 16.4, 3.2, 30, 1.5); brazier(outside, s * 8.9, 13.2, 3, 1.4); }

// Doors
const doors = [-1, 1].map((s) => {
  const p = new THREE.Group(), m = new THREE.Mesh(new THREE.BoxGeometry(4.7, 15.5, .5), std({ map: doorTex, emissive: 0x17120a, roughness: .5 }));
  m.position.x = -s * 2.35; p.position.set(s * 4.7, FLOOR + 7.75, -3); p.add(m); scene.add(p);
  return { p, s };
});
const seam = sprite(scene, glowTex, 0xe8e070, 0, 26, 40, 0, 19, -4);

// Mountains: one ridged terrain, lit by the moon and lost in haze with distance
{
  const g = new THREE.PlaneGeometry(3000, 1050, 480, 170); g.rotateX(-Math.PI / 2); g.translate(0, 0, -720);
  const p = g.attributes.position, ridged = (x, z) => { let s = 0, a = .55, q = 1; for (let o = 0; o < 6; o++) { const k = 1 - Math.abs(noise(x + o * 17, z + o * 9) * 2 - 1); s += a * k * k * q; q = clamp(k * 1.4); x *= 2.1; z *= 2.1; a *= .5; } return s; };
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), z = p.getZ(i), far = smooth(-190, -900, z), valley = 1 - Math.exp(-((x / 260) ** 2)) * .55 * (1 - far * .4);
    p.setY(i, -95 + ridged(x * .0042 + 40, z * .0042 + 60) * mix(150, 400, far) * valley);
  }
  g.computeVertexNormals();
  outside.add(new THREE.Mesh(g, new THREE.ShaderMaterial({
    uniforms: { dusk: duskU },
    vertexShader: 'varying vec3 n,w;varying float d;void main(){n=normal;w=position;vec4 v=modelViewMatrix*vec4(position,1.);d=-v.z;gl_Position=projectionMatrix*v;}',
    fragmentShader: `uniform float dusk;varying vec3 n,w;varying float d;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
void main(){vec3 N=normalize(n+vec3(vn(w.xz*.09+w.y*.05)-.5,0.,vn(w.zx*.11+w.y*.07)-.5)*.9);
float snow=smoothstep(.52,.78,N.y+(vn(w.xz*.03)-.5)*.3)*smoothstep(20.,120.,w.y);
float l=max(0.,dot(N,normalize(vec3(.35,.55,-.45))))*.9+max(0.,dot(N,normalize(vec3(-.5,.6,.6))))*.28+.05;
vec3 c=mix(vec3(.022,.034,.034),vec3(.3,.38,.38),snow)*l;
vec3 haze=mix(vec3(.030,.085,.074),vec3(.055,.125,.105),smoothstep(300.,1100.,d));
haze=mix(haze,mix(vec3(.17,.075,.055),vec3(.4,.15,.07),smoothstep(300.,1200.,d)),dusk);c=mix(c,c*vec3(1.7,.9,.7),dusk);
float f=1.-exp(-pow(d/780.,1.5));f=max(f,smoothstep(30.,-70.,w.y)*.97);
gl_FragColor=vec4(mix(c,haze,f),1.);}`
  })));
}
// Rain, wrapped around the camera
let rain;
const rainU = { amount: { value: 1 }, time: { value: 0 }, cam: { value: new THREE.Vector3() } };
{
  const v = [], e = [];
  for (let i = 0; i < 2600; i++) { const a = [rnd() * 44, rnd() * 26, rnd() * 44]; v.push(...a, ...a); e.push(0, 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); g.setAttribute('e', new THREE.Float32BufferAttribute(e, 1));
  rain = new THREE.LineSegments(g, new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: rainU,
    vertexShader: `attribute float e;uniform float time;uniform vec3 cam;varying float a;void main(){vec3 b=vec3(44.,26.,44.),v=vec3(-3.,-27.,1.);
vec3 p=mod(position+v*time*(.85+.3*fract(position.x*7.))-cam,b)-b*.5+cam;p-=v*e*.026;a=(1.-e)*smoothstep(3.,-1.,-(p.z-3.))*smoothstep(1.5,5.,distance(p,cam))*step(0.,p.y);gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
    fragmentShader: 'varying float a;uniform float amount;void main(){gl_FragColor=vec4(vec3(.5,.66,.6),a*.2*amount);}'
  })); rain.frustumCulled = false; outside.add(rain);
}
const skyU = { time: { value: 0 }, flash: { value: 0 }, dusk: duskU, sun: { value: SUN } };
const sky = new THREE.Mesh(new THREE.SphereGeometry(1200, 32, 20), new THREE.ShaderMaterial({
  side: THREE.BackSide, depthWrite: false, uniforms: skyU,
  vertexShader: 'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader: `varying vec3 d;uniform float time,flash,dusk;uniform vec3 sun;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
float fb(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*n(p);p=p*2.03+7.;a*=.5;}return s;}
void main(){vec3 v=normalize(d);vec2 q=v.xy/(abs(v.z)*.6+.45);
float c=fb(q*vec2(2.6,5.)+vec2(time*.012,fb(q*3.+time*.01)));
vec3 col=mix(vec3(.035,.115,.1),vec3(.006,.022,.032),smoothstep(-.05,.75,v.y));
float r=length((q-vec2(.12,.5))*vec2(1.,.95));
vec3 lit=vec3(.42,.62,.34)*exp(-r*2.6);
col+=lit*(.35+1.1*smoothstep(.35,.75,c));
col*=mix(.55,1.25,smoothstep(.3,.7,c));
col+=vec3(.6,.7,.42)*smoothstep(.085,.07,length(q-vec2(.3,.72)))*(1.-smoothstep(.45,.7,c)*.8);
if(dusk>.001){float y=max(v.y,0.),s=max(dot(v,sun),0.);vec3 e=mix(vec3(.62,.2,.07),vec3(.2,.085,.11),smoothstep(0.,.2,y));e=mix(e,vec3(.035,.05,.1),smoothstep(.14,.6,y));
e+=vec3(1.,.4,.12)*(pow(s,7.)*.55+pow(s,60.)*.9)+vec3(3.4,1.9,.8)*pow(s,1400.)*3.;
float k=smoothstep(.36,.72,c);e=mix(e,mix(vec3(.05,.035,.05),vec3(.95,.33,.13),pow(s,3.)*(1.-smoothstep(.5,.8,c))+.12),k*.82);col=mix(col,e,dusk);}
col+=flash*vec3(.45,.75,.6)*smoothstep(.35,.8,c)*exp(-r*1.1)*1.6;
gl_FragColor=vec4(col,1.);}`
}));
sky.renderOrder = -1; outside.add(sky);
const mist = [];
for (let i = 0; i < 34; i++) {
  const q = 60 + rnd() * 90, m = sprite(outside, cloudTex, 0x52796a, .3 + rnd() * .25, q * 1.7, q * .7, (rnd() - .5) * 260, -28 - rnd() * 22, 130 - rnd() * 210, false);
  mist.push({ m, x: m.position.x, v: .4 + rnd() });
}

/* ---------- Great hall ---------- */
const wallH = 52;
for (const s of [-1, 1]) {
  block(hall, stoneIn, 1.4, FLOOR, wallH, 88, s * 14.7, -48);
  block(hall, stoneIn, 9.6, FLOOR, wallH, 1, s * 9.6, -7.6);
  for (let i = 0; i < 8; i++) {
    const z = -10 - i * 11;
    block(hall, stoneIn, 2.6, FLOOR, FLOOR + 2.2, 2.6, s * 10.4, z); block(hall, stoneIn, 1.5, FLOOR, 46, 1.5, s * 10.4, z);
    for (const [a, b] of [[.85, .85], [-.85, .85], [.85, -.85], [-.85, -.85]]) block(hall, plain, .45, FLOOR + 2.2, 44, .45, s * 10.4 + a, z + b);
    box(hall, goldM, 2.7, .25, 2.7, s * 10.4, FLOOR + 2.3, z); box(hall, goldM, 2.3, .3, 2.3, s * 10.4, 38, z);
    box(hall, plain, 1.4, 24, 1.8, s * 5.2, 45, z, 0, s * .98);                 // leaning vault ribs
    box(hall, plain, 6, 1.6, 1.6, s * 12, 40, z);
  }
}
block(hall, plain, 32, 52, 53, 90, 0, -48);
block(hall, stoneIn, 10, 25.5, wallH, 1, 0, -7.6);
block(hall, stoneIn, 32, FLOOR, wallH, 1, 0, HZ);
const under = new THREE.Mesh(new THREE.PlaneGeometry(29, 90), hdr(.004, .008, .006)); under.rotation.x = -Math.PI / 2; under.position.set(0, -38, -48); hall.add(under);
const floor = new THREE.Mesh(new THREE.PlaneGeometry(29, 88), std({ map: floorTex, roughness: .42, metalness: .1, transparent: true, opacity: .84 }));
floor.rotation.x = -Math.PI / 2; floor.position.set(0, FLOOR, -48); floor.receiveShadow = true; hall.add(floor);

const wins = [];
const addWin = (tex, w, h, x, y, z, ry, power, tint = [1, 1, .85]) => {
  const mat = new THREE.MeshBasicMaterial({ map: tex, side: THREE.DoubleSide }), g = lancet(w, h);
  const m = new THREE.Mesh(g, mat), r = new THREE.Mesh(g, mat.clone());
  m.position.set(x, y, z); m.rotation.y = ry; r.position.set(x, 2 * FLOOR - y, z); r.rotation.y = ry; r.scale.y = -1; hall.add(m, r);
  const o = { m: mat, r: r.material, power, tint, z, rays: [] }; wins.push(o); return o;
};
const sideTex = [glassTex(5, 26), glassTex(7, 24)];
for (let i = 0; i < 7; i++) for (const s of [-1, 1]) {
  const z = -15.5 - i * 11, o = addWin(sideTex[(i + (s > 0)) % 2], 5.4, 25, s * 13.9, 13.5, z, -s * Math.PI / 2, .95, [.8, 1.05, .7]);
  o.side = true;
  for (const [a, b] of [[-2.9, 26], [2.9, 26]]) block(hall, goldM, .4, 13, 13 + b, .3, s * 13.8, z + a);
  for (const dz of [-1.4, 1.4]) {
    const g = new THREE.BufferGeometry(), q = [[13.7, 38], [13.7, 17], [1, 10.05], [-7, 10.05]].map(([x, y]) => [x * s, y, z + dz]);
    g.setAttribute('position', new THREE.Float32BufferAttribute([...q[0], ...q[1], ...q[2], ...q[0], ...q[2], ...q[3]], 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 0, 1, 1, 1, 0, 0, 1, 1, 1, 0], 2));
    const m = new THREE.MeshBasicMaterial({ map: rayTex, color: i % 2 ? 0x9fd07a : 0x6fc9a0, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false });
    hall.add(new THREE.Mesh(g, m)); o.rays.push(m);
  }
}
addWin(glassTex(5, 40), 5, 33, 0, 15, HZ + .6, 0, 1.7, [1.3, .9, .3]);
for (const s of [-1, 1]) [[4.2, 26], [6.1, 21], [8, 16], [9.9, 11]].forEach(([x, h]) => addWin(glassTex(2, 24), 1.15, h, s * x, 15, HZ + .6, 0, 1.0, [.75, 1.15, .7]));
const halo = sprite(hall, glowTex, 0xa8a030, .5, 44, 56, 0, 29, HZ + 3);

// Long banners on the columns
for (const s of [-1, 1]) for (let i = 1; i < 7; i++) {
  const g = new THREE.PlaneGeometry(1.9, 13, 24, 30), p = g.attributes.position;
  for (let q = 0; q < p.count; q++) { const x = p.getX(q), v = .5 - p.getY(q) / 13; p.setZ(q, Math.sin(x * 7 + i + v * 2) * .1 * (.3 + v) + Math.sin(v * 9 + i) * .06); if (v > .85) p.setY(q, p.getY(q) + (v - .85) * 13 * Math.abs(x) * .9); p.setX(q, x * (1 - .06 * Math.sin(v * 5 + i))); }
  put(hall, bannerM, g, s * 10.4, 28.5, -10 - i * 11 + 1.35); box(hall, goldM, 2.3, .12, .12, s * 10.4, 35, -10 - i * 11 + 1.35);
}

// Dais and throne
const DY = FLOOR + DSTEPS * DH;
{
  const m = new THREE.Matrix4(), d = (D0 - D1) / DSTEPS;
  for (let i = 0; i < DSTEPS; i++) {
    const w = daisWidth(i), z = D0 - i * d;
    const s = new THREE.Shape(), c = DAIS_CORNER, back = HZ - z; // angled front corners
    s.moveTo(-w / 2, -back); s.lineTo(-w / 2, c); s.lineTo(-w / 2 + c, 0); s.lineTo(w / 2 - c, 0); s.lineTo(w / 2, c); s.lineTo(w / 2, -back);
    const g = new THREE.ExtrudeGeometry(s, { depth: DH, bevelEnabled: false }); g.rotateX(-Math.PI / 2);
    put(hall, plain, g, 0, FLOOR + i * DH, z);
    m.makeScale(w - 2 * c, 1, 1).setPosition(0, FLOOR + (i + 1) * DH - .05, z + .03); stepGlow.setMatrixAt(STEPS + i, m);
  }
  const TZ = -80.6, dark = std({ color: 0x23261f, roughness: .5, metalness: .2 });
  block(hall, dark, 3.4, DY, DY + .97, 2.4, 0, TZ);
  const s = new THREE.Shape(); [[-1.7, 0], [-2.3, 7], [-1.2, 11.5], [0, 13.5], [1.2, 11.5], [2.3, 7], [1.7, 0]].forEach(([x, y], i) => i ? s.lineTo(x, y) : s.moveTo(x, y));
  put(hall, dark, new THREE.ExtrudeGeometry(s, { depth: .8, bevelEnabled: false }), 0, DY, TZ - 2);
  for (const k of [-1, 1]) {
    block(hall, dark, .6, DY, DY + 1.75, 2.8, k * 1.42, TZ + .1); box(hall, goldM, .7, .1, 2.9, k * 1.42, DY + 1.8, TZ + .1);
    box(hall, dark, 3.6, .5, .8, k * 3.5, DY + 2.2, TZ - 1.2, 0, k * .3);
    box(hall, goldM, .09, 7, .1, k * 1.98, DY + 3.6, TZ - 1.15, 0, -k * .085); box(hall, goldM, .09, 4.7, .1, k * 1.72, DY + 9.2, TZ - 1.15, 0, k * .24);
    block(hall, stoneIn, 1.2, DY, DY + 3, 1.2, k * 6.2, -77.5); brazier(hall, k * 6.2, DY + 3.3, -77.5, 1.5);
  }
  for (let i = 0; i < 9; i++) box(hall, goldM, .07, 2.6 - Math.abs(i - 4) * .32, .08, 0, DY + 8.4, TZ - 1.14, 0, (i - 4) * .28);
}
scene.add(stepGlow);

// Embers and dust: drift, wrap, and push away from the pointer
const dustU = { time: { value: 0 }, mouse: { value: new THREE.Vector3(0, -99, 0) }, flare: { value: 0 }, px: { value: 1 } };
const motes = (n, area, color, size, rise) => {
  const p = [], s = [];
  for (let i = 0; i < n; i++) { p.push((rnd() - .5) * area[0], rnd() * area[1], area[2] + rnd() * (area[3] - area[2])); s.push(rnd()); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('s', new THREE.Float32BufferAttribute(s, 1));
  const m = new THREE.Points(g, new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    uniforms: Object.assign({ c: { value: new THREE.Color(...color) }, size: { value: size }, rise: { value: rise }, top: { value: area[1] } }, dustU),
    vertexShader: `attribute float s;uniform float time,size,rise,top,flare,px;uniform vec3 mouse;varying float a;
void main(){vec3 p=position;p.y=mod(p.y+time*rise*(.4+s),top);float k=p.y/top;p.x+=sin(time*.5+s*40.)*.5;p.z+=cos(time*.4+s*70.)*.5;p.y+=10.1;
vec3 d=p-mouse;float l=length(d);p+=normalize(d+.001)*2.2*exp(-l*l*.12);
a=(1.-k)*smoothstep(0.,.04,k)*(.55+.45*sin(time*(1.+s*2.)+s*50.))*(1.+flare*3.);
vec4 v=modelViewMatrix*vec4(p,1.);gl_PointSize=min(size*px*(.5+s)*(1.+flare)/-v.z,40.);gl_Position=projectionMatrix*v;}`,
    fragmentShader: 'uniform vec3 c;varying float a;void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(c,a*smoothstep(.5,.05,d));}'
  }));
  m.frustumCulled = false; hall.add(m);
};
motes(900, [27, 3.2, -90, -40], [.35, 1.8, .55], 90, .35);
motes(700, [26, 26, -90, -8], [.9, .85, .5], 38, .25);

// Chandeliers: two gilded rings of candles on chains
{
  const candle = new THREE.CylinderGeometry(.07, .08, .5, 8), wax = std({ color: 0xd8c9a0, emissive: 0x6a4a1c, roughness: .6 }), spark = hdr(3.4, 1.9, .6);
  for (let i = 0; i < 4; i++) {
    const z = -20 - i * 13.5, y = 25;
    for (const [r, dy, n] of [[3, 0, 16], [1.8, 1.7, 10]]) {
      const ring = new THREE.TorusGeometry(r, .13, 8, 40); ring.rotateX(Math.PI / 2); put(hall, goldM, ring, 0, y + dy, z);
      for (let k = 0; k < n; k++) { const a = k / n * Math.PI * 2, x = Math.sin(a) * r, q = z + Math.cos(a) * r; put(hall, wax, candle, x, y + dy + .36, q); const f = new THREE.SphereGeometry(.075, 6, 5); f.scale(1, 2.3, 1); put(hall, spark, f, x, y + dy + .78, q); }
      for (let k = 0; k < 4; k++) box(hall, goldM, r * 2, .07, .07, 0, y + dy, z, k * Math.PI / 4);
    }
    block(hall, goldM, .1, y, 52, .1, 0, z); sprite(hall, glowTex, 0xffa040, .22, 13, 10, 0, y + 1.2, z);
  }
}
// Throne dressing: crimson cushions, gilded finials and studs
{
  const silk = std({ color: 0x5a0a12, roughness: .55 }), z = -80.6;
  const cushion = new THREE.SphereGeometry(1, 28, 16); cushion.scale(1.08, .13, .95); put(hall, silk, cushion, 0, DY + 1, z + .1);
  const back = new THREE.BoxGeometry(2.1, 4.4, .16); put(hall, silk, back, 0, DY + 3.6, z - 1.16); for (const x of [-1.08, 1.08]) box(hall, goldM, .09, 4.5, .24, x, DY + 3.6, z - 1.14); for (const y of [1.4, 5.85]) box(hall, goldM, 2.25, .09, .24, 0, DY + y, z - 1.14);
  for (let r = 0; r < 5; r++) for (let c = 0; c < 3 + r % 2; c++) put(hall, goldM, new THREE.SphereGeometry(.055, 8, 6), (c - (2 + r % 2) / 2) * .62, DY + 2 + r * .82, z - 1.06);
  for (const s of [-1, 1]) { put(hall, goldM, new THREE.SphereGeometry(.24, 18, 14), s * 1.42, DY + 2.05, z + 1.36); put(hall, goldM, new THREE.SphereGeometry(.17, 14, 12), s * 2.34, DY + 7.2, z - 1.5); }
  put(hall, goldM, new THREE.OctahedronGeometry(.42), 0, DY + 13.8, z - 1.6);
}
// Waterfalls off the cliff beside the stairs
const fallU = { time: rainTime, dusk: duskU };
for (const s of [-1, 1]) for (const [x, z, w, top] of [[38, 3, 9, 4], [55, -14, 6, -6]]) {
  const g = new THREE.PlaneGeometry(w, 90, 10, 24), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const v = .5 - p.getY(i) / 90; p.setZ(i, 3 * Math.sqrt(v) * 4 + noise(p.getX(i) + 40, v * 9 + 40) * 1.4); p.setX(i, p.getX(i) * (1 + v * .7)); }
  const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: fallU, vertexShader: 'varying vec2 u;varying float d;void main(){u=uv;vec4 v=modelViewMatrix*vec4(position,1.);d=-v.z;gl_Position=projectionMatrix*v;}',
    fragmentShader: `varying vec2 u;varying float d;uniform float time,dusk;float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
void main(){float y=1.-u.y,q=pow(y+.02,.6);float a=n(vec2(u.x*26.,q*13.-time*2.6))*.6+n(vec2(u.x*60.,q*30.-time*4.6))*.4;float e=smoothstep(0.,.18,u.x+(a-.5)*.2)*smoothstep(1.,.82,u.x+(a-.5)*.2);
vec3 c=mix(vec3(.12,.2,.19),vec3(.55,.68,.66),smoothstep(.3,.75,a));c=mix(c,c*vec3(1.2,.75,.6),dusk);gl_FragColor=vec4(c,e*(.35+.6*a)*smoothstep(1.,.45,y)*smoothstep(0.,.02,y)*exp(-d*.0035));}` }));
  m.position.set(s * x, top - 45, z); outside.add(m); sprite(outside, cloudTex, 0x6f9088, .35, w * 5, 22, s * x, top - 78, z + 14, false);
}

/* ---------- Battlefield ---------- */
const battle = window.makeCastleField({ THREE, group: field, land, stoneMaps, noise, cloudTex, sprite, flame: (x, y, z, k) => flameAt(field, x, y, z, k, true) });
const forest = window.makeCastleForest({ THREE, renderer, near: land, outer: outside, noise, cloudTex, glowTex, sprite });

/* ---------- King and guards ---------- */
const SEAT = { top: DY + .97, front: -79.4, back: -81.8, half: 1.1, hip: 1.16 };
const king = window.makeCastleKing({ THREE, env, scene, stepHeight, snapToStep, seat: SEAT, noise });
const { makeHead, metal, trim } = king;
const part = (parent, geo, mat, x = 0, y = 0, z = 0) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = true; parent.add(m); return m; };
const cyl = (a, b, h, n = 14) => new THREE.CylinderGeometry(a, b, h, n);
const guards = [];
{
  const c = [0x4a2f45, 0x5a2a24, 0x2b4a52];
  for (let i = 0; i < 4; i++) for (const s of [-1, 1]) {
    const g = new THREE.Group(), mat = std({ color: c[i % 3], map: king.wool, bumpMap: king.weave, bumpScale: .5, roughness: 1, side: THREE.DoubleSide });
    const robe = new THREE.CylinderGeometry(.21, .43, 1.58, 72, 14, true), p = robe.attributes.position;
    for (let q = 0; q < p.count; q++) { const a = Math.atan2(p.getX(q), p.getZ(q)), v = (.8 - p.getY(q)) / 1.6, k = (1 + .1 * Math.sin(a * 9 + v * 1.5) * v + .04 * Math.sin(a * 23) * v) * (1 + .16 * Math.sin(Math.min(1, (1 - v) * 3.2) * Math.PI) * (v < .35 ? 1 : 0)); p.setX(q, p.getX(q) * k); p.setZ(q, p.getZ(q) * k * .8); }
    robe.computeVertexNormals(); part(g, robe, mat, 0, .79, 0); part(g, new THREE.LatheGeometry([[.33, -.1], [.3, .02], [.2, .1], [.09, .14]].map(([a, b]) => new THREE.Vector2(a, b)), 28), metal, 0, 1.46, 0).scale.z = .72;
    const head = makeHead(g, 1.6, mat); head.eyes.forEach((e) => e.color.setRGB(1.2, .8, .2));
    part(g, cyl(.018, .018, 2.9, 6), trim, s * .42, 1.45, .2); part(g, new THREE.ConeGeometry(.06, .42, 4), metal, s * .42, 3.1, .2);
    g.scale.setScalar(1.5); g.position.set(s * 6.2, FLOOR, -35 - i * 9.5); g.rotation.y = -s * Math.PI / 2; hall.add(g); guards.push({ g, head, s });
  }
}
flush();

/* ---------- Reflections: a small stand-in for the sky, seen in wet stone, water and metal ---------- */
{
  scene.environment = env;
  for (const [m, k] of [[stone, .45], [paving, 1], [roofM, .6], [goldM, .7], [stoneIn, .12], [plain, .18], [bannerM, .2], [floor.material, .1]]) m.envMapIntensity = k;
}

/* ---------- Lights ---------- */
const hemi = new THREE.HemisphereLight(0x5f8f86, 0x15201a, .6);
const key = new THREE.DirectionalLight(0xffffff, 1);
key.castShadow = true; key.shadow.mapSize.setScalar(light ? 1024 : 2048); key.shadow.bias = -.0008; key.shadow.normalBias = .04;
Object.assign(key.shadow.camera, { left: -13, right: 13, top: 13, bottom: -13, near: 1, far: 60 });
const face = new THREE.DirectionalLight(0x7fb5b8, .7); face.position.set(-60, 70, 90);
const torch = new THREE.PointLight(0xff9440, 0, 24, 1.6), fill = new THREE.PointLight(0xb8d8a8, 0, 22, 1.5), rim = new THREE.PointLight(0xffffff, 0, 13, 1.4), hearth = new THREE.PointLight(0xffd070, 1.6, 60, 1.4); // at the doors, then above the throne
scene.add(hemi, key, key.target, face, torch, fill, rim, hearth);

/* ---------- Post: bloom, tone curve, vignette ---------- */
const RT = new THREE.WebGLRenderTarget(4, 4, { samples: light ? 0 : 2, type: THREE.HalfFloatType, format: THREE.RGBAFormat, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter });
const composer = new THREE.EffectComposer(renderer, RT);
composer.addPass(new THREE.RenderPass(scene, camera));
const bloom = new THREE.UnrealBloomPass(new THREE.Vector2(256, 256), .38, .6, .8); composer.addPass(bloom);
const finish = new THREE.ShaderPass({
  uniforms: { tDiffuse: { value: null }, time: { value: 0 }, gain: { value: 1.25 }, sun: { value: new THREE.Vector3() } },
  vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',
  fragmentShader: `uniform sampler2D tDiffuse;uniform float time,gain;uniform vec3 sun;varying vec2 u; // sun: place on screen, strength
void main(){vec3 c=texture2D(tDiffuse,u).rgb;
if(sun.z>.01){vec2 st=(sun.xy-u)/16.*.85;float j=fract(sin(dot(u,vec2(12.9898,78.233)))*43758.5453);vec2 p=u+st*j;vec3 s=vec3(0.);float w=1.;for(int i=0;i<16;i++){vec3 q=min(texture2D(tDiffuse,p).rgb,vec3(3.));s+=q*smoothstep(.7,1.8,dot(q,vec3(.4,.5,.1)))*w;w*=.93;p+=st;}c+=s*.03*sun.z*vec3(1.,.72,.45);}
c*=gain;c=(c*(2.51*c+.03))/(c*(2.43*c+.59)+.14);c=pow(clamp(c,0.,1.),vec3(1./2.2));
float g=dot(c,vec3(.3,.59,.11));c=mix(vec3(g),c,.86);c=mix(c,c*c*(3.-2.*c),.3);
vec2 q=u-.5;c*=1.-dot(q,q)*.95;c+=(fract(sin(dot(u+fract(time),vec2(12.9898,78.233)))*43758.5453)-.5)*.022;gl_FragColor=vec4(c,1.);}`
}); composer.addPass(finish);

/* ---------- Camera route: t, camera xyz, look xyz, king z, frame shift ---------- */
const R = [
  [0,    3.6, 4.6, 455,   0, 34, 0,     442, .1],
  [.35, -4, 4.2, 389,   0, 28, 0,     376, -.1],
  [.6,   3, 3.7, 331,   0, 10, 270,     318, -.12],
  [1,    1.6, 3.4, 270,    0, 6, 220,     258, -.17],
  [1.3, -1.6, 3.4, 212,    0, 8, 150,     200, -.15],
  [1.6,  2.4, 3.3, 149,    0, 15, 40,     136, -.12],
  [2,   -1.3, 2.7, 51,  0, 10, 6,      39, -.2],
  [2.5, -4, 4.7, 41,    0, 11, -4,     27, 0],
  [3,    5, 8.2, 29,    0, 14, -5,     15, -.17],
  [3.5,  1, 12.6, 16,  0, 16.5, -8,   3, 0],
  [4,    0, 13.6, 4.5,  0, 17, -40,   -7.5, -.2],
  [4.5,  1.5, 13.1, -9, 0, 18, -60,  -20, 0],
  [5,    4, 13, -22,    0, 17.5, -70, -32.5, -.17],
  [5.5,  0, 13.2, -36,  0, 17, -86,  -46, 0],
  [6,   -3, 12.8, -49,  0, 17.5, -90, -59, .17],
  [6.35, 0, 13.6, -58,  0, 18, -90,  -70, .05],
  [6.62, 0, 14.4, -62,  0, 18, -88,  -79, 0],
  [7,    0, 14.6, -61,  0, 18.2, -88, -79.1, 0],
  [7.6,  0, 15.6, -76.4,  0, 15.5, -84, -79.1, 0]
];
const curve = (c) => { // monotone cubic: smooth without overshoot
  const x = R.map((r) => r[0]), y = R.map((r) => r[c]), n = x.length, d = [], m = [];
  for (let i = 0; i < n - 1; i++) d[i] = (y[i + 1] - y[i]) / (x[i + 1] - x[i]);
  for (let i = 0; i < n; i++) m[i] = i === 0 ? d[0] : i === n - 1 ? 0 : d[i - 1] * d[i] <= 0 ? 0 : 2 * d[i - 1] * d[i] / (d[i - 1] + d[i]);
  return (t) => { let i = 0; while (i < n - 2 && t > x[i + 1]) i++; const h = x[i + 1] - x[i], s = clamp((t - x[i]) / h), a = s * s, b = a * s; return (2 * b - 3 * a + 1) * y[i] + (b - 2 * a + s) * h * m[i] + (3 * a - 2 * b) * y[i + 1] + (b - a) * h * m[i + 1]; };
};
const F = [1, 2, 3, 4, 5, 6, 7, 8].map(curve);
const SIT_FROM = 6.6; // past this point of the story he goes to the throne
// The part of the route that belongs to a place on the walk, so the camera keeps to the king
const routeAt = (z) => { let a = 0, b = SIT_FROM; for (let i = 0; i < 22; i++) { const m = (a + b) / 2; if (F[6](m) > z) a = m; else b = m; } return (a + b) / 2; };

/* ---------- Frame ---------- */
const mouse = { x: 0, y: 0, sx: 0, sy: 0 }, ray = new THREE.Raycaster(), plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), -FLOOR - .4), hit = new THREE.Vector3();
addEventListener('pointermove', (e) => { mouse.x = e.clientX / innerWidth * 2 - 1; mouse.y = e.clientY / innerHeight * 2 - 1; }, listen);
let W = 0, H = 0, ratio = 1, t = 0, last = 0, flash = 0, nextFlash = 3, flare = 0, slow = 0, dirty = true;
const LOWEST = light ? .5 : .6, MOST_PIXELS = light ? 5e5 : 1.3e6; // however large the screen is
const resize = () => {
  W = innerWidth; H = innerHeight; measure();
  ratio = Math.min(ratio, Math.sqrt(MOST_PIXELS / (W * H)));
  renderer.setPixelRatio(ratio); renderer.setSize(W, H, false); composer.setPixelRatio(ratio); composer.setSize(W, H);
  camera.aspect = W / H; dustU.px.value = ratio * H / 900 * 2; dirty = true;
};
ratio = Math.min(devicePixelRatio || 1, 1.25); resize(); addEventListener('resize', resize, listen);
addEventListener('scroll', () => { dirty = true; }, listen);
// Images, fonts and "show more" buttons change the page height
const pageSize = new ResizeObserver(() => { if (running) { measure(); dirty = true; } }); pageSize.observe(document.body);
const fogW = new THREE.Color(.052, .078, .098), fogD = new THREE.Color(.2, .092, .062), keyD = new THREE.Color(1, .56, .27), smokeA = new THREE.Color(0x232a28), smokeD = new THREE.Color(.13, .075, .06), sunAt = new THREE.Vector3();
const fogA = new THREE.Color(0x0c2521), fogB = new THREE.Color(0x0e1a0d), keyA = new THREE.Color(0xa9d8c4), keyB = new THREE.Color(0xe6dfb4), col = new THREE.Color();
let running = true, compiled = false, handle = 0, shadowTurn = false;

/* ---------- Who steers ---------- */
const player = window.makeCastlePlayer({ blocked, stepHeight, FIELD }), me = player.king;
const view = window.makeCastleCamera({ THREE, camera, cameraBlocked });
const FAR = 48, CUT_TIME = .3; // a longer jump through the story is a film cut, not a sprint
let playing = false, wantSit = false, canSit = null, door = 0, cut = 0, cutDone = true, snap = true, resting = true;
const input = window.makeCastleInput(canvas, { onLeave, onSit: () => sit() });
const sit = () => { if (playing) wantSit = !wantSit && player.canSit(); };

const settle = () => { // straight to his place in the story
  const goal = scrollToT();
  player.place(pathX(F[6](goal)), F[6](goal), Math.PI, goal > SIT_FROM); t = goal; door = me.z < 12 ? 1 : 0; snap = true;
};
const steerStory = (dt) => {
  const goal = scrollToT(), seated = goal > SIT_FROM, z = F[6](goal), gap = z - me.z, far = Math.abs(gap);
  if (cutDone && (far > FAR || Math.abs(me.x - pathX(me.z)) > 2.5)) cutDone = false;
  if (!cutDone) {
    cut = Math.min(1, cut + dt / CUT_TIME);
    if (cut === 1) { // walk the last few steps into the new shot
      const back = gap > 0 ? -1 : 1, from = clamp(z + back * 6, -72, 444); player.place(pathX(from), from, back > 0 ? Math.PI : 0);
      door = me.z < 12 ? 1 : 0; t = routeAt(me.z); snap = true; cutDone = true;
    }
  } else cut = Math.max(0, cut - dt / .7);
  if (seated) return { sit: true };
  resting = far < (resting ? .6 : .1);
  if (resting) return { face: Math.PI }; // towards the castle
  return { x: clamp(pathX(me.z + Math.sign(gap) * 3) - me.x, -4, 4), z: Math.sign(gap) * 3.4, pace: far < 7 ? clamp(far * .55, .22, 1) : 1 + smooth(7, 16, far) };
};
const steerPlay = () => {
  const { right, ahead, pace } = input.steer(), yaw = view.yaw(), bx = Math.sin(yaw), bz = Math.cos(yaw);
  if (pace && player.isSeated()) wantSit = false;
  const prompt = wantSit || player.isSeated() ? 'stand' : player.canSit() ? 'sit' : '';
  if (prompt !== canSit) onPrompt(canSit = prompt);
  return { x: bz * right - bx * ahead, z: -bx * right - bz * ahead, pace, sit: wantSit };
};
const at = new THREE.Vector3(), look = new THREE.Vector3();

const draw = (time, dt) => {
  const still = calm && !playing, portrait = clamp((1.25 - W / H) / .6);
  if (!still) {
    player.update(dt, playing ? steerPlay() : steerStory(dt), door);
    door = clamp(door + (me.z < 12 ? dt : -dt) / 1.9);
  }
  const { x: kx, z: kz, sit: seated, wake } = me;

  // Camera: composed shots tied to where he is, or the game camera
  const along = me.z < -76 && !playing ? Math.max(SIT_FROM, scrollToT()) : routeAt(kz);
  t = snap || still ? along : t + clamp(along - t, -dt * .9, dt * .9);
  const height = king.root.position.y;
  if (playing) view.play(dt, { king: me, height, turn: input.takeTurn(), wide: 1 + portrait * .25, gait: king.gait() });
  const ease = still ? 0 : clamp(dt * 3); mouse.sx += (mouse.x - mouse.sx) * ease; mouse.sy += (mouse.y - mouse.sy) * ease;
  if (!playing) {
    const [cx, cy, cz, lx, ly, lz, rz, shift] = F.map((f) => f(t)), close = mix(1, .76, smooth(.4, 1, t) * (1 - smooth(6, 6.4, t))); // nearer to him than the route was drawn
    const bend = pathX(cz);
    at.set(bend + cx * (1 - portrait * .75) + mouse.sx * .5, mix(stepHeight(cz) + 2.4, cy + (rz > FIELD ? stepHeight(cz, bend + cx) : 0), close) - mouse.sy * .25 + (calm ? 0 : Math.sin(time * .6) * .04), rz + (cz - rz) * close);
    view.story(dt, { at, look: look.set(lx + pathX(lz), ly, lz), shift: shift * (1 - portrait), fov: mix(45, 60, portrait) }, snap || still);
  }
  view.apply(dt, W, H, playing ? 0 : portrait * .2); snap = false;
  const cz = camera.position.z, inside = smooth(12, -8, cz), lookingOut = camera.matrixWorld.elements[10] < .35;
  const dusk = smooth(205, 350, cz), wood = smooth(184, 215, cz) * smooth(352, 312, cz); duskU.value = dusk; // sunset over the battlefield, blue mist in the forest, then the storm
  land.visible = cz > 165 || (lookingOut && cz > -6); field.visible = cz > 300 || (lookingOut && cz > 200);
  if (land.visible) battle.ground.envMapIntensity = .12 + dusk * .48, forest.update(time, camera.position, col.setRGB(.16, .215, .25).lerp(smokeD, dusk * .8));
  if (field.visible) battle.update(time, col.copy(smokeA).lerp(smokeD, dusk));
  base.visible = rain.visible = cz > -6; outside.visible = cz > -6 || lookingOut; hall.visible = kz < 20 || cz < 12;

  const camSide = Math.atan2(camera.position.x - kx, cz - kz), aim = playing ? Math.atan2(Math.sin(camSide + Math.PI - me.yaw), Math.cos(camSide + Math.PI - me.yaw)) : 0;
  king.update(dt, time, { ...me, look: Math.abs(aim) < 1.9 ? aim * .6 : 0, wind: (1 - inside) * .8 + .05, glow: wake + flare * .8, still });

  // Step edges light as he passes, then dim behind him so they do not glare into the camera
  for (let i = 0; i < STEPS + DSTEPS; i++) {
    const dais = i >= STEPS, z = dais ? D0 - (i - STEPS) * (D0 - D1) / DSTEPS : S0 - i * (S0 - S1) / STEPS, on = smooth(z + 1.2, z - .6, kz), near = Math.exp(-(((kz - z) / 2.2) ** 2));
    const e = dais ? Math.max(.4, on) : on * mix(.12, 1, smooth(9, 1, z - kz)); stepGlow.setColorAt(i, col.setRGB(1.5, .85, .22).multiplyScalar(.03 + e * .38 + near * .75));
  }
  stepGlow.instanceColor.needsUpdate = true;

  // Fires catch as he approaches
  let warm = 0;
  for (const f of fires) {
    const lit = f.always || f.z < -70 ? 1 : smooth(f.z + 13, f.z + 5, kz), fl = calm ? 1 : .85 + .15 * Math.sin(time * 11 + f.seed) + .1 * Math.sin(time * 23 + f.seed * 3);
    const clear = smooth(2.5, 7, camera.position.distanceTo(f.f.position)); // a flame against the lens would white out the picture
    f.f.material.opacity = (.02 + lit * .3) * fl * clear; f.m.uniforms.lit.value = lit * clear; f.m.uniforms.time.value = time;
    if (f.z > -70) warm += lit * Math.exp(-(((kz - f.z) / 6) ** 2) - (f.always ? ((kx - f.x) / 6) ** 2 : 0)) * .5;
  }
  torch.position.set(kx + 1.5, king.root.position.y + 5, kz + 1.5); torch.intensity = warm * 1.8; torch.color.setHex(0xff9440);
  if (kz < WOOD.to && kz > WOOD.from - 4) { // the nearest green lantern lights him instead
    const n = forest.lanterns.reduce((a, b) => (Math.hypot(b.x - kx, b.z - kz) < Math.hypot(a.x - kx, a.z - kz) ? b : a));
    torch.position.set(n.x, n.y, n.z); torch.color.setHex(0x3cf08c); torch.intensity = .5 * smooth(11, 3, Math.hypot(n.x - kx, n.z - kz));
  }

  // Doors and the light behind them
  const open = smooth(0, 1, door);
  for (const d of doors) d.p.rotation.y = d.s * open * 1.62;
  // gone by the time he walks through it
  seam.material.opacity = (smooth(2.95, 3.4, t) * (1 - smooth(-2, 6, 6 - cz)) * .3 + smooth(3, 3.5, t) * (1 - inside) * .12) * smooth(-1, 8, kz);

  // Windows wake one by one
  for (const w of wins) {
    const lit = w.side ? smooth(w.z + 26, w.z + 8, kz) : 1, e = w.power * (w.side ? .07 + .93 * lit : mix(.6, 1, smooth(-10, -60, kz))) * (1 + flare * 1.3);
    w.m.color.setRGB(w.tint[0] * e, w.tint[1] * e, w.tint[2] * e); w.r.color.copy(w.m.color).multiplyScalar(.42);
    w.rays.forEach((m) => { m.opacity = lit * (.1 + flare * .2); });
  }
  halo.material.opacity = (.13 + wake * .05 + flare * .3) * inside;
  for (const { g, head, s } of guards) {
    const near = smooth(15, 7, Math.abs(kz - g.position.z)) * (kz > -72 ? 1 : 0) + (kz <= -72 ? 1 : 0), a = Math.atan2((g.position.z - kz) * s, Math.max(1, 6.2 - kx * s));
    head.h.rotation.y = clamp(a, -1.15, 1.15) * near; head.h.rotation.x = mix(.28, .02, near); head.eyes.forEach((e) => e.color.setRGB(2.4, 1.5, .35).multiplyScalar(.1 + near));
  }

  // Atmosphere
  scene.fog.color.lerpColors(fogA, fogB, inside).lerp(fogD, dusk).lerp(fogW, wood * (1 - dusk * .55)); scene.fog.density = mix(mix(mix(.0036, .0021, dusk), .0082, wood), .0085, inside); renderer.setClearColor(scene.fog.color);
  hemi.intensity = mix(.62, .34, inside) + flare * .5; hemi.color.lerpColors(col.set(0x6aa196), fogB.clone().set(0xa3b98a), inside);
  key.color.lerpColors(keyA, keyB, inside); key.color.lerp(keyD, dusk); key.intensity = mix(mix(1.5, 1.9, dusk), .85, inside);
  key.target.position.set(kx, king.root.position.y + 1, kz); key.position.set(kx + mix(mix(9, -9, dusk), 3, inside), key.target.position.y + mix(mix(15, 8.5, dusk), 17, inside), kz - mix(mix(15, 20, dusk), 13, inside));
  face.intensity = (1 - inside) * .75 + flash * 1.6; face.color.set(0x7fb5b8).lerp(col.set(0x8a7f9c), dusk);
  // Fill from the camera's side, rim from behind him, whichever way the camera looks
  const ux = Math.sin(camSide), uz = Math.cos(camSide), rimBack = mix(-3.4, .7, seated);
  fill.position.set(kx + ux * 6.5 + uz * 2, king.root.position.y + 4.5, kz + uz * 6.5 - ux * 2); fill.intensity = .6 + seated * 1.1;
  rim.position.set(kx + ux * rimBack - uz * 3.2, king.root.position.y + 5.2, kz + uz * rimBack + ux * 3.2); rim.intensity = mix(1.5, 1.7, inside); rim.color.lerpColors(keyA, keyB, inside);
  const home = inside > .5; hearth.position.set(0, home ? 26 : 20, home ? -84 : 8); hearth.color.setHex(home ? 0xe8dc90 : 0xffd070); hearth.distance = home ? 80 : 60; hearth.intensity = home ? (inside * 2 - 1) * (.75 + flare * 2) : 1.5 * (1 - inside * 2); sky.position.copy(camera.position);
  skyU.time.value = rainU.time.value = rainTime.value = time; rainU.cam.value.copy(camera.position); skyU.flash.value = flash; dustU.time.value = time; dustU.flare.value = flare; finish.uniforms.time.value = calm ? 0 : time % 10;
  sunAt.copy(SUN).multiplyScalar(900).add(camera.position).project(camera); finish.uniforms.sun.value.set(sunAt.x * .5 + .5, sunAt.y * .5 + .5, sunAt.z < 1 ? dusk * smooth(1.6, .8, Math.max(Math.abs(sunAt.x), Math.abs(sunAt.y))) : 0);
  rainU.amount.value = (1 - dusk * .85) * (1 - wood * .6);
  finish.uniforms.gain.value = mix(1.6, 1.5, inside) * (1 - smooth(0, 1, cut));
  for (const { m, x, v } of mist) m.position.x = x + Math.sin(time * .03 * v + x) * 14;
  if (hall.visible) { ray.setFromCamera({ x: mouse.x, y: -mouse.y }, camera); if (ray.ray.intersectPlane(plane, hit)) dustU.mouse.value.lerp(hit, .15); }
  renderer.shadowMap.needsUpdate = still || (shadowTurn = !shadowTurn);
  if (compiled) composer.render();
};
const frame = (ms) => {
  if (!running) return;
  handle = requestAnimationFrame(frame);
  const now = ms / 1000, raw = now - last, dt = clamp(raw, 0, .1); last = now; // the first frame can be stamped before the loop began
  if (calm && !playing) { if (!dirty && flare < .01) return; settle(); flare *= .9; dirty = false; return draw(2, .016); }
  flash *= Math.exp(-dt * 3.2); flare *= Math.exp(-dt * .9);
  if (now > nextFlash) { if (t < 2.5 && duskU.value < .5) flash = 1; nextFlash = now + 7 + Math.random() * 6; }
  // Drop resolution on slow machines
  if (raw < .5) { slow = slow * .97 + Math.min(raw, .05) * .03; if (now - begun > 5 && slow > .034 && ratio > LOWEST) { ratio = Math.max(LOWEST, ratio * .88); slow = .02; resize(); } }
  draw(now, dt);
};
let begun = 0;
const loop = () => { cancelAnimationFrame(handle); begun = performance.now() / 1000; last = performance.now() / 1000; handle = requestAnimationFrame(frame); };
// Every plain material gets the same set of (blank) textures, so that dozens of them share one shader
{
  const blank = (v, srgb) => { const x = new THREE.DataTexture(new Uint8Array([v, v, v, 255]), 1, 1); if (srgb) x.colorSpace = THREE.SRGBColorSpace; x.needsUpdate = true; return x; }, white = blank(255, true), full = blank(255), level = blank(128);
  scene.traverse((o) => { const m = o.material; if (!m || m.type !== 'MeshStandardMaterial') return; m.map ||= white; m.roughnessMap ||= full; m.metalnessMap ||= full; if (!m.normalMap) m.bumpMap ||= level; });
}
// Shaders are prepared in the background, one part of the world at a time: a single long job can make
// the browser think the graphics card has hung
settle(); draw(0, .016);
const prepare = async (part) => { if (stopped.signal.aborted) return; renderer.setRenderTarget(composer.readBuffer); const done = renderer.compileAsync(part, camera, scene); renderer.setRenderTarget(null); await done; };
const ready = [king.root, land, field, outside, base, hall, scene].reduce((before, part) => before.then(() => prepare(part)), Promise.resolve()).then(() => {
  if (stopped.signal.aborted) return;
  renderer.setRenderTarget(null); compiled = dirty = true; draw(performance.now() / 1000, .016); if (running) loop();
});
return {
  ready,
  // Stops drawing while any other page is open
  setActive: (on) => {
    if (on === running) return;
    running = on;
    if (on) { resize(); settle(); if (compiled) loop(); }
  },
  // Hands the king to the visitor, or back to the story
  setPlaying: (on) => {
    if (on === playing) return;
    playing = on; wantSit = on && player.isSeated(); canSit = null; cut = 0; cutDone = true; dirty = true;
    input.setActive(on);
    if (on) view.startPlay(me, king.root.position.y); else view.change();
  },
  sit,
  // For good, once the graphics context is gone
  stop: () => { running = playing = false; cancelAnimationFrame(handle); input.setActive(false); stopped.abort(); pageSize.disconnect(); renderer.dispose(); }
};
};
}
