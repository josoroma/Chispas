// Materiales, piezas y texturas con que se modela todo en 3D. Una unidad = 100 px del muñeco plano.
import * as THREE from 'three';
import { mezcla, luma } from '../lib/base.mjs';

export const U = 0.01;
export const v3 = (x, y, z) => (x instanceof THREE.Vector3 ? x.clone() : Array.isArray(x) ? new THREE.Vector3(...x) : new THREE.Vector3(x, y, z));

// ---------- Materiales --------------------------------------------------------
const cache = new Map();

export function material(tipo, color = '#ffffff', extra = {}) {
  const clave = `${tipo}|${color}|${JSON.stringify(extra)}`;
  if (cache.has(clave)) return cache.get(clave);
  let m;
  const oscuro = luma(color) < 0.3;
  switch (tipo) {
    case 'piel':
      // La piel se "enciende" un poco por dentro (rojizo) y tiene un velo suave en el borde: así no parece plástico.
      m = new THREE.MeshPhysicalMaterial({
        color, roughness: 0.52, sheen: 0.7, sheenRoughness: 0.42, sheenColor: new THREE.Color(mezcla(color, oscuro ? '#ff9a6a' : '#ffb7a3', 0.6)),
        emissive: new THREE.Color(mezcla(color, '#c92a14', oscuro ? 0.5 : 0.6)), emissiveIntensity: oscuro ? 0.1 : 0.13, clearcoat: 0.12, clearcoatRoughness: 0.5,
      });
      break;
    case 'pelo':
      m = new THREE.MeshPhysicalMaterial({
        color, roughness: 0.4, sheen: 1, sheenRoughness: 0.3, sheenColor: new THREE.Color(mezcla(color, oscuro ? '#9fb2ee' : '#fff0c2', 0.5)),
        clearcoat: 0.3, clearcoatRoughness: 0.35,
      });
      break;
    case 'hule':
      m = new THREE.MeshPhysicalMaterial({ color, roughness: 0.2, clearcoat: 1, clearcoatRoughness: 0.08 });
      break;
    case 'brillante':
      m = new THREE.MeshPhysicalMaterial({ color, roughness: 0.12, clearcoat: 1, clearcoatRoughness: 0.03 });
      break;
    case 'metal':
      m = new THREE.MeshPhysicalMaterial({ color, roughness: 0.28, metalness: 1 });
      break;
    case 'madera':
      m = new THREE.MeshPhysicalMaterial({ color, roughness: 0.62, clearcoat: 0.2, clearcoatRoughness: 0.5 });
      break;
    case 'paja':
      m = new THREE.MeshPhysicalMaterial({ color, roughness: 0.78, sheen: 0.5, sheenRoughness: 0.5, sheenColor: new THREE.Color(mezcla(color, '#fff6c8', 0.6)) });
      break;
    case 'luz':
      m = new THREE.MeshBasicMaterial({ color });
      break;
    default: // tela
      m = new THREE.MeshPhysicalMaterial({
        color, roughness: 0.86, sheen: 0.75, sheenRoughness: 0.55, sheenColor: new THREE.Color(mezcla(color, '#ffffff', luma(color) > 0.8 ? 0.2 : 0.55)),
      });
  }
  Object.assign(m, extra);
  cache.set(clave, m);
  return m;
}

// Copia de un material con una textura encima (no se guarda en caché: cada textura es única).
export function conTextura(base, mapa, extra = {}) {
  const m = base.clone();
  m.map = mapa;
  m.color = new THREE.Color('#ffffff');
  Object.assign(m, extra);
  return m;
}

// ---------- Piezas ------------------------------------------------------------
function listo(malla) {
  malla.castShadow = true;
  malla.receiveShadow = true;
  return malla;
}

export function esfera(r, mat, o = {}) {
  const { escala = [1, 1, 1], pos = [0, 0, 0], seg = 48, phi, theta } = o;
  const g = new THREE.SphereGeometry(r, seg, Math.round(seg * 0.7), ...(phi || [0, Math.PI * 2]), ...(theta || [0, Math.PI]));
  const m = listo(new THREE.Mesh(g, mat));
  m.scale.set(...escala);
  m.position.copy(v3(pos));
  return m;
}

// Miembro entre dos puntos, con extremos redondos y grosor que puede cambiar.
export function miembro(a, b, r1, r2, mat, matTapas = mat) {
  const A = v3(a);
  const B = v3(b);
  const dir = B.clone().sub(A);
  const largo = dir.length() || 0.0001;
  const g = new THREE.Group();
  const cil = listo(new THREE.Mesh(new THREE.CylinderGeometry(r2, r1, largo, 28, 1, true), mat));
  cil.position.copy(A).addScaledVector(dir, 0.5);
  cil.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().normalize());
  g.add(cil, esfera(r1, matTapas, { pos: A, seg: 28 }), esfera(r2, matTapas, { pos: B, seg: 28 }));
  return g;
}

// Pieza de torno: perfil [[radio, y], ...] que gira alrededor del eje vertical. El frente (+z) es phi = 0.
export function torno(perfil, mat, o = {}) {
  const { seg = 72, suave = true, phiInicio = 0, phiLargo = Math.PI * 2, escalaZ = 1, escalaX = 1, doble = false } = o;
  let pts = perfil.map(([r, y]) => new THREE.Vector2(Math.max(r, 0.0001), y));
  if (suave && pts.length > 2) pts = new THREE.SplineCurve(pts).getPoints(pts.length * 8);
  // Siempre a dos caras: según el orden del perfil, el torno puede quedar con la cara hacia dentro.
  void doble;
  const m = listo(new THREE.Mesh(new THREE.LatheGeometry(pts, seg, phiInicio, phiLargo), ladoDoble(mat)));
  m.scale.set(escalaX, 1, escalaZ);
  return m;
}

const dobles = new Map();
export function ladoDoble(mat) {
  if (!dobles.has(mat)) { const d = mat.clone(); d.side = THREE.DoubleSide; dobles.set(mat, d); }
  return dobles.get(mat);
}

// Tubo a lo largo de una curva, con radio fijo o en función de t (0..1). Sirve para colas, trenzas, cuerdas y bigotes.
export function tubo(puntos, radio, mat, o = {}) {
  const { seg = 56, radial = 16, tapas = true, cerrada = false } = o;
  const curva = puntos instanceof THREE.Curve ? puntos : new THREE.CatmullRomCurve3(puntos.map((p) => v3(p)), cerrada, 'catmullrom', 0.5);
  const fr = curva.computeFrenetFrames(seg, cerrada);
  const r = typeof radio === 'function' ? radio : () => radio;
  const pos = [];
  const uv = [];
  const idx = [];
  for (let i = 0; i <= seg; i++) {
    const t = i / seg;
    const p = curva.getPointAt(t);
    const N = fr.normals[i];
    const B = fr.binormals[i];
    const q = r(t);
    for (let j = 0; j <= radial; j++) {
      const a = (j / radial) * Math.PI * 2;
      const cx = Math.cos(a) * q;
      const cy = Math.sin(a) * q;
      pos.push(p.x + cx * N.x + cy * B.x, p.y + cx * N.y + cy * B.y, p.z + cx * N.z + cy * B.z);
      uv.push(j / radial, t);
    }
  }
  for (let i = 0; i < seg; i++) {
    for (let j = 0; j < radial; j++) {
      const a = i * (radial + 1) + j;
      const b = a + radial + 1;
      idx.push(a, a + 1, b, b, a + 1, b + 1);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  // Si quedó al revés, se voltea: la normal del primer vértice debe mirar hacia fuera de la curva.
  const p0 = curva.getPointAt(0);
  const n0 = new THREE.Vector3().fromBufferAttribute(g.getAttribute('normal'), 0);
  const v0 = new THREE.Vector3().fromBufferAttribute(g.getAttribute('position'), 0).sub(p0);
  if (n0.dot(v0) < 0) {
    for (let i = 0; i < idx.length; i += 3) { const x = idx[i]; idx[i] = idx[i + 1]; idx[i + 1] = x; }
    g.setIndex(idx);
    g.computeVertexNormals();
  }
  const grupo = new THREE.Group();
  grupo.add(listo(new THREE.Mesh(g, mat)));
  if (tapas && !cerrada) grupo.add(esfera(r(0), mat, { pos: curva.getPointAt(0), seg: 20 }), esfera(r(1), mat, { pos: curva.getPointAt(1), seg: 20 }));
  return grupo;
}

export function toro(R, r, mat, o = {}) {
  const { arco = Math.PI * 2, pos = [0, 0, 0], rot = [0, 0, 0], escala = [1, 1, 1] } = o;
  const m = listo(new THREE.Mesh(new THREE.TorusGeometry(R, r, 16, 64, arco), mat));
  m.position.copy(v3(pos));
  m.rotation.set(...rot);
  m.scale.set(...escala);
  return m;
}

export function caja(w, h, d, mat, o = {}) {
  const { pos = [0, 0, 0], rot = [0, 0, 0], redondeo = 0 } = o;
  let g;
  if (redondeo) {
    const s = new THREE.Shape();
    const x = -w / 2;
    const y = -h / 2;
    s.moveTo(x + redondeo, y); s.lineTo(x + w - redondeo, y); s.quadraticCurveTo(x + w, y, x + w, y + redondeo);
    s.lineTo(x + w, y + h - redondeo); s.quadraticCurveTo(x + w, y + h, x + w - redondeo, y + h);
    s.lineTo(x + redondeo, y + h); s.quadraticCurveTo(x, y + h, x, y + h - redondeo); s.lineTo(x, y + redondeo); s.quadraticCurveTo(x, y, x + redondeo, y);
    g = new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: true, bevelSize: Math.min(redondeo, d) * 0.35, bevelThickness: Math.min(redondeo, d) * 0.35, bevelSegments: 4, curveSegments: 10 });
    g.translate(0, 0, -d / 2);
    // Las caras del frente y de atrás reciben la textura de 0 a 1 (la pieza extruida trae las UV en unidades).
    const uv = g.getAttribute('uv');
    const pos = g.getAttribute('position');
    for (let i = 0; i < uv.count; i++) uv.setXY(i, (pos.getX(i) + w / 2) / w, (pos.getY(i) + h / 2) / h);
    if (Array.isArray(mat)) mat = [mat[4] || mat[0], mat[0]];
  } else g = new THREE.BoxGeometry(w, h, d);
  const m = listo(new THREE.Mesh(g, mat));
  m.position.copy(v3(pos));
  m.rotation.set(...rot);
  return m;
}

export function cono(r, alto, mat, o = {}) {
  const { pos = [0, 0, 0], rot = [0, 0, 0], escala = [1, 1, 1], seg = 28 } = o;
  const m = listo(new THREE.Mesh(new THREE.ConeGeometry(r, alto, seg), mat));
  m.position.copy(v3(pos));
  m.rotation.set(...rot);
  m.scale.set(...escala);
  return m;
}

export function cilindro(r1, r2, alto, mat, o = {}) {
  const { pos = [0, 0, 0], rot = [0, 0, 0], escala = [1, 1, 1], seg = 32, abierto = false, arco } = o;
  const m = listo(new THREE.Mesh(new THREE.CylinderGeometry(r2, r1, alto, seg, 1, abierto, ...(arco || [0, Math.PI * 2])), mat));
  m.position.copy(v3(pos));
  m.rotation.set(...rot);
  m.scale.set(...escala);
  return m;
}

// Forma plana con grosor (solapas, estrellas, viseras).
export function chapa(puntos, grosor, mat, o = {}) {
  const { pos = [0, 0, 0], rot = [0, 0, 0], bisel = 0.01, escala = [1, 1, 1] } = o;
  const s = new THREE.Shape(puntos.map(([x, y]) => new THREE.Vector2(x, y)));
  const g = new THREE.ExtrudeGeometry(s, { depth: grosor, bevelEnabled: bisel > 0, bevelSize: bisel, bevelThickness: bisel, bevelSegments: 3 });
  g.translate(0, 0, -grosor / 2);
  const m = listo(new THREE.Mesh(g, mat));
  m.position.copy(v3(pos));
  m.rotation.set(...rot);
  m.scale.set(...escala);
  return m;
}

// ---------- Texturas pintadas -------------------------------------------------
export function lienzo(w, h, pintar) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  pintar(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

export function texturaRayas(base, raya, cuantas = 9, grosor = 0.46) {
  return lienzo(64, 512, (x, w, h) => {
    x.fillStyle = base; x.fillRect(0, 0, w, h);
    x.fillStyle = raya;
    const paso = h / cuantas;
    for (let i = 0; i < cuantas; i++) x.fillRect(0, i * paso + paso * 0.2, w, paso * grosor);
  });
}

export function texturaMotivos(base, est, rnd, repeticion = 1) {
  return lienzo(1024, 512, (x, w, h) => {
    x.fillStyle = base; x.fillRect(0, 0, w, h);
    const n = Math.round((est.cuantos ?? 26) * 3.2 * repeticion);
    for (let i = 0; i < n; i++) {
      const px = rnd.entre(0, w);
      const py = rnd.entre(0, h);
      const q = rnd.entre(11, 17);
      if (est.tipo === 'flores') {
        x.fillStyle = est.color;
        for (let k = 0; k < 5; k++) { const a = (k / 5) * Math.PI * 2; x.beginPath(); x.arc(px + Math.cos(a) * q * 0.8, py + Math.sin(a) * q * 0.8, q * 0.55, 0, 7); x.fill(); }
        x.fillStyle = est.centro || '#ffd23f'; x.beginPath(); x.arc(px, py, q * 0.45, 0, 7); x.fill();
      } else { x.fillStyle = est.color; x.beginPath(); x.arc(px, py, q * 0.8, 0, 7); x.fill(); }
    }
  });
}

export function texturaManchas(base, color, rnd, opacidad = 0.85, cuantas = 12) {
  return lienzo(512, 512, (x, w, h) => {
    x.fillStyle = base; x.fillRect(0, 0, w, h);
    x.filter = 'blur(6px)';
    x.fillStyle = color;
    x.globalAlpha = opacidad;
    for (let i = 0; i < cuantas; i++) { x.beginPath(); x.ellipse(rnd.entre(0, w), rnd.entre(0, h), rnd.entre(14, 40), rnd.entre(10, 28), rnd.entre(0, 3), 0, 7); x.fill(); }
  });
}

export { THREE, mezcla, luma };
