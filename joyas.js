// Joyería y bolsos procedurales. Todo se arma en coordenadas de mundo a partir de las anclas del cuerpo.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const X = V(1, 0, 0), Y = V(0, 1, 0), Z = V(0, 0, 1);

// ---------- materiales ----------
const METAL = {
  plata: { color: '#f4f5f8', roughness: 0.2 },
  rosa: { color: '#f5c0ad', roughness: 0.22 },
};
const cache = {};
export function mats(metal = 'plata') {
  const k = 'm_' + metal;
  if (!cache[k]) {
    const m = METAL[metal] || METAL.plata;
    cache[k] = new THREE.MeshPhysicalMaterial({ color: m.color, metalness: 1, roughness: m.roughness, envMapIntensity: 2.4, clearcoat: 0.6, clearcoatRoughness: 0.08 });
  }
  return cache[k];
}
function gemMat(color = '#ffffff') {
  const k = 'g_' + color;
  if (!cache[k]) cache[k] = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(color).multiplyScalar(0.55), metalness: 0.15, roughness: 0.0, ior: 2.4, envMapIntensity: 4.5, specularColor: '#ffffff', iridescence: 0.55, iridescenceIOR: 1.8,
    clearcoat: 1, clearcoatRoughness: 0, flatShading: true, specularIntensity: 1, transparent: true, opacity: 0.96,
  });
  return cache[k];
}
function pearlMat(color = '#f7f0ea') {
  const k = 'p_' + color;
  if (!cache[k]) cache[k] = new THREE.MeshPhysicalMaterial({
    color, roughness: 0.2, metalness: 0.05, sheen: 1, sheenColor: '#ffe6ef', sheenRoughness: 0.4,
    iridescence: 0.9, iridescenceIOR: 1.55, iridescenceThicknessRange: [200, 600], clearcoat: 1, clearcoatRoughness: 0.12, envMapIntensity: 1.4,
  });
  return cache[k];
}
function quartzMat() {
  if (!cache.q) cache.q = new THREE.MeshPhysicalMaterial({
    color: '#f5b5c8', roughness: 0.12, transmission: 0, metalness: 0, clearcoat: 1, sheen: 0.5, sheenColor: '#ffd1de',
    envMapIntensity: 1.6, transparent: true, opacity: 0.93,
  });
  return cache.q;
}
let quiltTex = null;
function quilting() {
  if (quiltTex) return quiltTex;
  const c = document.createElement('canvas'); c.width = c.height = 256;
  const g = c.getContext('2d');
  g.fillStyle = 'rgb(128,128,255)'; g.fillRect(0, 0, 256, 256);
  // costuras en rombo: normal hacia dentro en las líneas
  g.lineWidth = 7;
  for (let i = -256; i < 512; i += 64) {
    g.strokeStyle = 'rgb(100,100,255)'; g.beginPath(); g.moveTo(i, 0); g.lineTo(i + 256, 256); g.stroke();
    g.strokeStyle = 'rgb(156,100,255)'; g.beginPath(); g.moveTo(i + 256, 0); g.lineTo(i, 256); g.stroke();
  }
  quiltTex = new THREE.CanvasTexture(c);
  quiltTex.wrapS = quiltTex.wrapT = THREE.RepeatWrapping; quiltTex.repeat.set(2, 2);
  return quiltTex;
}
function leatherMat(color, quilted) {
  const k = 'l_' + color + quilted;
  if (!cache[k]) cache[k] = new THREE.MeshPhysicalMaterial({
    color, roughness: 0.5, sheen: 0.6, sheenColor: '#ffffff', sheenRoughness: 0.6, clearcoat: 0.25, clearcoatRoughness: 0.4,
    normalMap: quilted ? quilting() : null, normalScale: new THREE.Vector2(1.2, 1.2),
  });
  return cache[k];
}

// ---------- geometrías base ----------
const G = {};
function gemGeo(r = 0.002) {
  const k = 'gem' + r;
  if (!G[k]) {
    const h = r * 1.25;
    const pts = [V(0, -h * 0.75, 0), V(r, -h * 0.05, 0), V(r * 0.98, 0.02 * h, 0), V(r * 0.62, h * 0.33, 0), V(0.0001, h * 0.33, 0)]
      .map(p => new THREE.Vector2(p.x, p.y));
    G[k] = new THREE.LatheGeometry(pts, 8).rotateX(Math.PI / 2); // tabla mirando a +Z
    G[k].computeVertexNormals();
  }
  return G[k];
}
const sphere = r => (G['s' + r] ||= new THREE.SphereGeometry(r, 20, 14));

// ---------- helpers ----------
function curveOf(pts, closed) { return new THREE.CatmullRomCurve3(pts, closed, 'centripetal', 0.5); }

function chainAlong(curve, mat, { link = 0.0034, thick = 0.00042, from = 0, to = 1 } = {}) {
  const len = curve.getLength() * (to - from);
  const n = Math.max(4, Math.floor(len / (link * 0.78)));
  const geo = new THREE.TorusGeometry(link / 2, thick, 5, 12).scale(1, 0.64, 1);
  const im = new THREE.InstancedMesh(geo, mat, n);
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), q2 = new THREE.Quaternion(), s = V(1, 1, 1);
  for (let i = 0; i < n; i++) {
    const t = from + (to - from) * (i / n);
    const p = curve.getPointAt(t), tg = curve.getTangentAt(t).normalize();
    q.setFromUnitVectors(X, tg);
    q2.setFromAxisAngle(tg, (i % 2) * Math.PI / 2 + 0.6);
    q.premultiply(q2);
    m.compose(p, q, s); im.setMatrixAt(i, m);
  }
  return im;
}
function beadsAlong(curve, r, matFn, { from = 0, to = 1, gap = 1.06 } = {}) {
  const len = curve.getLength() * (to - from);
  const n = Math.max(3, Math.floor(len / (2 * r * gap)));
  const grp = new THREE.Group();
  const groups = {};
  for (let i = 0; i < n; i++) {
    const t = from + (to - from) * (i / n);
    const mt = matFn(i);
    (groups[mt.uuid] ||= { mt, ps: [] }).ps.push(curve.getPointAt(t));
  }
  for (const { mt, ps } of Object.values(groups)) {
    const im = new THREE.InstancedMesh(sphere(r), mt, ps.length);
    const m = new THREE.Matrix4();
    ps.forEach((p, i) => { m.makeTranslation(p.x, p.y, p.z); im.setMatrixAt(i, m); });
    grp.add(im);
  }
  return grp;
}
function frontIndex(pts) { // punto más adelantado (+Z) y bajo
  let bi = 0, bv = -1e9;
  pts.forEach((p, i) => { const v = p.z * 1.0 - Math.abs(p.x) * 2; if (v > bv) { bv = v; bi = i; } });
  return bi;
}
function addGem(grp, pos, r, color, normal = Z, sparkles) {
  const g = new THREE.Mesh(gemGeo(r), gemMat(color));
  g.position.copy(pos); g.quaternion.setFromUnitVectors(Z, normal.clone().normalize());
  grp.add(g); sparkles && sparkles.push({ p: pos.clone().addScaledVector(normal, r * 0.4), s: r * 9 });
  return g;
}
function ringFrame(ax) { const a = ax.clone().normalize(); const u = new THREE.Vector3().crossVectors(a, Math.abs(a.y) < 0.9 ? Y : X).normalize(); const v = new THREE.Vector3().crossVectors(a, u); return { a, u, v }; }

// pendiente: media luna
function moonGeo(s) {
  const sh = new THREE.Shape();
  sh.absarc(0, 0, s, Math.PI * 0.28, Math.PI * 1.72, false);
  sh.absarc(s * 0.42, 0, s * 0.78, Math.PI * 1.62, Math.PI * 0.38, true);
  const g = new THREE.ExtrudeGeometry(sh, { depth: s * 0.12, bevelEnabled: true, bevelThickness: s * 0.06, bevelSize: s * 0.06, bevelSegments: 3, curveSegments: 24 });
  g.center(); return g;
}
function heartGeo(s) {
  const sh = new THREE.Shape();
  sh.moveTo(0, -s); sh.bezierCurveTo(s * 1.25, -s * 0.15, s * 0.75, s * 0.95, 0, s * 0.45);
  sh.bezierCurveTo(-s * 0.75, s * 0.95, -s * 1.25, -s * 0.15, 0, -s);
  const g = new THREE.ExtrudeGeometry(sh, { depth: s * 0.35, bevelEnabled: true, bevelThickness: s * 0.2, bevelSize: s * 0.15, bevelSegments: 4, curveSegments: 20 });
  g.center(); return g;
}
function dropGeo(s) {
  const pts = [];
  for (let i = 0; i <= 16; i++) { const t = i / 16; const a = t * Math.PI; pts.push(new THREE.Vector2(Math.sin(a) * s * (0.35 + 0.65 * t) , -Math.cos(a) * s * 1.4)); }
  const g = new THREE.LatheGeometry(pts, 8); g.computeVertexNormals(); return g;
}

// ---------- constructores ----------
const B = {};

B.collarLuna = (A, metal, sp) => {
  const g = new THREE.Group(); const m = mats(metal);
  const pts = A.collar; const c = curveOf(pts, true);
  g.add(chainAlong(c, m));
  const p = pts[frontIndex(pts)];
  const moon = new THREE.Mesh(moonGeo(0.0105), m);
  moon.position.copy(p).add(V(0, -0.012, 0.004)); moon.rotation.z = -0.25; g.add(moon);
  const bail = new THREE.Mesh(new THREE.TorusGeometry(0.0017, 0.0005, 6, 14), m); bail.position.copy(p).add(V(0, -0.0015, 0.003)); bail.rotation.y = Math.PI / 2; g.add(bail);
  addGem(g, moon.position.clone().add(V(-0.0045, -0.0005, 0.0018)), 0.0022, '#ffffff', Z, sp);
  return g;
};
B.collarPerlas = (A, metal, sp) => {
  const g = new THREE.Group();
  const c = curveOf(A.collar.map(p => p.clone()), true);
  g.add(beadsAlong(c, 0.0042, () => pearlMat()));
  const p = A.collar[frontIndex(A.collar)];
  const clasp = new THREE.Mesh(sphere(0.0028), mats(metal)); clasp.position.copy(A.collar[Math.floor(A.collar.length / 4)]); g.add(clasp);
  sp.push({ p: p.clone().add(V(0.004, 0.003, 0.005)), s: 0.02 });
  return g;
};
B.collarGota = (A, metal, sp) => {
  const g = new THREE.Group(); const m = mats(metal);
  const pts = A.largo; const c = curveOf(pts, true);
  g.add(chainAlong(c, m, { link: 0.003, thick: 0.00038 }));
  const p = pts[frontIndex(pts)];
  const d = new THREE.Mesh(dropGeo(0.0065), gemMat('#f6a9c0')); d.position.copy(p).add(V(0, -0.006, 0.006)); g.add(d);
  const cap = new THREE.Mesh(sphere(0.0016), m); cap.position.copy(p).add(V(0, -0.0005, 0.005)); g.add(cap);
  sp.push({ p: d.position.clone().add(V(0.002, 0.001, 0.004)), s: 0.03 });
  return g;
};
B.choker = (A, metal, sp) => {
  const g = new THREE.Group(); const m = mats(metal);
  const pts = A.choker; const c = curveOf(pts, true);
  const tube = new THREE.Mesh(new THREE.TubeGeometry(c, 160, 0.0011, 6, true), m); g.add(tube);
  // fila de cristales al frente
  const fi = frontIndex(pts); const n = pts.length;
  for (let k = -9; k <= 9; k++) {
    const t = ((fi + k * 0.9) / n + 1) % 1; const p = c.getPointAt(t);
    const nrm = V(p.x, 0, p.z).sub(V(0, 0, (A.neckC?.z || 0))).normalize();
    addGem(g, p.clone().addScaledVector(nrm, 0.0012), 0.0019, '#ffffff', nrm, k % 3 === 0 ? sp : null);
  }
  return g;
};

function lobes(A) { return [['L', A.earL, 1], ['R', A.earR, -1]]; }
B.argollas = (A, metal, sp) => {
  const g = new THREE.Group(); const m = mats(metal);
  for (const [, p, s] of lobes(A)) {
    const R = 0.0115; const h = new THREE.Mesh(new THREE.TorusGeometry(R, 0.0012, 10, 48), m);
    h.position.copy(p).add(V(s * 0.0025, -R + 0.0025, 0.001)); h.rotation.y = Math.PI / 2 - s * 0.35; g.add(h);
    sp.push({ p: h.position.clone().add(V(s * 0.004, -R * 0.7, 0.004)), s: 0.018 });
  }
  return g;
};
B.aretePerla = (A, metal, sp) => {
  const g = new THREE.Group(); const m = mats(metal);
  for (const [, p, s] of lobes(A)) {
    const base = p.clone().add(V(s * 0.0025, 0, 0.001));
    const stud = new THREE.Mesh(sphere(0.0016), m); stud.position.copy(base); g.add(stud);
    const wire = new THREE.Mesh(new THREE.CylinderGeometry(0.00045, 0.00045, 0.009, 6), m); wire.position.copy(base).add(V(0, -0.0045, 0)); g.add(wire);
    const pe = new THREE.Mesh(sphere(0.0048), pearlMat()); pe.position.copy(base).add(V(0, -0.0135, 0)); g.add(pe);
    sp.push({ p: pe.position.clone().add(V(s * 0.003, 0.002, 0.004)), s: 0.016 });
  }
  return g;
};
B.areteCorazon = (A, metal, sp) => {
  const g = new THREE.Group(); const m = mats(metal);
  for (const [, p, s] of lobes(A)) {
    const base = p.clone().add(V(s * 0.0025, 0, 0.001));
    const stud = new THREE.Mesh(sphere(0.0014), m); stud.position.copy(base); g.add(stud);
    const lk = chainAlong(curveOf([base.clone(), base.clone().add(V(0, -0.004, 0)), base.clone().add(V(0, -0.008, 0))], false), m, { link: 0.002, thick: 0.0003 }); g.add(lk);
    const h = new THREE.Mesh(heartGeo(0.0058), gemMat('#f59db8')); h.position.copy(base).add(V(0, -0.0145, 0)); h.rotation.y = s * 1.1; g.add(h);
    sp.push({ p: h.position.clone().add(V(s * 0.004, 0.002, 0.003)), s: 0.02 });
  }
  return g;
};

function wristFrame(W) {
  const c = W.c.clone(), ax = W.ax.clone().normalize();
  const pos = c.clone().addScaledVector(ax, 0.024);
  const R = W.r * 1.18 + 0.002;
  const q = new THREE.Quaternion().setFromUnitVectors(Z, ax);
  return { pos, R, q, ax };
}
B.esclava = (A, metal, sp) => {
  const g = new THREE.Group(); const { pos, R, q } = wristFrame(A.wristL);
  const t = new THREE.Mesh(new THREE.TorusGeometry(R, 0.0019, 14, 64).scale(1, 1, 1.25), mats(metal));
  t.position.copy(pos); t.quaternion.copy(q); g.add(t);
  sp.push({ p: pos.clone().add(V(R * 0.9, 0, R * 0.4)), s: 0.022 });
  return g;
};
B.tennis = (A, metal, sp) => {
  const g = new THREE.Group(); const { pos, R, q, ax } = wristFrame(A.wristL);
  const base = new THREE.Mesh(new THREE.TorusGeometry(R, 0.0011, 8, 64), mats(metal)); base.position.copy(pos); base.quaternion.copy(q); g.add(base);
  const { u, v } = ringFrame(ax); const n = 30;
  for (let i = 0; i < n; i++) {
    const a = i / n * Math.PI * 2; const d = u.clone().multiplyScalar(Math.cos(a)).addScaledVector(v, Math.sin(a));
    addGem(g, pos.clone().addScaledVector(d, R + 0.0012), 0.0021, '#ffffff', d, i % 5 === 0 ? sp : null);
  }
  return g;
};
B.pulseraPerlas = (A, metal, sp) => {
  const g = new THREE.Group(); const { pos, R, ax } = wristFrame(A.wristL);
  const { u, v } = ringFrame(ax); const pts = [];
  for (let i = 0; i < 40; i++) { const a = i / 40 * Math.PI * 2; pts.push(pos.clone().addScaledVector(u, Math.cos(a) * (R + 0.002)).addScaledVector(v, Math.sin(a) * (R + 0.002))); }
  g.add(beadsAlong(curveOf(pts, true), 0.0038, i => (i % 3 === 1 ? quartzMat() : pearlMat())));
  sp.push({ p: pos.clone().addScaledVector(u, R + 0.004), s: 0.016 });
  return g;
};

function ringBase(A, metal) {
  const W = A.ringL; const ax = W.ax.clone().normalize();
  const R = W.r + 0.0011;
  const t = new THREE.Mesh(new THREE.TorusGeometry(R, 0.0009, 10, 40).scale(1, 1, 1.5), mats(metal));
  t.position.copy(W.c); t.quaternion.setFromUnitVectors(Z, ax);
  const lado = Math.sign(W.c.x) || 1; // +1 mano izquierda, -1 derecha
  const out = X.clone().multiplyScalar(lado).sub(ax.clone().multiplyScalar(ax.x * lado)).normalize(); // dorso de la mano
  return { t, R, out, c: W.c };
}
B.solitario = (A, metal, sp) => {
  const g = new THREE.Group(); const { t, R, out, c } = ringBase(A, metal); g.add(t);
  addGem(g, c.clone().addScaledVector(out, R + 0.0022), 0.0026, '#ffffff', out, sp);
  return g;
};
B.aro = (A, metal, sp) => {
  const g = new THREE.Group(); const { t, R, out, c } = ringBase(A, metal); g.add(t);
  sp.push({ p: c.clone().addScaledVector(out, R + 0.001), s: 0.012 });
  return g;
};

// ---------- bolsos ----------
function strapPath(A, bagTop, w, d) { // eslint-disable-line no-unused-vars
  // bagTop = {inner, outer} esquinas superiores en mundo
  const { inner, outer, top } = bagTop;
  const back = A.strapB.slice().reverse().filter(p => p.y > top.y + 0.07);
  const front = A.strapF.filter(p => p.y > top.y + 0.1);
  const behind = V(outer.x - 0.015, top.y + 0.045, outer.z - d * 1.8);
  return [outer.clone().add(V(0, 0.004, 0)), behind, ...back, A.strapTop, ...front, inner.clone().add(V(0, 0.004, 0))];
}
function bagFrame(A, w, h, d) {
  // bolso a la altura de la cadera derecha, delante de la falda, inclinado como cae sobre ella
  const f = A.strapF[A.strapF.length - 1];
  const piv = new THREE.Group();
  piv.position.set(f.x * 0.8, f.y + 0.035, f.z + d * 0.5 + 0.035);
  piv.rotation.set(-0.3, -0.28, 0.04);
  piv.updateMatrixWorld(true);
  const W2 = p => piv.localToWorld(p);
  return { piv, top: piv.position.clone(), inner: W2(V(w / 2 - 0.012, 0, 0)), outer: W2(V(-w / 2 + 0.012, 0, 0)), centro: W2(V(0, -h / 2, 0)) };
}
B.bolsoAcolchado = (A, metal, sp, color = '#f2c4d0') => {
  const g = new THREE.Group(); const m = mats(metal);
  const w = 0.17, h = 0.115, d = 0.05; const F = bagFrame(A, w, h, d); const piv = F.piv;
  const body = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 4, 0.014), leatherMat(color, true));
  body.position.set(0, -h / 2, 0); piv.add(body);
  const flap = new THREE.Mesh(new RoundedBoxGeometry(w * 1.01, h * 0.62, 0.006, 3, 0.003), leatherMat(color, true));
  flap.position.set(0, -h * 0.3, d / 2 + 0.002); piv.add(flap);
  const clasp = new THREE.Mesh(new THREE.TorusGeometry(0.0075, 0.002, 10, 32), m); clasp.position.set(-0.0045, -h * 0.58, d / 2 + 0.006); piv.add(clasp);
  const clasp2 = clasp.clone(); clasp2.position.x = 0.0045; piv.add(clasp2);
  for (const s of [-1, 1]) { const r = new THREE.Mesh(new THREE.TorusGeometry(0.005, 0.0014, 8, 20), m); r.position.set(s * (w / 2 - 0.012), 0.003, 0); r.rotation.y = Math.PI / 2; piv.add(r); }
  g.add(piv);
  g.add(chainAlong(curveOf(strapPath(A, F, w, d), false), m, { link: 0.011, thick: 0.0014 }));
  sp.push({ p: piv.localToWorld(V(0.006, -h * 0.55, d / 2 + 0.01)), s: 0.03 });
  g.userData.centro = F.centro;
  return g;
};
B.bolsoLuna = (A, metal, sp, color = '#f7f2ef') => {
  const g = new THREE.Group(); const m = mats(metal);
  const w = 0.19, h = 0.105, d = 0.048; const F = bagFrame(A, w, h, d); const piv = F.piv;
  const sh = new THREE.Shape(); sh.moveTo(-w / 2, 0); sh.absellipse(0, 0, w / 2, h, Math.PI, 0, false); sh.lineTo(-w / 2, 0);
  const geo = new THREE.ExtrudeGeometry(sh, { depth: d - 0.02, bevelEnabled: true, bevelThickness: 0.01, bevelSize: 0.01, bevelSegments: 6, curveSegments: 40 });
  geo.rotateZ(Math.PI); geo.translate(0, 0, -(d - 0.02) / 2);
  const body = new THREE.Mesh(geo, leatherMat(color, false)); piv.add(body);
  const zip = new THREE.Mesh(new THREE.BoxGeometry(w * 0.86, 0.003, 0.004), m); zip.position.set(0, 0.009, 0); piv.add(zip);
  const tag = new THREE.Mesh(sphere(0.006), pearlMat()); tag.position.set(w * 0.3, 0.008, d / 2); piv.add(tag);
  g.add(piv);
  g.add(beadsAlong(curveOf(strapPath(A, F, w, d), false), 0.0055, () => pearlMat()));
  sp.push({ p: piv.localToWorld(V(0.04, -0.03, d / 2 + 0.01)), s: 0.03 });
  g.userData.centro = F.centro;
  return g;
};

export function construir(tipo, A, metal = 'plata', color) {
  const sp = [];
  const fn = B[tipo];
  if (!fn) { console.warn('tipo desconocido', tipo); return { grupo: new THREE.Group(), brillos: sp }; }
  const grupo = fn(A, metal, sp, color);
  grupo.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = false; } });
  return { grupo, brillos: sp };
}
