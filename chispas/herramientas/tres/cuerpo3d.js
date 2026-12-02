// El cuerpo en 3D: torso, ropa, piernas, calzado, brazos, accesorios y objetos. Origen: el piso, entre los pies.
import { THREE, U, v3, material, conTextura, esfera, miembro, torno, tubo, toro, caja, cono, cilindro, chapa, lienzo, texturaRayas, texturaMotivos, texturaManchas, mezcla } from './formas.js';

const Y = (px) => -px * U;
const rad = (g) => (g * Math.PI) / 180;
const TAU = Math.PI * 2;

// ---------- Objetos que se llevan en la mano (la mano queda en el origen) ----
export const OBJETOS3D = {
  libreta() {
    const tex = lienzo(256, 340, (x, w, h) => {
      x.fillStyle = '#fff6dc'; x.fillRect(0, 0, w, h); x.fillStyle = '#e2563f'; x.fillRect(0, 0, w, 62);
      x.strokeStyle = '#8fb3d9'; x.lineWidth = 5; for (let i = 0; i < 5; i++) { x.beginPath(); x.moveTo(34, 120 + i * 46); x.lineTo(w - 34, 120 + i * 46); x.stroke(); }
    });
    const g = new THREE.Group();
    g.add(caja(0.3, 0.4, 0.045, [material('tela', '#fff6dc'), material('tela', '#fff6dc'), material('tela', '#e2563f'), material('tela', '#fff6dc'), conTextura(material('tela', '#fff6dc'), tex), material('tela', '#fff6dc')], { pos: [0, 0.16, 0.02] }));
    for (let i = 0; i < 6; i++) g.add(toro(0.022, 0.006, material('metal', '#9aa0aa'), { pos: [-0.11 + i * 0.044, 0.365, 0.02], rot: [0, Math.PI / 2, 0] }));
    return g;
  },
  cuaderno() {
    const tex = lienzo(256, 330, (x, w, h) => {
      x.fillStyle = '#3d6fd1'; x.fillRect(0, 0, w, h); x.fillStyle = '#ffd23f'; x.translate(w / 2, h / 2 - 10);
      x.beginPath(); for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU - Math.PI / 2; const r = i % 2 ? 22 : 70; x.lineTo(Math.cos(a) * r, Math.sin(a) * r); } x.fill();
    });
    const azul = material('tela', '#3d6fd1');
    return caja(0.32, 0.42, 0.05, [azul, azul, azul, azul, conTextura(azul, tex), azul], { pos: [0, 0.16, 0.02] });
  },
  bola() {
    const tex = lienzo(1024, 512, (x, w, h) => {
      x.fillStyle = '#fbfbfb'; x.fillRect(0, 0, w, h); x.fillStyle = '#26222c';
      for (const [u, v, r] of [[0.25, 0.5, 60], [0.05, 0.3, 56], [0.45, 0.3, 56], [0.12, 0.74, 56], [0.38, 0.74, 56], [0.75, 0.5, 60], [0.6, 0.26, 56], [0.9, 0.3, 56], [0.62, 0.76, 56], [0.9, 0.74, 56]]) {
        x.beginPath(); x.ellipse(u * w, v * h, r / Math.max(0.35, Math.sin(v * Math.PI)), r, 0, 0, TAU); x.fill();
      }
    });
    return esfera(0.23, conTextura(material('hule', '#ffffff', { roughness: 0.35 }), tex), { seg: 40 });
  },
  baguette() {
    const g = new THREE.Group();
    g.add(miembro([0, -0.22, 0], [0, 0.92, 0], 0.095, 0.085, conTextura(material('madera', '#e0a95a'), texturaRayas('#e0a95a', '#b9742f', 6, 0.16))));
    return g;
  },
  copo() {
    const g = new THREE.Group();
    g.add(cono(0.14, 0.36, material('tela', '#f6efe0'), { pos: [0, 0.04, 0], rot: [Math.PI, 0, 0] }));
    g.add(esfera(0.17, material('brillante', '#e8394a'), { pos: [0, 0.27, 0], escala: [1, 0.92, 1] }));
    g.add(esfera(0.13, material('brillante', '#fffbee'), { pos: [0, 0.38, 0.01], escala: [1, 0.36, 1] }));
    return g;
  },
  cacao() {
    const g = new THREE.Group();
    g.add(esfera(1, material('madera', '#f0a52e'), { escala: [0.15, 0.3, 0.15], pos: [0, 0.1, 0] }));
    for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU; g.add(esfera(1, material('madera', '#d98a1d'), { escala: [0.03, 0.28, 0.03], pos: [Math.cos(a) * 0.13, 0.1, Math.sin(a) * 0.13], seg: 12 })); }
    return g;
  },
  jicara() {
    const g = new THREE.Group();
    g.add(torno([[0.01, -0.02], [0.13, 0.0], [0.19, 0.1], [0.185, 0.2], [0.17, 0.2], [0.17, 0.12], [0.12, 0.03], [0.01, 0.02]], material('madera', '#7a4a24')));
    g.add(cilindro(0.165, 0.165, 0.02, material('brillante', '#4a2814'), { pos: [0, 0.15, 0] }));
    return g;
  },
  canasto() {
    const g = new THREE.Group();
    const mimbre = conTextura(material('paja', '#c98f4c'), texturaRayas('#c98f4c', '#a8743a', 7, 0.3));
    g.add(torno([[0.01, -0.3], [0.19, -0.29], [0.26, -0.08], [0.27, -0.04], [0.24, -0.06], [0.17, -0.26], [0.01, -0.27]], mimbre));
    g.add(toro(0.23, 0.022, material('paja', '#a8743a'), { arco: Math.PI, pos: [0, -0.06, 0] }));
    g.add(esfera(1, material('madera', '#d99a4e'), { escala: [0.13, 0.09, 0.1], pos: [-0.07, -0.05, 0.02] }), esfera(1, material('madera', '#c98237'), { escala: [0.13, 0.09, 0.1], pos: [0.09, -0.04, -0.02] }));
    return g;
  },
  remo() {
    const g = new THREE.Group();
    g.add(cilindro(0.035, 0.035, 2.1, material('madera', '#b88652'), { pos: [0, 0.75, 0] }));
    g.add(esfera(1, material('madera', '#d6a56c'), { escala: [0.15, 0.36, 0.035], pos: [0, 2.0, 0] }));
    return g;
  },
  lapiz() {
    const g = new THREE.Group();
    g.add(cilindro(0.028, 0.028, 0.34, material('hule', '#f7c531', { roughness: 0.4 }), { rot: [0, 0, Math.PI / 2], seg: 6 }));
    g.add(cono(0.028, 0.08, material('madera', '#f0d2a8'), { pos: [0.21, 0, 0], rot: [0, 0, -Math.PI / 2], seg: 12 }));
    g.add(cilindro(0.03, 0.03, 0.05, material('hule', '#f58fa3'), { pos: [-0.195, 0, 0], rot: [0, 0, Math.PI / 2] }));
    return g;
  },
};

function pie(x, lado, pi, cal, spec) {
  const g = new THREE.Group();
  const w = pi.w;
  const tipo = cal.tipo || 'descalzo';
  const piel = material('piel', spec.piel);
  if (tipo === 'botas') {
    const mat = material('hule', cal.color || '#d93a32');
    const alto = (cal.alto ?? 58) * U;
    const a = ((w + 10) / 2) * U;
    const b = ((w + 7) / 2) * U;
    const cana = torno([[b * 0.96, 0.05], [b, 0.2], [a, alto - 0.02], [a + 0.016, alto], [a - 0.012, alto + 0.012], [a - 0.03, alto - 0.03]], mat);
    cana.position.x = x;
    g.add(cana, esfera(1, mat, { escala: [b * 1.08, 0.12, b * 1.95], pos: [x + lado * 0.015, 0.12, 0.13] }));
    g.add(esfera(1, material('hule', mezcla(cal.color || '#d93a32', '#1b0f33', 0.45)), { escala: [b * 1.1, 0.035, b * 2.0], pos: [x + lado * 0.015, 0.034, 0.13] }));
  } else if (tipo === 'sandalias') {
    const cuero = material('madera', cal.color || '#8a5a36');
    g.add(esfera(1, cuero, { escala: [0.15, 0.035, 0.27], pos: [x, 0.036, 0.1] }));
    g.add(esfera(1, piel, { escala: [0.125, 0.078, 0.225], pos: [x, 0.11, 0.1] }));
    g.add(toro(0.128, 0.022, cuero, { arco: Math.PI, pos: [x, 0.085, 0.17], escala: [1, 0.78, 1] }));
    g.add(toro(0.12, 0.02, cuero, { arco: Math.PI, pos: [x, 0.09, 0.02], escala: [1, 0.86, 1] }));
  } else if (tipo === 'tenis' || tipo === 'zapatos') {
    const c = cal.color || '#4a3a34';
    g.add(esfera(1, material(tipo === 'tenis' ? 'tela' : 'hule', c, tipo === 'tenis' ? {} : { roughness: 0.4 }), { escala: [0.15, 0.115, 0.27], pos: [x, 0.125, 0.1] }));
    g.add(esfera(1, material('hule', tipo === 'tenis' ? '#ffffff' : mezcla(c, '#000000', 0.4), { roughness: 0.5 }), { escala: [0.158, 0.045, 0.28], pos: [x, 0.046, 0.1] }));
    if (tipo === 'tenis') for (const k of [0, 1]) g.add(caja(0.14, 0.018, 0.02, material('tela', '#ffffff'), { pos: [x, 0.21 - k * 0.03, 0.19 + k * 0.06], rot: [-0.5, 0, 0] }));
  } else {
    g.add(esfera(1, piel, { escala: [0.13, 0.08, 0.23], pos: [x, 0.082, 0.1] }));
    for (let i = 0; i < 4; i++) g.add(esfera(0.036 - i * 0.004, piel, { pos: [x - lado * 0.075 + lado * i * 0.052, 0.05, 0.31 - i * 0.012], seg: 14 }));
  }
  return g;
}

// Devuelve { grupo, manos: { izq, der }, frente(x, y), yHombro }
export function cuerpo3d(P, spec, pose, objetos, rnd) {
  const { hombro: h, cintura: ci, cadera: ca, cuello: cu, pierna: pi, brazo: b } = P;
  const g = new THREE.Group();
  const piel = material('piel', spec.piel);
  const arr = spec.arriba || { tipo: 'camiseta', color: '#ffffff' };
  const inf = spec.abajo || { tipo: 'short', color: '#f2c230' };
  const cal = spec.calzado || { tipo: 'descalzo' };
  const yH = Y(h.y);
  const yCi = Y(ci.y);
  const yCa = Y(ca.y);
  const kz = spec.edad === 'nino' ? 0.78 : spec.complexion === 'robusto' ? 0.84 : 0.7;
  const perfil = [[0.02, yCa - 0.1], [ca.x * U * 0.88, yCa - 0.07], [ca.x * U, yCa + 0.05], [ci.x * U * 0.97, yCi], [h.x * U * 0.99, yH - 0.27], [h.x * U * 0.96, yH - 0.08], [h.x * U * 0.66, yH + 0.055], [(cu.w / 2) * U + 0.04, yH + 0.12]];
  const rTorso = (y) => {
    if (y <= perfil[1][1]) return perfil[1][0];
    for (let i = 1; i < perfil.length - 1; i++) {
      const [r0, y0] = perfil[i];
      const [r1, y1] = perfil[i + 1];
      if (y <= y1) return r0 + ((r1 - r0) * (y - y0)) / (y1 - y0);
    }
    return perfil.at(-1)[0];
  };
  const frente = (x, y, afuera = 0) => {
    const r = rTorso(y);
    return kz * Math.sqrt(Math.max(0.0004, r * r - Math.min(x * x, r * r * 0.96))) + afuera;
  };

  // --- Piernas, calzado y prenda de abajo.
  const largo = inf.tipo === 'pantalon';
  const telaAbajo = material('tela', inf.color, inf.mezclilla ? { roughness: 0.95 } : {});
  for (const lado of [-1, 1]) {
    const x0 = lado * pi.x * U;
    const x1 = lado * pi.x * 1.14 * U;
    const r = (pi.w / 2) * U;
    g.add(miembro([x0, yCa - 0.04, 0], [x1, 0.19, 0], r + (largo ? 0.02 : 0), (r + (largo ? 0.02 : 0)) * 0.86, largo ? telaAbajo : piel));
    g.add(pie(x1, lado, pi, cal, spec));
    if (inf.tipo === 'short') {
      const t = Math.min(0.92, ((inf.largo ?? 44) * U) / (yCa - 0.04 - 0.19));
      g.add(miembro([x0, yCa - 0.02, 0], [x0 + (x1 - x0) * t, yCa - 0.04 - (yCa - 0.23) * t, 0], r + 0.05, r + 0.045, telaAbajo));
    }
  }
  if (inf.tipo === 'falda') {
    const yb = yCa - (inf.largo ?? 90) * U;
    const base = material('tela', inf.color);
    const mat = inf.estampado ? conTextura(base, texturaMotivos(inf.color, inf.estampado, rnd.rama('falda'), 1.4)) : base;
    g.add(torno([[ci.x * U + 0.012, yCi + 0.03], [ca.x * U * 1.1, yCa + 0.02], [ca.x * U * (inf.vuelo ?? 1.5) * 0.92, (yCa + yb) / 2], [ca.x * U * (inf.vuelo ?? 1.5), yb]], mat, { escalaZ: 0.9, doble: true }));
  } else {
    g.add(esfera(1, telaAbajo, { escala: [ca.x * U * 1.0, 0.13, ca.x * U * kz * 1.02], pos: [0, yCa - 0.05, 0] }));
  }

  // --- Cuello y torso.
  g.add(cilindro((cu.w / 2) * U * 0.94, (cu.w / 2) * U * 0.9, 0.36, piel, { pos: [0, yH + 0.22, 0] }));
  const telaBase = material('tela', arr.color);
  let telaTorso = telaBase;
  if (arr.rayas) telaTorso = conTextura(telaBase, texturaRayas(arr.color, arr.rayas, 9, 0.46));
  else if (arr.estampado) telaTorso = conTextura(telaBase, texturaMotivos(arr.color, arr.estampado, rnd.rama('arriba')));
  g.add(torno(perfil, telaTorso, { escalaZ: kz }));
  const borde = material('tela', mezcla(arr.color, '#1b0f33', arr.rayas ? 0.06 : 0.14));
  g.add(toro((cu.w / 2) * U + 0.05, 0.024, arr.rayas ? material('tela', arr.rayas) : borde, { pos: [0, yH + 0.115, 0], rot: [Math.PI / 2, 0, 0], escala: [1, 0.9, 1] }));

  if (arr.tipo === 'camisa' || arr.tipo === 'saco') {
    const claro = material('tela', mezcla(arr.color, '#ffffff', 0.14));
    for (const lado of [-1, 1]) {
      const sol = chapa([[0, 0], [lado * 0.17, -0.015], [lado * 0.035, -0.2]], 0.022, claro, { bisel: 0.008 });
      sol.position.set(lado * 0.02, yH + 0.115, frente(lado * 0.07, yH + 0.03) + 0.045);
      sol.rotation.set(-0.5, lado * 0.42, 0);
      g.add(sol);
    }
    if (arr.tipo === 'camisa') {
      for (let i = 0; i < 4; i++) { const y = yH - 0.12 - i * ((yH - yCa - 0.2) / 3.6); g.add(esfera(0.022, material('brillante', mezcla(arr.color, '#ffffff', 0.55)), { pos: [0, y, frente(0, y) + 0.008], seg: 12, escala: [1, 1, 0.5] })); }
      if (arr.bolsillos) for (const lado of [-1, 1]) { const x = lado * h.x * U * 0.5; const y = yH - 0.4; const bol = caja(0.2, 0.18, 0.025, material('tela', mezcla(arr.color, '#23124a', 0.07)), { pos: [x, y, frente(x, y) + 0.004], redondeo: 0.03 }); bol.rotation.y = lado * 0.42; g.add(bol); }
    } else {
      const yV = yH - 0.74;
      g.add(torno([[rTorso(yH + 0.1) + 0.012, yH + 0.1], [rTorso(yH - 0.3) + 0.014, yH - 0.3], [rTorso(yV) + 0.012, yV]], material('tela', arr.camisa || '#bfe0f5'), { escalaZ: kz, phiInicio: -0.24, phiLargo: 0.48, doble: true }));
      for (const lado of [-1, 1]) {
        const lap = chapa([[0, 0], [lado * 0.24, -0.3], [lado * 0.02, -0.82]], 0.024, claro, { bisel: 0.01 });
        lap.position.set(lado * 0.085, yH + 0.1, frente(lado * 0.16, yH - 0.25) + 0.05);
        lap.rotation.set(-0.12, lado * 0.5, 0);
        g.add(lap);
      }
      for (let i = 0; i < 2; i++) { const y = yV - 0.1 - i * 0.2; g.add(esfera(0.028, material('brillante', mezcla(arr.color, '#23124a', 0.3)), { pos: [0.02, y, frente(0.02, y) + 0.012], seg: 12, escala: [1, 1, 0.5] })); }
      if (arr.panuelo) { const x = h.x * U * 0.5; const y = yH - 0.42; g.add(cono(0.05, 0.11, material('tela', arr.panuelo), { pos: [x, y, frente(x, y) + 0.02], seg: 4 })); }
    }
  }

  // --- Delantal: peto y falda que abrazan el frente del torso.
  if (spec.delantal) {
    const d = spec.delantal;
    const color = d.color || '#f4efe6';
    const base = material('tela', color);
    const mat = d.manchas ? conTextura(base, texturaManchas(color, d.manchas === 'harina' ? '#ffffff' : mezcla(color, '#23124a', 0.35), rnd.rama('delantal'), d.manchas === 'harina' ? 0.9 : 0.4)) : base;
    const yb = yCa - (d.largo ?? 48) * U;
    const yPeto = yH - 0.24;
    const pts = [];
    for (let i = 0; i <= 6; i++) { const y = yPeto + ((yCi - yPeto) * i) / 6; pts.push([rTorso(y) + 0.022, y]); }
    g.add(torno(pts, mat, { escalaZ: kz, phiInicio: -0.56, phiLargo: 1.12, doble: true, suave: false }));
    const fal = [];
    for (let i = 0; i <= 8; i++) { const y = yCi + 0.03 + ((yb - yCi - 0.03) * i) / 8; fal.push([Math.max(rTorso(Math.max(y, yCa - 0.06)), ca.x * U * (1 + i * 0.012)) + 0.03, y]); }
    g.add(torno(fal, mat, { escalaZ: kz, phiInicio: -1.38, phiLargo: 2.76, doble: true, suave: false }));
    g.add(torno([[rTorso(yCi) + 0.03, yCi + 0.035], [rTorso(yCi) + 0.03, yCi - 0.015]], material('tela', mezcla(color, '#23124a', 0.14)), { escalaZ: kz, suave: false, doble: true }));
    for (const lado of [-1, 1]) {
      const r = rTorso(yPeto) + 0.03;
      g.add(tubo([[lado * r * Math.sin(0.5), yPeto, kz * r * Math.cos(0.5)], [lado * 0.2, yH - 0.02, frente(lado * 0.2, yH - 0.02) + 0.03], [lado * ((cu.w / 2) * U + 0.05), yH + 0.13, 0.03], [lado * ((cu.w / 2) * U + 0.02), yH + 0.1, -0.12]], 0.024, base, { seg: 20, radial: 8 }));
    }
    const yBol = yCi - 0.3;
    g.add(caja(0.3, 0.22, 0.03, material('tela', mezcla(color, '#23124a', 0.07)), { pos: [0, yBol, kz * (Math.max(rTorso(yBol), ca.x * U) + 0.04) + 0.012], redondeo: 0.04 }));
  }

  // --- Accesorios.
  for (const acc of spec.accesorios || []) {
    const [nombre, o] = Array.isArray(acc) ? acc : [acc, {}];
    if (nombre === 'collar_conchita') {
      const y = yH - 0.16;
      g.add(tubo([[-(cu.w / 2) * U - 0.03, yH + 0.1, 0.06], [-0.07, yH - 0.06, frente(0.07, yH - 0.06) + 0.012], [0, y, frente(0, y) + 0.014], [0.07, yH - 0.06, frente(0.07, yH - 0.06) + 0.012], [(cu.w / 2) * U + 0.03, yH + 0.1, 0.06]], 0.009, material('tela', '#f4e6c2'), { seg: 28, radial: 6 }));
      g.add(esfera(1, material('brillante', '#fff1dc', { roughness: 0.3 }), { escala: [0.062, 0.066, 0.022], pos: [0, y - 0.05, frente(0, y - 0.05) + 0.02], seg: 20 }));
    } else if (nombre === 'bolso_tejido') {
      const c = o.color || '#d9a15c';
      const pts = [];
      for (let i = 0; i <= 8; i++) { const t = i / 8; const x = 0.2 - t * (0.2 + ca.x * U * 0.98); const y = yH + 0.08 - t * (yH + 0.08 - yCa - 0.12); pts.push([x, y, frente(x, y) + 0.022]); }
      g.add(tubo(pts, 0.032, material('tela', c), { seg: 36, radial: 8 }));
      const tex = lienzo(256, 256, (x, w, hh) => {
        x.fillStyle = c; x.fillRect(0, 0, w, hh); x.lineWidth = 12; x.lineJoin = 'round';
        [['#b8402e', 78], ['#2c2530', 132], ['#f4e6c2', 186]].forEach(([col, yy]) => { x.strokeStyle = col; x.beginPath(); for (let i = 0; i <= 8; i++) x.lineTo(i * 32, yy + (i % 2 ? -18 : 18)); x.stroke(); });
      });
      const bx = -ca.x * U - 0.1;
      const by = yCa - 0.06;
      const tela = material('tela', c);
      g.add(caja(0.4, 0.42, 0.15, [tela, tela, tela, tela, conTextura(tela, tex), tela], { pos: [bx, by, 0.17], redondeo: 0.07 }));
      const jx = bx - 0.1;
      const jy = by - 0.46;
      g.add(tubo([[bx - 0.08, by - 0.2, 0.2], [jx - 0.04, jy + 0.3, 0.22], [jx, jy + 0.2, 0.2]], 0.01, material('madera', '#8b6a3e'), { seg: 12, radial: 6 }));
      const jic = OBJETOS3D.jicara();
      jic.position.set(jx, jy, 0.2);
      jic.rotation.set(0.5, 0, 0.3);
      jic.scale.setScalar(0.8);
      g.add(jic);
    } else if (nombre === 'salveque') {
      const c = o.color || '#7c9a5b';
      const tela = material('tela', c);
      const r = rnd.rama('salveque');
      const yM = (yH + yCi) / 2;
      g.add(caja(h.x * U * 1.5, yH - yCi + 0.1, 0.26, tela, { pos: [0, yM - 0.02, -kz * rTorso(yM) - 0.1], redondeo: 0.1 }));
      for (const lado of [-1, 1]) {
        const pts = [];
        for (let i = 0; i <= 6; i++) { const t = i / 6; const x = lado * (0.17 + t * 0.14); const y = yH + 0.1 - t * (yH + 0.1 - yCi - 0.1); pts.push([x, y, i === 0 ? 0.0 : frente(x, y) + 0.03]); }
        g.add(tubo(pts, 0.04, tela, { seg: 24, radial: 8 }));
        const k = 2 + r.entero(0, 2);
        const parche = caja(0.1, 0.1, 0.02, material('tela', r.elige(['#e2563f', '#f2c230', '#3d8fd1', '#8e5bb5', '#35c9a5'])), { pos: [pts[k][0], pts[k][1], pts[k][2] + 0.04], redondeo: 0.015 });
        parche.rotation.set(0, lado * 0.5, r.entre(-0.3, 0.3));
        g.add(parche);
      }
    } else if (nombre === 'binoculares') {
      const y = yH - 0.42;
      const z = frente(0, y) + 0.085;
      g.add(tubo([[-(cu.w / 2) * U - 0.02, yH + 0.1, 0.05], [-0.08, y + 0.12, z - 0.03]], 0.012, material('tela', '#2c2530'), { seg: 8, radial: 6 }));
      g.add(tubo([[(cu.w / 2) * U + 0.02, yH + 0.1, 0.05], [0.08, y + 0.12, z - 0.03]], 0.012, material('tela', '#2c2530'), { seg: 8, radial: 6 }));
      for (const lado of [-1, 1]) {
        g.add(cilindro(0.075, 0.06, 0.22, material('hule', '#3a3542', { roughness: 0.45 }), { pos: [lado * 0.085, y, z] }));
        g.add(cilindro(0.065, 0.065, 0.02, material('brillante', '#6fb6d9'), { pos: [lado * 0.085, y - 0.115, z] }));
      }
      g.add(caja(0.08, 0.07, 0.07, material('hule', '#55505e', { roughness: 0.5 }), { pos: [0, y + 0.02, z] }));
    } else if (nombre === 'llaves') {
      const x = ca.x * U * 0.62;
      const y = yCi - 0.12;
      const z = kz * (Math.max(rTorso(y), ca.x * U) + 0.05) + 0.03;
      g.add(toro(0.05, 0.009, material('metal', '#c9ced6'), { pos: [x, y, z] }));
      for (const k of [-1, 1]) { const ll = caja(0.03, 0.15, 0.012, material('metal', '#e2b33c')); ll.position.set(x + k * 0.025, y - 0.1, z + 0.01); ll.rotation.z = k * 0.2; g.add(ll); }
    }
  }

  // --- Brazos. Ángulos desde "caído": 0 abajo, 90 hacia fuera, 180 arriba, negativo hacia el cuerpo.
  const manga = arr.manga || (arr.tipo === 'saco' || arr.tipo === 'camisa' ? 'larga' : 'corta');
  const telaManga = arr.rayas ? conTextura(telaBase, texturaRayas(arr.color, arr.rayas, 3, 0.46)) : telaBase;
  const manos = {};
  const brazos = new THREE.Group();
  for (const [clave, lado] of [['izq', -1], ['der', 1]]) {
    const [a1, a2] = pose[clave];
    const abierta = (pose.abierta || []).includes(clave) && !objetos[clave];
    const rb = (b.w / 2) * U;
    const S = new THREE.Vector3(lado * h.x * 0.93 * U, yH - 0.1, 0);
    const d1 = new THREE.Vector3(lado * Math.sin(rad(a1)), -Math.cos(rad(a1)), 0);
    const E = S.clone().addScaledVector(d1, b.l1 * U);
    E.z = a1 > 100 ? 0.0 : 0.05;
    const d2 = new THREE.Vector3(lado * Math.sin(rad(a2)), -Math.cos(rad(a2)), 0);
    const H = E.clone().addScaledVector(d2, b.l2 * U);
    const rm = b.mano * U;
    if (a2 < -100 && H.y > yH - 0.05) H.z = 0.56;                                    // mano a la barbilla
    else if (Math.abs(H.x) < rTorso(Math.min(H.y, yH)) * 0.92 && H.y < yH) H.z = frente(H.x, H.y) + rm * 0.9; // mano delante del cuerpo
    else H.z = a2 > 100 ? 0.04 : 0.1;
    const larga = manga === 'larga';
    const matBrazo = larga ? telaBase : piel;
    brazos.add(miembro(S, E, rb + (larga ? 0.02 : 0), (rb + (larga ? 0.02 : 0)) * 0.9, matBrazo), miembro(E, H, (rb + (larga ? 0.02 : 0)) * 0.9, (rb + (larga ? 0.012 : 0)) * 0.78, matBrazo));
    if (manga === 'corta') brazos.add(miembro(S, S.clone().lerp(E, 0.5), rb + 0.024, rb + 0.028, telaManga, telaBase));
    if (larga) brazos.add(miembro(H.clone().addScaledVector(d2, -0.05), H.clone().addScaledVector(d2, 0.01), rb * 0.86, rb * 0.86, material('tela', arr.tipo === 'saco' ? arr.camisa || '#bfe0f5' : mezcla(arr.color, '#ffffff', 0.2))));
    const M = H.clone().addScaledVector(d2, rm * 0.55);
    brazos.add(esfera(rm, piel, { pos: M, escala: [1, 1, 0.84], seg: 28 }));
    const base = Math.atan2(d2.y, d2.x);
    if (abierta) {
      for (const gr of [-36, -12, 12, 36]) {
        const an = base + rad(gr);
        brazos.add(miembro([M.x + Math.cos(an) * rm * 0.55, M.y + Math.sin(an) * rm * 0.55, M.z], [M.x + Math.cos(an) * rm * 1.5, M.y + Math.sin(an) * rm * 1.5, M.z + 0.01], rm * 0.27, rm * 0.24, piel));
      }
      const an = base - lado * rad(84);
      brazos.add(miembro([M.x + Math.cos(an) * rm * 0.5, M.y + Math.sin(an) * rm * 0.5, M.z], [M.x + Math.cos(an) * rm * 1.25, M.y + Math.sin(an) * rm * 1.25, M.z + 0.02], rm * 0.29, rm * 0.26, piel));
    } else {
      brazos.add(esfera(rm * 0.44, piel, { pos: [M.x - lado * rm * 0.2 * Math.sign(d2.y || -1), M.y, M.z + rm * 0.72], seg: 16 }));
    }
    manos[clave] = M;
    const obj = objetos[clave];
    if (obj) {
      const od = typeof obj === 'string' ? { tipo: obj } : obj;
      const hacer = OBJETOS3D[od.tipo];
      if (hacer) {
        const o3 = hacer();
        o3.position.set(M.x + (od.dx || 0) * U, M.y - (od.dy || 0) * U, M.z + (od.tipo === 'bola' ? -0.1 : 0.06));
        o3.rotation.z = -rad(od.giro || 0);
        if (od.escala) o3.scale.setScalar(od.escala);
        brazos.add(o3);
      }
    }
  }
  g.add(brazos);
  return { grupo: g, manos, frente, rTorso, kz, yHombro: yH };
}
