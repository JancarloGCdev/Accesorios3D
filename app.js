import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { construir } from './joyas.js';
import { MARCA, CATEGORIAS, PRODUCTOS, PRESETS, QUIZ, LOOKS, ETIQUETAS, fmt } from './productos.js';

const gsap = window.gsap, ScrollTrigger = window.ScrollTrigger;
gsap.registerPlugin(ScrollTrigger);
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const DEBUG = new URLSearchParams(location.search).has('debug');
const movil = () => innerWidth < 820;
const P = Object.fromEntries(PRODUCTOS.map(p => [p.id, p]));

// ---------------- estado ----------------
const PIELES = [['clara', '#f1d3c2'], ['triguena', '#dcae8d'], ['canela', '#b97e5c'], ['morena', '#6f4632']];
const PELOS = [['Negro', '#1d1714'], ['Castaño', '#5b3a28'], ['Chocolate', '#3a2418'], ['Miel', '#a7713c'], ['Rubio', '#dcb27a'], ['Rosa', '#e8a2b7']];
const PEINADOS = [['ponytail01', 'Coleta'], ['long01', 'Suelto'], ['bob02', 'Bob'], ['braid01', 'Trenza']];
const CUERPOS = [['delgada', 'Delgada'], ['media', 'Media'], ['curvy', 'Curvy'], ['plus', 'Plus']];
const VESTIDOS = [['Rosa palo', '#efc3cf'], ['Blanco', '#f7f4f2'], ['Plata', '#c3c7cf'], ['Champaña', '#e6d2bd'], ['Negro', '#231d20']];
const OJOS = [['Café', '#4a2a1a', 'brown'], ['Miel', '#8a5a2b', 'brownlight'], ['Verde', '#5f8a7e', 'bluegreen'], ['Azul', '#5d84b5', 'blue']];
const KEY = 'probador_v2';
const def = { piel: 'triguena', pelo: '#5b3a28', peinado: 'ponytail01', cuerpo: 'media', estatura: 0, vestido: '#efc3cf', ojos: 'brown', look: {} };
let S = Object.assign({}, def, JSON.parse(localStorage.getItem(KEY) || '{}'));
const guardar = () => localStorage.setItem(KEY, JSON.stringify(S));
let lookProbador = S.look && Object.keys(S.look).length ? S.look : null;

// ---------------- render ----------------
const canvas = $('#c3d');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(devicePixelRatio, movil() ? 1.75 : 2));
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.NeutralToneMapping;
renderer.toneMappingExposure = 1.05;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const scene = new THREE.Scene();
const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.03).texture;
scene.environmentIntensity = 0.9;
const camera = new THREE.PerspectiveCamera(30, 1, 0.02, 50);
const controls = new OrbitControls(camera, canvas);
controls.enabled = false; controls.enableDamping = true; controls.dampingFactor = 0.08; controls.enablePan = false;
controls.minDistance = 0.18; controls.maxDistance = 5.2; controls.minPolarAngle = 0.9; controls.maxPolarAngle = 1.95;
controls.rotateSpeed = 0.7;

scene.add(new THREE.HemisphereLight('#fff4f7', '#e9cdd5', 0.75));
const key = new THREE.DirectionalLight('#fffaf6', 2.1);
key.position.set(1.6, 3.2, 2.6); key.castShadow = true;
key.shadow.mapSize.set(1024, 1024); key.shadow.camera.left = -1; key.shadow.camera.right = 1; key.shadow.camera.top = 2; key.shadow.camera.bottom = -0.2;
key.shadow.bias = -0.0005; key.shadow.normalBias = 0.02; key.shadow.radius = 6;
scene.add(key);
const rim = new THREE.DirectionalLight('#ffc4d6', 1.5); rim.position.set(-2, 2.2, -2.5); scene.add(rim);
const fill = new THREE.DirectionalLight('#eef1ff', 0.55); fill.position.set(-2.5, 1.2, 2); scene.add(fill);

const root = new THREE.Group(); scene.add(root);
// piso: sombra + brillo suave
const sombra = new THREE.Mesh(new THREE.CircleGeometry(1.4, 48), new THREE.ShadowMaterial({ opacity: 0.16, color: '#7a4656' }));
sombra.rotation.x = -Math.PI / 2; sombra.receiveShadow = true; scene.add(sombra);
const halo = (() => {
  const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d');
  const gr = g.createRadialGradient(128, 128, 10, 128, 128, 128);
  gr.addColorStop(0, 'rgba(255,255,255,.95)'); gr.addColorStop(0.45, 'rgba(250,226,234,.55)'); gr.addColorStop(1, 'rgba(250,226,234,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
  const m = new THREE.Mesh(new THREE.CircleGeometry(1.1, 48), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false }));
  m.rotation.x = -Math.PI / 2; m.position.y = 0.001; scene.add(m); return m;
})();

// ---------------- destellos ----------------
const starTex = (() => {
  const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d');
  const gr = g.createRadialGradient(64, 64, 0, 64, 64, 30); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
  g.globalCompositeOperation = 'lighter';
  for (const [w, h] of [[64, 2.2], [2.2, 64], [30, 1.2], [1.2, 30]]) {
    const l = g.createRadialGradient(64, 64, 0, 64, 64, Math.max(w, h)); l.addColorStop(0, 'rgba(255,255,255,.95)'); l.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = l; g.save(); g.translate(64, 64); if (w === 30 || w === 1.2) g.rotate(Math.PI / 4); g.fillRect(-w, -h, w * 2, h * 2); g.restore();
  }
  return new THREE.CanvasTexture(c);
})();
const brillos = []; // {sprite, base, ph, sp, burst}
function nuevoBrillo(p, s, burst = false) {
  const m = new THREE.SpriteMaterial({ map: starTex, color: burst ? '#ffe3ec' : '#ffffff', transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: burst ? 1 : 0.95 });
  const sp = new THREE.Sprite(m); sp.position.copy(p); sp.scale.setScalar(0.0001); root.add(sp);
  const b = { sprite: sp, base: s, ph: Math.random() * 6.28, sp: 0.7 + Math.random() * 1.2, burst, t0: performance.now() };
  brillos.push(b); return b;
}

// ---------------- modelo ----------------
let modelo, meshes = {}, MORPHS = ['delgada', 'curvy', 'plus', 'alta', 'baja'];
const W = { delgada: 0, curvy: 0, plus: 0, alta: 0, baja: 0 };
let ANC = null; // anclas crudas
let A = null;   // anclas mezcladas (Vector3)

// ---------------- esqueleto y poses ----------------
// La modelo trae esqueleto: cada pose es un clip de una sola toma. Las joyas cuelgan de su hueso
// (collar del pecho, aretes de la cabeza, pulsera y anillo de la mano derecha) y siguen cada pose.
const H = {}, skins = [], restQ = {}, restInv = {}, POSE = {}, W0r = {};
const hn = n => THREE.PropertyBinding.sanitizeNodeName(n);
const hueso = n => H[hn(n)];
let huesoRaiz = null;
const raizBase = new THREE.Vector3(), raizRest = new THREE.Vector3(), poseOff = new THREE.Vector3(), CERO = new THREE.Vector3();
// coloca los huesos donde caen en el cuerpo elegido (alta, curvy…) para que giren en el sitio correcto
function ajustarEsqueleto() {
  if (!huesoRaiz || !A?.rest) return;
  const guarda = {};
  for (const b of Object.values(H)) { guarda[b.name] = b.quaternion.clone(); b.quaternion.copy(restQ[b.name]); }
  huesoRaiz.position.copy(raizBase);
  modelo.updateMatrixWorld(true);
  const w = new THREE.Vector3();
  huesoRaiz.traverse(b => {
    if (!b.isBone) return;
    const p = A.rest[b.name]; if (!p) return;
    w.copy(p); modelo.localToWorld(w);
    b.parent.updateWorldMatrix(true, false); b.position.copy(b.parent.worldToLocal(w));
    b.updateWorldMatrix(false, false);
  });
  modelo.updateMatrixWorld(true);
  raizRest.copy(huesoRaiz.position);
  // el archivo comprimido guarda una escala dentro de las matrices de enlace: se corrige sobre las originales
  const rInv = root.matrixWorld.clone().invert(), Wn = {};
  for (const b of Object.values(H)) { Wn[b.name] = rInv.clone().multiply(b.matrixWorld); restInv[b.name] = Wn[b.name].clone().invert(); }
  for (const m of skins) m.skeleton.bones.forEach((b, i) => m.skeleton.boneInverses[i].copy(restInv[b.name]).multiply(W0r[b.name]).multiply(m.userData.ibm0[i]));
  for (const b of Object.values(H)) b.quaternion.copy(guarda[b.name]);
  huesoRaiz.position.copy(raizRest).add(poseOff);
  modelo.updateMatrixWorld(true);
}
// un punto del cuerpo en reposo → dónde está ahora con la pose puesta
function enPose(v, n) {
  const b = hueso(n); if (!b || !restInv[b.name]) return v.clone();
  return v.clone().applyMatrix4(restInv[b.name]).applyMatrix4(b.matrixWorld);
}
let poseNombre = 'reposo', poseTw = null;
const poseDe = {}, poseOffDe = new THREE.Vector3();
function ponerPose(n, dur = 0.9) {
  if (!huesoRaiz) return;
  const d = POSE[n] || null; poseNombre = POSE[n] ? n : 'reposo';
  for (const b of Object.values(H)) poseDe[b.name] = b.quaternion.clone();
  poseOffDe.copy(poseOff);
  celular.visible = false;
  const paso = f => {
    for (const b of Object.values(H)) b.quaternion.slerpQuaternions(poseDe[b.name], d?.q[b.name] || restQ[b.name], f);
    poseOff.lerpVectors(poseOffDe, d ? d.off : CERO, f); huesoRaiz.position.copy(raizRest).add(poseOff);
  };
  poseTw?.kill();
  if (!dur) { paso(1); alTerminarPose(); return; }
  const o = { f: 0 };
  poseTw = gsap.to(o, { f: 1, duration: dur, ease: 'power2.inOut', onUpdate: () => paso(o.f), onComplete: alTerminarPose });
}
function alTerminarPose() { if (poseNombre === 'espejo') ponerCelular(); }
// celular para la selfie frente al espejo (funda rosa hacia el espejo)
const celular = (() => {
  const g = new THREE.Group();
  const funda = new THREE.Mesh(new RoundedBoxGeometry(0.071, 0.146, 0.009, 4, 0.01), new THREE.MeshPhysicalMaterial({ color: '#f1bfcd', roughness: 0.38, clearcoat: 0.8, clearcoatRoughness: 0.2 }));
  g.add(funda);
  const lente = new THREE.Mesh(new RoundedBoxGeometry(0.03, 0.03, 0.004, 3, 0.007), new THREE.MeshPhysicalMaterial({ color: '#2a2326', roughness: 0.15, clearcoat: 1 }));
  lente.position.set(-0.017, 0.049, 0.0058); g.add(lente);
  const pantalla = new THREE.Mesh(new THREE.PlaneGeometry(0.065, 0.139), new THREE.MeshStandardMaterial({ color: '#141114', roughness: 0.08 }));
  pantalla.position.z = -0.0047; pantalla.rotation.y = Math.PI; g.add(pantalla);
  g.traverse(o => { if (o.isMesh) o.castShadow = true; });
  g.visible = false; return g;
})();
function ponerCelular() {
  const mu = hueso('wrist.R'), de = hueso('finger3-1.R'); if (!mu || !de) return;
  const a = mu.getWorldPosition(new THREE.Vector3()), b = de.getWorldPosition(new THREE.Vector3());
  celular.removeFromParent(); scene.add(celular);
  celular.position.copy(a).lerp(b, 0.75).add(new THREE.Vector3(CEL.x, CEL.y, CEL.z));
  celular.rotation.set(CEL.rx, CEL.ry, CEL.rz); celular.scale.setScalar(1);
  celular.updateMatrixWorld(true); mu.attach(celular); celular.visible = true;
  gsap.from(celular.scale, { x: 0.5, y: 0.5, z: 0.5, duration: 0.35, ease: 'back.out(2)' });
}
const CEL = { x: 0.006, y: 0.03, z: 0.02, rx: 0.05, ry: 0.3, rz: 0.06 };
const texLoader = new THREE.TextureLoader();
const tex = {};
// texturas bajo demanda: el maniquí no usa ninguna, así que solo se bajan al crear la modelo
const texP = {};
function TP(url) {
  if (!texP[url]) texP[url] = new Promise(res => {
    const t = texLoader.load(url, () => res(t), undefined, () => res(t));
    t.colorSpace = THREE.SRGBColorSpace; t.flipY = false; t.anisotropy = 4; tex[url] = t;
  });
  return texP[url];
}
const URL_TEX = {
  piel: () => `assets/tex/piel_${S.piel}.webp`, ojo: () => `assets/tex/ojo_${S.ojos}.webp`, pelo: id => `assets/tex/pelo_${id}.webp`,
  cejas: 'assets/tex/eyebrow010.webp', pestanas: 'assets/tex/eyelashes02.webp', zapato: 'assets/tex/zapato.webp',
};
// aviso pequeño mientras algo carga ("Dando vida a tu modelo…")
let ocupadoN = 0;
function ocupado(on, txt) {
  ocupadoN = Math.max(0, ocupadoN + (on ? 1 : -1));
  const el = $('#ocupado'); if (txt) $('span', el).textContent = txt;
  clearTimeout(el._t);
  if (ocupadoN) el._t = setTimeout(() => el.classList.add('on'), 120); else el.classList.remove('on');
}
async function aplicarTexturas() {
  const urls = [URL_TEX.piel(), URL_TEX.ojo(), URL_TEX.pelo(S.peinado), URL_TEX.cejas, URL_TEX.pestanas, URL_TEX.zapato];
  const falta = urls.some(u => !tex[u]?.image);
  if (falta) ocupado(true, 'Dando vida a tu modelo…');
  const [piel, ojo, pelo, cejas, pest, zap] = await Promise.all(urls.map(TP));
  if (falta) ocupado(false);
  if (matPiel.map !== piel) { matPiel.map = piel; matPiel.needsUpdate = true; }
  if (matOjo.map !== ojo) { matOjo.map = ojo; matOjo.needsUpdate = true; }
  if (matZapato.map !== zap) { matZapato.map = zap; matZapato.needsUpdate = true; }
  const mp = meshes[S.peinado]; if (mp && mp.material.map !== pelo) { mp.material.map = pelo; mp.material.needsUpdate = true; }
  for (const [n, t] of [['eyebrow010', cejas], ['eyelashes02', pest]]) if (meshes[n] && meshes[n].material.map !== t) { meshes[n].material.map = t; meshes[n].material.needsUpdate = true; }
  if (!esManiqui) for (const [id] of PEINADOS) if (meshes[id]) meshes[id].visible = id === S.peinado;
}
const matPiel = new THREE.MeshPhysicalMaterial({ roughness: 0.56, sheen: 0.35, sheenColor: '#ffc9b8', sheenRoughness: 0.5, specularIntensity: 0.4, clearcoat: 0.04 });
const matPelo = new THREE.MeshStandardMaterial({ roughness: 0.5, metalness: 0.05, alphaTest: 0.45, side: THREE.DoubleSide, alphaToCoverage: true, envMapIntensity: 0.9 });
const matVestido = new THREE.MeshPhysicalMaterial({ roughness: 0.42, sheen: 1, sheenRoughness: 0.32, side: THREE.DoubleSide, clearcoat: 0.1, clearcoatRoughness: 0.5 });
const matZapato = new THREE.MeshPhysicalMaterial({ color: '#e9cbc4', roughness: 0.3, metalness: 0.35, clearcoat: 0.8 });
const matOjo = new THREE.MeshPhysicalMaterial({ roughness: 0.25, clearcoat: 1, clearcoatRoughness: 0.02, alphaTest: 0.5, envMapIntensity: 0.6 });

// maniquí: porcelana gris mate, sin pelo ni cejas; la modelo real aparece al crearla
const matManiqui = new THREE.MeshPhysicalMaterial({ color: '#bdbec3', roughness: 0.4, clearcoat: 0.35, clearcoatRoughness: 0.3, sheen: 0.25, sheenColor: '#ffffff', envMapIntensity: 1 });
const matVestManiqui = new THREE.MeshPhysicalMaterial({ color: '#f2f0ef', roughness: 0.55, sheen: 1, sheenColor: '#ffffff', sheenRoughness: 0.4, side: THREE.DoubleSide });
const matZapManiqui = new THREE.MeshPhysicalMaterial({ color: '#a6a8ae', roughness: 0.35, clearcoat: 0.6 });
let esManiqui = true;
function setManiqui(on) {
  esManiqui = on;
  for (const [n, o] of Object.entries(meshes)) {
    if (n === 'body') o.material = on ? matManiqui : matPiel;
    else if (n === 'high-poly') o.material = on ? matManiqui : matOjo;
    else if (n.startsWith('toigo_camisole')) o.material = on ? matVestManiqui : matVestido;
    else if (n.startsWith('toigo_ballet')) o.material = on ? matZapManiqui : matZapato;
    else if (n.startsWith('eyebrow') || n.startsWith('eyelash')) o.visible = !on;
    else if (o.userData.pelo) o.visible = !on && n === S.peinado && !!o.material.map;
  }
  document.body.classList.toggle('es-maniqui', on);
  $$('[data-modo-m]').forEach(b => b.classList.toggle('on', (b.dataset.modoM === 'maniqui') === on));
}
// cambio con destello: el maniquí "cobra vida"
async function transformar(real, efecto = true) {
  if (real === !esManiqui) return;
  if (real) await aplicarTexturas();
  if (real === !esManiqui) return;
  if (!efecto) { setManiqui(!real); return; }
  gsap.timeline()
    .to(canvas, { filter: 'brightness(1.7) saturate(.5)', duration: 0.3, ease: 'power2.in', onComplete: () => setManiqui(!real) })
    .to(canvas, { filter: 'brightness(1) saturate(1)', duration: 0.8, ease: 'power2.out', clearProps: 'filter' });
  if (A) for (let i = 0; i < 26; i++) {
    const y = A.bottom + Math.random() * (A.top - A.bottom);
    nuevoBrillo(new THREE.Vector3((Math.random() - 0.5) * 0.45, y, 0.12 + Math.random() * 0.1), 0.025 + Math.random() * 0.04, true);
  }
}
function aplicarApariencia() {
  matPelo.color.set(S.pelo);
  if (!esManiqui) aplicarTexturas();
  const satin = S.vestido === '#c3c7cf';
  matVestido.color.set(S.vestido); matVestido.metalness = satin ? 0.45 : 0.0;
  matVestido.sheenColor.set(S.vestido).lerp(new THREE.Color('#ffffff'), 0.55);
  if (meshes.eyebrow010) meshes.eyebrow010.material.color.set(new THREE.Color(S.pelo).multiplyScalar(S.pelo === '#e8a2b7' ? 0.5 : 0.9));
}

function pesosCuerpo() {
  const t = { delgada: 0, curvy: 0, plus: 0, alta: Math.max(0, S.estatura), baja: Math.max(0, -S.estatura) };
  if (S.cuerpo in t) t[S.cuerpo] = 1;
  return t;
}
function aplicarMorphs() {
  for (const m of Object.values(meshes)) {
    if (!m.morphTargetDictionary) continue;
    for (const k of MORPHS) { const i = m.morphTargetDictionary[k]; if (i !== undefined) m.morphTargetInfluences[i] = W[k]; }
  }
}
const cv = a => new THREE.Vector3(a[0], a[2], -a[1]);
function mezclarAnclas() {
  const base = ANC.base; const out = {};
  for (const k of Object.keys(base)) {
    if (k === 'bones') continue;
    const v = base[k];
    if (typeof v === 'number') { let r = v; for (const m of MORPHS) r += W[m] * (ANC[m][k] - v); out[k] = r; }
    else if (Array.isArray(v) && typeof v[0] === 'number') { const r = cv(v); for (const m of MORPHS) if (W[m]) r.addScaledVector(cv(ANC[m][k]).sub(cv(v)), W[m]); out[k] = r; }
    else if (Array.isArray(v)) out[k] = v.map((p, i) => { const r = cv(p); for (const m of MORPHS) if (W[m]) r.addScaledVector(cv(ANC[m][k][i]).sub(cv(p)), W[m]); return r; });
    else if (v.c) {
      const c = cv(v.c), ax = cv(v.ax); let r = v.r;
      for (const m of MORPHS) if (W[m]) { const o = ANC[m][k]; c.addScaledVector(cv(o.c).sub(cv(v.c)), W[m]); ax.addScaledVector(cv(o.ax).sub(cv(v.ax)), W[m]); r += (o.r - v.r) * W[m]; }
      out[k] = { c, ax: ax.normalize(), r };
    }
  }
  out.bones = {};
  for (const [b, [h]] of Object.entries(base.bones)) { const r = cv(h); for (const m of MORPHS) if (W[m]) r.addScaledVector(cv(ANC[m].bones[b][0]).sub(cv(h)), W[m]); out.bones[b] = r; }
  out.neckC = out.bones.neck02;
  out.rest = {};
  for (const [b, h] of Object.entries(base.rest || {})) { const r = cv(h); for (const m of MORPHS) if (W[m] && ANC[m].rest) r.addScaledVector(cv(ANC[m].rest[b]).sub(cv(h)), W[m]); out.rest[hn(b)] = r; }
  // pulsera y anillo van en la mano derecha: es la que posa (selfie, saludo, mano al rostro)
  out.wristL = out.wristR; out.ringL = out.ringR;
  // collar largo: parte del collar y baja más por delante, sobre la piel del escote
  const cz = out.collar.reduce((s, p) => s + p.z, 0) / out.collar.length;
  const mz = Math.max(...out.collar.map(p => p.z - cz));
  out.largo = out.collar.map(p => { const f = Math.max(0, (p.z - cz) / mz); const e = f * f; return p.clone().add(new THREE.Vector3(0, -0.055 * e, 0.034 * Math.pow(f, 1.6))); });
  A = out;
  ajustarEsqueleto();
}

// ---------------- accesorios puestos ----------------
let puestos = {}; // cat -> {id, metal, color, grupo, brillos}
function quitarCat(cat) {
  const p = puestos[cat]; if (!p) return;
  p.grupo.removeFromParent(); p.grupo.traverse(o => { if (o.isInstancedMesh) o.dispose?.(); });
  p.brillos.forEach(b => { b.sprite.removeFromParent(); b.sprite.material.dispose(); const i = brillos.indexOf(b); if (i >= 0) brillos.splice(i, 1); });
  delete puestos[cat];
}
function ponerProducto(id, metal, color, { efecto = true } = {}) {
  const p = P[id]; if (!p || !A) return;
  quitarCat(p.cat);
  metal = metal || p.metales[0]; color = color || (p.colores ? p.colores[0] : undefined);
  const { grupo, brillos: bs } = construir(p.tipo, A, metal, color);
  // la pieza se cuelga de su hueso para seguir la pose
  const hb = huesoDe(p);
  if (hb && restInv[hb.name]) { hb.add(grupo); grupo.matrixAutoUpdate = false; grupo.matrix.copy(restInv[hb.name]); grupo.updateMatrixWorld(true); }
  else root.add(grupo);
  const bb = bs.map(b => { const x = nuevoBrillo(b.p, b.s); grupo.add(x.sprite); return x; });
  puestos[p.cat] = { id, metal, color, grupo, brillos: bb };
  if (efecto) {
    grupo.traverse(o => { if (o.material && !o.material.userData.o) { } });
    const box = new THREE.Box3().setFromObject(grupo); const c = box.getCenter(new THREE.Vector3()); const sz = box.getSize(new THREE.Vector3());
    for (let i = 0; i < 14; i++) {
      const q = c.clone().add(new THREE.Vector3((Math.random() - .5) * sz.x, (Math.random() - .5) * sz.y, (Math.random() - .5) * sz.z + sz.z * .3));
      nuevoBrillo(q, 0.012 + Math.random() * 0.02, true);
    }
    grupo.scale.setScalar(1);
    navigator.vibrate?.(8);
  }
  onLookCambio();
}
function huesoDe(p) {
  const n = { collares: p.tipo === 'choker' ? 'neck01' : 'spine01', aretes: 'head', pulseras: 'lowerarm02.R', anillos: 'finger4-1.R', bolsos: 'spine05' }[p.cat];
  return n ? hueso(n) : null;
}
function quitarProducto(id) { const p = P[id]; if (puestos[p.cat]?.id === id) { quitarCat(p.cat); onLookCambio(); } }
function reconstruirTodo() {
  const snap = Object.values(puestos).map(p => [p.id, p.metal, p.color]);
  for (const c of Object.keys(puestos)) quitarCat(c);
  for (const [id, m, c] of snap) ponerProducto(id, m, c, { efecto: false });
}
function ponerLook(ids, metal) {
  for (const c of Object.keys(puestos)) quitarCat(c);
  ids.forEach(id => ponerProducto(id, metal && P[id].metales.includes(metal) ? metal : undefined, undefined, { efecto: false }));
  onLookCambio();
}
function lookActual() { return Object.values(puestos).map(p => ({ ...P[p.id], metal: p.metal, color: p.color })); }
let onLookCambio = () => {};

// ---------------- cámara ----------------
const cam = { t: new THREE.Vector3(0, 0.9, 0), d: 3.4, az: 0, el: 0.05, oy: 0, ox: 0 };
function vistas() {
  if (!A) return {};
  const top = A.top, H = A.top - A.bottom;
  const fit = movil() ? (modo === 'historia' ? 0.7 : 0.66) : 0.6;
  const dFull = (H * fit) / Math.tan(THREE.MathUtils.degToRad(15));
  const tipoC = puestos.collares ? P[puestos.collares.id].tipo : 'collarLuna';
  const curva = tipoC === 'collarGota' ? A.largo : tipoC === 'choker' ? A.choker : A.collar;
  const fi = curva.reduce((b, p, i, arr) => (p.z - Math.abs(p.x) * 2 > arr[b].z - Math.abs(arr[b].x) * 2 ? i : b), 0);
  // con pose puesta, los puntos se siguen a su hueso (la mano, la cabeza…)
  const cuello = enPose(curva[fi].clone().add(new THREE.Vector3(0, tipoC === 'collarGota' ? 0.035 : 0.03, 0)), 'spine01');
  const dCuello = tipoC === 'collarGota' ? 0.75 : 0.5;
  const bolsoC = enPose(puestos.bolsos?.grupo.userData.centro || A.strapF[A.strapF.length - 1].clone(), 'spine05');
  const wr = enPose(A.wristL.c.clone().addScaledVector(A.wristL.ax, 0.02), 'lowerarm02.R');
  const anillo = enPose(A.ringL.c.clone(), 'finger4-1.R');
  // plano medio: de la cintura a la cabeza, el collar como protagonista
  const tan = Math.tan(THREE.MathUtils.degToRad(15));
  const dPlano = Math.max(0.36, 0.25 / camera.aspect) / tan;
  return {
    // portada: primer plano del collar, del mentón hacia abajo (sin cara)
    joya: { t: A.collar[fiC(A.collar)].clone().add(new THREE.Vector3(0, movil() ? 0.006 : -0.012, 0)), d: movil() ? 0.4 : 0.34, az: 0.1, el: movil() ? 0.12 : 0.2 },
    cuello34: { t: cuello.clone(), d: 0.6, az: 0.6, el: 0.06 },
    plano: { t: new THREE.Vector3(0, A.collar[0].y - 0.02, 0), d: dPlano, az: 0.1, el: 0.05 },
    cuerpo: { t: new THREE.Vector3(0, A.bottom + H * 0.5, 0), d: dFull, az: 0, el: 0.04 },
    cuerpo34: { t: new THREE.Vector3(0, A.bottom + H * 0.52, 0), d: dFull * 0.92, az: 0.5, el: 0.06 },
    perfil: { t: new THREE.Vector3(0, A.bottom + H * 0.5, 0), d: dFull, az: Math.PI / 2, el: 0.04 },
    espalda: { t: new THREE.Vector3(0, A.bottom + H * 0.5, 0), d: dFull, az: Math.PI, el: 0.04 },
    rostro: { t: enPose(new THREE.Vector3(0, top - 0.11, 0.02), 'head'), d: 0.62, az: 0.18, el: 0.02 },
    cuello: { t: cuello, d: dCuello, az: 0.22, el: 0.08 },
    oreja: { t: enPose(A.earR.clone().add(new THREE.Vector3(0, -0.025, 0.02)), 'head'), d: 0.52, az: -0.95, el: 0.06 },
    muneca: { t: wr, d: 0.42, az: -0.55, el: 0.18 },
    mano: { t: anillo.add(new THREE.Vector3(0, 0.03, 0)), d: 0.36, az: -0.95, el: 0.12 },
    // poses: tres cuartos desde su derecha (la mano que posa) y busto
    pose34: { t: new THREE.Vector3(0, A.bottom + H * 0.56, 0), d: dFull * 0.86, az: -0.55, el: 0.05 },
    busto: { t: enPose(new THREE.Vector3(0, top - 0.25, 0), 'neck01'), d: movil() ? 1.3 : 1.05, az: -0.3, el: 0.04 },
    bolso: { t: bolsoC.clone().add(new THREE.Vector3(0, 0.08, 0)), d: 1.05, az: -0.42, el: 0.12 },
  };
}
function fiC(curva) { return curva.reduce((b, p, i, arr) => (p.z - Math.abs(p.x) * 2 > arr[b].z - Math.abs(arr[b].x) * 2 ? i : b), 0); }
function camPos(c) {
  return new THREE.Vector3(Math.sin(c.az) * Math.cos(c.el), Math.sin(c.el), Math.cos(c.az) * Math.cos(c.el)).multiplyScalar(c.d).add(c.t);
}
function lerpVista(a, b, f) {
  let daz = b.az - a.az; while (daz > Math.PI) daz -= 2 * Math.PI; while (daz < -Math.PI) daz += 2 * Math.PI;
  return { t: a.t.clone().lerp(b.t, f), d: THREE.MathUtils.lerp(a.d, b.d, f), az: a.az + daz * f, el: THREE.MathUtils.lerp(a.el, b.el, f) };
}

// ---------------- historia (scroll) ----------------
const CAPS = [ // vista + producto que se suma
  { v: 'joya', add: [] },
  { v: 'cuello34', add: [] },        // collar ya viene puesto
  { v: 'oreja', add: ['perlagota'] },
  { v: 'muneca', add: ['tennis'] },
  { v: 'mano', add: ['solitario'] },
  { v: 'bolso', add: ['blush'] },
  { v: 'cuerpo34', add: [] },
];
const BASE_LOOK = ['luna', 'argollas'];
let kScroll = 0, modo = 'historia', spin = 0, capActual = -1, metalHist = {};
function lookHistoria(i) {
  const ids = [...BASE_LOOK];
  for (let j = 0; j <= i; j++) for (const id of CAPS[j].add) { const p = P[id]; const k = ids.findIndex(x => P[x].cat === p.cat); if (k >= 0) ids.splice(k, 1); ids.push(id); }
  return ids;
}
function aplicarCap(i) {
  if (i === capActual) return;
  const prev = new Set(Object.values(puestos).map(p => p.id));
  const ids = lookHistoria(i);
  for (const c of Object.keys(puestos)) if (!ids.some(id => P[id].cat === c)) { quitarCat(c); }
  for (const id of ids) if (!prev.has(id) || (metalHist[id] && puestos[P[id].cat]?.metal !== metalHist[id])) ponerProducto(id, metalHist[id], undefined, { efecto: !prev.has(id) && i > capActual });
  capActual = i;
  $$('.punto').forEach((d, j) => d.classList.toggle('on', j === Math.min(i, CAPS.length - 1)));
}

// ---------------- carga ----------------
// progreso real: se baja el modelo por partes y se muestra el porcentaje
function progresoCarga(f) {
  const p = Math.round(f * 100);
  $('#carga-pct').textContent = p + '%';
  $('#carga-arco').style.strokeDashoffset = 100 - p;
}
async function bajar(url, peso, onP) {
  const r = await fetch(url);
  const total = +r.headers.get('content-length') || peso;
  if (!r.body?.getReader) { const b = await r.arrayBuffer(); onP(1); return b; }
  const lector = r.body.getReader(), trozos = []; let n = 0;
  for (;;) { const { done, value } = await lector.read(); if (done) break; trozos.push(value); n += value.length; onP(Math.min(1, n / total)); }
  const buf = new Uint8Array(n); let o = 0; for (const t of trozos) { buf.set(t, o); o += t.length; }
  return buf.buffer;
}
const frasesCarga = ['Puliendo la plata…', 'Engastando cristales…', 'Ensartando perlas…', 'Preparando tu vitrina…'];
let fraseI = 0; const fraseT = setInterval(() => { fraseI = (fraseI + 1) % frasesCarga.length; $('#carga-frase').textContent = frasesCarga[fraseI]; }, 1400);
const gltfLoader = new GLTFLoader(); gltfLoader.setMeshoptDecoder(MeshoptDecoder);
const [gltf, anc] = await Promise.all([
  bajar('assets/modelo.glb', 1050000, f => progresoCarga(f * 0.85)).then(b => gltfLoader.parseAsync(b, '')),
  fetch('assets/anclas.json').then(r => r.json()),
]);
progresoCarga(0.9);
ANC = anc;
modelo = gltf.scene;
modelo.traverse(o => {
  if (!o.isMesh) return;
  meshes[o.name] = o; o.castShadow = true; o.receiveShadow = true; o.frustumCulled = false;
  const n = o.name;
  if (n === 'body') o.material = matPiel;
  else if (PEINADOS.some(([id]) => id === n)) { const m = matPelo.clone(); o.material = m; o.userData.pelo = true; o.visible = false; }
  else if (n.startsWith('toigo_camisole')) o.material = matVestido;
  else if (n.startsWith('toigo_ballet')) o.material = matZapato;
  else if (n === 'high-poly') { o.material = matOjo; o.castShadow = false; }
  else if (n.startsWith('eyebrow') || n.startsWith('eyelash')) {
    o.material = new THREE.MeshStandardMaterial({ transparent: true, alphaTest: 0.05, depthWrite: false, roughness: 0.8, color: n.startsWith('eyelash') ? '#2a2222' : '#ffffff' });
    o.castShadow = false; o.renderOrder = 2;
  }
});
// el pelo comparte color: usar un único color en todos
const _setPelo = matPelo.color;
Object.values(meshes).filter(m => m.userData.pelo).forEach(m => { m.material.color = _setPelo; });
root.add(modelo);
// esqueleto: huesos, reposo y las poses (un clip por pose)
modelo.traverse(o => { if (o.isBone) { H[o.name] = o; restQ[o.name] = o.quaternion.clone(); } if (o.isSkinnedMesh) skins.push(o); });
huesoRaiz = hueso('root') || null;
skins.forEach(m => m.userData.ibm0 = m.skeleton.boneInverses.map(x => x.clone()));
modelo.updateMatrixWorld(true);
{ const rInv = root.matrixWorld.clone().invert(); for (const b of Object.values(H)) W0r[b.name] = rInv.clone().multiply(b.matrixWorld); }
if (huesoRaiz) {
  raizBase.copy(huesoRaiz.position);
  for (const clip of gltf.animations) {
    const q = {}, off = new THREE.Vector3();
    for (const tr of clip.tracks) {
      const i = tr.name.lastIndexOf('.'), bn = tr.name.slice(0, i), prop = tr.name.slice(i + 1);
      if (prop === 'quaternion') q[bn] = new THREE.Quaternion().fromArray(tr.values, 0);
      else if (prop === 'position' && bn === huesoRaiz.name) off.fromArray(tr.values, 0).sub(raizBase);
    }
    POSE[clip.name.replace(/^pose_/, '')] = { q, off };
  }
}
Object.assign(W, pesosCuerpo());
aplicarMorphs(); mezclarAnclas(); aplicarApariencia(); setManiqui(true);
ponerLook(BASE_LOOK);

// miniaturas
// fotógrafo de producto: renderiza cada pieza sola, como foto de catálogo
function crearFotografo(size) {
  const r2 = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
  r2.setSize(size, size); r2.setPixelRatio(1); r2.outputColorSpace = THREE.SRGBColorSpace; r2.toneMapping = THREE.NeutralToneMapping;
  const sc = new THREE.Scene(); const pm = new THREE.PMREMGenerator(r2);
  sc.environment = pm.fromScene(new RoomEnvironment(), 0.03).texture;
  sc.add(new THREE.HemisphereLight('#fff', '#f3d6de', 1)); const dl = new THREE.DirectionalLight('#fff', 2); dl.position.set(1, 2, 3); sc.add(dl);
  const c2 = new THREE.PerspectiveCamera(28, 1, 0.001, 10);
  const foto = (p, metal, color, completo) => {
    const { grupo } = construir(p.tipo, A, metal || p.metales[0], color || p.colores?.[0]);
    sc.add(grupo);
    let box = new THREE.Box3().setFromObject(grupo);
    let dir = new THREE.Vector3(0, 0.12, 1), k = 1.75;
    if (p.cat === 'aretes') { box = new THREE.Box3().setFromCenterAndSize(A.earL.clone().add(new THREE.Vector3(0.003, -0.012, 0)), new THREE.Vector3(0.035, 0.035, 0.035)); dir = new THREE.Vector3(1, 0.1, 0.25); }
    if (p.cat === 'pulseras') dir = new THREE.Vector3(0.35, 0.8, 0.6);
    if (p.cat === 'anillos') { dir = new THREE.Vector3(1, 0.5, 0.5); }
    if (p.cat === 'collares') {
      if (completo) {  // collar entero, visto desde arriba-frente como sobre una mesa
        const fp = (p.tipo === 'collarGota' ? A.largo : p.tipo === 'choker' ? A.choker : A.collar);
        box = new THREE.Box3().setFromPoints(fp); box.min.y -= p.tipo === 'collarLuna' || p.tipo === 'collarGota' ? 0.03 : 0.01;
        dir = new THREE.Vector3(0, 0.75, 1); k = 1.6;
      }
      else { dir = new THREE.Vector3(0, 0.25, 1); const fp = (p.tipo === 'collarGota' ? A.largo : p.tipo === 'choker' ? A.choker : A.collar); const f = fp.reduce((b, q) => (q.z > b.z ? q : b), fp[0]); box = new THREE.Box3().setFromCenterAndSize(f.clone().add(new THREE.Vector3(0, 0.02, -0.02)), new THREE.Vector3(0.08, 0.08, 0.08)); }
    }
    const c = box.getCenter(new THREE.Vector3()); const s = box.getSize(new THREE.Vector3()).length();
    c2.position.copy(c).addScaledVector(dir.normalize(), s * k); c2.lookAt(c);
    r2.render(sc, c2); const url = r2.domElement.toDataURL('image/png');
    sc.remove(grupo);
    return url;
  };
  foto.cerrar = () => { r2.dispose(); r2.forceContextLoss(); };
  return foto;
}
// las fotos de producto ya vienen hechas en assets/fotos (se generan con ?exportar)
const thumbs = Object.fromEntries(PRODUCTOS.map(p => [p.id, `assets/fotos/${p.id}.webp`]));
if (new URLSearchParams(location.search).has('exportar')) {
  const chica = crearFotografo(220), grande = crearFotografo(420), out = {};
  for (const p of PRODUCTOS) { out[p.id] = chica(p); for (const m of p.metales) out[`${p.id}_${m}`] = grande(p, m, undefined, true); }
  chica.cerrar(); grande.cerrar(); window.__fotos = out;
}

// ---------------- UI: historia ----------------
const capsEl = $$('.cap[data-cap]');
capsEl.forEach(el => {
  const p = P[el.dataset.prod]; if (!p) return;
  $('.c-nombre', el).textContent = p.nombre; $('.c-frase', el).textContent = p.frase; $('.c-precio', el).textContent = fmt(p.precio);
  const mt = $('.metales', el);
  if (mt) {
    mt.innerHTML = p.metales.map((m, i) => `<button class="metal ${m} ${i ? '' : 'on'}" data-m="${m}" aria-label="${m === 'rosa' ? 'Oro rosa' : 'Plata'}"><i></i>${m === 'rosa' ? 'Oro rosa' : 'Plata'}</button>`).join('');
    mt.addEventListener('click', e => {
      const b = e.target.closest('.metal'); if (!b) return;
      $$('.metal', mt).forEach(x => x.classList.toggle('on', x === b));
      metalHist[p.id] = b.dataset.m; ponerProducto(p.id, b.dataset.m);
    });
  }
  $('.c-quiero', el)?.addEventListener('click', () => abrirResumen([{ ...p, metal: metalHist[p.id] || p.metales[0] }]));
  $('.c-probar', el)?.addEventListener('click', () => irProbador(p.cat));
});

const historia = $('#historia');
ScrollTrigger.create({
  trigger: historia, start: 'top top', end: 'bottom bottom', scrub: 0.9,
  onUpdate: s => { kScroll = s.progress * (CAPS.length - 1); },
});
capsEl.forEach((el, i) => {
  ScrollTrigger.create({ trigger: el, start: 'top 55%', end: 'bottom 55%', onToggle: s => s.isActive && modo === 'historia' && aplicarCap(i) });
  const inner = $('.c-card', el);
  if (inner) gsap.fromTo(inner, { y: 40, opacity: 0, filter: 'blur(8px)' }, { y: 0, opacity: 1, filter: 'blur(0px)', ease: 'power2.out', scrollTrigger: { trigger: el, start: 'top 75%', end: 'top 30%', scrub: 0.6 } });
});
// la portada se desvanece al bajar
gsap.to('.hero-txt', { opacity: 0, y: -40, filter: 'blur(6px)', scrollTrigger: { trigger: '#portada', start: 'top top', end: '45% top', scrub: true } });
gsap.to('.pista', { opacity: 0, scrollTrigger: { trigger: '#portada', start: '5% top', end: '20% top', scrub: true } });

// palabra rotativa
(() => {
  const ws = ['tu collar', 'tus aretes', 'tu pulsera', 'tu anillo', 'tu bolso', 'tu estilo'];
  let i = 0; const el = $('#rota');
  setInterval(() => {
    i = (i + 1) % ws.length;
    gsap.to(el, { opacity: 0, y: -12, filter: 'blur(6px)', duration: 0.35, onComplete: () => { el.textContent = ws[i]; gsap.fromTo(el, { opacity: 0, y: 12, filter: 'blur(6px)' }, { opacity: 1, y: 0, filter: 'blur(0px)', duration: 0.45 }); } });
  }, 2200);
})();

// ---------------- juego: descubre tu brillo ----------------
const quiz = $('#quiz');
let qi = 0, tags = {};
function pintarProg() { $('.q-prog', quiz).innerHTML = QUIZ.map((_, i) => `<i class="${i < qi || (qi >= QUIZ.length) ? 'on' : ''}"></i>`).join(''); }
function quizIntro() {
  const body = $('.q-body', quiz); body.className = 'q-body q-intro'; qi = 0; tags = {}; pintarProg();
  body.innerHTML = `<div class="q-gemas">${['argollas', 'luna', 'tennis'].map(id => `<img src="${thumbs[id]}" alt="">`).join('')}</div>
    <p class="q-kicker">Un juego de 20 segundos</p><h3>Descubre tu brillo</h3>
    <p>Responde 3 preguntas y te armamos el look que va contigo, puesto en el maniquí.</p>
    <button class="btn rosa" id="q-empezar">Empezar ✦</button><small>Sin registros · sin datos personales</small>`;
  gsap.from($$('.q-gemas img', body), { y: 30, opacity: 0, scale: 0.6, stagger: 0.08, duration: 0.6, ease: 'back.out(1.6)' });
  $('#q-empezar').onclick = () => quizPaso();
}
function quizPaso() {
  const body = $('.q-body', quiz); body.className = 'q-body'; pintarProg();
  if (qi >= QUIZ.length) {
    body.className = 'q-body q-resul';
    const est = ['minimal', 'romantico', 'brillo'].sort((a, b) => (tags[b] || 0) - (tags[a] || 0))[0];
    const metal = tags.rosa ? 'rosa' : 'plata';
    const look = LOOKS[est]; let ids = [...look.ids];
    if (tags.perla && !ids.includes('perlas') && !ids.includes('perlagota')) ids = ids.map(id => P[id].cat === 'collares' ? 'perlas' : id);
    const total = ids.reduce((s, id) => s + P[id].precio, 0);
    body.innerHTML = `<p class="q-kicker">Tu brillo es</p><h3 class="q-res">${look.nombre}</h3><p class="q-frase">${look.frase || ''}</p>
      <div class="q-thumbs">${ids.map(id => `<figure><img src="${thumbs[id]}" alt=""><figcaption>${P[id].nombre}<b>${fmt(P[id].precio)}</b></figcaption></figure>`).join('')}</div>
      <p class="q-total"><s>${fmt(total)}</s> <b>${fmt(Math.round(total * 0.9 / 100) * 100)}</b> <span>llevando el look completo (−10%)</span></p>
      <div class="q-acc"><button class="btn rosa" id="q-ver">Verlo puesto ✦</button><button class="btn linea" id="q-otra">Jugar otra vez</button></div>`;
    gsap.from($$('.q-thumbs figure', body), { y: 24, opacity: 0, stagger: 0.07, duration: 0.5, ease: 'back.out(1.5)' });
    lookProbador = Object.fromEntries(ids.map(id => [P[id].cat, { id, metal: P[id].metales.includes(metal) ? metal : P[id].metales[0] }]));
    $('#q-ver').onclick = () => { cerrarQuiz(); irProbador(null, true); };
    $('#q-otra').onclick = () => { qi = 0; tags = {}; quizPaso(); };
    confeti();
    return;
  }
  const q = QUIZ[qi];
  body.innerHTML = `<p class="q-kicker">${qi + 1} de ${QUIZ.length}</p><h3>${q.q}</h3>
    <div class="q-ops">${q.ops.map((o, i) => `<button class="q-op" data-i="${i}">
      <span class="q-img" ${o.sw ? `style="background:${o.sw}"` : ''}>${o.img ? `<img src="${thumbs[o.img]}" alt="">` : ''}</span>
      <span class="q-t"><b>${o.t}</b><small>${o.s || ''}</small></span><span class="q-ck">✓</span></button>`).join('')}</div>`;
  gsap.from($('h3', body), { y: 16, opacity: 0, duration: 0.45 });
  gsap.from($$('.q-op', body), { x: 40, opacity: 0, stagger: 0.08, duration: 0.5, ease: 'power3.out' });
  let elegido = false;
  $$('.q-op', body).forEach(b => b.onclick = () => {
    if (elegido) return; elegido = true;
    q.ops[b.dataset.i].tags.forEach(t => tags[t] = (tags[t] || 0) + 1);
    b.classList.add('on');
    gsap.to($$('.q-op:not(.on)', body), { opacity: 0.35, duration: 0.25 });
    qi++; pintarProg();
    setTimeout(() => gsap.to(body, { x: -30, opacity: 0, duration: 0.25, onComplete: () => { gsap.set(body, { x: 0, opacity: 1 }); quizPaso(); } }), 420);
  });
}
function abrirQuiz() { quiz.classList.add('on'); quizIntro(); }
function cerrarQuiz() { quiz.classList.remove('on'); }
$$('[data-quiz]').forEach(b => b.onclick = abrirQuiz);
$('.q-x').onclick = cerrarQuiz;
function confeti() {
  const box = $('.q-conf', quiz); box.innerHTML = '';
  for (let i = 0; i < 26; i++) {
    const s = document.createElement('i'); box.appendChild(s);
    gsap.fromTo(s, { x: 0, y: 0, opacity: 1, scale: 0.4 + Math.random() }, { x: (Math.random() - .5) * 320, y: -60 - Math.random() * 220, rotation: Math.random() * 360, opacity: 0, duration: 1.4 + Math.random(), ease: 'power2.out' });
  }
}

// ---------------- probador ----------------
const prob = $('#probador');
let catSel = 'collares', tab = 'joyas', modoToque = 'ver'; // 'ver' (por defecto) | 'armar'
function irProbador(cat, conLook) {
  if (cat) catSel = cat;
  if (conLook && lookProbador) pendienteLook = true;
  scrollTo({ top: prob.offsetTop, behavior: 'smooth' });
  if (modo === 'probador' && pendienteLook) entrarProbador();
}
let pendienteLook = false, pendienteModelo = false;
// la primera vez en el probador: "toca una joya" y "arrastra para girarla"
function mostrarGuia() {
  if (localStorage.getItem('guia_ok')) return;
  prob.classList.add('guia');
  const fin = () => { prob.classList.remove('guia'); localStorage.setItem('guia_ok', '1'); canvas.removeEventListener('pointerdown', fin); clearTimeout(t); };
  const t = setTimeout(() => prob.classList.remove('guia'), 4500);
  canvas.addEventListener('pointerdown', fin); $('#rail').addEventListener('click', fin, { once: true });
}
$$('[data-crear]').forEach(b => b.onclick = () => { pendienteModelo = true; irProbador(); if (modo === 'probador') { pendienteModelo = false; abrirTab('modelo'); } });
function entrarProbador() {
  modo = 'probador'; document.body.classList.add('modo-probador');
  if (pendienteLook || (lookProbador && !Object.keys(puestos).length)) {
    ponerLook([]); for (const [, v] of Object.entries(lookProbador)) ponerProducto(v.id, v.metal, v.color, { efecto: true });
    pendienteLook = false;
  }
  controls.enabled = true;
  ponerPose(S.pose || 'natural', 1.1);
  mostrarGuia();
  if (pendienteModelo) { pendienteModelo = false; abrirTab('modelo'); }
  else if (S.real) transformar(true);
  pintarCats(); pintarProductos();
  irVista(CATEGORIAS.find(c => c.id === catSel)?.vista === 'bolso' && !puestos.bolsos ? 'cuerpo' : 'cuerpo', 1.1);
}
function salirProbador() {
  modo = 'historia'; document.body.classList.remove('modo-probador'); controls.enabled = false;
  transformar(false, false);
  ponerPose('reposo', 0.6);
  lookProbador = Object.fromEntries(Object.entries(puestos).map(([c, p]) => [c, { id: p.id, metal: p.metal, color: p.color }]));
  capActual = -1;
}
ScrollTrigger.create({ trigger: prob, start: 'top 40%', onEnter: entrarProbador, onLeaveBack: salirProbador });

let vistaTween = null, vistaActual = 'cuerpo';
function irVista(nombre, dur = 0.9) {
  const v = vistas()[nombre]; if (!v) return;
  vistaActual = nombre;
  $$('.vbtn').forEach(b => b.classList.toggle('on', b.dataset.v === nombre));
  const from = { t: controls.target.clone(), d: camera.position.distanceTo(controls.target), az: 0, el: 0 };
  const off = camera.position.clone().sub(controls.target);
  from.az = Math.atan2(off.x, off.z); from.el = Math.asin(THREE.MathUtils.clamp(off.y / from.d, -1, 1));
  const o = { f: 0 };
  vistaTween?.kill();
  controls.enabled = false;
  vistaTween = gsap.to(o, { f: 1, duration: dur, ease: 'power3.inOut', onUpdate: () => {
    // el destino se recalcula: si la modelo está cambiando de pose, la cámara la sigue
    const c = lerpVista(from, vistas()[nombre] || v, o.f); controls.target.copy(c.t); camera.position.copy(camPos(c)); camera.lookAt(c.t);
  }, onComplete: () => { controls.enabled = modo === 'probador'; } });
}
$$('.vbtn').forEach(b => b.onclick = () => {
  if (b.dataset.v === 'girar') { girando = !girando; b.classList.toggle('on', girando); return; }
  girando = false; $('.vbtn[data-v=girar]').classList.remove('on'); irVista(b.dataset.v);
});
let girando = false;

function pintarCats() {
  $('#cats').innerHTML = CATEGORIAS.map(c => `<button class="chip ${c.id === catSel ? 'on' : ''}" data-c="${c.id}">${c.nombre}${puestos[c.id] ? '<i class="dot"></i>' : ''}</button>`).join('');
}
function pintarProductos() {
  const lista = PRODUCTOS.filter(p => p.cat === catSel);
  $('#rail').innerHTML = lista.map(p => {
    const on = puestos[p.cat]?.id === p.id;
    return `<button class="card ${on ? 'on' : ''}" data-id="${p.id}"><span class="ph"><img src="${thumbs[p.id]}" alt=""></span><b>${p.nombre}</b><em>${fmt(p.precio)}</em><span class="chk">${on ? 'Puesto ✓' : 'Probar'}</span></button>`;
  }).join('');
  const sel = puestos[catSel] ? P[puestos[catSel].id] : null;
  const det = $('#detalle');
  if (sel) {
    const pu = puestos[catSel];
    det.innerHTML = `<div class="d-txt"><b>${sel.nombre}</b><span>${sel.frase}</span></div>
      <div class="d-ops">${sel.metales.map(m => `<button class="metal ${m} ${pu.metal === m ? 'on' : ''}" data-m="${m}"><i></i>${m === 'rosa' ? 'Oro rosa' : 'Plata'}</button>`).join('')}
      ${sel.colores ? sel.colores.map(c => `<button class="sw ${pu.color === c ? 'on' : ''}" data-col="${c}" style="--c:${c}" aria-label="Color"></button>`).join('') : ''}
      <button class="d-quitar" data-quitar="${sel.id}">Quitar</button></div>`;
    det.classList.add('on');
  } else { det.innerHTML = `<div class="d-txt"><span>Toca una pieza para ponérsela a la modelo.</span></div>`; det.classList.remove('on'); }
}
$('#cats').onclick = e => {
  const b = e.target.closest('.chip'); if (!b) return; catSel = b.dataset.c; pintarCats(); pintarProductos();
  const v = CATEGORIAS.find(c => c.id === catSel).vista; if (puestos[catSel]) irVista(v);
};
$('#rail').onclick = e => {
  const b = e.target.closest('.card'); if (!b) return; const p = P[b.dataset.id];
  if (puestos[p.cat]?.id !== p.id) { ponerProducto(p.id); pintarProductos(); pintarCats(); }
  // modo "ver al tocar": se pliega el panel para lucir la pieza
  if (modoToque === 'ver') plegar(true);
  irVista(CATEGORIAS.find(c => c.id === p.cat).vista);
};
$('#detalle').onclick = e => {
  const m = e.target.closest('.metal'), sw = e.target.closest('.sw'), q = e.target.closest('[data-quitar]');
  const pu = puestos[catSel]; if (!pu) return;
  if (m) ponerProducto(pu.id, m.dataset.m, pu.color, { efecto: true });
  if (sw) ponerProducto(pu.id, pu.metal, sw.dataset.col, { efecto: true });
  if (q) { quitarProducto(q.dataset.quitar); }
  pintarProductos(); pintarCats();
};
// ---------------- vitrina (comprar sin pasar por el maniquí) ----------------
function nombreMetal(m) { return m === 'rosa' ? 'Oro rosa' : 'Plata'; }
const coleccion = $('#coleccion');
let filtro = 'todo', vitrinaLista = false;
const fotos = {}, vMetal = {};
const BOLSA_SVG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M5 8h14l-1 12H6z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/></svg>';
function fotoV(p, m) { return `assets/fotos/${p.id}_${m}.webp`; }
function pintarFiltros() {
  $('#v-filtros').innerHTML = [['todo', 'Todo'], ...CATEGORIAS.map(c => [c.id, c.nombre])].map(([id, n]) => `<button data-f="${id}" class="${filtro === id ? 'on' : ''}">${n}</button>`).join('');
}
function pintarVitrina() {
  vitrinaLista = true;
  const lista = PRODUCTOS.filter(p => filtro === 'todo' || p.cat === filtro);
  $('#v-grid').innerHTML = lista.map(p => {
    const m = vMetal[p.id] || p.metales[0], puesto = puestos[p.cat]?.id === p.id, tag = ETIQUETAS[p.id];
    return `<article class="v-card" data-id="${p.id}">
      <button class="v-foto" data-probar="${p.id}" aria-label="Probar ${p.nombre} en 3D"><img src="${fotoV(p, m)}" alt="${p.nombre}" loading="lazy" decoding="async" width="420" height="420">
        ${tag ? `<span class="v-tag ${tag === 'Nuevo' ? 'nuevo' : ''}">${tag}</span>` : ''}<span class="v-probar">✦ Probar en 3D</span></button>
      <div class="v-info"><b>${p.nombre}</b><span class="v-precio">${fmt(p.precio)}</span>
        <div class="v-metales">${p.metales.map(x => `<button data-m="${x}" class="${x === m ? 'on' : ''}" aria-label="${nombreMetal(x)}"></button>`).join('')}<small>${nombreMetal(m)}</small></div>
        <button class="v-add ${puesto ? 'puesto' : ''}" data-add="${p.id}">${puesto ? '✓ En tu pinta' : BOLSA_SVG + 'Añadir'}</button></div></article>`;
  }).join('');
}
function pintarCombos() {
  $('#v-combos').innerHTML = Object.entries(LOOKS).map(([k, l]) => {
    const tot = l.ids.reduce((s, id) => s + P[id].precio, 0);
    return `<div class="v-combo"><div class="v-combo-fotos">${l.ids.map(id => `<img src="${thumbs[id]}" alt="${P[id].nombre}">`).join('')}</div>
      <div class="v-combo-txt"><div><h3>${l.nombre}</h3><p>${l.ids.length} piezas · ${l.frase}</p></div>
      <div class="v-combo-precio"><s>${fmt(tot)}</s><b>${fmt(descuento(tot))}</b></div></div>
      <div class="v-combo-acc"><button class="btn linea" data-combo-ver="${k}">Verlo puesto</button><button class="btn rosa" data-combo="${k}">Llevar el look</button></div></div>`;
  }).join('');
}
function toast(txt, img) {
  const t = $('#toast'); t.innerHTML = `${img ? `<img src="${img}" alt="">` : ''}<span>${txt}</span>`;
  t.classList.add('on'); clearTimeout(t._t); t._t = setTimeout(() => t.classList.remove('on'), 2200);
}
function actualizarVitrina() {
  if (!vitrinaLista) return;
  const l = lookActual(), n = l.length, sub = l.reduce((s, p) => s + p.precio, 0), tot = n >= 3 ? descuento(sub) : sub;
  $('#v-barra').style.width = Math.min(100, n / 3 * 100) + '%';
  $('#v-promo-est').textContent = n >= 3 ? '¡Listo! Ya tienes el 10% menos ✦' : `Te falta${3 - n > 1 ? 'n' : ''} ${3 - n} pieza${3 - n > 1 ? 's' : ''}`;
  $('#v-pedido').classList.toggle('lleno', n > 0);
  $('#v-pedido-n').textContent = n;
  $('#v-pedido-total').textContent = fmt(tot);
  $('#v-pedido-desc').textContent = n >= 3 ? `Ahorras ${fmt(sub - tot)} · Ver detalle ›` : `Tu pinta · ${n} pieza${n > 1 ? 's' : ''} · Ver detalle ›`;
  pintarVitrina();
}
$('#v-filtros').onclick = e => { const b = e.target.closest('[data-f]'); if (!b) return; filtro = b.dataset.f; pintarFiltros(); pintarVitrina();
  const y = $('#v-grid').getBoundingClientRect().top + scrollY - $('#v-filtros').offsetHeight - $('.top').offsetHeight - 6;
  if (scrollY > y) scrollTo({ top: y, behavior: 'smooth' });
};
$('#v-grid').onclick = e => {
  const card = e.target.closest('.v-card'); if (!card) return; const p = P[card.dataset.id];
  const mb = e.target.closest('[data-m]'), add = e.target.closest('[data-add]'), probar = e.target.closest('[data-probar]');
  const m = vMetal[p.id] || p.metales[0];
  if (mb) {
    vMetal[p.id] = mb.dataset.m;
    if (puestos[p.cat]?.id === p.id) ponerProducto(p.id, mb.dataset.m, puestos[p.cat].color, { efecto: false }); else pintarVitrina();
  } else if (add) {
    if (puestos[p.cat]?.id === p.id) { abrirResumen(); return; }
    const antes = puestos[p.cat] ? P[puestos[p.cat].id].nombre : null;
    ponerProducto(p.id, m, undefined, { efecto: false });
    toast(antes ? `Cambiaste ${antes} por <b>${p.nombre}</b>` : `<b>${p.nombre}</b> está en tu pinta`, thumbs[p.id]);
    gsap.fromTo('#bolsa, #v-pedido .look-bolsa', { scale: 1 }, { scale: 1.25, duration: 0.18, yoyo: true, repeat: 1 });
  } else if (probar) {
    if (puestos[p.cat]?.id !== p.id) ponerProducto(p.id, m, undefined, { efecto: true });
    catSel = p.cat; abrirTab('joyas'); pintarCats(); pintarProductos();
    scrollTo({ top: prob.offsetTop, behavior: 'smooth' });
    setTimeout(() => { plegar(true); irVista(CATEGORIAS.find(c => c.id === p.cat).vista, 1.1); }, 700);
  }
};
$('#v-combos').onclick = e => {
  const ver = e.target.closest('[data-combo-ver]'), lleva = e.target.closest('[data-combo]');
  const k = (ver || lleva)?.dataset.comboVer || (ver || lleva)?.dataset.combo; if (!k) return;
  const ids = LOOKS[k].ids;
  if (lleva) { ponerLook(ids); abrirResumen(); }
  else { ponerLook(ids); scrollTo({ top: prob.offsetTop, behavior: 'smooth' }); setTimeout(() => { plegar(true); irVista('cuerpo', 1.1); }, 700); }
};
$('#v-pedido-ver').onclick = () => abrirResumen();
$('#v-pedido-pedir').onclick = () => abrirResumen();
ScrollTrigger.create({ trigger: coleccion, start: 'top 60%', end: 'bottom top', toggleClass: { targets: document.body, className: 'en-tienda' } });


onLookCambio = () => {
  const l = lookActual(); const total = l.reduce((s, p) => s + p.precio, 0);
  const n = l.length;
  $('#look-n').textContent = n ? `Tu pinta · ${n} pieza${n > 1 ? 's' : ''}` : 'Tu pinta está vacía';
  $('#look-total').textContent = n ? fmt(n >= 3 ? descuento(total) : total) : 'Toca una joya';
  $('#look-desc').textContent = !n ? '' : n >= 3 ? `Ahorras ${fmt(total - descuento(total))} · Ver detalle ›` : 'Ver detalle ›';
  $('#look-cuenta').textContent = n;
  $('#look-pedir').disabled = !n;
  $('#bolsa-n').textContent = n;
  if ($('#resumen').classList.contains('on') && resumenDeLook) pintarResumen();
  actualizarVitrina();
  if (modo === 'probador') { S.look = Object.fromEntries(Object.entries(puestos).map(([c, p]) => [c, { id: p.id, metal: p.metal, color: p.color }])); guardar(); }
};
onLookCambio();
// ---------------- resumen del pedido ----------------
function descuento(t) { return Math.round(t * 0.9 / 100) * 100; }
let resumenItems = [], resumenDeLook = true;
function pintarResumen() {
  const items = resumenDeLook ? lookActual() : resumenItems;
  resumenItems = items;
  const n = items.length, sub = items.reduce((s, p) => s + p.precio, 0), tot = n >= 3 ? descuento(sub) : sub;
  $('#r-lista').innerHTML = n ? items.map(p => `<li class="r-item"><img src="${thumbs[p.id]}" alt="">
      <div class="r-info"><b>${p.nombre}</b><span>${nombreMetal(p.metal)}${p.color ? ` · <i style="--c:${p.color}"></i>` : ''}</span></div>
      <span class="r-precio">${fmt(p.precio)}</span>${resumenDeLook ? `<button class="r-quitar" data-quitar="${p.id}" aria-label="Quitar ${p.nombre}">×</button>` : ''}</li>`).join('')
    : `<li class="r-vacio">Aún no tienes piezas. Toca una joya para ponérsela.</li>`;
  $('#r-cuentas').innerHTML = !n ? '' : `
    ${n >= 3 ? `<div class="r-fila"><span>Subtotal</span><span>${fmt(sub)}</span></div><div class="r-fila desc"><span>Look completo −10%</span><span>−${fmt(sub - tot)}</span></div>` : ''}
    <div class="r-fila total"><span>Total</span><b>${fmt(tot)}</b></div>
    ${n > 0 && n < 3 && resumenDeLook ? `<p class="r-pista">✦ Suma ${3 - n} pieza${3 - n > 1 ? 's' : ''} más y te llevas el look con 10% menos</p>` : ''}`;
  $('#r-enviar').disabled = !n;
}
function abrirResumen(items) {
  resumenDeLook = !items; resumenItems = items || [];
  pintarResumen(); $('#resumen').classList.add('on');
}
$('#resumen').addEventListener('click', e => {
  if (e.target.closest('[data-cerrar]')) { $('#resumen').classList.remove('on'); return; }
  const q = e.target.closest('[data-quitar]'); if (q) { quitarProducto(q.dataset.quitar); pintarProductos(); pintarCats(); }
});
$('#r-enviar').onclick = () => whatsapp(resumenItems);
$('#look-pedir').onclick = () => abrirResumen();
$('#look-ver').onclick = () => abrirResumen();

function whatsapp(items) {
  if (!items.length) return;
  const sub = items.reduce((s, p) => s + p.precio, 0), tot = items.length >= 3 ? descuento(sub) : sub;
  const lines = items.map(p => `• ${p.nombre} (${nombreMetal(p.metal).toLowerCase()}) – ${fmt(p.precio)}`);
  const msg = `¡Hola! Me probé este look en la página y lo quiero 💖\n\n${lines.join('\n')}\n\n${items.length >= 3 ? `Subtotal: ${fmt(sub)}\nLook completo −10%\n` : ''}Total: ${fmt(tot)}`;
  window.open(`https://wa.me/${MARCA.whatsapp}?text=${encodeURIComponent(msg)}`, '_blank');
}

// tabs probador
function abrirTab(t) {
  tab = t; $$('.tab').forEach(x => x.classList.toggle('on', x.dataset.t === t));
  $('#panel-joyas').hidden = tab !== 'joyas'; $('#panel-modelo').hidden = tab !== 'modelo'; $('#panel-poses').hidden = tab !== 'poses';
  prob.classList.toggle('en-joyas', tab === 'joyas');
  plegar(false); $('.modo-sel').hidden = tab === 'modelo';
  if (tab === 'modelo') {
    // al entrar a crear su modelo, el maniquí cobra vida
    if (esManiqui) { S.real = true; guardar(); transformar(true); }
    irVista('cuerpo');
  }
}
$$('.tab').forEach(b => b.onclick = () => abrirTab(b.dataset.t));
prob.classList.add('en-joyas');

// poses de foto
const POSES_UI = [
  ['natural', 'Relajada', 'Todo el look'],
  ['espejo', 'Selfie al espejo', 'Anillo, pulsera y bolso'],
  ['saludo', 'Dando la mano', 'Anillo y pulsera'],
  ['rostro', 'Mano al rostro', 'Aretes y anillo'],
  ['cintura', 'Mano en la cintura', 'Bolso y pulsera'],
  ['collar', 'Tocando el collar', 'Collar y anillo'],
];
const VISTA_POSE = { natural: 'cuerpo', espejo: 'cuerpo', saludo: 'pose34', rostro: 'busto', cintura: 'cuerpo', collar: 'busto' };
if (!POSES_UI.some(([id]) => id === S.pose)) S.pose = 'natural';
function pintarPoses() {
  $('#poses').innerHTML = POSES_UI.map(([id, n, s]) => `<button class="pose ${S.pose === id ? 'on' : ''}" data-pose="${id}"><img src="assets/poses/${id}.webp" alt="" loading="lazy" width="300" height="400"><b>${n}</b><small>Luce: ${s}</small></button>`).join('');
}
pintarPoses();
$('#poses').onclick = e => {
  const b = e.target.closest('[data-pose]'); if (!b) return;
  S.pose = b.dataset.pose; guardar(); pintarPoses();
  ponerPose(S.pose);
  if (modoToque === 'ver') plegar(true);
  girando = false; $('.vbtn[data-v=girar]')?.classList.remove('on');
  irVista(VISTA_POSE[S.pose], 1.1);
};

// panel "tu modelo"
function pintarModelo() {
  const sw = (arr, cur, attr, lbl) => arr.map(([n, c]) => `<button class="sw ${cur === (attr === 'piel' ? n : c) ? 'on' : ''}" data-${attr}="${attr === 'piel' ? n : c}" style="--c:${c}" aria-label="${lbl || n}" title="${n}"></button>`).join('');
  $('#m-piel').innerHTML = sw(PIELES, S.piel, 'piel');
  $('#m-pelo').innerHTML = sw(PELOS, S.pelo, 'pelo');
  $('#m-ojos').innerHTML = OJOS.map(([n, c, id]) => `<button class="sw ${S.ojos === id ? 'on' : ''}" data-ojos="${id}" style="--c:${c}" aria-label="Ojos ${n}" title="${n}"></button>`).join('');
  $('#m-vestido').innerHTML = sw(VESTIDOS, S.vestido, 'vestido');
  $('#m-peinado').innerHTML = PEINADOS.map(([id, n]) => `<button class="chip ${S.peinado === id ? 'on' : ''}" data-peinado="${id}">${n}</button>`).join('');
  $('#m-cuerpo').innerHTML = CUERPOS.map(([id, n]) => `<button class="chip ${S.cuerpo === id ? 'on' : ''}" data-cuerpo="${id}">${n}</button>`).join('');
  $('#m-estatura').value = S.estatura;
}
pintarModelo();
let rebuildPend = false;
function tweenCuerpo() {
  const target = pesosCuerpo();
  gsap.to(W, { ...target, duration: 0.7, ease: 'power2.inOut', onUpdate: () => { aplicarMorphs(); rebuildPend = true; }, onComplete: () => { aplicarMorphs(); mezclarAnclas(); reconstruirTodo(); } });
}
$('#panel-modelo').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  const d = b.dataset;
  if (d.modoM) { S.real = d.modoM === 'real'; guardar(); transformar(S.real); irVista('cuerpo'); return; }
  if (esManiqui) { S.real = true; transformar(true); }
  if (d.piel) S.piel = d.piel;
  if (d.pelo) S.pelo = d.pelo;
  if (d.vestido) S.vestido = d.vestido;
  if (d.peinado) { S.peinado = d.peinado; irVista('rostro'); }
  if (d.ojos) { S.ojos = d.ojos; irVista('rostro'); }
  if (d.pelo) irVista('rostro');
  if (d.piel || d.vestido) irVista('cuerpo');
  if (d.cuerpo) irVista('cuerpo');
  if (d.cuerpo) { S.cuerpo = d.cuerpo; tweenCuerpo(); }
  aplicarApariencia(); pintarModelo(); guardar();
  const t = $('#guardado'); t.classList.add('on'); clearTimeout(t._t); t._t = setTimeout(() => t.classList.remove('on'), 1400);
});
$('#m-estatura').addEventListener('input', e => { S.estatura = +e.target.value; tweenCuerpo(); guardar(); if (vistaActual !== 'cuerpo') irVista('cuerpo'); });
function plegar(min) {
  $('.hoja').classList.toggle('min', min);
  prob.classList.toggle('panel-abierto', !min);
  $('#plegar span').textContent = min ? 'Mostrar panel' : 'Ocultar';
  $('#plegar').setAttribute('aria-label', min ? 'Mostrar panel' : 'Minimizar panel');
}
$('#plegar').onclick = () => plegar(!$('.hoja').classList.contains('min'));
function pintarModoToque() { $$('.modo-sel button').forEach(b => b.classList.toggle('on', b.dataset.modo === modoToque)); }
$('.modo-sel').onclick = e => { const b = e.target.closest('button'); if (!b) return; modoToque = b.dataset.modo; pintarModoToque(); };
pintarModoToque();
$('#hero-tag-img').src = thumbs.luna;
$('#hero-tag').onclick = () => scrollTo({ top: $$('.cap')[1].offsetTop, behavior: 'smooth' });

// botones generales
$$('[data-ir=probador]').forEach(b => b.onclick = e => { e.preventDefault(); irProbador(); });
$('#subir').onclick = () => scrollTo({ top: 0, behavior: 'smooth' });
$('#bolsa').onclick = () => abrirResumen();
$$('[data-ir=tienda]').forEach(b => b.onclick = e => { e.preventDefault(); scrollTo({ top: coleccion.offsetTop, behavior: 'smooth' }); });
plegar(false);
pintarFiltros(); pintarCombos(); pintarVitrina(); actualizarVitrina();

// ---------------- loop ----------------
function resize() {
  const w = innerWidth, h = innerHeight;
  renderer.setSize(w, h, false); camera.aspect = w / h;
  camera.updateProjectionMatrix();
}
addEventListener('resize', resize); resize();

const par = { x: 0, y: 0, tx: 0, ty: 0 };
addEventListener('pointermove', e => { if (modo !== 'historia') return; par.tx = e.clientX / innerWidth - 0.5; par.ty = e.clientY / innerHeight - 0.5; }, { passive: true });
addEventListener('deviceorientation', e => { if (modo !== 'historia' || e.gamma == null) return; par.tx = THREE.MathUtils.clamp(e.gamma / 40, -0.5, 0.5); }, { passive: true });

// área libre de la pantalla (lo que no tapan paneles ni tarjetas)
function areaLibre() {
  const w = innerWidth, h = innerHeight;
  let x0 = 0, x1 = w, y0 = movil() ? 70 : 80, y1 = h;
  if (modo === 'probador') {
    const r = $('.hoja').getBoundingClientRect();
    if (movil()) { y0 = $('.p-top').getBoundingClientRect().bottom + 6; y1 = r.top + 30; }
    else { x1 = r.left - 70; x0 = 90; }
  } else {
    const k = kScroll; const i = Math.round(k);
    if (i === 0 || k < 0.5) {
      if (movil()) y1 = Math.min(h, $('.hero-txt h1').getBoundingClientRect().top + 40);
      else x0 = $('.hero-txt').getBoundingClientRect().right - 40;
    }
    else {
      const card = $$('.cap')[Math.min(i, CAPS.length - 1)]?.querySelector('.c-card');
      if (card) { if (movil()) y1 = h - card.offsetHeight - 22; else x0 = card.getBoundingClientRect().right + 10; }
    }
  }
  return { x0, x1, y0, y1, w, h };
}
function encuadre() {
  const a = areaLibre();
  const cx = (a.x0 + a.x1) / 2, cy = (a.y0 + a.y1) / 2;
  const cuerpoEntero = modo === 'probador' ? ['cuerpo', 'perfil', 'espalda', 'bolso', 'pose34'].includes(vistaActual) : kScroll > CAPS.length - 1.6;
  const z = cuerpoEntero ? Math.min((a.y1 - a.y0) / a.h, 1) * 1.1 : 1;
  cam.ox += (a.w / 2 - cx - cam.ox) * 0.1; cam.oy += (a.h / 2 - cy - cam.oy) * 0.1;
  cam.z = (cam.z || 1) + (Math.min(1, z) - (cam.z || 1)) * 0.1;
  camera.zoom = cam.z; camera.setViewOffset(a.w, a.h, cam.ox, cam.oy, a.w, a.h);
  par.x += (par.tx - par.x) * 0.05; par.y += (par.ty - par.y) * 0.05;
}

const clock = new THREE.Clock();
let last = 0;
function loop() {
  const dt = Math.min(clock.getDelta(), 0.05), t = clock.elapsedTime;
  if (rebuildPend && t - last > 0.12) { mezclarAnclas(); reconstruirTodo(); rebuildPend = false; last = t; }
  const V = vistas();
  if (modo === 'historia') {
    const k = kScroll; const i = Math.min(Math.floor(k), CAPS.length - 2); let f = k - i;
    f = f * f * (3 - 2 * f);
    const c = lerpVista(V[CAPS[i].v], V[CAPS[i + 1].v], f);
    // vida sutil: leve balanceo y paralaje con el dedo/ratón (sin girar en su sitio)
    c.az += Math.sin(t * 0.35) * 0.035 + par.x * 0.08;
    c.el += par.y * 0.03;
    camera.position.copy(camPos(c)); camera.lookAt(c.t); controls.target.copy(c.t);
  } else {
    if (girando) { const off = camera.position.clone().sub(controls.target); off.applyAxisAngle(new THREE.Vector3(0, 1, 0), dt * 0.5); camera.position.copy(controls.target).add(off); }
    if (controls.enabled) controls.update();
  }
  encuadre();
  // destellos
  const now = performance.now();
  for (let j = brillos.length - 1; j >= 0; j--) {
    const b = brillos[j];
    if (b.burst) {
      const a = (now - b.t0) / 900; if (a > 1) { b.sprite.removeFromParent(); b.sprite.material.dispose(); brillos.splice(j, 1); continue; }
      b.sprite.scale.setScalar(b.base * Math.sin(a * Math.PI)); b.sprite.material.opacity = 1 - a; b.sprite.material.rotation = a * 2;
    } else {
      const s = Math.pow(Math.max(0, Math.sin(t * b.sp + b.ph)), 10);
      b.sprite.scale.setScalar(b.base * (0.05 + s)); b.sprite.material.rotation = t * 0.3 + b.ph;
    }
  }
  // respiración sutil
  if (meshes.body) root.scale.y = 1 + Math.sin(t * 1.4) * 0.0016;
  // con la vitrina cubriendo la pantalla no hace falta dibujar el 3D
  if (coleccion.getBoundingClientRect().top > 0) renderer.render(scene, camera);
  requestAnimationFrame(loop);
}
// los materiales se compilan en paralelo, sin congelar la pantalla de carga
progresoCarga(0.93);
await renderer.compileAsync(scene, camera).catch(() => {});
loop();

// fin de carga
progresoCarga(1); clearInterval(fraseT);
document.body.classList.add('listo');
gsap.to('#carga', { opacity: 0, duration: 0.7, delay: 0.15, onComplete: () => $('#carga').remove() });
// con la página ya visible, se adelantan en segundo plano las texturas de la modelo real
const enReposo = window.requestIdleCallback || (f => setTimeout(f, 1));
setTimeout(() => enReposo(() => [URL_TEX.piel(), URL_TEX.ojo(), URL_TEX.pelo(S.peinado), URL_TEX.cejas, URL_TEX.pestanas, URL_TEX.zapato].forEach(TP)), 5000);
gsap.from('.hero-txt > *', { y: 24, opacity: 0, filter: 'blur(8px)', stagger: 0.12, duration: 0.9, delay: 0.35, ease: 'power2.out' });
aplicarCap(0);
ScrollTrigger.refresh();

if (DEBUG) window.__a = { W, aplicarMorphs, mezclarAnclas, ponerPose, POSE, H, CEL, ponerCelular, celular, S, puestos, vistas, irVista, ponerProducto, ponerLook, camera, controls, get k() { return kScroll; }, A: () => A, renderer, scene, W };
