/* El mundo de Papelitos en 3D: un salón de piedra de noche, frascos de vidrio, velas y bruma.
   La pared, las velas y los libros son renders (carpeta arte/), cada uno con las velas apagadas y prendidas.
   No sabe nada de la base ni de la app: recibe qué frascos hay y dónde mostrarlos. */
import * as T from './vendor/three.module.min.js';

const SP = 6, ALTO = 2.8, FOV = 30;
const suave = t => { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); };
const mezcla = (a, b, t) => a + (b - a) * t;
const azar = (a = 1, b) => b === undefined ? Math.random() * a : a + Math.random() * (b - a);
/* Perfil del frasco: cuerpo, hombros y cuello */
const radio = y => y < .16 ? .84 + .16 * Math.sin(y / .16 * Math.PI / 2) : y < 1.5 ? 1 : y < 2.02 ? 1 - .38 * suave((y - 1.5) / .52) : .62;

function lienzo(w, h, f) { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); return c; }
function textura(c, rep) { const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; if (rep) t.wrapS = t.wrapT = T.RepeatWrapping; return t; }

const arte = (n, f) => { const t = new T.TextureLoader().load(new URL('./arte/' + n + '.webp', import.meta.url).href, f); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t; };
/* Funde la versión apagada con la prendida según cuánta luz de vela hay. */
const RENDER = {
  vertexShader: 'varying vec2 u;uniform vec4 uvs;void main(){u=uv*uvs.xy+uvs.zw;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader: 'varying vec2 u;uniform sampler2D a,b;uniform float k,luz;void main(){vec4 c=mix(texture2D(a,u),texture2D(b,u),k);if(c.a<.01)discard;gl_FragColor=vec4(c.rgb*luz,c.a);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}'
};
/* Grano fino para rugosidad y relieve: rayones y manchas de uso */
const uso = (n = 1) => { const t = new T.CanvasTexture(lienzo(512, 256, (x, W, H) => { x.fillStyle = '#9a9a9a'; x.fillRect(0, 0, W, H); for (let i = 0; i < 500; i++) { const g = azar(1) < .5 ? 40 : 225, R = azar(4, 34), X = azar(W), Y = azar(H), q = x.createRadialGradient(X, Y, 0, X, Y, R); q.addColorStop(0, `rgba(${g},${g},${g},${azar(.05, .22)})`); q.addColorStop(1, `rgba(${g},${g},${g},0)`); x.fillStyle = q; x.fillRect(X - R, Y - R, R * 2, R * 2); } for (let i = 0; i < 420; i++) { x.strokeStyle = `rgba(${azar(1) < .6 ? '255,255,255' : '20,20,20'},${azar(.05, .3)})`; x.lineWidth = azar(.4, 1.2); const X = azar(W), Y = azar(H), a = azar(-.3, .3), l = azar(8, 70); x.beginPath(); x.moveTo(X, Y); x.lineTo(X + Math.cos(a) * l, Y + Math.sin(a) * l); x.stroke(); } })); t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(3 * n, n); return t; };
const corchoT = () => textura(lienzo(256, 256, (x, W, H) => { x.fillStyle = '#6f5740'; x.fillRect(0, 0, W, H); for (let i = 0; i < 1500; i++) { x.fillStyle = `rgba(${Math.random() < .6 ? '30,18,10' : '165,135,102'},${azar(.08, .4)})`; x.beginPath(); x.ellipse(azar(W), azar(H), azar(1, 5), azar(1, 3), azar(3), 0, 7); x.fill(); } }));
const soga = () => { const t = textura(lienzo(64, 32, (x, W, H) => { x.fillStyle = '#75664f'; x.fillRect(0, 0, W, H); for (let i = -2; i < 6; i++) { const g = x.createLinearGradient(i * 16, 0, i * 16 + 16, 0); g.addColorStop(0, 'rgba(12,8,5,.85)'); g.addColorStop(.5, 'rgba(190,170,138,.35)'); g.addColorStop(1, 'rgba(12,8,5,.85)'); x.save(); x.transform(1, 0, .6, 1, 0, 0); x.fillStyle = g; x.fillRect(i * 16, 0, 16, H); x.restore(); } }), true); t.repeat.set(42, 1); return t; };
/* Etiqueta de papel con el nombre del frasco */
function etiqueta(c, nombre, color) {
  const x = c.getContext('2d'), W = c.width, H = c.height; x.clearRect(0, 0, W, H); x.fillStyle = '#c9bfa9'; x.beginPath(); x.moveTo(8, 10); for (let i = 0; i <= 60; i++) x.lineTo(8 + i / 60 * (W - 16), 8 + azar(3)); for (let i = 0; i <= 20; i++) x.lineTo(W - 8 - azar(3), 8 + i / 20 * (H - 16)); for (let i = 60; i >= 0; i--) x.lineTo(8 + i / 60 * (W - 16), H - 8 - azar(3)); for (let i = 20; i >= 0; i--) x.lineTo(8 + azar(3), 8 + i / 20 * (H - 16)); x.fill(); x.save(); x.clip();
  for (let i = 0; i < 1500; i++) { x.fillStyle = `rgba(${Math.random() < .6 ? '60,45,28' : '240,232,215'},${azar(.09)})`; x.fillRect(azar(W), azar(H), azar(2, 26), azar(.6, 1.6)); }
  for (let i = 0; i < 26; i++) { const X = Math.random() < .5 ? azar(-20, 90) : W - azar(-20, 90), Y = azar(H), R = azar(20, 90), g = x.createRadialGradient(X, Y, 0, X, Y, R); g.addColorStop(0, `rgba(70,48,26,${azar(.08, .26)})`); g.addColorStop(1, 'rgba(70,48,26,0)'); x.fillStyle = g; x.fillRect(X - R, Y - R, R * 2, R * 2); } x.restore();
  x.strokeStyle = 'rgba(38,26,20,.75)'; x.lineWidth = 3; x.strokeRect(24, 24, W - 48, H - 48); x.lineWidth = 1.4; x.strokeRect(32, 32, W - 64, H - 64); x.fillStyle = color; for (const [a, b] of [[24, 24], [W - 24, 24], [24, H - 24], [W - 24, H - 24]]) { x.save(); x.translate(a, b); x.rotate(Math.PI / 4); x.fillRect(-7, -7, 14, 14); x.restore(); }
  let t = 104; x.fillStyle = '#1d1512'; x.textAlign = 'center'; x.textBaseline = 'middle'; do x.font = `600 ${t}px "Cormorant Unicase",Georgia,serif`; while (x.measureText(nombre).width > W - 100 && (t -= 4) > 34); x.fillText(nombre, W / 2, H / 2 + 6, W - 90);
}
const papelT = img => textura(lienzo(256, 384, (x, W, H) => {
  x.fillStyle = '#e9e4da'; x.fillRect(0, 0, W, H); if (img) { x.globalAlpha = .8; x.drawImage(img, img.width * .2, img.height * .2, img.width * .4, img.height * .6, 0, 0, W, H); x.globalAlpha = 1; } for (let i = 0; i < 700; i++) { x.fillStyle = `rgba(120,70,20,${azar(.07)})`; x.fillRect(azar(W), azar(H), azar(2, 14), 1); }
  x.lineCap = 'round'; for (let y = 44; y < H - 20; y += 34) { if (Math.abs(y - H / 2) < 16) continue; x.strokeStyle = 'rgba(28,20,18,.6)'; x.lineWidth = 1.9; x.beginPath(); let u = 34; const fin = azar(130, 222); x.moveTo(u, y); while (u < fin) { u += azar(5, 11); x.lineTo(u, y + azar(-6, 6)); if (Math.random() < .16) { u += 12; x.moveTo(u, y); } } x.stroke(); }
  const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, 'rgba(110,60,20,.24)'); g.addColorStop(.12, 'rgba(110,60,20,0)'); g.addColorStop(.42, 'rgba(110,60,20,0)'); g.addColorStop(.5, 'rgba(90,45,15,.42)'); g.addColorStop(.58, 'rgba(110,60,20,0)'); g.addColorStop(.88, 'rgba(110,60,20,0)'); g.addColorStop(1, 'rgba(110,60,20,.24)'); x.fillStyle = g; x.fillRect(0, 0, W, H);
}));
const mancha = () => textura(lienzo(128, 128, x => { const g = x.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.4, 'rgba(255,255,255,.42)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); }));

/* Puntos de luz: polvo, chispas, luciérnagas, vapor */
const PUNTOS = {
  vertexShader: 'attribute float tam;attribute float alfa;attribute vec3 tinte;uniform float esc;varying float a;varying vec3 c;void main(){a=alfa;c=tinte;vec4 p=modelViewMatrix*vec4(position,1.);gl_PointSize=tam*esc/-p.z;gl_Position=projectionMatrix*p;}',
  fragmentShader: 'varying float a;varying vec3 c;void main(){float d=length(gl_PointCoord-.5);float k=smoothstep(.5,0.,d);gl_FragColor=vec4(c,k*k*a);\n#include <colorspace_fragment>\n}'
};
class Puntos {
  constructor(n, esc, suma = true) {
    const g = new T.BufferGeometry(); this.n = n; this.p = new Float32Array(n * 3); this.t = new Float32Array(n); this.a = new Float32Array(n); this.c = new Float32Array(n * 3).fill(1);
    g.setAttribute('position', new T.BufferAttribute(this.p, 3)); g.setAttribute('tam', new T.BufferAttribute(this.t, 1)); g.setAttribute('alfa', new T.BufferAttribute(this.a, 1)); g.setAttribute('tinte', new T.BufferAttribute(this.c, 3));
    this.o = new T.Points(g, new T.ShaderMaterial({ ...PUNTOS, uniforms: { esc }, transparent: true, depthWrite: false, blending: suma ? T.AdditiveBlending : T.NormalBlending })); this.o.frustumCulled = false; this.o.renderOrder = 6;
  }
  tinte(i, c) { this.c[i * 3] = c.r; this.c[i * 3 + 1] = c.g; this.c[i * 3 + 2] = c.b; }
  listo() { for (const k of ['position', 'tam', 'alfa', 'tinte']) this.o.geometry.attributes[k].needsUpdate = true; }
  chau() { this.o.geometry.dispose(); this.o.material.dispose(); this.o.removeFromParent(); }
}
const RUIDO = 'float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}float fbm(vec2 p){float v=0.,a=.5;for(int i=0;i<4;i++){v+=a*n(p);p=p*2.03+7.1;a*=.5;}return v;}';
/* Bruma que rebalsa del frasco: k es cuánta hay, rojo la pasa de luz de luna a luz tibia. */
const BRUMA = {
  vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader: RUIDO + `varying vec2 u;uniform float t,k,rojo,s,fuerza;void main(){vec2 p=vec2((u.x-.5)*2.,u.y);
    float w=mix(.17,.95,pow(p.y,.75));vec2 q=vec2(p.x*1.5+s,p.y*2.1-t*.42);vec2 g=vec2(fbm(q*.9+vec2(t*.06,s)),fbm(q*1.1-vec2(s,t*.1)));float a=fbm(q+g*2.4);
    float x=p.x+(g.x-.5)*.95*p.y;float d=1.-smoothstep(.12*w,w,abs(x));float alto=1.-smoothstep(.12+.35*k,.25+.75*k,p.y+(g.y-.5)*.3);
    float m=d*alto*smoothstep(.28,.82,a+.12*d)*smoothstep(0.,.05,p.y)*(1.-smoothstep(.72,1.,abs(p.x)));float n=exp(-p.y*6.5)*exp(-pow(p.x/.2,2.))*smoothstep(0.,.03,p.y);
    vec3 c=mix(vec3(.20,.30,.34),vec3(.36,.33,.30),rojo)*(.45+1.1*a)+mix(vec3(.55,.80,.88),vec3(1.,.74,.52),rojo)*n*1.5;
    float al=clamp(m*1.15+n*.55,0.,1.)*k*fuerza;gl_FragColor=vec4(linearToOutputTexel(vec4(c,1.)).rgb*al,al*.8);
  }`
};
const BORDE = {
  vertexShader: 'varying vec3 nn,vv;varying float y;void main(){vec4 p=modelViewMatrix*vec4(position,1.);nn=normalize(normalMatrix*normal);vv=normalize(-p.xyz);y=position.y;gl_Position=projectionMatrix*p;}',
  fragmentShader: 'varying vec3 nn,vv;varying float y;uniform vec3 color;uniform float calor,brillo;void main(){float f=1.-abs(dot(normalize(nn),normalize(vv)));float r=pow(f,2.6);vec3 c=mix(vec3(.62,.76,.82),color,.2)*r*(.26+brillo*.2);vec3 q=mix(vec3(.9,.045,.0),vec3(1.,.2,.015),clamp(calor*1.1-f*.7,0.,1.))*.8;c=mix(c,q,calor);gl_FragColor=vec4(c,clamp(max(r*.8,calor*.93),0.,1.));\n#include <colorspace_fragment>\n}'
};
const VELAS = {
  vertexShader: 'attribute float fase;attribute float tam;uniform float esc,t;varying float f;void main(){f=fase;vec3 q=position;vec4 p=modelViewMatrix*vec4(q,1.);gl_PointSize=tam*esc/-p.z;gl_Position=projectionMatrix*p;}',
  fragmentShader: 'varying float f;uniform float t,k;void main(){vec2 p=(gl_PointCoord-.5)*2.;p.y=-p.y;float v=.86+.14*sin(t*(7.+f*3.)+f*40.)*sin(t*3.3+f*17.);float x=p.x+sin(t*4.+f*30.+p.y*3.)*.035*(p.y+.4);float y=(p.y+.2)/.62;float w=.115*sqrt(max(0.,1.-y))*smoothstep(-.12,.22,y)*k;float n=0.;float d=length(p*vec2(1.,.9));float halo=exp(-d*d*6.)*.20+exp(-d*d*46.)*.16;halo*=1.-smoothstep(.7,1.,d);vec3 c=vec3(1.,.66,.42);gl_FragColor=vec4(c,(n+halo)*v*k);\n#include <colorspace_fragment>\n}'
};

/* ---------- Un frasco ---------- */
const TONOS_P = ['#e6dfd0', '#d3c9b4', '#c4b7a0', '#dcd8d0', '#b9b3a6', '#cdbfae'].map(c => new T.Color(c)), SORP = new T.Color('#8a2a30');
const MAX = 40, _m = new T.Matrix4(), _q = new T.Quaternion(), _v = new T.Vector3(), _e = new T.Vector3();
class Jarro {
  constructor(M, d, i) {
    this.M = M; this.id = d.id; this.i = i; this.b = []; this.q = 0; this.quieto = false; this.r = .3; this.agita = 0; this.giro = 0; this.vg = 0; this.nace = -1; this.tapaT = null; this.escT = 1; this.luzT = 0;
    const g = this.g = new T.Group(); g.position.x = i * SP; M.esc.add(g); this.cuerpo = new T.Group(); g.add(this.cuerpo);
    this.vidrio = new T.Mesh(M.geoV, M.matV); this.vidrio.renderOrder = 2; this.borde = new T.Mesh(M.geoV, new T.ShaderMaterial({ ...BORDE, uniforms: { color: { value: new T.Color() }, calor: { value: 0 }, brillo: { value: 0 } }, transparent: true, depthWrite: false, blending: T.AdditiveBlending })); this.borde.renderOrder = 3; this.borde.scale.setScalar(1.002);
    this.papeles = new T.InstancedMesh(M.geoP, M.matP, MAX); this.papeles.count = 0; this.papeles.frustumCulled = false; this.papeles.setColorAt(0, TONOS_P[0]); this.papeles.castShadow = this.papeles.receiveShadow = true;
    this.tapa = new T.Mesh(M.geoT, M.tapas.estrellas); this.tapa.position.y = 2.45; this.tapa.castShadow = true; this.hilo = new T.Group(); for (const [y, a] of [[2.135, .03], [2.085, -.035]]) { const h = new T.Mesh(M.geoHilo, M.matHilo); h.rotation.set(Math.PI / 2 + a, a * .6, 0); h.position.y = y; h.castShadow = true; this.hilo.add(h); } this.cuerpo.add(this.papeles, this.vidrio, this.borde, this.hilo); g.add(this.tapa);
    const spr = (o, y, s, z = 0) => { const m = new T.Mesh(M.plano, new T.MeshBasicMaterial({ map: M.mancha, transparent: true, depthWrite: false, opacity: o, blending: T.AdditiveBlending })); m.position.set(0, y, z); m.scale.setScalar(s); g.add(m); return m; };
    this.sombra = new T.Mesh(M.plano, new T.MeshBasicMaterial({ map: M.mancha, color: '#000', transparent: true, opacity: .8, depthWrite: false })); this.sombra.rotation.x = -Math.PI / 2; this.sombra.position.y = .004; this.sombra.scale.set(3.1, 2.5, 1); g.add(this.sombra);
    this.piso = spr(.3, .008, 5); this.piso.rotation.x = -Math.PI / 2; this.aura = spr(.2, 1.1, 5.4, -1.3); this.nucleo = spr(.2, .75, 2.1, 0); this.nucleo.renderOrder = 4; this.nucleo.material.depthTest = false;
    this.fx = null; this.set(d, true);
  }
  set(d, ya) {
    this.color = new T.Color(d.color); this.borde.material.uniforms.color.value.copy(this.color); for (const m of [this.piso, this.aura, this.nucleo]) m.material.color.copy(this.color);
    if (d.nombre && (this.nombre !== d.nombre || this.colE !== d.color)) { this.nombre = d.nombre; this.colE = d.color; if (!this.eti) { const c = document.createElement('canvas'); c.width = 768; c.height = 220; const m = textura(c); this.eti = new T.Mesh(this.M.geoE, new T.MeshStandardMaterial({ map: m, emissiveMap: m, emissive: '#fff', emissiveIntensity: .16, roughness: .95, envMapIntensity: .4, transparent: true })); this.eti.position.y = 1.36; this.eti.renderOrder = 5; this.cuerpo.add(this.eti); } const p = () => { const m = this.eti.material.map; etiqueta(m.image, this.nombre, this.colE); m.needsUpdate = true; }; p(); document.fonts?.load('600 100px "Cormorant Unicase"', d.nombre).then(p, () => {}); }
    if (this.fxT !== d.fx) { this.fxT = d.fx; this.tapa.geometry = d.fx === 'luciernagas' ? this.M.geoTC : this.M.geoT; this.tapa.material = this.M.tapas[d.fx] || this.M.tapas.estrellas; this.fx?.chau(); this.haz?.removeFromParent(); this.haz = null; this.fx = new Puntos(34, this.M.esc3, d.fx !== 'vapor'); this.fx.o.material.depthTest = false; this.g.add(this.fx.o); this.sem = Array.from({ length: 34 }, () => [Math.random(), Math.random(), Math.random(), Math.random()]); if (d.fx === 'proyector') { this.haz = new T.Mesh(this.M.geoH, this.M.matH); this.haz.position.set(0, 1.9, -.2); this.haz.rotation.z = -.42; this.haz.renderOrder = 5; this.g.add(this.haz); } }
    if (d.cerrado && !this.cand) { const c = this.cand = new T.Group(), a = new T.Mesh(this.M.geoArco, this.M.matO), b = new T.Mesh(this.M.geoCand, this.M.matO), o = new T.Mesh(this.M.geoOjo, this.M.matN), s = new T.Mesh(this.M.geoCinta, this.M.matC); a.position.y = .27; o.position.set(0, -.02, .125); o.rotation.x = Math.PI / 2; c.add(a, b, o); c.position.set(0, .7, 1.08); s.position.y = .76; s.rotation.x = Math.PI / 2; this.cinta = s; this.g.add(c, s); }
    if (!d.cerrado && this.cand && !this.rompe) this.romper(ya);
    const l = d.papeles.slice(0, MAX), ids = new Set(l.map(p => p.id)); this.r = Math.min(.27, .74 / Math.cbrt(Math.max(1, l.length))); const n = this.b.length; this.b = this.b.filter(o => ids.has(o.id)); let cambio = n !== this.b.length;
    for (const p of l) { let o = this.b.find(o => o.id === p.id); if (!o) { let h = 0; for (const c of p.id) h = (h * 31 + c.charCodeAt(0)) >>> 0; const a = azar(6.3), e = ya ? azar(.55) : azar(.12), y = ya ? azar(.3, 1.7) : 2.55; o = { id: p.id, h, x: Math.cos(a) * e, y, z: Math.sin(a) * e, q: new T.Quaternion().setFromEuler(new T.Euler(azar(6), azar(6), azar(6))), w: new T.Vector3(azar(-.1, .1), azar(-.1, .1), azar(-.1, .1)), n: ya, son: ya, qt: new T.Quaternion().setFromEuler(new T.Euler(azar(-1.05, -.25), azar(-.6, .6), azar(6.3), 'YXZ')) }; o.px = o.x; o.py = ya ? o.y : o.y + .03; o.pz = o.z; this.b.push(o); cambio = true; } o.c = p.sorp ? SORP : TONOS_P[o.h % TONOS_P.length]; }
    if (cambio) { if (ya) for (let i = 0; i < 300; i++) this.paso(1); this.despertar(); }
    this.b.forEach((o, i) => this.papeles.setColorAt(i, o.c)); this.papeles.count = this.b.length; this.papeles.instanceColor.needsUpdate = true; this.dibujar();
  }
  despertar() { this.q = 0; this.quieto = false; }
  empujar(x, y = 0, z = 0) { for (const o of this.b) { o.px -= x * azar(.6, 1.4); o.py -= y * azar(.4, 1.4); o.pz -= z * azar(.6, 1.4); o.w.set(azar(-1, 1), azar(-1, 1), azar(-1, 1)).multiplyScalar(Math.min(.12, Math.hypot(x, y, z) * 2)); } this.despertar(); }
  romper(ya) { const c = this.cand; this.cinta?.removeFromParent(); this.cinta = null; if (ya) { c.removeFromParent(); this.cand = null; return; } this.rompe = { t: 0, vy: 1.6, y: c.position.y }; }
  paso(k) {
    const R = this.r, b = this.b, [gx, gy] = this.M.grav; let v = 0;
    for (const o of b) {
      let dx = (o.x - o.px) * .992, dy = (o.y - o.py) * .992, dz = (o.z - o.pz) * .992;
      if (this.agita > 0) { dx += -o.z * .0032 - o.x * .0009; dz += o.x * .0032 - o.z * .0009; dy += .0012 * (1.15 - o.y) + azar(-.0012, .0016); o.w.set(azar(-.05, .05), .05, azar(-.05, .05)); }
      const m = Math.hypot(dx, dy, dz); if (m > .055) { const f = .055 / m; dx *= f; dy *= f; dz *= f; }
      o.px = o.x; o.py = o.y; o.pz = o.z; o.x += dx + gx * .0006; o.y += dy - gy * .0006; o.z += dz; v += m;
      _e.set(dz, 0, -dx).multiplyScalar(.5 / R); o.w.lerp(_e, .06); const a = o.w.length(); if (a > .0004) { _q.setFromAxisAngle(_v.copy(o.w).divideScalar(a), a); o.q.premultiply(_q); } if (m < .009 && this.agita <= 0 && o.n) o.q.slerp(o.qt, .035); if (o.y < 1.7) o.n = true;
    }
    for (let it = 0; it < 4; it++) {
      for (let i = 0; i < b.length; i++) for (let j = i + 1; j < b.length; j++) { const p = b[i], q = b[j], dx = q.x - p.x, dy = q.y - p.y, dz = q.z - p.z, D = R * 1.72, d2 = dx * dx + dy * dy + dz * dz; if (d2 < D * D) { const d = Math.sqrt(d2) || .001, e = (D - d) / d * .5; p.x -= dx * e; p.y -= dy * e; p.z -= dz * e; q.x += dx * e; q.y += dy * e; q.z += dz * e; } }
      for (const o of b) {
        const l = Math.max(.05, radio(Math.max(0, o.y + (o.y > 1.4 ? R * .5 : 0))) - R * .92 - .05), d = Math.hypot(o.x, o.z); if (d > l) { const f = l / d; o.x *= f; o.z *= f; if (o.y > 1.5 && o.n) o.y -= (d - l) * .5; if (!it) { o.px += (o.x - o.px) * .06; o.pz += (o.z - o.pz) * .06; } }
        const s = R * .72 + .06; if (o.y < s) { const vy = o.y - o.py; o.y = s; if (!it) { if (!o.son && vy < -.012) { o.son = true; this.M.on?.('papel', Math.min(1, -vy * 20)); } if (vy < -.006) o.py = s + vy * .32; o.px += (o.x - o.px) * .12; o.pz += (o.z - o.pz) * .12; } }
        if (o.n && o.y > 2.05 - R * .5) o.y = 2.05 - R * .5;
      }
    }
    return b.length ? v / b.length : 0;
  }
  dibujar() { const e = this.r / .27; this.b.forEach((o, i) => { _m.compose(_v.set(o.x, o.y, o.z), o.q, _e.set(e, e, e)); this.papeles.setMatrixAt(i, _m); }); this.papeles.instanceMatrix.needsUpdate = true; }
  cuadro(dt, t, cerca) {
    this.g.visible = Math.abs(this.g.position.x - this.M.camX) < 9; if (!this.g.visible) return;
    if (!this.quieto || this.agita > 0) { let v = 0; for (let i = 0; i < 2; i++) v = this.paso(); this.agita = Math.max(0, this.agita - dt); this.q = v < .0011 ? this.q + 1 : 0; if (this.q > 70 && this.agita <= 0) this.quieto = true; this.dibujar(); }
    this.vg *= Math.exp(-dt * 1.6); this.giro += this.vg * dt; /* Al frenar vuelve de frente, para leer la etiqueta */ if (Math.abs(this.vg) < 1.2) { const m = Math.round(this.giro / 6.28319) * 6.28319; this.giro = m + (this.giro - m) * Math.exp(-dt * 2.2); } this.cuerpo.rotation.y = this.giro; if (this.cand && !this.rompe) { this.cand.position.set(Math.sin(this.giro) * 1.08, .7, Math.cos(this.giro) * 1.08); this.cand.rotation.y = this.giro; }
    const M = this.M, f = M.fuegoId === this.id ? M.fk : 0, lleno = Math.min(1, this.b.length / 14), base = .22 + lleno * .6 + Math.sin(t * 1.3 + this.i) * .035;
    /* Nace: una gota de vidrio al rojo que se sopla y se enfría */
    let calor = 0, sx = 1, sy = 1;
    if (this.nace >= 0) { this.nace += dt; const n = this.nace, a = suave(n / 1.25); sx = mezcla(.1, 1, a) * (1 + Math.sin(Math.min(1, n / 1.7) * Math.PI) * .12); sy = mezcla(.08, 1, suave((n - .15) / 1.35)) * (1 + Math.sin(Math.max(0, n - 1.2) * 9) * .06 * Math.exp(-Math.max(0, n - 1.2) * 3)); calor = 1 - suave((n - .7) / 1.8); this.vg = 9 * (1 - suave(n / 2)); const z = n - 1.9; this.tapa.visible = z > 0; if (z > 0) { const c = Math.max(0, 3.2 - z * z * 9); this.tapa.position.set(0, 2.45 + c, 0); this.tapa.rotation.set(c * .12, c * 2.2, 0); if (!c && !this.cayo) { this.cayo = true; M.on?.('vidrio', 1); M.chispas(this.g.position.x, 2.4, 0, 60, '#e3d9c8'); this.empuje = 1; } } if (n > 3.2) { this.nace = -1; this.tapa.visible = true; } }
    this.empuje = (this.empuje || 0) * Math.exp(-dt * 6); this.cuerpo.scale.set(sx * (1 + this.empuje * .05), sy * (1 - this.empuje * .06), sx * (1 + this.empuje * .05)); this.vidrio.visible = this.hilo.visible = calor < .5; if (this.eti) this.eti.visible = calor < .04;
    if (this.tapaT) { const p = this.tapaT; p.t += dt; const k = p.t / p.ms, s = k < .18 ? suave(k / .18) : k > .82 ? 1 - suave((k - .82) / .18) : 1; this.tapa.position.set(s * 1.5, 2.45 + Math.sin(Math.min(1, s) * Math.PI) * .7 + s * .45 + Math.sin(t * 2) * .05 * s, s * -.5); this.tapa.rotation.set(s * .35, s * 2.4, -s * .75); if (k >= 1) { this.tapaT = null; this.tapa.position.set(0, 2.45, 0); this.tapa.rotation.set(0, 0, 0); this.empuje = .6; M.on?.('vidrio', .4); } }
    if (this.rompe) { const r = this.rompe, c = this.cand; r.t += dt; if (r.t < .6) c.rotation.z = Math.sin(r.t * 46) * .22; else { r.vy -= dt * 9; c.position.y += r.vy * dt; c.position.z += dt * 1.2; c.rotation.x += dt * 5; c.rotation.z += dt * 3; if (!r.ya) { r.ya = true; M.on?.('candado', 1); M.chispas(this.g.position.x, 1, 1.1, 90, '#e3d9c8'); this.tapaT = { t: 0, ms: 1.6 }; this.agita = .9; this.despertar(); } if (c.position.y < -6) { c.removeFromParent(); this.cand = null; this.rompe = null; } } }
    if (f > 0) this.g.position.x = this.i * SP + Math.sin(t * 71) * .012 * f; else this.g.position.x = this.i * SP;
    const cf = M.cFuego, u = this.borde.material.uniforms; u.calor.value = calor; u.brillo.value = base + f * 1.6; u.color.value.copy(this.color).lerp(cf, f);
    this.nucleo.material.opacity = base * .10 + f * .42; this.aura.material.opacity = base * .05 + f * .22; this.piso.material.opacity = base * .10 + f * .3 + calor * .12; for (const m of [this.nucleo, this.aura, this.piso]) m.material.color.copy(this.color).lerp(cf, f); if (calor > .02) this.piso.material.color.set('#ff4a10');
    this.brillo = base; this.calor = calor; this.nucleo.material.opacity *= 1 - calor; if (this.haz) this.haz.visible = cerca && calor < .1 && f < .3; this.efecto(t, cerca && this.nace < 0 ? 1 - f : 0);
  }
  /* Lo que vive en cada frasco */
  efecto(t, k) {
    const F = this.fx; F.o.visible = k > .01; if (!F.o.visible) return; const c = this._c ||= new T.Color();
    this.sem.forEach(([a, b, d, e], i) => {
      const n = i * 3, w = (v, s) => (v + t * s) % 1; let x = 0, y = 0, z = 0, m = .1, o = 0;
      if (this.fxT === 'vapor') { if (i > 15) o = 0; else { const u = w(a, .07 + b * .04); x = Math.sin(u * 5 + d * 6) * .22 * (1 + u) + (e - .5) * .5; y = 2.5 + u * 2.1; z = (b - .5) * .5; m = .55 + u * 1.5; o = Math.sin(u * Math.PI) * .2; c.set('#aebabd'); } }
      else if (this.fxT === 'proyector') { const u = w(a, .03), s = u * 2.8; x = .42 * s + (b - .5) * s * .75; y = 1.95 + s * .92; z = -.2 + (d - .5) * s * .5; m = .05 + e * .05; o = Math.sin(u * Math.PI) * (.5 + .5 * Math.sin(t * 3 + e * 20)); c.set('#c4d5da'); }
      else if (this.fxT === 'luciernagas') { const u = a * 6.28 + t * (.12 + b * .2), r = .5 + d * 1.35; x = Math.cos(u) * r; z = Math.sin(u * 1.3) * r * .8; y = .4 + e * 2.7 + Math.sin(t * .8 + b * 9) * .25; m = .2; o = Math.pow(.5 + .5 * Math.sin(t * (1.2 + b) + d * 30), 3); c.set('#c9d3a4'); }
      else if (this.fxT === 'petalos') { const u = w(a, .05 + b * .03); x = (d - .5) * 3 + Math.sin(u * 9 + e * 6) * .3; y = 3.6 - u * 3.6; z = (b - .3) * 1.8; m = .13 + e * .06; o = Math.sin(u * Math.PI) * .95; c.set('#8e3a42'); }
      else if (this.fxT === 'nieve') { const u = w(a, .06 + b * .05), r = Math.sqrt(d) * .82; x = Math.cos(e * 6.28 + t * .3) * r; z = Math.sin(e * 6.28 + t * .3) * r; y = 2 - u * 1.9; m = .07 + b * .05; o = Math.sin(u * Math.PI); c.set('#d5dfe2'); }
      else { const u = a * 6.28 + t * .22 * (b > .5 ? 1 : -1), r = 1.15 + d * .55; x = Math.cos(u) * r; z = Math.sin(u) * r; y = .3 + e * 2.6; m = .09 + b * .12; o = Math.pow(.5 + .5 * Math.sin(t * 2.2 + d * 40), 4); c.set('#c9d2d3'); }
      F.p[n] = x; F.p[n + 1] = y; F.p[n + 2] = z; F.t[i] = m; F.a[i] = o * k; F.tinte(i, c);
    }); F.listo();
  }
  chau() { this.g.removeFromParent(); this.fx?.chau(); this.papeles.dispose(); this.borde.material.dispose(); if (this.eti) { this.eti.material.map.dispose(); this.eti.material.dispose(); } }
}

/* ---------- El mundo ---------- */
export class Mundo {
  constructor(canvas, { calidad = null, quieto = false } = {}) {
    const r = this.r = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' }); r.toneMapping = T.ACESFilmicToneMapping; r.toneMappingExposure = 1; r.shadowMap.enabled = true; r.shadowMap.type = T.PCFSoftShadowMap;
    this.quietud = quieto; this.fija = calidad != null; this.cal = calidad ?? 2; this.esc = new T.Scene(); this.esc.background = new T.Color('#070a0c'); this.esc.fog = new T.Fog('#070a0c', 13, 30); this.cam = new T.PerspectiveCamera(FOV, 1, .1, 60); this.esc3 = { value: 500 }; this.t = 0; this.ut = { value: 0 }; this.camX = 0; this.metaX = 0; this.grav = [0, 1]; this.jarras = new Map(); this.fk = 0; this.fMeta = 0; this.rojo = 0; this.rojoMeta = 0; this.velasK = 1; this.velasMeta = 1; this.zoom = 1; this.sway = [0, 0]; this.vista = null; this.cFuego = new T.Color('#8fc4d2'); this.lentos = 0; this.cuadros = 0; this.chN = 0;
    this.entorno(); this.piezas(); this.lugar(); this.medir(); this.aplicar(); addEventListener('resize', () => this.medir()); canvas.addEventListener('webglcontextlost', e => e.preventDefault());
    this.ant = performance.now(); this.par = 0; const ciclo = ahora => { requestAnimationFrame(ciclo); if (document.hidden || this.pausado) { this.ant = ahora; return; } this.vigilar(ahora); const dt = Math.min(.05, (ahora - this.ant) / 1000); this.ant = ahora; this.cuadro(dt); }; requestAnimationFrame(ciclo);
  }
  entorno() {
    const e = new T.Scene(), caja = (w, h, x, y, z, c, k) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(k), side: T.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); e.add(m); };
    /* Lo que se refleja en el vidrio y el metal: el ventanal, unas velas y el salón oscuro. */
    e.add(new T.Mesh(new T.SphereGeometry(20, 24, 16), new T.MeshBasicMaterial({ color: '#10171a', side: T.BackSide })));
    for (let i = 0; i < 2; i++) for (let j = 0; j < 4; j++) caja(1.15, 1.5, -7.5 + i * 1.35, .6 + j * 1.75, 4.2 + i * .9, '#a9cbd6', 5.5); caja(.5, 6, 8, 2.5, 3, '#8fa9b2', 1.6); caja(7, 2, 0, 9, -3, '#7f9aa5', 1.1); caja(16, 3, 0, -6, 4, '#33271f', .7); for (const [a, b, c] of [[5.5, .6, 6], [6.3, 0, 5], [-3, -.4, 8]]) caja(.35, .8, a, b, c, '#ffc79a', 14);
    const g = new T.PMREMGenerator(this.r); this.esc.environment = g.fromScene(e, .025).texture; this.esc.environmentIntensity = .7; g.dispose();
  }
  piezas() {
    const p = [new T.Vector2(0, 0), new T.Vector2(.8, 0)]; for (let y = .02; y <= 2.2; y += .055) p.push(new T.Vector2(radio(y), y)); p.push(new T.Vector2(.68, 2.22), new T.Vector2(.69, 2.29), new T.Vector2(.64, 2.33), new T.Vector2(.56, 2.3)); this.geoV = new T.LatheGeometry(p, 72);
    this.matAlta = new T.MeshPhysicalMaterial({ color: '#eef5f4', transmission: 1, thickness: .3, ior: 1.24, roughness: .03, metalness: 0, envMapIntensity: 2.8, specularIntensity: 1, attenuationColor: new T.Color('#b9d2ce'), attenuationDistance: 7 }); this.matBaja = new T.MeshPhysicalMaterial({ color: '#c4d4d6', transparent: true, opacity: .13, roughness: .04, envMapIntensity: 2.4, depthWrite: false }); this.matV = this.matAlta;
    const torno = (l, n) => { const g = new T.LatheGeometry(l.map(a => new T.Vector2(...a)), n), p = g.attributes.position, m = l.length; for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), y = p.getY(i); if (n > 200 && y > 2.3 && y < 2.44 && Math.hypot(x, z) > .71) { const a = 1 + Math.cos(i / m | 0 ? (i / m | 0) / n * Math.PI * 120 : 0) * .007; p.setX(i, x * a); p.setZ(i, z * a); } } g.computeVertexNormals(); const N = g.attributes.normal; for (let j = 0; j < m; j++) { const k = n * m + j; _v.fromBufferAttribute(N, j).add(_e.fromBufferAttribute(N, k)).normalize(); N.setXYZ(j, _v.x, _v.y, _v.z); N.setXYZ(k, _v.x, _v.y, _v.z); } g.translate(0, -2.45, 0); return g; };
    this.geoT = torno([[0, 2.5], [.66, 2.5], [.66, 2.21], [.71, 2.212], [.738, 2.225], [.762, 2.245], [.768, 2.268], [.755, 2.29], [.732, 2.305], [.73, 2.33], [.73, 2.41], [.732, 2.435], [.755, 2.45], [.768, 2.472], [.76, 2.496], [.735, 2.51], [.732, 2.56], [.722, 2.606], [.698, 2.645], [.66, 2.67], [.6, 2.682], [.56, 2.68], [.53, 2.668], [.49, 2.672], [.3, 2.688], [0, 2.694]], 240);
    this.geoTC = torno([[0, 2.16], [.5, 2.16], [.535, 2.18], [.548, 2.3], [.585, 2.62], [.58, 2.665], [.55, 2.69], [0, 2.7]], 64);
    const gast = uso(), met = (color, roughness, metalness = 1, o = {}) => new T.MeshStandardMaterial({ color, roughness, metalness, envMapIntensity: 1.7, roughnessMap: gast, bumpMap: gast, bumpScale: .6, ...o }); this.tapas = { vapor: met('#7c6152', .62), proyector: met('#5c656b', .6), luciernagas: met('#fff', .95, 0, { map: corchoT(), envMapIntensity: .4, roughnessMap: null }), petalos: met('#4d2023', .55, .6), nieve: met('#858e92', .55), estrellas: met('#6d675c', .6) }; this.geoHilo = new T.TorusGeometry(.655, .03, 10, 90); this.matHilo = new T.MeshStandardMaterial({ map: soga(), roughness: 1, envMapIntensity: .35 });
    this.geoE = new T.CylinderGeometry(1.014, 1.014, .36, 40, 1, true, -.63, 1.26);
    this.matO = new T.MeshStandardMaterial({ color: '#a3a8a8', metalness: .8, roughness: .7, envMapIntensity: 2.6, roughnessMap: gast, bumpMap: gast, bumpScale: .5 }); this.matN = new T.MeshBasicMaterial({ color: '#040505' }); this.matC = new T.MeshStandardMaterial({ color: '#2b1d19', roughness: .75, envMapIntensity: .5, bumpMap: gast, bumpScale: .8 });
    const fc = new T.Shape(); fc.moveTo(-.18, -.21); fc.lineTo(.18, -.21); fc.quadraticCurveTo(.26, -.21, .26, -.12); fc.lineTo(.26, .13); fc.quadraticCurveTo(.26, .21, .18, .21); fc.lineTo(-.18, .21); fc.quadraticCurveTo(-.26, .21, -.26, .13); fc.lineTo(-.26, -.12); fc.quadraticCurveTo(-.26, -.21, -.18, -.21); this.geoCand = new T.ExtrudeGeometry(fc, { depth: .14, bevelSize: .025, bevelThickness: .03, bevelSegments: 4, curveSegments: 8 }); this.geoCand.translate(0, 0, -.07); this.geoArco = new T.TorusGeometry(.17, .05, 12, 24, Math.PI); this.geoOjo = new T.CylinderGeometry(.055, .055, .02, 20); this.geoCinta = new T.TorusGeometry(1.012, .035, 10, 80);
    this.geoP = new T.PlaneGeometry(.44, .62, 8, 18); const q = this.geoP.attributes.position; for (let i = 0; i < q.count; i++) { const x = q.getX(i), y = q.getY(i); q.setXYZ(i, x, .15 - Math.sqrt(y * y + .0008), Math.tanh(y / .03) * .022 + y * Math.abs(y) * .75 + x * x * .32 + x * y * .1); } this.geoP.computeVertexNormals(); this.matP = new T.MeshStandardMaterial({ map: papelT(), roughness: .95, side: T.DoubleSide, envMapIntensity: .8, emissive: '#2a2622', emissiveIntensity: .35 }); arte('pergamino', t => { const v = this.matP.map; this.matP.map = papelT(t.image); this.matP.needsUpdate = true; v.dispose(); t.dispose(); });
    this.mancha = mancha(); this.plano = new T.PlaneGeometry(1, 1); this.geoH = new T.ConeGeometry(1.15, 3.1, 40, 1, true); this.geoH.rotateX(Math.PI); this.geoH.translate(0, 1.55, 0);
    this.matH = new T.ShaderMaterial({ uniforms: { t: this.ut }, transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending, vertexShader: 'varying float y;varying vec3 n,v;void main(){y=position.y/3.1;vec4 p=modelViewMatrix*vec4(position,1.);n=normalize(normalMatrix*normal);v=normalize(-p.xyz);gl_Position=projectionMatrix*p;}', fragmentShader: 'varying float y;varying vec3 n,v;uniform float t;void main(){float f=pow(abs(dot(normalize(n),normalize(v))),1.6);float k=.86+.14*sin(t*31.)*sin(t*17.);gl_FragColor=vec4(.72,.82,1.,f*pow(1.-y,1.5)*smoothstep(0.,.06,y)*.34*k);\n#include <colorspace_fragment>\n}' });
  }
  lugar() {
    const e = this.esc, L = SP * 30, x0 = SP * 11, luz = this.uK = { value: 1 }, mat = (n, o = {}) => new T.ShaderMaterial({ ...RENDER, uniforms: { a: { value: arte(n + '_off') }, b: { value: arte(n + '_on') }, k: luz, luz: { value: 1.75 }, uvs: { value: new T.Vector4(1, 1, 0, 0) } }, ...o });
    const mw = mat('pared'); mw.uniforms.uvs.value.set(L / SP, 1, .5 - (x0 / SP) % 1 - (L / SP / 2) % 1, 0); for (const k of 'ab') mw.uniforms[k].value.wrapS = T.RepeatWrapping; const w = new T.Mesh(new T.PlaneGeometry(L, SP * 1.5), mw); w.position.set(x0, 2.75, -2.7); e.add(w);
    const m = arte('mesa'); m.wrapS = m.wrapT = T.MirroredRepeatWrapping; m.repeat.set(L / 5, 1.8); const tabla = new T.Mesh(new T.BoxGeometry(L, .34, 4.5), new T.MeshStandardMaterial({ map: m, color: '#b9b4ae', roughness: .5, envMapIntensity: .35 })); tabla.position.set(x0, -.17, -.45); tabla.receiveShadow = true; e.add(tabla);
    const fr = arte('mesa'); fr.wrapS = T.MirroredRepeatWrapping; fr.repeat.set(L / 5, 1); const gf = new T.PlaneGeometry(L, 3, 1, 12), cf = new Float32Array(gf.attributes.position.count * 3); for (let i = 0; i < cf.length / 3; i++) { const y = 1.5 - gf.attributes.position.getY(i); cf.fill(.42 * Math.exp(-y * 2.6) + .012, i * 3, i * 3 + 3); } gf.setAttribute('color', new T.BufferAttribute(cf, 3)); const frente = new T.Mesh(gf, new T.MeshBasicMaterial({ map: fr, vertexColors: true, fog: false })); frente.position.set(x0, -1.5, 1.81); e.add(frente); this.frente = frente;
    /* Objetos renderizados: planos de cara a la cámara, repetidos en cada frasco. */
    const fl = [], base = [], obj = (n, W, H, dx, dz, k, llamas) => { const g = new T.PlaneGeometry(W * k, H * k), mt = mat(n, { transparent: true, depthWrite: false }); for (let i = -2; i < 24; i++) { const o = new T.Mesh(g, mt); o.position.set(i * SP + dx, (H / 2 - .12) * k, dz); o.renderOrder = -1; e.add(o); for (const [x, y, s] of llamas) { fl.push(i * SP + dx + x * k, y * k, dz + .05); base.push(s); } } };
    obj('libros', 2.2, 1.7, 3, -1.5, 1.05, []); obj('candelabro', 1.1, 2.9, -1.33, -1.35, 1.12, [[0, 2.56, 1]]); obj('velas', 1.9, 2, 1.66, -1, 1.05, [[-.41, 1.36, 1.2], [.38, .76, 1], [.12, 1.03, .9]]);
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(fl, 3)); g.setAttribute('fase', new T.Float32BufferAttribute(base.map(() => Math.random()), 1)); g.setAttribute('tam', new T.Float32BufferAttribute(base.map(b => b * 1.7), 1)); this.uV = { esc: this.esc3, t: this.ut, k: { value: 1 } }; const ll = new T.Points(g, new T.ShaderMaterial({ ...VELAS, uniforms: this.uV, transparent: true, depthWrite: false, blending: T.AdditiveBlending })); ll.frustumCulled = false; ll.renderOrder = 0; e.add(ll);
    e.add(new T.HemisphereLight('#8fa9b3', '#1c1613', .8)); const luna = new T.DirectionalLight('#a9cbd8', 1.9); luna.position.set(-2.4, 6, -4.2); luna.castShadow = true; luna.shadow.mapSize.set(1024, 1024); Object.assign(luna.shadow.camera, { left: -3, right: 3, top: 3.4, bottom: -2.6, near: 1, far: 14 }); luna.shadow.bias = -.0012; luna.shadow.normalBias = .02; luna.shadow.radius = 5; const frenteL = new T.DirectionalLight('#b5c4c8', 1.15); frenteL.position.set(-3, 4, 7); this.relleno = frenteL; e.add(frenteL, frenteL.target); luna.target.position.set(0, 0, 0); this.luna = luna; e.add(luna, luna.target);
    this.lVela = new T.PointLight('#ffb98c', 5, 9, 1.7); this.lVela2 = new T.PointLight('#ffb98c', 4, 9, 1.7); this.lJarra = new T.PointLight('#fff', 4, 8, 1.6); e.add(this.lVela, this.lVela2, this.lJarra);
    this.polvo = new Puntos(70, this.esc3); this.pd = Array.from({ length: 70 }, () => [Math.random(), Math.random(), Math.random(), Math.random()]); for (let i = 0; i < 70; i++) this.polvo.tinte(i, new T.Color('#aebdc1')); e.add(this.polvo.o);
    this.ch = new Puntos(220, this.esc3); this.chv = Array.from({ length: 220 }, () => ({ v: 0, m: 1 })); e.add(this.ch.o);
    this.uF = [0, 9].map(s => ({ t: this.ut, k: { value: 0 }, rojo: { value: 0 }, s: { value: s }, fuerza: { value: s ? .7 : 1 } })); this.llama = new T.Group(); this.uF.forEach((u, i) => { const f = new T.Mesh(this.plano, new T.ShaderMaterial({ ...BRUMA, uniforms: u, transparent: true, depthWrite: false, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor })); f.scale.set(5.2 - i * 1.6, 4.6 - i * .8, 1); f.position.set(0, 2.18 + f.scale.y / 2, i * .5 - .25); f.renderOrder = 7 + i; this.llama.add(f); }); this.llama.visible = false; e.add(this.llama);
  }
  medir() { this.w = innerWidth; this.h = innerHeight; const d = Math.min(devicePixelRatio || 1, [1, 1.5, 2][this.cal]); this.r.setPixelRatio(d); this.r.setSize(this.w, this.h, false); this.cam.aspect = this.w / this.h; this.esc3.value = this.h * d / (2 * Math.tan(FOV * Math.PI / 360)); this.vista = null; }
  aplicar() { this.matV = this.cal === 2 ? this.matAlta : this.matBaja; for (const j of this.jarras.values()) j.vidrio.material = this.matV; this.r.transmissionResolutionScale = .7; if (this.luna) this.luna.castShadow = this.cal > 0; }
  calidad(n) { this.fija = n != null; this.cal = n ?? 2; this.cuadros = this.lentos = 0; this.medir(); this.aplicar(); }
  /* Si el celu no llega, baja la calidad sola */
  vigilar(a) { if (this.fija || this.cal === 0) return; const d = a - this.ant; this.cuadros++; if (this.cuadros < 40 || d > 250) return; if (d > 27) this.lentos++; if (this.cuadros >= 130) { if (this.lentos > 45) { this.cal--; this.medir(); this.aplicar(); } this.cuadros = 0; this.lentos = 0; } }
  sync(l, ya) {
    const ids = l.map(d => d.id); for (const [id, j] of this.jarras) if (!ids.includes(id)) { j.chau(); this.jarras.delete(id); }
    l.forEach((d, i) => { let j = this.jarras.get(d.id); if (!j) { j = new Jarro(this, d, i); this.jarras.set(d.id, j); if (d.nacer && !this.quietud) { j.nace = 0; j.tapa.visible = false; } } else j.set(d, ya); j.i = i; j.g.position.x = i * SP; });
  }
  mirar(i, ya) { this.metaX = i * SP; if (ya) this.camX = this.metaX; }
  boca(id) { const j = this.jarras.get(id); if (!j) return null; this.cam.updateMatrixWorld(); _v.set(j.i * SP, 2.35, 0).project(this.cam); return { x: (_v.x + 1) / 2 * this.w, y: (1 - _v.y) / 2 * this.h }; }
  ancho() { return this.vista ? this.h * .62 / (this.vista.d * Math.tan(FOV * Math.PI / 360)) : 120; }
  tapa(id, ms) { const j = this.jarras.get(id); if (j && !j.tapaT) j.tapaT = { t: 0, ms: ms / 1000 }; }
  agitar(id) { const j = this.jarras.get(id); if (!j) return; j.empujar(azar(-.03, .03), .055, azar(-.03, .03)); j.vg += azar(1, 2) * (Math.random() < .5 ? -1 : 1); j.empuje = .5; }
  empujar(id, x) { const j = this.jarras.get(id); if (j) { j.empujar(x, 0, 0); j.vg -= x * 8; } }
  girar(id, dx) { const j = this.jarras.get(id); if (j) { j.vg = Math.max(-9, Math.min(9, dx * .5)); j.empujar(0, 0, 0); for (const o of j.b) { o.px -= o.z * dx * .0009; o.pz += o.x * dx * .0009; } } }
  gravedad(x, y) { if (Math.hypot(x - this.grav[0], y - this.grav[1]) < .06) return; this.grav = [x, y]; this.sway[0] = x * .5; for (const j of this.jarras.values()) j.despertar(); }
  velas(k, ya) { this.velasMeta = k; if (ya) this.velasK = k; }
  fuego(id, tono) { if (!tono) { this.fMeta = 0; return; } this.fuegoId = id; this.fMeta = tono === 'azul' ? .72 : 1; this.rojoMeta = tono === 'azul' ? 0 : 1; if (this.fk < .02) this.rojo = this.rojoMeta; const j = this.jarras.get(id); if (j) { j.agita = tono === 'azul' ? 2.6 : 1; j.despertar(); if (tono === 'azul') this.velas(.12); else this.chispas(j.i * SP, 2.4, 0, 28, '#dccfc0', 1.1); } }
  chispas(x, y, z, n, c = '#e3d9c8', f = 1) { if (this.quietud) return; const col = new T.Color(c); for (let i = 0; i < n; i++) { const k = this.chN++ % 220, a = azar(6.3), v = azar(.4, 2.6) * f; Object.assign(this.chv[k], { x: Math.cos(a) * v * .7, y: azar(.6, 3) * f, z: Math.sin(a) * v * .5, v: 1, m: azar(.7, 2.2), t: azar(.05, .15) }); this.ch.p.set([x + azar(-.3, .3), y, z], k * 3); this.ch.tinte(k, col); } }
  cuadro(dt) {
    this.t += dt; this.ut.value = this.t % 1000; const t = this.t, ac = (v, m, k) => m + (v - m) * Math.exp(-dt * k);
    if (++this.par % 4 === 1 || !this.vista) { const r = this.foco?.(); if (r && r.width > 20 && r.height > 60) { const tn = Math.tan(FOV * Math.PI / 360), d = Math.max(ALTO * this.h / (2 * tn * r.height * .94), 2.3 * this.h / (2 * tn * r.width * .9)), m = { d, x: this.w / 2 - (r.left + r.width / 2), y: this.h / 2 - (r.top + r.height / 2) }; this.meta = m; this.vista ||= { ...m }; } }
    if (!this.vista) return; const v = this.vista, m = this.meta; for (const k of ['d', 'x', 'y']) v[k] = ac(v[k], m[k], 9);
    this.camX = ac(this.camX, this.metaX, 14); this.zoom = ac(this.zoom, this.fMeta ? .86 : 1, 1.6); this.fk = ac(this.fk, this.fMeta, this.fMeta ? 5 : 4); this.rojo = ac(this.rojo, this.rojoMeta, 9); this.velasK = ac(this.velasK, this.velasMeta, this.velasMeta < this.velasK ? 7 : 1.6);
    const sx = this.camX + (this.quietud ? 0 : Math.sin(t * .23) * .07 + this.sway[0] * .5), c = this.cam, d = v.d * this.zoom; c.position.set(sx, 1.36 + Math.sin(.085) * d, Math.cos(.085) * d); c.lookAt(this.camX, 1.36, 0); c.setViewOffset(this.w, this.h, v.x, v.y, this.w, this.h);
    let act = null, mej = 9; for (const j of this.jarras.values()) { const q = Math.abs(j.i * SP - this.camX); if (q < mej) { mej = q; act = j; } } for (const j of this.jarras.values()) j.cuadro(dt, t, Math.abs(j.i * SP - this.camX) < SP * 1.05);
    const vk = this.velasK, par = .93 + .07 * Math.sin(t * 8.3) * Math.sin(t * 5.3 + Math.sin(t * 1.7) * 2), X = Math.round(this.camX / SP) * SP; this.uV.k.value = vk; this.uK.value = vk * (this.quietud ? 1 : par) * (1 - this.fk * .35); this.frente.material.color.setScalar(mezcla(.55, 1, vk)); this.lVela.position.set(X + 1.75, 1.75, .1); this.lVela2.position.set(X - 1.8, 1.5, .1); const cx = 1 - Math.min(1, Math.abs(this.camX - X) / 3) * .8; this.lVela.intensity = 5 * vk * par * cx; this.lVela2.intensity = 3.4 * vk * (1.8 - par) * cx; this.luna.position.x = this.camX - 2.4; this.luna.target.position.x = this.camX; this.relleno.position.x = this.camX - 3; this.relleno.target.position.x = this.camX;
    this.cFuego.setRGB(mezcla(.42, 1, this.rojo), mezcla(.68, .70, this.rojo), mezcla(.76, .46, this.rojo)); if (act) { const tem = .92 + .08 * Math.sin(t * 5) * Math.sin(t * 3.1), k = this.fuegoId === act.id ? this.fk : 0; this.lJarra.position.set(act.i * SP, mezcla(.95, 2.3, k), mezcla(0, .5, k)); this.lJarra.color.set('#d9d3c6').lerp(act.color, .18).lerp(this.cFuego, k); this.lJarra.intensity = act.brillo * 5 + k * 9 * tem + act.calor * 12; if (act.calor > .02) this.lJarra.color.set('#ff7a2a'); }
    const fj = this.jarras.get(this.fuegoId); this.llama.visible = this.fk > .015 && !!fj; if (this.llama.visible) { this.llama.position.x = fj.g.position.x; for (const u of this.uF) { u.k.value = this.fk; u.rojo.value = this.rojo; } if (this.fk > .5 && !this.quietud && this.par % 3 === 0) this.chispas(fj.i * SP, 2.7, 0, 1, this.rojo > .5 ? '#e2cdb6' : '#a9c6ce', 1.5); }
    this.pd.forEach(([a, b, e, f], i) => { const n = i * 3, P = this.polvo; P.p[n] = this.camX + (((a + t * .004 * (f - .5)) % 1 + 1) % 1 - .5) * 11; P.p[n + 1] = ((b + t * .008 * (.4 + e)) % 1) * 5; P.p[n + 2] = -1.6 + e * 3.6; P.t[i] = .035 + f * .05; P.a[i] = (.25 + .45 * Math.sin(t * .8 + f * 30) ** 2) * (.25 + vk * .75); }); this.polvo.listo();
    this.chv.forEach((q, i) => { const C = this.ch; if (q.v <= 0) { C.a[i] = 0; return; } q.v -= dt / q.m; q.y -= dt * 2.4; q.x *= .985; q.z *= .985; C.p[i * 3] += q.x * dt; C.p[i * 3 + 1] += q.y * dt; C.p[i * 3 + 2] += q.z * dt; if (C.p[i * 3 + 1] < .03) { C.p[i * 3 + 1] = .03; q.y *= -.35; } C.t[i] = q.t; C.a[i] = Math.max(0, q.v); }); this.ch.listo();
    this.r.render(this.esc, c);
  }
}
