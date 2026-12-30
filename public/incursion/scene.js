// The incursion scene. Everything on screen is a function of one time value (seconds), so it can be
// played or replayed from any point. window.makeIncursion(canvas, folder) returns the controls;
// folder is where the planet pictures are.
window.makeIncursion = (canvas, folder) => {
  const { Vector3: V3, Quaternion: Q, Matrix3: M3 } = THREE;
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), mix = (a, b, k) => a + (b - a) * k;
  const smooth = (a, b, x) => { const k = clamp((x - a) / (b - a)); return k * k * (3 - 2 * k); };
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const small = Math.min(innerWidth, innerHeight) < 600;

  /* Moments, in seconds */
  const T = { touch: 7.6, bang: 11, white: 12.8, reveal: 13.4, whole: 23, end: 24.3 };
  // How the planets sink into each other after contact: fast at first, then slowed by the crash
  const PUSH = .4, DRAG = .6, RHO = 2 * 1.2 / Math.sqrt(3), sunk = (s) => PUSH / DRAG * (1 - Math.exp(-DRAG * s)), rho = (s) => RHO * (1 - sunk(s));
  const RE = 1.2, RB = 1.75;

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' });
  renderer.outputColorSpace = THREE.LinearSRGBColorSpace; // the last pass does the tone and colour conversion
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(34, 1, .1, 200);

  /* ---------- Noise on the CPU, for shaping the plates ---------- */
  const hash = (x, y, z) => { const s = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453; return s - Math.floor(s); };
  const noise = (x, y, z) => {
    const i = Math.floor(x), j = Math.floor(y), k = Math.floor(z), f = (t) => t * t * (3 - 2 * t), u = f(x - i), v = f(y - j), w = f(z - k);
    const e = (c) => mix(mix(hash(i, j, k + c), hash(i + 1, j, k + c), u), mix(hash(i, j + 1, k + c), hash(i + 1, j + 1, k + c), u), v);
    return mix(e(0), e(1), w);
  };
  const warp = (p) => { // bends the straight cell borders into broken-stone edges; the same everywhere, so plates still fit
    const o = new V3(); let a = .15;
    for (const f of [4, 11, 29]) { o.x += a * (noise(p.x * f + 9, p.y * f, p.z * f) - .5); o.y += a * (noise(p.x * f, p.y * f + 31, p.z * f) - .5); o.z += a * (noise(p.x * f, p.y * f, p.z * f + 57) - .5); a *= .42; }
    return p.clone().add(o).normalize();
  };

  /* The two gold gashes and the sunken crater, on the side that faces the viewer */
  const arcs = [[[-.36, -.5], [-.2, -.12], [.08, .3], [.5, .66]], [[-.28, -.86], [.2, -.76], [.62, -.55], [.9, -.24]]].map((l) => l.map(([x, y]) => new V3(x, y, Math.sqrt(Math.max(.01, 1 - x * x - y * y))).normalize()));
  const toGash = (d) => { let best = 9; for (const l of arcs) for (let i = 0; i < l.length - 1; i++) for (let k = 0; k <= 6; k++) best = Math.min(best, l[i].clone().lerp(l[i + 1], k / 6).normalize().distanceTo(d)); return best; };
  const crater = new V3(-.62, .02, .78).normalize();

  /* ---------- Plates: the sphere cut into irregular pieces of real, thick stone ---------- */
  const plates = (() => {
    const sites = []; let tries = 0;
    while (tries++ < 9000 && sites.length < 250) { const z = rnd() * 2 - 1, a = rnd() * 6.2832, s = Math.sqrt(1 - z * z), p = new V3(Math.cos(a) * s, Math.sin(a) * s, z), gap = .17 + .3 * rnd(); if (sites.every((q) => q.distanceTo(p) > gap)) sites.push(p); }
    const pos = [], chi = [], cen = [], inf = [], idx = [], rings = [.35, .65, .86, .955, 1];
    const push = (p, c, C, I) => { pos.push(p.x, p.y, p.z); chi.push(c.x, c.y, c.z); cen.push(C.x, C.y, C.z); inf.push(...I); return pos.length / 3 - 1; };
    sites.forEach((s, n) => {
      const u = new V3(s.z, s.x, s.y).cross(s).normalize(), v = new V3().crossVectors(s, u);
      let poly = [[-.9, -.9], [.9, -.9], [.9, .9], [-.9, .9]];
      for (const q of sites) { // cut the piece along the border with each neighbour
        if (q === s || q.distanceTo(s) > 1) continue;
        const m = s.clone().sub(q), a = m.dot(u), b = m.dot(v), c = m.dot(s), side = (p) => p[0] * a + p[1] * b + c, out = [];
        poly.forEach((p, i) => { const r = poly[(i + 1) % poly.length], d = side(p), e = side(r); if (d >= 0) out.push(p); if (d * e < 0) { const k = d / (d - e); out.push([mix(p[0], r[0], k), mix(p[1], r[1], k)]); } });
        poly = out;
      }
      const dir = ([x, y]) => s.clone().addScaledVector(u, x).addScaledVector(v, y).normalize(), edge = [];
      poly.forEach((p, i) => { const r = poly[(i + 1) % poly.length], k = Math.max(1, Math.round(Math.hypot(p[0] - r[0], p[1] - r[1]) / .024)); for (let j = 0; j < k; j++) edge.push(dir([mix(p[0], r[0], j / k), mix(p[1], r[1], j / k)])); });
      const C = warp(s), gash = toGash(C) < .15 ? 1 : 0, r1 = rnd(), sunk = C.distanceTo(crater) < .25 ? -.05 : 0, high = sunk + (rnd() - .5) * .016, tilt = new V3(rnd() - .5, rnd() - .5, rnd() - .5).multiplyScalar(.035);
      const I = (e, wall) => [n % 3, r1, e, wall + gash * 2];
      const shape = (d, e, wall, depth) => { // e: 0 middle … 1 border
        const rag = noise(d.x * 38, d.y * 38, d.z * 38), k = e > .8 ? smooth(.8, 1, e) : 0;
        const q = d.clone().lerp(C, k * (.008 + .05 * rag * rag) + wall * depth * .16).normalize();
        return q.multiplyScalar((1 + high + tilt.dot(d.clone().sub(C)) + (noise(d.x * 7, d.y * 7, d.z * 7) - .5) * .03 + (noise(d.x * 24, d.y * 24, d.z * 24) - .5) * .011 - k * k * (.003 + .016 * rag)) - depth * (.13 + .03 * rag));
      };
      const mid = push(C, shape(C, 0, 0, 0), C, I(0, 0)), L = edge.length; let last = null;
      for (const k of rings) {
        const ring = edge.map((b) => { const d = warp(s.clone().lerp(b, k).normalize()); return push(d, shape(d, k, 0, 0), C, I(k, 0)); });
        for (let i = 0; i < L; i++) { const j = (i + 1) % L; if (last) idx.push(last[i], ring[i], ring[j], last[i], ring[j], last[j]); else idx.push(mid, ring[i], ring[j]); }
        last = ring;
      }
      const wall = [0, .5, 1].map((depth) => edge.map((b) => { const d = warp(b.clone()); return push(d.clone().multiplyScalar(1 - depth * .13), shape(d, 1, 1, depth), C, I(1, 1)); }));
      for (let w = 0; w < 2; w++) for (let i = 0; i < L; i++) { const j = (i + 1) % L; idx.push(wall[w][i], wall[w + 1][i], wall[w + 1][j], wall[w][i], wall[w + 1][j], wall[w][j]); }
      const back = push(C.clone().multiplyScalar(.87), shape(C, 0, 1, 1), C, I(1, 1)); for (let i = 0; i < L; i++) idx.push(back, wall[2][(i + 1) % L], wall[2][i]);
    });
    const g = new THREE.BufferGeometry(), at = (n, a, k) => g.setAttribute(n, new THREE.Float32BufferAttribute(a, k));
    at('position', chi, 3); g.setIndex(idx); g.computeVertexNormals(); at('aChi', chi, 3); at('position', pos, 3); at('aC', cen, 3); at('aI', inf, 4);
    return g;
  })();

  /* ---------- Shared shader code ---------- */
  const lib = `
    float h31(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
    vec3 h33(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.xxy+p.yxx)*p.zyx);}
    uniform highp sampler3D t_noise;float vn(vec3 p){vec3 i=floor(p),f=p-i;f=f*f*(3.-2.*f);return textureLod(t_noise,(i+f+.5)/64.,0.).r;}
    float fbm(vec3 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*vn(p);p=p*2.03+vec3(7.1,3.7,5.3);a*=.5;}return s;}
    float rim(vec3 p){vec3 i=floor(p),f=fract(p);float a=9.,b=9.;for(int x=-1;x<=1;x++)for(int y=-1;y<=1;y++)for(int z=-1;z<=1;z++){vec3 g=vec3(x,y,z);float d=length(g+h33(i+g)-f);if(d<a){b=a;a=d;}else if(d<b)b=d;}return b-a;}
    mat3 turn(vec3 a,float t){float c=cos(t),s=sin(t),o=1.-c;return mat3(c+a.x*a.x*o,a.x*a.y*o+a.z*s,a.x*a.z*o-a.y*s,a.x*a.y*o-a.z*s,c+a.y*a.y*o,a.y*a.z*o+a.x*s,a.x*a.z*o+a.y*s,a.y*a.z*o-a.x*s,c+a.z*a.z*o);}
    vec3 bump(vec3 p,vec3 n,float h,float k){vec3 a=dFdx(p),b=dFdy(p),r1=cross(b,n),r2=cross(n,a);float d=dot(a,r1);vec3 g=sign(d)*(dFdx(h)*r1+dFdy(h)*r2);return normalize(abs(d)*n-k*g);}
    vec3 studio(vec3 r){float top=smoothstep(.1,.9,r.y+.25*r.x),key=smoothstep(.72,.9,dot(r,normalize(vec3(-.5,.6,.65)))),strip=smoothstep(.86,.93,dot(r,normalize(vec3(.9,.1,.35)))),low=smoothstep(-.1,-1.,r.y);
      return vec3(.13,.1,.08)+vec3(.75,.73,.7)*top+vec3(2.6,2.5,2.3)*key+vec3(1.2,1.05,.9)*strip+vec3(.3,.22,.15)*low;}
    vec3 gold(vec3 n,vec3 v,vec3 l,float t){vec3 r=reflect(-v,n);float f=pow(1.-max(dot(n,v),0.),5.);return mix(vec3(.95,.56,.13),vec3(1.,.8,.42),t)*(studio(r)*.8+max(dot(n,l),0.)*.45)+f*.3;}`;
  const vlib = lib.replace(/\n\s*vec3 bump[^\n]*/, ''); // screen derivatives exist only in fragment shaders
  const U = { uT: { value: 0 }, uSun: { value: new V3(-.55, .62, .6).normalize() }, uX: { value: 0 }, uG: { value: 0 }, uChi: { value: 0 }, uPull: { value: 0 }, uHeat: { value: 0 }, uRed: { value: 0 }, uPale: { value: 0 }, uB: { value: new M3() }, uCool: { value: 0 }, uM: { value: 0 }, uBlank: { value: 0 }, uTau: { value: -9 },
    uDir: { value: [0, 1, 2].map((k) => new V3(Math.cos(2.444 + [0, -2.0944, 2.0944][k]), Math.sin(2.444 + [0, -2.0944, 2.0944][k]), 0).applyAxisAngle(new V3(1, .3, 0).normalize(), .32)) } };
  { // Random values on a 64-cube grid, read by every shader; far quicker to prepare than working them out in each one
    const n = 64, v = new Uint16Array(n ** 3); for (let i = 0; i < v.length; i++) v[i] = THREE.DataUtils.toHalfFloat(rnd());
    const x = new THREE.Data3DTexture(v, n, n, n); x.format = THREE.RedFormat; x.type = THREE.HalfFloatType; x.minFilter = x.magFilter = THREE.LinearFilter; x.wrapS = x.wrapT = x.wrapR = THREE.RepeatWrapping; x.unpackAlignment = 2; x.needsUpdate = true; U.t_noise = { value: x };
  }
  const maps = {}; const loadMaps = () => Promise.all(Object.keys(maps).map(async (n) => {
    const im = new Image(); im.src = `${folder}/${n}.webp`; await im.decode(); const x = maps[n]; x.image = im; x.needsUpdate = true; renderer.initTexture(x); await new Promise((ok) => setTimeout(ok, 0));
  }));
  for (const n of ['day', 'clouds', 'height', 'water', 'lights']) { const x = maps[n] = new THREE.Texture(); x.wrapS = THREE.RepeatWrapping; x.anisotropy = 8; if (n === 'day') x.colorSpace = THREE.SRGBColorSpace; U['t_' + n] = { value: x }; }
  // Shared by everything that takes part in the crash
  const crash = `uniform vec3 uDir[3];uniform float uTau;
    float sunk(float t){return ${(PUSH / DRAG).toFixed(5)}*(1.-exp(-${DRAG}*t));}
    float rho(float t){return ${RHO.toFixed(5)}*(1.-sunk(max(t,0.)));}
    float reach(float c){float q=(1.-c)*${(DRAG / PUSH).toFixed(5)};return q<.995?-log(1.-q)/${DRAG}:99.;} // when the crash gets to a point this far round the globe
    float pull(){return exp(-max(-uTau,0.)*.95)*clamp(1.-uTau*1.5,0.,1.);}
    const float BANG=${(T.bang - T.touch).toFixed(3)};`;

  const vert = `
    attribute vec3 aChi,aC;attribute vec4 aI;uniform vec3 uPos;uniform mat3 uRot,uB;uniform float uK,uSolo,uM,uT;
    varying vec3 vD,vN,vW,vT;varying float vE,vEdge,vWall,vTh,vHot,vDmg,vR,vKind,vWhite;${vlib}${crash}
    void main(){
      float r1=aI.y,r2=fract(r1*57.31),r3=fract(r1*91.7),gash=step(1.5,aI.w),born=step(1.5,uSolo),ch=1.,s=1.,spin=0.,R0=${RE.toFixed(2)};
      vec3 rv=normalize(h33(aC*91.+uK*7.)-.5),P;mat3 M=uRot;vHot=0.;vDmg=0.;vTh=9.;vKind=uK;vWhite=0.;
      if(born>.5){ // much of the crust is already on the gold; the rest hangs just off it and settles, neighbours together
        M=uB;R0=${RB.toFixed(2)};vec3 up=uB*aC;float order=clamp((vn(aC*2.1+11.)-.28)*2.2+(r2-.5)*.25,0.,1.),late=clamp((order-.4)/.6,0.,1.),raw=order<.4?1.:clamp((uM-late*.4)/.6,0.,1.),away=1.-raw*raw*raw*(raw*(raw*6.-15.)+10.);
        vKind=aI.x;vWhite=smoothstep(.02,.62,raw);P=up*(R0+away*(.25+.85*late+.45*r2+.05*sin(uT*.8+r1*40.)));P=turn(normalize(vec3(.2,1.,.1)),away*(.25+.5*r3))*P;s=1.-gash;spin=away*(.2+.6*r2);
      }else{
        int k=int(uK+.5);vec3 c=uRot*aC,here=uRot*normalize(position),ax=vec3(0),me=uDir[k];float tl=99.,big=-1.,bigV=-1.;
        for(int j=0;j<3;j++){if(j==k)continue;vec3 A=normalize(uDir[j]-me);float q=dot(c,A),t=reach(q)+r3*.1;if(t<tl){tl=t;ax=A;}big=max(big,q);bigV=max(bigV,dot(here,A));}
        float th=acos(clamp(big,-1.,1.)),on=step(0.,uTau),front=uTau*1.15,pass=max(0.,uTau-th/1.15);vTh=acos(clamp(bigV,-1.,1.));
        vec3 ce=me*rho(BANG)+c*R0;float tb=BANG+.28*smoothstep(.5,2.4,length(ce))+r3*.12,tL=min(tl,tb),x=max(0.,uTau-tL),xb=max(0.,uTau-tb);
        vec3 E=(uTau>0.?me*rho(min(uTau,tL)):uPos)+c*R0;
        // the shock running round the globe heaves the crust, then leaves it broken and loose
        float wave=exp(-pow((th-front)/.17,2.))*on*exp(-th*.35),loose=smoothstep(0.,1.7,pass)*exp(-th*.45)*on;
        E+=c*(wave*.085+loose*(.015+.13*r2*r2));spin=loose*(r1-.5)*.75;ch=max(smoothstep(0.,.35,pass)*on,smoothstep(0.,.1,x));
        // crust caught between two planets is squeezed out sideways; the rest goes when everything blows
        float hit=step(tl,tb);vec3 side=normalize(c-ax*dot(c,ax)+rv*.28),v=(side*(1.+3.4*r2*r2)-ax*(.25+.7*r1)+rv*.45)*hit*.68;
        E+=v*(1.-exp(-.9*x))/.9;E+=normalize(E+rv*.45)*(3.4+9.*r2*r2)*(1.-exp(-1.15*xb))/1.15;E.z+=r3*r3*5.*(1.-exp(-xb));
        spin+=(1.-exp(-.6*x))*(3.+7.*r2);s=mix(1.,.16+.62*r1*r1,smoothstep(0.,.25,x)*hit);
        vHot=x>0.?exp(-x*1.05):0.;vDmg=max(loose*1.4,step(.0001,x));P=E;
      }
      vec3 q=mix(position,aChi,ch)-aC;mat3 R=turn(rv,spin);vec3 p=P+R*(M*q)*R0*s;
      if(born<.5&&uTau<.67){int k=int(uK+.5);vec3 C=uTau>0.?uDir[k]*rho(uTau):uPos,z=(p-C)/R0;for(int j=0;j<3;j++){if(j==k)continue;vec3 A=normalize(uDir[j]-uDir[k]);p+=A*.075*pull()*pow(max(dot(z,A),0.),3.);}}
      vN=R*(M*normalize(mix(position,normal,ch)));vT=R*(M*normalize(vec3(position.z,0.,-position.x)+1e-5));vD=position;vE=born;vEdge=aI.z;vWall=mod(aI.w,2.);vW=p;vR=r1;
      gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
      if(born<.5&&uTau<0.&&(vWall>.5||dot(uRot*aC,normalize(cameraPosition-uPos))<-.3))gl_Position=vec4(2.,2.,2.,1.);}`; // hidden parts are skipped while the planets are whole
  const frag = `
    uniform vec3 uSun;uniform float uT,uTau,uPale,uCool;uniform sampler2D t_day,t_clouds,t_height,t_water,t_lights;varying vec3 vD,vN,vW,vT;varying float vE,vEdge,vWall,vTh,vHot,vDmg,vR,vKind,vWhite;${lib}
    vec3 lava(float t){return mix(mix(vec3(.22,.012,.001),vec3(1.5,.26,.025),smoothstep(0.,.5,t)),vec3(3.2,1.7,.62),smoothstep(.5,1.,t))*smoothstep(0.,.12,t);}
    void main(){
      vec3 d=normalize(vD),v=normalize(cameraPosition-vW),n=normalize(vN),col;if(!gl_FrontFacing)n=-n;
      vec3 was=vec3(0.),now=vec3(0.);if(vWhite<.999){
        vec2 uv=vec2(atan(d.z,-d.x)/6.283185,asin(clamp(d.y,-1.,1.))/3.141593+.5),gx=dFdx(uv),gy=dFdy(uv);gx.x-=floor(gx.x+.5);gy.x-=floor(gy.x+.5);
        #define TX(t,o) textureGrad(t,uv+o,gx,gy)
        vec3 T=normalize(vT-n*dot(vT,n)),B=cross(n,T);float e=1./2048.,hh=TX(t_height,vec2(0)).r,cl=max(.2,sqrt(1.-d.y*d.y));
        float hx=TX(t_height,vec2(e,0)).r-TX(t_height,vec2(-e,0)).r,hy=TX(t_height,vec2(0,e)).r-TX(t_height,vec2(0,-e)).r;
        vec3 day=TX(t_day,vec2(0)).rgb;float sea=TX(t_water,vec2(0)).r,f=fbm(d*14.+vKind*7.),g=fbm(d*52.),lum=dot(day,vec3(.3,.55,.15)),k=2.2;
        vec3 a,air=vec3(.18,.42,1.);float gloss=0.,cs=1.;vec2 drift=vec2(uT*.0006+vKind*.31,0.);
        if(vKind<.5){a=mix(day*1.45,day*vec3(.75,.95,1.1)+vec3(.0,.004,.012),sea);gloss=sea;}
        else if(vKind<1.5){float dry=fbm(d*5.+3.);float deep=smoothstep(.0,.075,day.b);a=mix(mix(vec3(.035,.02,.015),vec3(.2,.1,.055),smoothstep(.0,.32,lum)),mix(vec3(.045,.03,.024),vec3(.19,.115,.07),deep*.75+.35*(dry-.4)),sea);a*=.35+.9*f+.5*g;a=mix(a,vec3(.035,.025,.022),smoothstep(.47,.63,fbm(d*3.+9.))*.85);k=4.;air=vec3(1.,.42,.16);cs=.55;}
        else{float crackle=abs(fbm(d*7.+2.)-.5),pack=smoothstep(.44,.6,fbm(d*6.));a=mix(vec3(.62,.67,.72)*(.75+.35*g),mix(vec3(.17,.29,.38),vec3(.52,.62,.69),pack)*(.8+.35*g),sea);a=mix(a,a*vec3(.62,.72,.85),smoothstep(.45,.62,f)*.6);a=mix(a,vec3(.05,.13,.2),sea*smoothstep(.016,.002,crackle)*.8);a*=.56;k=4.2;gloss=sea*.35;air=vec3(.4,.68,1.);cs=.8;}
        vec3 m=normalize(n-k*(hx*T/cl+hy*B)*(1.-vWall)+(f-.5)*.1*T*(1.-sea));float day0=dot(n,uSun),lit=max(dot(m,uSun),0.)*smoothstep(-.08,.12,day0);
        float c0=TX(t_clouds,drift).r,sh=TX(t_clouds,drift+vec2(-dot(uSun,T)/cl,-dot(uSun,B))*.0035).r;
        // the blast strips the clouds and chars the ground behind it
        float front=uTau*1.15,on=step(0.,uTau)*(1.-vE),behind=on*smoothstep(front+.02,front-.35,vTh),dustRing=on*exp(-pow((vTh-front)/.11,2.))*exp(-vTh*.3)*(1.-vWall);
        c0=(1.-vE)*smoothstep(.02,.6,c0)*cs*(1.-behind)*(1.-vWall);sh=(1.-vE)*smoothstep(.04,.6,sh)*cs*(1.-behind);
        float char0=behind*smoothstep(2.6,.3,vTh+(f-.5)*2.2);a=mix(a,vec3(.022,.017,.015)*(.5+f),char0*.88);gloss*=1.-char0;
        if(vWall>.001)a=mix(a,vec3(.085,.06,.048)*(.45+1.1*fbm(vD*30.+vR*9.)),vWall);
        vec3 sunC=vec3(3.1,2.95,2.75)*mix(vec3(1.,.5,.25),vec3(1.),smoothstep(0.,.3,day0));
        col=a*(sunC*lit*(1.-.6*sh)+vec3(.006,.009,.016));
        vec3 hv=normalize(uSun+v);col+=gloss*(1.-c0)*(1.-vWall)*lit*(pow(max(dot(n,hv),0.),160.)*.28+pow(max(dot(n,hv),0.),22.)*.07)*sunC*.5;
        vec3 cc=(vKind>.5&&vKind<1.5?vec3(.34,.24,.18):vec3(.82))*(sunC*max(0.,day0+.04)*(.8+.35*(c0-sh))+vec3(.006,.008,.014));col=mix(col,cc,c0);
        if(vKind<.5&&vE<.5)col+=vec3(1.5,.85,.4)*TX(t_lights,vec2(0)).r*smoothstep(.05,-.12,day0)*(1.-c0)*(1.-behind)*(1.-vWall)*.9;
        if(vKind>.5&&vKind<1.5){float ve=abs(fbm(d*8.+5.)-.5);col+=vec3(.9,.13,.012)*smoothstep(.014,.0,ve)*smoothstep(.5,.62,fbm(d*3.+1.))*(1.-vWall)*(1.-c0);}
        float fr=1.-max(dot(n,v),0.);col=mix(col,air*sunC*.32*smoothstep(-.12,.5,day0),(1.-vE)*(.05+.7*pow(fr,3.5))*(1.-behind)*(1.-vWall)*(1.-smoothstep(.0,.2,vHot)));
        // dust front, glowing cracks, molten edges, and firelight from the crash
        if(on>.5){
        col=mix(col,vec3(.42,.32,.24)*(.12+sunC*max(day0,0.)*.45)*(.5+f)+vec3(2.2,.62,.12)*exp(-vTh*.75)*(.4+f),clamp(dustRing*(.9+f),0.,.96));
        float split=smoothstep(.8,1.,vEdge+(g-.5)*.35)*behind*(1.-vWall)*exp(-vTh*.55);col+=lava(clamp(split*(.5+.2*uTau),0.,1.))*step(.02,split);
        float veins=behind<.01?0.:smoothstep(.03,.0,abs(fbm(d*9.+vR)-.5))*behind*exp(-vTh*.9);col+=lava(veins*(.45+.2*uTau));
        float hot=vHot*(vWall*(.1+1.05*smoothstep(.5,.72,fbm(vD*24.+vR*20.)))*(.45+.55*smoothstep(1.,.88,length(vD)))+(1.-vWall)*(smoothstep(.55,1.,vEdge)*.6+smoothstep(.5,.72,f)*.7));col+=lava(clamp(hot,0.,1.));
        float r2=dot(vW,vW),fl=on*exp(-max(uTau-1.,0.)*.12)*smoothstep(0.,.12,uTau);col+=(a+.012)*vec3(5.2,1.75,.55)*fl*1.5/(.35+r2)*clamp(.3+dot(n,normalize(-vW)),0.,1.3);}
        if(vE>.5){float edge=smoothstep(.72,1.,vEdge+(g-.5)*.5);col=a*(vec3(1.5)*smoothstep(-.3,1.,dot(m,uSun))+vec3(.34,.35,.37)*(.7+.3*n.y));col*=1.-.75*edge*(1.-vWall);col*=mix(1.,.8+.9*fbm(vD*60.),vWall);col+=lava(clamp((vWall+edge*.6)*smoothstep(.56,.74,fbm(vD*20.+vR*7.))*.6,0.,1.))*.4;}
        was=col;}
      #ifdef REBORN
      if(vWhite>.001){
        float f=fbm(d*6.),g=fbm(d*23.),k=rim(d*4.6+.55*vec3(f,g*.7,f*g)),px=length(fwidth(d)),w=px*4.,fade=1.-smoothstep(.006,.025,px),k2=abs(vn(d*9.+f*2.)-.5)*1.6;
        vec3 m=bump(vW,n,(f*.022+vn(d*30.)*.004-.004*smoothstep(.06,0.,k))*fade,1.3);
        float pick=smoothstep(.36,.5,vn(d*3.+4.)),vein=smoothstep(.016+w,.0,k)*pick*(1.-vWall),hair=smoothstep(.02+w*2.,.0,k2)*smoothstep(.5,.62,f)*fade*(1.-vWall);
        vec3 a=vec3(.8,.79,.77)*(.84+.24*g)*(1.-.28*hair);a=mix(a,vec3(.62,.57,.5)*(.7+.5*g),vWall*.75);a*=1.-.4*smoothstep(.93,1.,vEdge)*(1.-vWall);
        float l=smoothstep(-.35,1.,dot(m,uSun)),depth=smoothstep(.86,1.,length(vW)/${RB.toFixed(2)});
        col=a*(l*.98+vec3(.26,.262,.27)*(.75+.25*n.y))*mix(.4,1.,depth);col=mix(col,gold(m,v,uSun,g),vein);
        col+=vec3(1.1,.42,.07)*(1.-uCool)*(vWall*.25+smoothstep(.86,1.,vEdge)*.55+vein*.8);now=col;}
      float turned=clamp(vWhite*2.-vn(d*9.),0.,1.);
      #else
      float turned=0.;
      #endif
      gl_FragColor=vec4(mix(was,now,turned)+vec3(1.1,.5,.1)*turned*(1.-turned)*.3*vE,1.);}`;

  const ball = new THREE.IcosahedronGeometry(1, small ? 30 : 48);
  const earths = [0, 1, 2].map((k) => {
    const u = { ...U, uK: { value: k }, uPos: { value: new V3() }, uRot: { value: new M3() }, uSolo: { value: 0 }, uA: { value: 1 } };
    const skin = (defines) => new THREE.ShaderMaterial({ defines, uniforms: u, vertexShader: vert, fragmentShader: frag, side: THREE.DoubleSide }); // the planets skip all the work for the new world
    const looks = k ? [skin({})] : [skin({}), skin({ REBORN: 1 })], m = new THREE.Mesh(plates, looks[0]); m.frustumCulled = false; scene.add(m);
    // Molten inside: pressed flat where it meets the others, white hot along that face
    const guts = new THREE.Mesh(ball, new THREE.ShaderMaterial({ uniforms: u,
      vertexShader: `uniform vec3 uPos;uniform mat3 uRot;uniform float uK;varying vec3 vD,vW;varying float vH;${vlib}${crash}
        void main(){int k=int(uK+.5);vec3 c=uRot*position,me=uDir[k];vD=position;float n=vn(position*5.+uK*9.)-.5,x=max(0.,uTau-BANG);
        vec3 C=uTau>0.?me*rho(min(uTau,BANG)):uPos,p=C+c*${RE.toFixed(2)}*(.885+n*.05*smoothstep(0.,1.5,uTau))*(1.+x*1.5);vH=0.;
        for(int j=0;j<3;j++){if(j==k)continue;vec3 A=normalize(uDir[j]-me);float h=dot(p-C,A)-length(uDir[j]-me)*.5*rho(min(uTau,BANG));vH=max(vH,smoothstep(-.75,.02,h));p-=A*max(0.,h)*.96;}
        vW=p;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
      fragmentShader: `varying vec3 vD,vW;varying float vH;uniform float uTau,uT,uK;${lib}
        void main(){float f=fbm(vD*6.+uK*3.+vec3(0.,uT*.12,0.)),g=fbm(vD*19.+f*2.),t=clamp(vH*.8+.28+(f-.5)*1.5+(g-.5)*.5,0.,1.);
        vec3 c=mix(vec3(.018,.012,.01),vec3(1.5,.24,.02),smoothstep(.3,.62,t));c=mix(c,vec3(3.4,1.75,.6),smoothstep(.68,1.,t));c+=vec3(5.,3.4,2.)*smoothstep(${(T.bang - T.touch).toFixed(2)},${(T.bang - T.touch + .22).toFixed(2)},uTau);gl_FragColor=vec4(c,1.);}` })); guts.frustumCulled = false; scene.add(guts);
    // Thin air, brightest right at the edge of the disc and red along the day line
    const air = new THREE.Mesh(new THREE.SphereGeometry(1, 72, 48), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.BackSide, uniforms: { ...u, uC: { value: new THREE.Color(...[[.2, .48, 1], [1, .42, .18], [.42, .7, 1]][k]) } },
      vertexShader: 'varying vec3 vW;void main(){vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}',
      fragmentShader: `uniform vec3 uC,uSun,uPos;uniform float uA;varying vec3 vW;${crash}void main(){vec3 r=normalize(vW-cameraPosition),o=uPos-cameraPosition,p=cameraPosition+r*dot(r,o)-uPos;float b=length(p),h=max(0.,b-${RE.toFixed(2)})/${(RE * .1).toFixed(3)},l=dot(p/b,uSun);
        vec3 c=mix(vec3(1.,.36,.12),uC,smoothstep(-.05,.4,l));gl_FragColor=vec4(c*exp(-h*6.5)*smoothstep(1.,.6,h)*smoothstep(-.22,.45,l)*1.5*uA+vec3(1.9,.62,.16)*pow(max(dot(p/b,normalize(-uPos)),0.),4.)*pull()*exp(-h*3.)*smoothstep(1.,.5,h)*uA,1.);}` }));
    air.scale.setScalar(RE * 1.1); scene.add(air);
    return { m, looks, guts, air, u, q: new Q().setFromEuler(new THREE.Euler([.35, .15, .3][k], [-1.75, .4, 2.5][k], [.2, .3, -.25][k])) };
  });

  /* ---------- The gold inside the new world ---------- */
  const core = (() => {
    const g = new THREE.IcosahedronGeometry(1, small ? 34 : 52), p = g.attributes.position, ao = [], d = new V3();
    for (let i = 0; i < p.count; i++) {
      d.fromBufferAttribute(p, i).normalize(); const k = 1 - smooth(.02, .16, toGash(d)), r = .945 - .085 * k + (noise(d.x * 13, d.y * 13, d.z * 13) - .5) * (.03 + .06 * k) + (noise(d.x * 41, d.y * 41, d.z * 41) - .5) * (.014 + .045 * k);
      p.setXYZ(i, d.x * r, d.y * r, d.z * r); ao.push(mix(.45, 1, smooth(.84, .95, r)) * mix(.75, 1, k));
    }
    g.setAttribute('aAo', new THREE.Float32BufferAttribute(ao, 1)); g.computeVertexNormals();
    const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: U,
      vertexShader: `attribute float aAo;uniform mat3 uB;varying vec3 vN,vW,vD;varying float vA;${vlib}void main(){vD=position;vN=uB*normal;vW=uB*position*${RB.toFixed(2)};vA=aAo;gl_Position=projectionMatrix*viewMatrix*vec4(vW,1.);}`,
      fragmentShader: `uniform vec3 uSun;uniform float uCool,uT;varying vec3 vN,vW,vD;varying float vA;${lib}
        void main(){vec3 v=normalize(cameraPosition-vW);float f=fbm(vD*30.),h=fbm(vD*4.+uT*.25);vec3 n=bump(vW,normalize(vN),(vn(vD*24.)*.02+vn(vD*70.)*.012),1.4);
        vec3 c=gold(n,v,uSun,f)*vA*(.75+.5*f);vec3 hot=mix(vec3(.8,.13,.01),vec3(1.9,.72,.13),smoothstep(.35,.65,h));gl_FragColor=vec4(mix(hot,c,uCool)+vec3(.12,.06,.01)*(1.-uCool),1.);}` }));
    m.frustumCulled = false; scene.add(m); return m;
  })();

  /* ---------- Thrown rock and smoke: leaves the ring where the planets meet, as that ring widens ---------- */
  const born = `vec3 me=uDir[int(aR.w*2.999)],ot=uDir[int(mod(floor(aR.w*2.999)+1.+floor(aS.x*1.999),3.))],ax=normalize(ot-me);float s0=sunk(te),rad=${RE.toFixed(2)}*sqrt(max(0.,1.-(1.-s0)*(1.-s0)));
      vec3 p1=normalize(cross(ax,vec3(.31,.2,.93))),p2=cross(ax,p1);float ph=aS.y*6.28318;vec3 out0=cos(ph)*p1+sin(ph)*p2,q=(me+ot)*.5*rho(te)+out0*rad;`;
  const spray = (n, vertexShader, fragmentShader, extra = {}) => {
    const p = [], r = [], s = []; for (let i = 0; i < n; i++) { const z = rnd() * 2 - 1, a = rnd() * 6.2832, k = Math.sqrt(1 - z * z); p.push(Math.cos(a) * k, Math.sin(a) * k, z); r.push(rnd(), rnd(), rnd(), rnd()); s.push(rnd(), rnd(), rnd()); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('aR', new THREE.Float32BufferAttribute(r, 4)); g.setAttribute('aS', new THREE.Float32BufferAttribute(s, 3));
    const m = new THREE.Points(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { ...U, uPx: { value: 1 }, uPz: { value: 1 } }, vertexShader, fragmentShader, ...extra })); m.frustumCulled = false; scene.add(m); return m;
  };
  const dust = spray(small ? 12000 : 38000, `attribute vec4 aR;attribute vec3 aS;uniform float uPx;varying vec3 vC;${crash}
      void main(){float te=pow(aR.x,1.3)*BANG,x=uTau-te,xb=max(0.,uTau-BANG);${born}
      vec3 v=out0*(1.+6.5*pow(aR.y,4.))+ax*(aR.z-.5)*(.5+1.6*aR.y)+position*.45;v*=.7;q+=v*(1.-exp(-.8*max(x,0.)))/.8;q+=normalize(q+position*.4)*(2.+13.*pow(aS.z,2.5))*(1.-exp(-1.2*xb))/1.2;
      vec4 mv=viewMatrix*vec4(q,1.);gl_Position=projectionMatrix*mv;gl_PointSize=uPx*(.55+2.6*pow(aS.z,8.))/-mv.z;float age=max(x,0.);
      vC=mix(vec3(3.,1.5,.5),vec3(1.1,.16,.015),smoothstep(0.,.9,age))*exp(-age*(.5+1.2*aR.y))*step(0.,x);if(x<0.)gl_Position=vec4(2.,2.,2.,1.);}`,
    'varying vec3 vC;void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(vC*smoothstep(.5,.1,d),1.);}', { blending: THREE.AdditiveBlending });
  const rocks = (() => {
    const base = new THREE.IcosahedronGeometry(1, 1), p = base.attributes.position, g = new THREE.InstancedBufferGeometry(), n = small ? 420 : 1300, a = [], b = [];
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = .55 + .85 * noise(x * 1.7 + 5, y * 1.7 + 5, z * 1.7 + 5); p.setXYZ(i, x * k, y * k * .8, z * k); }
    for (let i = 0; i < n; i++) { a.push(rnd(), rnd(), rnd(), rnd()); b.push(rnd(), rnd(), rnd()); }
    g.setAttribute('position', p); g.setAttribute('aR', new THREE.InstancedBufferAttribute(new Float32Array(a), 4)); g.setAttribute('aS', new THREE.InstancedBufferAttribute(new Float32Array(b), 3)); g.instanceCount = n;
    const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: U, vertexShader: `attribute vec4 aR;attribute vec3 aS;varying vec3 vW,vP;varying float vAge;${vlib}${crash}
      void main(){float te=pow(aR.x,1.2)*BANG,x=uTau-te,xb=max(0.,uTau-BANG),a=max(x,0.);${born}vec3 rv=normalize(h33(aS*77.)-.5);
      vec3 v=out0*(.7+4.2*pow(aR.y,2.5))+ax*(aR.z-.5)*1.3+rv*.5;v*=.7;q+=v*(1.-exp(-.75*a))/.75;q+=normalize(q+rv*.4)*(2.5+9.*aS.z*aS.z)*(1.-exp(-1.15*xb))/1.15;
      q+=turn(rv,a*(1.+6.*aS.y))*position*(.012+.075*pow(aS.z,5.))*step(0.,x);vW=q;vP=position*.9+aS*9.;vAge=a;gl_Position=projectionMatrix*viewMatrix*vec4(q,1.);}`,
      fragmentShader: `uniform vec3 uSun;varying vec3 vW,vP;varying float vAge;${lib}void main(){vec3 n=normalize(cross(dFdx(vW),dFdy(vW)));float f=vn(vP*2.),h=exp(-vAge*1.2);vec3 c=vec3(.07,.055,.046)*(.4+f)*(vec3(3.1,2.95,2.75)*max(dot(n,uSun),0.)+vec3(3.5,1.1,.3)*.5/(.35+dot(vW,vW))*max(.2,dot(n,normalize(-vW)))+.01);
        c+=mix(vec3(.7,.07,.004),vec3(2.4,.8,.16),h)*h*h*smoothstep(.35,.85,f);gl_FragColor=vec4(c,1.);}` })); m.frustumCulled = false; scene.add(m); return m;
  })();
  const puff = (() => { // one soft lump of smoke; its red and green hold the slope, for lighting
    const n = 128, c = document.createElement('canvas'), x = c.getContext('2d'), im = x.createImageData(n, n), h = new Float32Array(n * n); c.width = c.height = n;
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const u = i / n * 2 - 1, v = j / n * 2 - 1, d = Math.hypot(u, v); let f = 0, a = .5, s = 2.6; for (let o = 0; o < 5; o++) { f += a * noise(u * s + 40, v * s + 11, o * 3.7); a *= .55; s *= 2.05; } h[j * n + i] = Math.max(0, Math.min(1, (1 - d) * 1.55 + (f - .5) * 1.5 * (1 - d * .5) - .08)) * smooth(1, .72, d); }
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const g = (a, b) => h[Math.min(n - 1, Math.max(0, b)) * n + Math.min(n - 1, Math.max(0, a))], k = (j * n + i) * 4; im.data[k] = clamp(.5 - (g(i + 2, j) - g(i - 2, j)) * 1.7) * 255; im.data[k + 1] = clamp(.5 + (g(i, j + 2) - g(i, j - 2)) * 1.7) * 255; im.data[k + 2] = h[j * n + i] * 255; im.data[k + 3] = 255; }
    const t = new THREE.DataTexture(new Uint8Array(im.data.buffer), n, n); t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.needsUpdate = true; return t;
  })();
  U.tPuff = { value: puff };
  const smoke = spray(small ? 520 : 780, `attribute vec4 aR;attribute vec3 aS;uniform float uPz;varying vec4 vA;varying vec2 vTurn;varying float vO;${crash}
      void main(){float blast=step(.62,aS.z),te=mix(pow(aR.x,1.15)*BANG*.95,BANG+aR.x*.12,blast),x=uTau-te,xb=max(0.,uTau-BANG)*(1.-blast);${born}
      vec3 v=out0*(.35+1.9*aR.y*aR.y)+ax*(aR.z-.5)*.7+position*.25;v*=.75;if(blast>.5){q=position*aR.y*1.5;v=normalize(q+position*.2)*(1.5+6.5*aR.z);}
      q+=(position*.22+out0*(aR.y-.5)*.3)*(1.-blast);float a=max(x,0.);q+=v*(1.-exp(-.9*a))/.9+normalize(q+position*.3)*4.*xb;vec4 mv=viewMatrix*vec4(q,1.);gl_Position=projectionMatrix*mv;
      float size=mix(.16+.5*aR.y+a*(.38+.3*aR.z),.5+1.*aR.y+a*2.,blast);gl_PointSize=min(uPz*size/-mv.z,900.);float w=aS.x*6.28+a*(aR.z-.5);vTurn=vec2(cos(w),sin(w));
      vO=smoothstep(0.,.12,x)*exp(-a*.55)*mix(.42,.8,blast);vA=vec4(exp(-a*mix(1.5,1.,blast))+.35*smoothstep(BANG-.8,BANG,uTau)*(1.-blast),aR.y,blast,length(q));if(x<0.||mv.z>-1.2)gl_Position=vec4(2.,2.,2.,1.);}`,
    `uniform sampler2D tPuff;uniform vec3 uSun;varying vec4 vA;varying vec2 vTurn;varying float vO;
      void main(){vec2 p=gl_PointCoord-.5;p=mat2(vTurn.x,vTurn.y,-vTurn.y,vTurn.x)*p+.5;if(min(p.x,p.y)<0.||max(p.x,p.y)>1.)discard;vec3 t=texture2D(tPuff,p).rgb;float a=t.b*vO;if(a<.004)discard;
      vec2 n=(t.rg-.5)*2.;n=mat2(vTurn.x,-vTurn.y,vTurn.y,vTurn.x)*n;float l=clamp(.35+dot(n,normalize(uSun.xy))*.9,0.,1.4),h=clamp(vA.x*1.25-(1.-t.b)*.55,0.,1.);
      vec3 c=mix(vec3(.05,.042,.038),vec3(.36,.3,.25),l)*(.55+.5*vA.y)+vec3(.8,.2,.04)*exp(-vA.w*1.2)*.42*(1.2-l*.5);
      c+=mix(vec3(1.2,.16,.012),vec3(3.6,1.9,.7),smoothstep(.4,1.,h))*smoothstep(.12,.9,h);gl_FragColor=vec4(c*a,a);}`,
    { blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor });

  /* ---------- Shock ring, and the heat between the worlds ---------- */
  const flat = (size, frag, u) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(size, size), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { ...U, ...u }, vertexShader: 'varying vec2 vU;void main(){vU=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `varying vec2 vU;uniform float uX,uHeat,uT;${lib}void main(){float r=length(vU);${frag}}` })); scene.add(m); return m; };
  const ring = flat(44, 'float R=1.-exp(-uX*.85),w=.012+.05*R;if(r>1.||abs(r-R)>w*4.)discard;float n=fbm(vec3(normalize(vU)*5.,uX));float f=exp(-pow((r-R)/w,2.));gl_FragColor=vec4(vec3(2.6,1.25,.5)*f*(.35+n)*exp(-uX*1.05)*step(.001,uX)*(1.-smoothstep(.85,1.,r)),1.);', {}); ring.rotation.set(-1.18, .22, 0);
  const heat = flat(7, 'float a=atan(vU.y,vU.x),s=.55+.6*fbm(vec3(cos(a)*3.,sin(a)*3.,uT*.7));float f=exp(-r*r*30.)*.5+exp(-r*6.)*s*.16;gl_FragColor=vec4(vec3(2.6,.85,.24)*f*uHeat*uHeat*(1.-smoothstep(.6,1.,r)),1.);', {});

  // The fireball: boiling at its edge, white hot inside
  const fire = flat(26, 'float a=atan(vU.y,vU.x),R=.62*(1.-exp(-uX*1.9));if(r>R*1.5||uX<=0.)discard;float n=fbm(vec3(vU*7./(.35+uX),uX*1.4)),k=smoothstep(1.35,.25,r/max(R,.001)+(n-.5)*1.3);gl_FragColor=vec4((mix(vec3(1.5,.32,.04),vec3(3.2,2.1,1.1),k*k)*k*.8)*smoothstep(0.,.08,uX),1.);', {});
  const ring2 = new THREE.Mesh(ring.geometry, ring.material); ring2.rotation.set(-.5, 1.05, .4); scene.add(ring2);

  /* ---------- Sky ---------- */
  const night = new THREE.WebGLCubeRenderTarget(small ? 512 : 1024, { type: THREE.HalfFloatType });
  const sky = new THREE.Mesh(new THREE.SphereGeometry(90, 32, 24), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, uniforms: { ...U, uSky: { value: night.texture } },
    vertexShader: 'varying vec3 vD;void main(){vD=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: 'varying vec3 vD;uniform float uPale,uBlank;uniform samplerCube uSky;void main(){vec3 d=normalize(vD),c=textureCube(uSky,vec3(-d.x,d.yz)).rgb;c=mix(c,vec3(.735,.725,.71)-.12*(1.-smoothstep(-.6,.3,d.y)),uPale);c=mix(c,vec3(3.),uBlank*uBlank*uBlank);gl_FragColor=vec4(c,1.);}' })); sky.renderOrder = -2; scene.add(sky);
  { // The Milky Way, faint and cut by dust lanes, painted once
    const paint = new THREE.Scene(); paint.add(new THREE.Mesh(sky.geometry, new THREE.ShaderMaterial({ uniforms: U, side: THREE.BackSide, vertexShader: sky.material.vertexShader, fragmentShader: `varying vec3 vD;${lib}void main(){vec3 d=normalize(vD);float h=dot(d,normalize(vec3(-.45,.86,.12)))+.1,n=fbm(d*4.),m=fbm(d*11.+n*2.),band=exp(-h*h*22.),core=exp(-h*h*120.),lane=smoothstep(.38,.62,fbm(d*vec3(6.,9.,6.)+m))*exp(-h*h*90.);
      vec3 c=vec3(.0012,.0014,.002)+vec3(.0075,.0075,.0095)*band*(.2+m)+vec3(.014,.011,.008)*core*n;c*=1.-.85*lane;float g=h31(floor(d*900.));c+=band*step(.985,g)*.02*m;gl_FragColor=vec4(c,1.);}` })));
    new THREE.CubeCamera(.1, 200, night).update(renderer, paint);
  }
  const stars = (() => { // sharp points, a few bright and most barely there, in true star colours
    const n = small ? 5000 : 11000, p = [], c = []; for (let i = 0; i < n; i++) { const z = rnd() * 2 - 1, a = rnd() * 6.2832, k = Math.sqrt(1 - z * z), b = .05 + .9 * rnd() ** 14 * 3, t = rnd(); p.push(Math.cos(a) * k * 85, Math.sin(a) * k * 85, z * 85); const q = t < .2 ? [1, .78, .58] : t < .7 ? [1, .97, .92] : [.72, .84, 1]; c.push(q[0] * b, q[1] * b, q[2] * b); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('aC', new THREE.Float32BufferAttribute(c, 3));
    const m = new THREE.Points(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uR: { value: 1 } }, vertexShader: 'attribute vec3 aC;uniform float uR;varying vec3 vC;void main(){float b=max(aC.r,aC.b);vC=aC;gl_PointSize=uR*(1.3+min(b,1.6)*1.1);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec3 vC;void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(vC*smoothstep(.5,.1,d),1.);}' })); m.renderOrder = -1; scene.add(m); return m;
  })();

  /* ---------- Glow, tone, flash ---------- */
  const composer = new THREE.EffectComposer(renderer, new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: small ? 2 : 4 }));
  composer.addPass(new THREE.RenderPass(scene, camera));
  const bloom = new THREE.UnrealBloomPass(new THREE.Vector2(256, 256), .6, .7, .9); composer.addPass(bloom);
  const finish = new THREE.ShaderPass({ uniforms: { tDiffuse: { value: null }, uFlash: { value: 0 }, uGlare: { value: 0 }, uDim: { value: 1 }, uSplit: { value: 0 }, uBurst: { value: 0 }, uAsp: { value: 1 }, uPale: U.uPale, uT: U.uT },
    vertexShader: 'varying vec2 vU;void main(){vU=uv;gl_Position=vec4(position.xy,0.,1.);}',
    fragmentShader: `varying vec2 vU;uniform sampler2D tDiffuse;uniform float uFlash,uGlare,uDim,uSplit,uPale,uT,uBurst,uAsp;
      void main(){vec2 c=vU-.5,o=c*uSplit;vec3 x=vec3(texture2D(tDiffuse,vU-o).r,texture2D(tDiffuse,vU).g,texture2D(tDiffuse,vU+o).b)*uDim+uGlare*(vec3(1.,.66,.36)*exp(-dot(c,c)*22.)+vec3(.55,.7,1.)*.35*exp(-abs(c.y)*70.)*exp(-abs(c.x)*2.5));
      x*=mix(1.-dot(c,c)*1.1,1.-dot(c,c)*.22,uPale);vec3 a=clamp((x*(2.51*x*.55+.03))/(x*(2.43*x*.55+.59)+.14),0.,1.);x=mix(a*1.05,min(x,vec3(1.)),uPale*.8);
      x=mix(x,vec3(1.,.985,.95),clamp(uFlash,0.,1.));float far=length(c*vec2(uAsp,1.))/length(vec2(uAsp,1.)*.5);x=mix(x,vec3(1.),smoothstep(far-.35,far+.25,uBurst*1.6-.35));x=mix(x*12.92,1.055*pow(max(x,1e-4),vec3(1./2.4))-.055,step(.0031308,x));
      x+=(fract(sin(dot(vU*(1.+fract(uT)),vec2(12.9898,78.233)))*43758.5453)-.5)*.018;gl_FragColor=vec4(x,1.);}` }); composer.addPass(finish);

  /* ---------- State at a given time ---------- */
  let home = 0; const front = new Q(), spin = new Q(), user = new Q(), tmp = new Q(), Y = new V3(0, 1, 0), m4 = new THREE.Matrix4(), v = new V3();
  const mat = (q, out) => out.setFromMatrix4(m4.makeRotationFromQuaternion(q));
  const castle = new V3(.4, .17, .9).normalize(); let W = 1, H = 1, far = 10;
  const from = [new V3(-2.5, .5, 2.6), new V3(4.4, 1.3, -5.5), new V3(1.6, -2.7, -7.5)], sunSpace = new V3(-.8, .42, .36).normalize(), sunStudio = new V3(-.55, .62, .6).normalize();
  const set = (t, clock) => {
    const tau = t - T.touch, x = Math.max(0, t - T.bang), born = t >= T.white, m = clamp((t - T.reveal - .5) / (T.whole - T.reveal - .5));
    U.uT.value = clock; U.uX.value = x; U.uTau.value = tau; U.uM.value = m; U.uBlank.value = born ? 1 - smooth(T.reveal, T.reveal + 4, t) : 0; U.uHeat.value = born ? 0 : smooth(0, .25, tau) * (x > 0 ? 0 : 1);
    U.uCool.value = mix(.85, 1, smooth(T.whole - 2.5, T.end, t)); U.uPale.value = born ? 1 : 0; U.uSun.value.copy(born ? sunStudio : sunSpace); // the studio light is swapped in behind the white
    // The new world turns to face the viewer, then keeps turning slowly under any dragging
    spin.setFromAxisAngle(Y, Math.max(0, t - T.end - 1) * .07 + (1 - smooth(T.reveal - .5, T.end, t)) * -.8).premultiply(user).slerp(front, home); mat(spin, U.uB.value);
    // A slow, heavy fall that gathers a little speed and does not stop at the surface
    const fall = (1 - Math.exp(-.13 * Math.max(0, -tau))) / (1 - Math.exp(-.13 * T.touch)), narrow = clamp(camera.aspect / 1.5, .4, 1);
    earths.forEach((e, i) => {
      e.u.uPos.value.copy(U.uDir.value[i]).multiplyScalar(rho(Math.max(0, tau))).add(v.copy(from[i]).setX(from[i].x * narrow).multiplyScalar(fall));
      tmp.setFromAxisAngle(Y, Math.min(t, T.touch + .5) * [.045, -.05, .06][i]).multiply(e.q); mat(tmp, e.u.uRot.value);
      e.u.uSolo.value = born ? 2 : 0; e.m.visible = !born || i === 0; e.m.material = e.looks[born && i === 0 ? 1 : 0]; e.guts.visible = !born && tau > -.1 && x < .3; e.air.visible = !born && tau < 1.3; e.air.position.copy(e.u.uPos.value); e.u.uA.value = 1 - smooth(.1, 1.3, tau);
    });
    core.visible = born;
    dust.visible = smoke.visible = rocks.visible = !born && tau > 0; heat.visible = !born && tau > 0 && x === 0; fire.visible = ring.visible = ring2.visible = x > 0 && !born; stars.visible = !born; sky.visible = true;
    const hit = Math.max(0, tau), shake = born || tau < 0 ? 0 : .3 * Math.exp(-hit * 2.2) + .035 + (x > 0 ? .4 * Math.exp(-x * 1.1) : 0), D = born ? far * mix(.98, .82, smooth(T.reveal - .4, T.end, t)) : far * (mix(1.02, .8, smooth(0, T.touch + .3, t)) + .1 * smooth(T.touch, T.bang, t) + .38 * smooth(0, 1.2, x));
    const sway = born ? 0 : mix(-.2, .12, t / T.white), low = born ? -.34 * smooth(T.whole - .8, T.end, t) : 0;
    camera.position.set(Math.sin(sway) * D + (noise(clock * 14, 1, 1) - .5) * shake, (born ? 0 : .3) + low + (noise(1, clock * 14, 1) - .5) * shake, Math.cos(sway) * D); camera.lookAt(0, low, 0); heat.quaternion.copy(camera.quaternion); fire.quaternion.copy(camera.quaternion);
    const f = finish.material.uniforms; f.uFlash.value = born ? 1 - smooth(T.reveal, T.reveal + 2.6, t) : 0; f.uGlare.value = born || tau < 0 ? 0 : Math.exp(-hit * 5) * .7 + .35 * smooth(T.bang - T.touch - .7, T.bang - T.touch, tau) * (x > 0 ? 0 : 1) + (x > 0 ? Math.exp(-x * 7) * 3 : 0); f.uBurst.value = born ? 0 : smooth(.6, T.white - T.bang - .1, x); f.uAsp.value = camera.aspect;
    f.uDim.value = 1; f.uSplit.value = born ? 0 : .0012 + (tau > 0 ? .01 * Math.exp(-hit * 3) : 0) + (x > 0 ? .007 * Math.exp(-x * 1.4) : 0);
    bloom.strength = born ? 0 : .36;
  };
  const size = (w = innerWidth, h = innerHeight, ratio = small ? Math.min(devicePixelRatio || 1, 1.5) : clamp(devicePixelRatio || 1, 1.1, 1.5)) => {
    W = w; H = h; renderer.setPixelRatio(ratio); renderer.setSize(w, h, false); composer.setPixelRatio(ratio); composer.setSize(w, h);
    dust.material.uniforms.uPx.value = h * ratio * .0135; smoke.material.uniforms.uPz.value = h * ratio / (2 * Math.tan(camera.fov * Math.PI / 360)); stars.material.uniforms.uR.value = Math.max(1, ratio); camera.aspect = w / h; far = Math.max(10.2, 9.1 / Math.min(1, camera.aspect)); camera.updateProjectionMatrix();
  };
  size();
  let clock = 0;
  const api = {
    T, size,
    // Fewer pixels when the graphics card cannot keep up
    ease: () => { const k = renderer.getPixelRatio(); if (k > .8) size(innerWidth, innerHeight, Math.max(.8, k - .2)); return renderer.getPixelRatio(); },
    draw: (t, dt = 0) => { clock += dt; set(t, clock); composer.render(); },
    ready: async () => { await loadMaps(); set(T.bang + .5, 0); core.visible = heat.visible = true; earths.forEach((e) => { e.air.visible = true; }); if (renderer.compileAsync) { const first = renderer.compileAsync(scene, camera); earths[0].m.material = earths[0].looks[1]; await Promise.all([first, renderer.compileAsync(scene, camera)]); } composer.render(); },
    drag: (dx, dy) => { user.premultiply(tmp.setFromAxisAngle(Y, dx)).premultiply(tmp.setFromAxisAngle(v.set(1, 0, 0), dy)); }, still: () => { user.identity(); home = 0; },
    // For the way back to the corner: turns the planet to its front (0 to 1), and says where it is on screen
    face: (k) => { home = k; },
    disc: () => { const d = v.set(0, 0, 0).distanceTo(camera.position); v.project(camera); return { x: (v.x + 1) / 2 * W, y: (1 - v.y) / 2 * H, r: H / 2 * Math.tan(Math.asin(RB / d)) / Math.tan(camera.fov * Math.PI / 360) }; },
    // Where the castle's light is on screen, and whether it is on the near side
    castle: () => { v.copy(castle).applyQuaternion(spin); const show = v.z; v.multiplyScalar(RB * 1.02).project(camera); return { x: (v.x + 1) / 2 * W, y: (1 - v.y) / 2 * H, show }; },
  };
  return api;
};
