// La cabeza en 3D: cráneo con la cara pintada (boca, rubor, pecas), ojos con córnea brillante,
// párpados, cejas, nariz, orejas, pelo y sombrero. Origen: el centro de la cabeza.
import { THREE, U, v3, material, conTextura, esfera, torno, tubo, toro, cono, chapa, lienzo, ladoDoble, mezcla, luma } from './formas.js';
import { medidasCara, expresion } from '../lib/cara.mjs';

const clamp = (x, a = -1, b = 1) => Math.max(a, Math.min(b, x));
const TAU = Math.PI * 2;

// Punto de la superficie de la cabeza para una coordenada de cara (fx a la derecha, fy hacia abajo, en px del muñeco plano).
function superficie(dim) {
  const { a, b, c } = dim;
  return (fx, fy, afuera = 0) => {
    const x = clamp((fx * U) / a, -0.98, 0.98) * a;
    const y = clamp((-fy * U) / b, -0.98, 0.98) * b;
    const z = c * Math.sqrt(Math.max(0.0004, 1 - (x / a) ** 2 - (y / b) ** 2));
    const n = new THREE.Vector3(x / (a * a), y / (b * b), z / (c * c)).normalize();
    return { p: new THREE.Vector3(x, y, z).addScaledVector(n, afuera), n };
  };
}

// De coordenada de cara a píxel de la textura (la esfera tiene el frente en u = 0.25).
function mapeo(dim, W, H) {
  return (fx, fy) => {
    const lat = Math.asin(clamp((-fy * U) / dim.b));
    const lon = Math.asin(clamp((fx * U) / (dim.a * Math.cos(lat))));
    return [(0.25 + lon / TAU) * W, (0.5 - lat / Math.PI) * H];
  };
}

function pintaBoca(x, M, k, tipo, m, piel) {
  const col = mezcla(piel, '#5c1422', 0.74);
  const { my, mw } = m;
  const mv = (fx, fy) => x.moveTo(...M(fx, fy));
  const q = (cx, cy, ex, ey) => x.quadraticCurveTo(...M(cx, cy), ...M(ex, ey));
  x.lineCap = 'round';
  x.lineJoin = 'round';
  x.strokeStyle = col;
  x.lineWidth = 3.4 * k;
  x.beginPath();
  if (tipo === 'abierta') {
    mv(-mw, my - 2); q(0, my + 3, mw, my - 2); q(mw * 0.92, my + mw * 0.98, 0, my + mw * 1.02); q(-mw * 0.92, my + mw * 0.98, -mw, my - 2); x.closePath();
    x.fillStyle = '#5e1424'; x.fill();
    x.save(); x.clip();
    x.fillStyle = '#f27a8d'; x.beginPath(); x.ellipse(...M(0, my + mw * 0.98), mw * 0.6 * k, mw * 0.42 * k, 0, 0, TAU); x.fill();
    x.fillStyle = '#ffffff'; x.beginPath(); mv(-mw, my - 8); x.lineTo(...M(mw, my - 8)); x.lineTo(...M(mw, my + mw * 0.3)); q(0, my + mw * 0.44, -mw, my + mw * 0.3); x.closePath(); x.fill();
    x.restore();
    x.beginPath(); mv(-mw, my - 2); q(0, my + 3, mw, my - 2); q(mw * 0.92, my + mw * 0.98, 0, my + mw * 1.02); q(-mw * 0.92, my + mw * 0.98, -mw, my - 2); x.closePath();
    x.lineWidth = 2.6 * k; x.stroke();
    return;
  }
  if (tipo === 'o') {
    x.fillStyle = '#5e1424'; x.ellipse(...M(0, my + 5), mw * 0.42 * k, mw * 0.56 * k, 0, 0, TAU); x.fill(); x.lineWidth = 2.4 * k; x.stroke();
    x.fillStyle = '#f27a8d'; x.beginPath(); x.ellipse(...M(0, my + 5 + mw * 0.3), mw * 0.24 * k, mw * 0.16 * k, 0, 0, TAU); x.fill();
    return;
  }
  if (tipo === 'linea') { mv(-mw * 0.62, my + 3); q(0, my + 4.5, mw * 0.62, my + 3); }
  else if (tipo === 'media') { mv(-mw * 0.7, my + 4); q(mw * 0.15, my + 8, mw * 0.84, my - 2.5); }
  else if (tipo === 'lado') { mv(-mw * 0.15, my + 4); q(mw * 0.35, my + 7, mw * 0.75, my + 1); }
  else if (tipo === 'triste') { mv(-mw * 0.75, my + 9); q(0, my - 2, mw * 0.75, my + 9); }
  else if (tipo === 'mueca') { mv(-mw * 0.8, my + 6); q(-mw * 0.4, my - 1, 0, my + 4); q(mw * 0.4, my + 9, mw * 0.8, my + 2); }
  else { mv(-mw, my); q(0, my + mw * 0.84, mw, my); }
  x.stroke();
}

function texturaCara(dim, spec, e, m, rnd) {
  const W = 2048;
  const H = 1024;
  return lienzo(W, H, (x) => {
    const M = mapeo(dim, W, H);
    const k = (M(10, 0)[0] - M(0, 0)[0]) / 10; // px de textura por px de cara
    const piel = spec.piel;
    const oscura = luma(piel) < 0.36;
    x.fillStyle = piel;
    x.fillRect(0, 0, W, H);
    // Rubor.
    const rubor = spec.rubor || (oscura ? '#c2453c' : '#ff6f77');
    for (const lado of [-1, 1]) {
      const [cx, cy] = M(lado * dim.rx * 0.6, dim.ry * 0.44);
      const g = x.createRadialGradient(cx, cy, 0, cx, cy, dim.rx * 0.27 * k);
      g.addColorStop(0, rubor + (oscura ? '70' : '8c'));
      g.addColorStop(1, rubor + '00');
      x.fillStyle = g;
      x.fillRect(cx - 200, cy - 200, 400, 400);
    }
    if (spec.pecas) {
      const r = rnd.rama('pecas');
      x.fillStyle = mezcla(piel, '#9a5326', 0.62);
      x.globalAlpha = 0.75;
      for (let i = 0; i < 20; i++) {
        const lado = i % 2 ? 1 : -1;
        const [px, py] = M(lado * r.entre(dim.rx * 0.08, dim.rx * 0.66), dim.ry * 0.32 + r.entre(-dim.ry * 0.1, dim.ry * 0.13));
        x.beginPath(); x.arc(px, py, r.entre(1.2, 2.2) * k, 0, TAU); x.fill();
      }
      x.globalAlpha = 1;
    }
    if (spec.arrugas) {
      x.strokeStyle = mezcla(piel, '#3a1410', 0.5);
      x.lineCap = 'round';
      for (const lado of [-1, 1]) {
        const cx = lado * (m.ex + m.ew + 5);
        x.globalAlpha = 0.5; x.lineWidth = 1.7 * k;
        x.beginPath(); x.moveTo(...M(cx, m.ey - 3)); x.lineTo(...M(cx + lado * 8, m.ey - 7)); x.moveTo(...M(cx, m.ey + 3)); x.lineTo(...M(cx + lado * 8, m.ey + 5)); x.stroke();
        x.beginPath(); x.moveTo(...M(lado * dim.rx * 0.2, m.ny + 2)); x.quadraticCurveTo(...M(lado * dim.rx * 0.42, m.ny + 8), ...M(lado * dim.rx * 0.4, m.my + 2)); x.stroke();
      }
      x.globalAlpha = 0.3; x.lineWidth = 1.5 * k;
      x.beginPath(); x.moveTo(...M(-dim.rx * 0.4, -dim.ry * 0.4)); x.quadraticCurveTo(...M(0, -dim.ry * 0.46), ...M(dim.rx * 0.4, -dim.ry * 0.4)); x.stroke();
      x.globalAlpha = 1;
    }
    // Barba corta: va pintada, como sombra de pelo sobre la piel.
    const v = spec.vello;
    if (v?.barba) {
      const color = v.color || spec.pelo?.color || '#2a1a14';
      x.fillStyle = color;
      x.globalAlpha = (v.barba === true ? 0.9 : v.barba) * 0.85;
      x.filter = `blur(${3 * k}px)`;
      x.beginPath();
      x.moveTo(...M(-dim.rx * 0.97, dim.ry * 0.05));
      x.bezierCurveTo(...M(-dim.rx * 0.8, dim.ry * 0.5), ...M(-dim.rx * 0.52, dim.ry * 0.5), ...M(-dim.rx * 0.36, dim.ry * 0.47));
      x.bezierCurveTo(...M(-dim.rx * 0.2, dim.ry * 0.42), ...M(dim.rx * 0.2, dim.ry * 0.42), ...M(dim.rx * 0.36, dim.ry * 0.47));
      x.bezierCurveTo(...M(dim.rx * 0.52, dim.ry * 0.5), ...M(dim.rx * 0.8, dim.ry * 0.5), ...M(dim.rx * 0.97, dim.ry * 0.05));
      x.lineTo(W * 0.5, H); x.lineTo(0, H); x.closePath(); x.fill();
      x.filter = 'none';
      x.globalAlpha = 1;
    }
    pintaBoca(x, M, k, e.boca, m, piel);
  });
}

function texturaOjo(iris, destello) {
  return lienzo(1024, 512, (x, w, h) => {
    x.fillStyle = '#fbfbfe'; x.fillRect(0, 0, w, h);
    const sombra = x.createLinearGradient(0, 120, 0, 290);
    sombra.addColorStop(0, 'rgba(110,120,165,.5)'); sombra.addColorStop(1, 'rgba(110,120,165,0)');
    x.fillStyle = sombra; x.fillRect(0, 0, w, h);
    const cx = 256;
    const cy = 262;
    const R = 122;
    const g = x.createRadialGradient(cx, cy + R * 0.3, R * 0.05, cx, cy, R);
    g.addColorStop(0, mezcla(iris, '#ffe2a0', 0.6)); g.addColorStop(0.55, iris); g.addColorStop(1, mezcla(iris, '#0a0508', 0.62));
    x.fillStyle = g; x.beginPath(); x.arc(cx, cy, R, 0, TAU); x.fill();
    x.strokeStyle = 'rgba(255,255,255,.09)'; x.lineWidth = 2;
    for (let i = 0; i < 48; i++) { const a = (i / 48) * TAU; x.beginPath(); x.moveTo(cx + Math.cos(a) * R * 0.5, cy + Math.sin(a) * R * 0.5); x.lineTo(cx + Math.cos(a) * R * 0.94, cy + Math.sin(a) * R * 0.94); x.stroke(); }
    x.strokeStyle = mezcla(iris, '#0a0508', 0.8); x.lineWidth = 7; x.beginPath(); x.arc(cx, cy, R - 3, 0, TAU); x.stroke();
    x.fillStyle = '#120a0e'; x.beginPath(); x.arc(cx, cy, R * 0.47, 0, TAU); x.fill();
    x.fillStyle = '#ffffff'; x.beginPath(); x.arc(cx - R * 0.36, cy - R * 0.42, R * 0.25, 0, TAU); x.fill();
    x.globalAlpha = 0.85; x.beginPath(); x.arc(cx + R * 0.36, cy + R * 0.42, R * 0.11, 0, TAU); x.fill(); x.globalAlpha = 1;
    if (destello) {
      const sx = cx + R * 0.34;
      const sy = cy - R * 0.02;
      const q = R * 0.44;
      x.fillStyle = '#fff7c4'; x.beginPath(); x.moveTo(sx, sy - q);
      x.quadraticCurveTo(sx, sy, sx + q, sy); x.quadraticCurveTo(sx, sy, sx, sy + q); x.quadraticCurveTo(sx, sy, sx - q, sy); x.quadraticCurveTo(sx, sy, sx, sy - q); x.fill();
    }
  });
}

function ojo(dim, sup, lado, m, e, spec, colorLinea, compensa) {
  const { p, n } = sup(lado * m.ex, m.ey);
  return ojoSuelto(p, n, m.ew * 1.12 * U, m.eh * 1.1 * U, lado, e, spec, colorLinea, compensa);
}

// Un ojo en cualquier superficie: p es el punto, n la normal. Lo usan también Cinco y Patacón.
export function ojoSuelto(p, n, Rx, Ry, lado, e, spec, colorLinea, compensa = 0) {
  const g = new THREE.Group();
  const Rz = Rx * 0.62;
  g.position.copy(p).addScaledVector(n, -(Rz - 0.03));
  g.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), n.clone().multiplyScalar(0.3).add(new THREE.Vector3(0, 0, 0.7)).normalize());
  const cerrado = e.ojos === 'arco' || (e.guino && lado > 0);
  const piel = material('piel', spec.piel);
  const linea = material('tela', colorLinea, { roughness: 0.6 });
  const borde = (theta, r = 0.011, desde = -1.32, hasta = 1.32) => {
    const pts = [];
    for (let i = 0; i <= 14; i++) {
      const al = desde + ((hasta - desde) * i) / 14;
      const th = typeof theta === 'function' ? theta(al) : theta;
      pts.push([Rx * 1.11 * Math.sin(th) * Math.sin(al), Ry * 1.11 * Math.cos(th), Rz * 1.14 * Math.sin(th) * Math.cos(al)]);
    }
    return tubo(pts, r, linea, { seg: 28, radial: 8 });
  };
  if (cerrado) {
    g.add(esfera(1, piel, { escala: [Rx * 1.08, Ry * 1.08, Rz * 1.1], seg: 32 }));
    g.add(borde((al) => 1.66 - 0.36 * Math.cos(al * 1.15), 0.014));
    return g;
  }
  const abre = typeof e.ojos === 'number' ? e.ojos : 1;
  const tex = texturaOjo(spec.ojos || '#4a2a16', e.destello);
  tex.wrapS = THREE.RepeatWrapping;
  const mira = e.mira || [0, 0];
  tex.offset.set(-(mira[0] * 0.36 + compensa) / TAU, (-mira[1] * 0.3 - 0.02) / Math.PI);
  const bola = esfera(1, new THREE.MeshPhysicalMaterial({ map: tex, roughness: 0.06, clearcoat: 1, clearcoatRoughness: 0.02, envMapIntensity: 1.4 }), { escala: [Rx, Ry, Rz], seg: 40 });
  bola.castShadow = false;
  g.add(bola);
  const thArriba = clamp(1.2 - (abre - 1) * 1.4 + (e.parpado || 0) * 1.3, 0.9, 1.62);
  const parpado = new THREE.Group();
  parpado.rotation.x = -0.52;
  parpado.add(esfera(1, ladoDoble(piel), { escala: [Rx * 1.09, Ry * 1.09, Rz * 1.12], seg: 32, theta: [0, thArriba] }));
  parpado.add(borde(thArriba, 0.0125));
  if (spec.pestanas) {
    const al = lado * 1.32;
    const b0 = [Rx * 1.11 * Math.sin(thArriba) * Math.sin(al), Ry * 1.11 * Math.cos(thArriba), Rz * 1.14 * Math.sin(thArriba) * Math.cos(al)];
    parpado.add(tubo([b0, [b0[0] + lado * 0.035, b0[1] + 0.025, b0[2] + 0.01], [b0[0] + lado * 0.065, b0[1] + 0.06, b0[2] + 0.02]], (t) => 0.012 * (1 - t * 0.7), linea, { seg: 10, radial: 6 }));
  }
  g.add(parpado);
  const abajo = esfera(1, ladoDoble(piel), { escala: [Rx * 1.07, Ry * 1.07, Rz * 1.1], seg: 32, theta: [Math.PI - 0.7, 0.7] });
  abajo.rotation.x = 0.3;
  g.add(abajo);
  return g;
}

// ---------- Pelo --------------------------------------------------------------
function casquete(dim, mat, k, theta, phi = [0, TAU]) {
  return esfera(1, ladoDoble(mat), { escala: [dim.a * k, dim.b * k, dim.c * k], phi, theta: [0, theta], seg: 56 });
}

function trenza(mat, puntos, r0, r1, tramos = 9) {
  const g = new THREE.Group();
  const curva = new THREE.CatmullRomCurve3(puntos.map((p) => v3(p)));
  for (let i = 0; i < tramos; i++) {
    const t = i / (tramos - 1);
    const r = r0 + (r1 - r0) * t;
    const s = esfera(r, mat, { escala: [1.25, 0.82, 1], pos: curva.getPointAt(t), seg: 20 });
    s.rotation.z = i % 2 ? 0.45 : -0.45;
    g.add(s);
  }
  const fin = curva.getPointAt(1);
  g.add(toro(r1 * 0.8, r1 * 0.28, material('hule', '#e2563f'), { pos: [fin.x, fin.y - r1 * 0.9, fin.z], rot: [Math.PI / 2, 0, 0] }));
  g.add(cono(r1 * 0.85, r1 * 2.6, mat, { pos: [fin.x, fin.y - r1 * 2.3, fin.z], rot: [Math.PI, 0, 0] }));
  return g;
}

function pelo3d(dim, sup, spec, rnd) {
  const pl = spec.pelo || { estilo: 'corto', color: '#2a1a14' };
  const g = new THREE.Group();
  if (pl.estilo === 'ninguno') return g;
  const { a, b, c } = dim;
  const mat = material('pelo', pl.color);
  const tapado = !!spec.sombrero; // debajo de un sombrero solo asoma el pelo de los lados y de atrás
  const atras = (theta = 2.05, k = 1.045, bajo = 0.14, ap = 2.25) => {
    g.add(casquete(dim, mat, k, theta, [Math.PI, Math.PI]));
    const pf = [0.985, 0.92, 0.8, 0.62, 0.44, 0.28, bajo].map((t) => [Math.sqrt(1 - t * t), b * t * k]);
    g.add(torno(pf, mat, { phiInicio: ap / 2, phiLargo: TAU - ap, escalaX: a * k, escalaZ: c * k, doble: true }));
  };
  const arriba = (theta, k = 1.05) => { if (!tapado) g.add(casquete(dim, mat, k, theta)); };
  const mechon = (fx, fy, tam, giro) => {
    const { p, n } = sup(fx, fy, 0.02);
    const s = esfera(1, mat, { escala: tam, pos: p, seg: 24 });
    s.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), n).multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), giro));
    g.add(s);
  };
  switch (pl.estilo) {
    case 'cola_ondulada': {
      arriba(0.9); atras(2.12);
      mechon(30, -60, [0.3, 0.1, 0.09], -0.5); mechon(-2, -57, [0.3, 0.1, 0.09], -0.22); mechon(-34, -50, [0.27, 0.1, 0.085], 0.12); mechon(-58, -36, [0.2, 0.09, 0.08], 0.7);
      const pts = [[a * 0.34, b * 0.78, -c * 0.5], [a * 0.98, b * 1.02, -c * 0.66], [a * 1.42, b * 0.5, -c * 0.52], [a * 1.3, -b * 0.22, -c * 0.44], [a * 1.5, -b * 0.84, -c * 0.36], [a * 1.3, -b * 1.34, -c * 0.3]];
      g.add(tubo(pts, (t) => (t < 0.22 ? 0.13 + t * 0.5 : 0.24 * (1 - (t - 0.22) / 0.78) ** 0.75 + 0.02), mat, { seg: 64, radial: 20 }));
      g.add(toro(0.15, 0.04, material('hule', pl.liga || '#f2c230'), { pos: [a * 0.6, b * 0.9, -c * 0.57], rot: [0.5, 0.9, 0.7] }));
      const r = rnd.rama('mechones');
      for (let i = 0; i < 5; i++) {
        const x0 = r.entre(-a * 0.4, a * 0.5);
        const z0 = r.entre(-c * 0.3, c * 0.3);
        const y0 = b * 1.04 * Math.sqrt(Math.max(0.2, 1 - (x0 / a) ** 2 - (z0 / c) ** 2));
        g.add(tubo([[x0, y0, z0], [x0 + r.entre(-0.06, 0.06), y0 + 0.1, z0 - 0.03], [x0 + r.entre(-0.12, 0.12), y0 + 0.15, z0 - 0.09]], (t) => 0.013 * (1 - t * 0.6), mat, { seg: 10, radial: 6 }));
      }
      break;
    }
    case 'monos_afro': {
      arriba(0.92); atras(2.1);
      const r = rnd.rama('monos');
      const mate = material('pelo', pl.color, { roughness: 0.62, clearcoat: 0.05 });
      for (const lado of [-1, 1]) {
        const centro = new THREE.Vector3(lado * a * 0.9, b * 1.14, -c * 0.12);
        g.add(esfera(a * 0.4, mate, { pos: centro, seg: 24 }));
        for (let i = 0; i < 64; i++) {
          const u = r.entre(-1, 1);
          const th = r.entre(0, TAU);
          const q = Math.sqrt(1 - u * u);
          const R = a * r.entre(0.34, 0.44);
          g.add(esfera(a * r.entre(0.11, 0.17), mate, { pos: [centro.x + q * Math.cos(th) * R, centro.y + u * R, centro.z + q * Math.sin(th) * R], seg: 14 }));
        }
        (pl.ligas || ['#ff4f6d', '#ffd23f', '#35c9a5']).forEach((color, i) => {
          const base = new THREE.Vector3(lado * a * (0.5 + i * 0.075), b * (0.8 + i * 0.062), -c * 0.08);
          const t = toro(a * 0.2, 0.034, material('hule', color), { pos: base });
          t.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), new THREE.Vector3(lado * 0.62, 0.78, -0.05).normalize());
          g.add(t);
        });
      }
      break;
    }
    case 'lacio_hombros': {
      arriba(0.98, 1.06);
      const ap = 2.0; // abertura al frente, en radianes
      g.add(torno([[0.05, b * 1.07], [0.55, b * 0.99], [0.9, b * 0.62], [1.02, 0], [1.06, -b * 0.7], [1.0, -b * 1.3], [0.84, -b * 1.5]], mat, { phiInicio: ap / 2, phiLargo: TAU - ap, escalaX: a * 1.09, escalaZ: c * 1.13, doble: true }));
      break;
    }
    case 'mono':
      arriba(0.92); atras(2.1);
      g.add(esfera(a * 0.44, mat, { pos: [0, b * 1.12, -c * 0.3], escala: [1, 0.92, 1] }));
      break;
    case 'trenza': {
      arriba(0.95); atras(2.1);
      const k = pl.lado ?? 1;
      g.add(trenza(mat, [[k * a * 0.92, -b * 0.35, -c * 0.1], [k * a * 0.92, -b * 0.95, c * 0.3], [k * a * 0.66, -b * 1.6, c * 0.56], [k * a * 0.5, -b * 2.35, c * 0.52]], 0.095, 0.06, 10));
      break;
    }
    case 'trenzas':
      arriba(0.95); atras(2.1);
      for (const k of [-1, 1]) g.add(trenza(mat, [[k * a * 0.95, -b * 0.3, -c * 0.05], [k * a * 1.06, -b * 0.9, c * 0.12], [k * a * 1.04, -b * 1.7, c * 0.2]], 0.09, 0.06, 8));
      break;
    case 'cola_baja':
      arriba(0.92); atras(2.12);
      g.add(tubo([[a * 0.2, -b * 0.7, -c * 0.8], [a * 0.72, -b * 1.1, -c * 0.66], [a * 0.98, -b * 1.75, -c * 0.2], [a * 0.9, -b * 2.2, c * 0.05]], (t) => 0.13 * (1 - t) ** 0.7 + 0.025, mat));
      break;
    default: // corto
      arriba(1.0, 1.04 + (pl.alto ?? 10) * 0.0015); atras(1.98);
      for (const lado of [-1, 1]) g.add(esfera(1, mat, { escala: [0.05, b * 0.3, c * 0.2], pos: [lado * a * 0.99, b * 0.3, c * 0.1], seg: 16 }));
      if (pl.despeinado && !tapado) {
        const r = rnd.rama('mechones');
        for (let i = 0; i < 4; i++) {
          const x0 = r.entre(-a * 0.4, a * 0.4);
          const z0 = r.entre(-c * 0.1, c * 0.4);
          const y0 = b * 1.04 * Math.sqrt(Math.max(0.2, 1 - (x0 / a) ** 2 - (z0 / c) ** 2));
          g.add(tubo([[x0, y0, z0], [x0 + r.entre(-0.05, 0.05), y0 + 0.08, z0 + 0.02], [x0 + r.entre(-0.1, 0.1), y0 + 0.12, z0 + 0.07]], (t) => 0.03 * (1 - t * 0.7), mat, { seg: 10, radial: 8 }));
        }
      }
  }
  return g;
}

// ---------- Sombreros ---------------------------------------------------------
function sombrero3d(dim, spec, rnd) {
  const s = spec.sombrero;
  const g = new THREE.Group();
  if (!s) return g;
  const { a, b, c } = dim;
  const ala = (radio, mat, o = {}) => {
    const y = b * (o.y ?? 0.6);
    const m = torno([[0.84, y + 0.035], [radio * 0.7, y + 0.01], [radio, y - 0.05], [radio + 0.015, y - 0.075], [radio * 0.7, y - 0.03], [0.84, y]], mat, { escalaX: a, escalaZ: c * 1.04, seg: 96 });
    if (o.ondas) {
      const pos = m.geometry.getAttribute('position');
      for (let i = 0; i < pos.count; i++) {
        const r = Math.hypot(pos.getX(i), pos.getZ(i));
        pos.setY(i, pos.getY(i) + Math.sin(Math.atan2(pos.getZ(i), pos.getX(i)) * 4 + 0.6) * 0.055 * Math.max(0, r - 0.9));
      }
      m.geometry.computeVertexNormals();
    }
    return m;
  };
  const banda = (color, y0 = 0.62, y1 = 0.82, r = 0.92) => torno([[r + 0.015, b * y0], [r - 0.03, b * y1]], material('tela', color), { escalaX: a, escalaZ: c * 1.04, suave: false });
  switch (s.tipo) {
    case 'lona': {
      const mat = material('tela', s.color);
      g.add(torno([[0.02, b * 1.4], [0.5, b * 1.37], [0.84, b * 1.14], [0.92, b * 0.6]], mat, { escalaX: a, escalaZ: c * 1.04 }), ala(1.42, mat));
      break;
    }
    case 'paja': {
      const mat = material('paja', s.color);
      g.add(torno([[0.02, b * 1.33], [0.5, b * 1.3], [0.82, b * 1.1], [0.9, b * 0.6]], mat, { escalaX: a, escalaZ: c * 1.04 }), ala(1.7, mat), banda(s.banda || '#c8402f'));
      break;
    }
    case 'viejo': {
      const mat = material('paja', s.color);
      g.add(torno([[0.02, b * 1.33], [0.48, b * 1.32], [0.8, b * 1.1], [0.9, b * 0.6]], mat, { escalaX: a, escalaZ: c * 1.04 }), ala(1.56, mat, { ondas: true }), banda(s.banda || '#5b3a22'));
      break;
    }
    case 'panama': {
      const mat = material('tela', s.color, { roughness: 0.7 });
      g.add(torno([[0.02, b * 1.3], [0.26, b * 1.43], [0.62, b * 1.42], [0.82, b * 1.22], [0.88, b * 0.6]], mat, { escalaX: a, escalaZ: c * 1.04 }), ala(1.56, mat), banda(s.banda || '#2b2330', 0.62, 0.84, 0.9));
      break;
    }
    case 'gorra': {
      const mat = material('tela', s.color);
      g.add(casquete(dim, mat, 1.075, 1.1));
      const pts = [];
      for (let i = 0; i <= 20; i++) { const t = (i / 20) * Math.PI; pts.push([Math.cos(t) * a * 0.86, Math.sin(t) * c * 0.92]); }
      const visera = chapa(pts, 0.035, material('tela', mezcla(s.color, '#1b0f33', 0.2)), { bisel: 0.012 });
      visera.rotation.set(Math.PI / 2 + 0.18, 0, 0);
      visera.position.set(0, b * 0.5, c * 0.62);
      if (s.alreves) { visera.rotation.set(-Math.PI / 2 - 0.25, 0, 0); visera.position.set(0, b * 0.4, -c * 0.62); }
      g.add(visera);
      g.add(esfera(0.045, mat, { pos: [0, b * 1.075, 0], escala: [1, 0.5, 1], seg: 14 }));
      if (s.alreves) g.add(toro(a * 0.3, 0.022, material('tela', mezcla(s.color, '#1b0f33', 0.4)), { arco: Math.PI, pos: [0, b * 0.5, c * 0.97], escala: [1, 0.72, 1] }));
      break;
    }
    case 'panuelo': {
      const r = rnd.rama('panuelo');
      const tex = lienzo(1024, 512, (x, w, h) => {
        x.fillStyle = s.color; x.fillRect(0, 0, w, h);
        x.fillStyle = s.motivo || '#ffffff';
        for (let i = 0; i < 46; i++) {
          const py = r.entre(h * 0.08, h * 0.4);
          const q = r.entre(11, 17);
          x.beginPath(); x.ellipse(r.entre(0, w), py, q / Math.max(0.3, Math.sin((py / h) * Math.PI)), q, 0, 0, TAU); x.fill();
        }
      });
      const mat = conTextura(material('tela', s.color), tex);
      g.add(esfera(1, ladoDoble(mat), { escala: [a * 1.09, b * 1.12, c * 1.1], theta: [0, 1.18], seg: 56 }));
      const liso = material('tela', s.color);
      const nudo = [a * 0.3, b * 1.16, c * 0.34];
      g.add(esfera(0.085, liso, { pos: nudo }));
      g.add(esfera(1, liso, { escala: [0.2, 0.1, 0.07], pos: [nudo[0] - 0.19, nudo[1] + 0.09, nudo[2]], seg: 20 }), esfera(1, liso, { escala: [0.2, 0.1, 0.07], pos: [nudo[0] + 0.19, nudo[1] + 0.1, nudo[2]], seg: 20 }));
      g.children.at(-2).rotation.z = -0.5;
      g.children.at(-1).rotation.z = 0.5;
      break;
    }
    default:
  }
  return g;
}

// ---------- Cabeza completa ---------------------------------------------------
// c: { rx, ry } en px. Devuelve { grupo, dim, sup } con el centro de la cabeza en el origen del grupo.
export function cabeza3d(c, spec, expr, rnd, o = {}) {
  let e = expresion(expr);
  if (o.mirada && typeof e.ojos === 'number') e = { ...e, mira: [o.mirada[0] ?? 0, o.mirada[1] ?? e.mira?.[1] ?? 0] };
  const dim = { a: c.rx * U, b: c.ry * U, c: c.ry * U * 0.97, rx: c.rx, ry: c.ry };
  const m = medidasCara(c, spec);
  const sup = superficie(dim);
  const g = new THREE.Group();
  const piel = material('piel', spec.piel);
  const colorPelo = spec.pelo?.color || '#2a1a14';
  const colorLinea = mezcla(colorPelo, '#140a10', 0.62);

  const craneo = esfera(1, conTextura(piel, texturaCara(dim, spec, e, m, rnd)), { escala: [dim.a, dim.b, dim.c], seg: 72 });
  g.add(craneo);
  for (const lado of [-1, 1]) {
    g.add(esfera(1, piel, { escala: [dim.a * 0.15, dim.a * 0.2, dim.a * 0.1], pos: [lado * (dim.a - 0.005), -m.orejaY * U, -0.02], seg: 24 }));
  }
  // Nariz.
  const nz = (spec.nariz ?? 7) * U * 1.08;
  const pn = sup(0, m.ny);
  g.add(esfera(nz, piel, { escala: [1, 0.82, 0.8], pos: pn.p.clone().addScaledVector(pn.n, -nz * 0.3), seg: 24 }));
  // Ojos, con la mirada corregida para que sigan viendo a cámara aunque el cuerpo gire.
  for (const lado of [-1, 1]) g.add(ojo(dim, sup, lado, m, e, spec, colorLinea, o.compensa || 0));
  // Cejas.
  const [alto, inc, asim] = e.cejas || [0, 0];
  const colorCeja = spec.cejas || mezcla(colorPelo, '#140a10', 0.3);
  const rCeja = (spec.cejaGrosor ?? 5) * 0.5 * U;
  for (const lado of [-1, 1]) {
    const by = m.ey - m.eh - 9 + alto * 0.8 + (asim && lado > 0 ? -6 : 0);
    const pts = [sup(lado * (m.ex - m.ew * 1.05), by + inc * 0.6, 0.012).p, sup(lado * m.ex, by - 6 - Math.abs(inc) * 0.1, 0.014).p, sup(lado * (m.ex + m.ew * 1.2), by - inc * 0.22 + 2, 0.012).p];
    g.add(tubo(pts, (t) => rCeja * (0.75 + 0.45 * Math.sin(Math.PI * Math.min(1, t * 1.4))), material('pelo', colorCeja, { clearcoat: 0 }), { seg: 16, radial: 8 }));
  }
  // Bigote en volumen.
  const v = spec.vello;
  if (v?.bigote) {
    const mat = material('pelo', v.color || colorPelo);
    const y0 = m.ny + (spec.nariz ?? 7) + 4;
    for (const lado of [-1, 1]) {
      const pts = v.bigote === 'manubrio'
        ? [sup(lado * 1, y0 + 2, 0.02).p, sup(lado * 14, y0 + 0, 0.03).p, sup(lado * 28, y0 + 3, 0.03).p, sup(lado * 40, y0 - 2, 0.04).p, sup(lado * 45, y0 - 12, 0.055).p]
        : [sup(lado * 1, y0 + 2, 0.02).p, sup(lado * 12, y0 + 2, 0.03).p, sup(lado * 23, y0 + 10, 0.025).p];
      g.add(tubo(pts, (t) => (v.bigote === 'manubrio' ? 0.036 * (1 - t) ** 0.6 + 0.008 : 0.04 * (1 - t * 0.75)), mat, { seg: 24, radial: 10 }));
    }
  }
  g.add(pelo3d(dim, sup, spec, rnd), sombrero3d(dim, spec, rnd));
  return { grupo: g, dim, sup, medidas: m };
}
