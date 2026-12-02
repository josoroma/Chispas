// Cuerpo, ropa, calzado, brazos y accesorios. Origen en el piso, entre los pies; "arriba" es y negativa.
import { n, T, tonos, mezcla, forma, sombraEn, brillo, linea, circulo } from './base.mjs';

const p = (x, y) => `${n(x)},${n(y)}`;
const rad = (g) => (g * Math.PI) / 180;

export function trazoTorso(P) {
  const { hombro: h, cintura: ci, cadera: ca, cuello } = P;
  const tx = cuello.w / 2 + 5;
  const ty = h.y - 9;
  return `M${p(-tx, ty)}C${p(-h.x * 0.72, ty)} ${p(-h.x - 1, h.y - 7)} ${p(-h.x - 1, h.y + 10)}` +
    `Q${p(-ci.x * 0.96, ci.y)} ${p(-ca.x, ca.y)}Q${p(0, ca.y + 9)} ${p(ca.x, ca.y)}` +
    `Q${p(ci.x * 0.96, ci.y)} ${p(h.x + 1, h.y + 10)}C${p(h.x + 1, h.y - 7)} ${p(h.x * 0.72, ty)} ${p(tx, ty)}Q${p(0, ty + 7)} ${p(-tx, ty)}Z`;
}

// ---------- Estampados -------------------------------------------------------

function velo(L) {
  return L.radial([[0, '#ffffff', 0.1], [0.5, '#ffffff', 0], [1, '#23124a', 0.3]], { cx: 0.33, cy: 0.26, r: 0.92 });
}

function rayas(L, d, color, alto = 15, grosor = 7) {
  const pat = L.patron(`rayas|${color}|${alto}|${grosor}`, 40, alto, `<rect x="0" y="0" width="40" height="${grosor}" fill="${color}"/>`);
  return `<path d="${d}" fill="url(#${pat})"/><path d="${d}" fill="url(#${velo(L)})"/>`;
}

function motivos(L, d, est, rnd, caja) {
  const r = rnd.rama('estampado');
  let s = '';
  const cuantos = est.cuantos ?? 26;
  for (let i = 0; i < cuantos; i++) {
    const x = r.entre(caja.x0, caja.x1);
    const y = r.entre(caja.y0, caja.y1);
    const q = r.entre(3.2, 5.2);
    if (est.tipo === 'flores') {
      for (let k = 0; k < 5; k++) {
        const a = (k / 5) * Math.PI * 2;
        s += circulo(x + Math.cos(a) * q * 0.8, y + Math.sin(a) * q * 0.8, q * 0.55, est.color);
      }
      s += circulo(x, y, q * 0.45, est.centro || '#ffd23f');
    } else {
      s += circulo(x, y, q * 0.8, est.color);
    }
  }
  return `<g clip-path="url(#${L.recorte(d)})">${s}</g><path d="${d}" fill="url(#${velo(L)})"/>`;
}

// ---------- Piernas, calzado y prenda de abajo -------------------------------

function calzado(L, x, lado, pi, cal, spec) {
  const w = pi.w;
  const tipo = cal.tipo || 'descalzo';
  if (tipo === 'botas') {
    const alto = cal.alto ?? 58;
    const c = cal.color || '#d6362f';
    const a = (w + 10) / 2;
    const b = (w + 7) / 2;
    const xt = x - lado * 2;
    const cana = `M${p(xt - a, -alto)}L${p(xt + a, -alto)}L${p(x + b, -17)}Q${p(x + b, -4)} ${p(x, -4)}Q${p(x - b, -4)} ${p(x - b, -17)}Z`;
    let s = forma(L, T.elipse(x + lado * 6, -11, w * 0.6 + 8, 11.5), c);
    s += forma(L, cana, c);
    s += `<path d="${T.elipse(x + lado * 2, -12, w * 0.5, 8)}" fill="${tonos(c).base}" opacity=".55"/>`;
    s += forma(L, T.elipse(xt, -alto, a, 4.6), mezcla(c, '#1b0f33', 0.5), { borde: 1.2 });
    s += brillo(L, T.elipse(xt - w * 0.2, -alto * 0.6, 3.2, alto * 0.2), { op: 0.6, sd: 1.6 });
    s += brillo(L, T.elipse(x + lado * 6 - 6, -16, 7, 2.6), { op: 0.55, sd: 1.4 });
    return s;
  }
  if (tipo === 'sandalias') {
    const c = cal.color || '#8a5a36';
    let s = forma(L, T.elipse(x + lado * 5, -5, 20, 6.5), mezcla(c, '#1b0f33', 0.25), { borde: 1.2 });
    s += forma(L, T.elipse(x + lado * 5, -9, 17, 8), spec.piel, { tipo: 'piel', borde: 1.2 });
    s += linea(`M${p(x + lado * 5 - 15, -10)}Q${p(x + lado * 5, -19)} ${p(x + lado * 5 + 15, -10)}`, c, 4.5);
    s += linea(`M${p(x + lado * 5, -16)}L${p(x + lado * 8, -5)}`, c, 3);
    return s;
  }
  if (tipo === 'zapatos' || tipo === 'tenis') {
    const c = cal.color || '#4a3a34';
    let s = forma(L, T.elipse(x + lado * 6, -9, 21, 10.5), c);
    s += linea(`M${p(x + lado * 6 - 19, -4)}Q${p(x + lado * 6, 2)} ${p(x + lado * 6 + 19, -4)}`, tipo === 'tenis' ? '#ffffff' : mezcla(c, '#000000', 0.4), 3.4);
    if (tipo === 'tenis') {
      s += linea(`M${p(x + lado * 2, -15)}l${n(lado * 8)},3`, '#ffffff', 2);
      s += linea(`M${p(x + lado * 1, -11)}l${n(lado * 9)},3`, '#ffffff', 2);
    }
    s += brillo(L, T.elipse(x + lado * 6 - 6, -14, 7, 2.6), { op: 0.35, sd: 1.5 });
    return s;
  }
  // descalzo
  const t = tonos(spec.piel, 'piel');
  let s = forma(L, T.elipse(x + lado * 6, -8, 18, 8.5), spec.piel, { tipo: 'piel', borde: 1.3 });
  for (const k of [0.35, 0.6, 0.82]) s += linea(`M${p(x + lado * (6 + 17 * k), -6)}v-4`, t.sombra, 1.3, { op: 0.6 });
  return s;
}

export function piernas(L, P, spec, rnd) {
  const { cadera: ca, cintura: ci, pierna: pi } = P;
  const inf = spec.abajo || { tipo: 'short', color: '#f2c230' };
  const cal = spec.calzado || { tipo: 'descalzo' };
  const largo = inf.tipo === 'pantalon';
  const color = largo ? inf.color : spec.piel;
  const tipo = largo ? 'tela' : 'piel';
  let dPiernas = '';
  let s = '';
  let pies = '';
  for (const lado of [-1, 1]) {
    const x0 = lado * pi.x;
    const x1 = lado * pi.x * 1.14;
    const d = T.cono(x0, ca.y + 4, x1, -19, pi.w, pi.w * 0.86);
    dPiernas += d;
    s += forma(L, d, color, { tipo });
    if (!largo) s += brillo(L, T.elipse((x0 + x1) / 2 - 3, ca.y * 0.42, 3, 5), { op: 0.2, sd: 2 });
    pies += calzado(L, x1, lado, pi, cal, spec);
  }
  const ox = pi.x + pi.w / 2 + 6;
  const ix = Math.max(3, pi.x - pi.w / 2 - 3);
  const c = inf.color;
  const t = tonos(c);
  if (inf.tipo === 'falda') {
    const yb = ca.y + (inf.largo ?? 90);
    const wb = ca.x * (inf.vuelo ?? 1.5);
    const d = `M${p(-ci.x - 2, ci.y - 4)}L${p(ci.x + 2, ci.y - 4)}Q${p(ca.x * 1.2, ca.y)} ${p(wb, yb)}Q${p(0, yb + 13)} ${p(-wb, yb)}Q${p(-ca.x * 1.2, ca.y)} ${p(-ci.x - 2, ci.y - 4)}Z`;
    s += sombraEn(L, dPiernas, T.rect(-wb, yb - 4, wb * 2, 20), { op: 0.3, sd: 5 });
    s += pies;
    s += forma(L, d, c);
    if (inf.estampado) s += motivos(L, d, inf.estampado, rnd.rama('falda'), { x0: -wb, x1: wb, y0: ci.y, y1: yb + 8 });
    for (const k of [-0.5, 0, 0.5]) s += linea(`M${p(k * ci.x, ci.y + 12)}Q${p(k * wb * 0.9, (ci.y + yb) / 2)} ${p(k * wb * 1.1, yb + 2)}`, t.sombra, 1.6, { op: 0.35 });
    return s;
  }
  s += pies;
  if (largo) {
    const d = `M${p(-ca.x - 1, ca.y - 16)}L${p(ca.x + 1, ca.y - 16)}L${p(ox - 3, ca.y + 22)}L${p(0, ca.y + 26)}L${p(-ox + 3, ca.y + 22)}Z`;
    s += forma(L, d, c);
    s += `<path d="${T.rect(-ox + 5, ca.y + 12, 2 * ox - 10, 14)}" fill="${t.base}" opacity=".9"/>`;
    s += linea(`M0,${n(ca.y - 4)}V${n(ca.y + 24)}`, t.sombra, 1.5, { op: 0.5 });
    return s;
  }
  const yb = ca.y + (inf.largo ?? 44);
  const d = `M${p(-ca.x - 2, ca.y - 18)}L${p(ca.x + 2, ca.y - 18)}L${p(ox, yb)}Q${p((ox + ix) / 2, yb + 5)} ${p(ix, yb + 1)}` +
    `L${p(0, ca.y + 25)}L${p(-ix, yb + 1)}Q${p(-(ox + ix) / 2, yb + 5)} ${p(-ox, yb)}Z`;
  s += sombraEn(L, dPiernas, T.rect(-ox - 4, yb - 3, 2 * ox + 8, 16), { op: 0.3, sd: 4 });
  s += forma(L, d, c);
  s += linea(`M0,${n(ca.y)}V${n(ca.y + 23)}`, t.sombra, 1.5, { op: 0.5 });
  if (inf.mezclilla) {
    for (const lado of [-1, 1]) {
      s += linea(`M${p(lado * ix, yb - 4)}Q${p(lado * (ox + ix) / 2, yb)} ${p(lado * ox, yb - 5)}`, '#e9c98a', 1.3, { op: 0.8, attrs: ' stroke-dasharray="3 3"' });
      s += linea(`M${p(lado * (ca.x - 4), ca.y - 6)}q${n(-lado * 12)},3 ${n(-lado * 14)},14`, t.sombra, 1.4, { op: 0.5 });
    }
  }
  return s;
}

// ---------- Prenda de arriba --------------------------------------------------

export function cuello(L, P, spec, yCabeza) {
  const { cuello: cu, hombro: h } = P;
  const d = T.capsula(0, yCabeza, 0, h.y - 2, cu.w);
  return forma(L, d, spec.piel, { tipo: 'piel' }) +
    sombraEn(L, d, T.elipse(0, yCabeza + 6, cu.w * 0.9, 10), { op: 0.34, sd: 3, color: '#3a0f18' });
}

export function superior(L, P, spec, rnd) {
  const arr = spec.arriba || { tipo: 'camiseta', color: '#ffffff' };
  const { hombro: h, cadera: ca, cintura: ci, cuello: cu } = P;
  const d = trazoTorso(P);
  const tx = cu.w / 2 + 5;
  const ty = h.y - 9;
  const t = tonos(arr.color);
  const tp = tonos(spec.piel, 'piel');
  let s = forma(L, d, arr.color);
  if (arr.rayas) s += rayas(L, d, arr.rayas);
  if (arr.estampado) s += motivos(L, d, arr.estampado, rnd.rama('arriba'), { x0: -h.x, x1: h.x, y0: h.y - 6, y1: ca.y + 6 });
  const escote = (ancho, hondo) => {
    const e = `M${p(-tx - ancho, ty + 1)}Q${p(0, ty + hondo)} ${p(tx + ancho, ty + 1)}Q${p(0, ty - 4)} ${p(-tx - ancho, ty + 1)}Z`;
    return `<path d="${e}" fill="${tp.base}"/>` + sombraEn(L, e, T.elipse(0, ty - 2, tx + ancho, 9), { op: 0.3, sd: 3, color: '#3a0f18' }) +
      linea(`M${p(-tx - ancho, ty + 1)}Q${p(0, ty + hondo)} ${p(tx + ancho, ty + 1)}`, t.borde, 2.6) +
      linea(`M${p(-tx - ancho + 1, ty + 4)}Q${p(0, ty + hondo + 4)} ${p(tx + ancho - 1, ty + 4)}`, t.luz, 1.6, { op: 0.7 });
  };
  if (arr.tipo === 'marinera') {
    s += escote(11, 20);
  } else if (arr.tipo === 'camisa' || arr.tipo === 'saco') {
    const hondo = arr.tipo === 'saco' ? 78 : 34;
    if (arr.tipo === 'saco') {
      const v = `M${p(-tx - 2, ty)}L${p(0, ty + hondo)}L${p(tx + 2, ty)}Z`;
      s += `<path d="${v}" fill="${arr.camisa || '#bfe0f5'}"/>` + sombraEn(L, v, T.elipse(0, ty, tx + 6, 12), { op: 0.25, sd: 3 });
      s += linea(`M0,${n(ty + 24)}V${n(ty + hondo - 6)}`, mezcla(arr.camisa || '#bfe0f5', '#23124a', 0.3), 1.3);
    }
    const piel = `M${p(-tx + 2, ty)}L${p(0, ty + 22)}L${p(tx - 2, ty)}Z`;
    s += `<path d="${piel}" fill="${tp.base}"/>` + sombraEn(L, piel, T.elipse(0, ty - 2, tx, 9), { op: 0.3, sd: 3, color: '#3a0f18' });
    for (const lado of [-1, 1]) {
      const sol = arr.tipo === 'saco'
        ? `M${p(lado * (tx + 3), ty - 3)}L${p(lado * 1, ty + hondo)}L${p(lado * (tx + 26), ty + 36)}L${p(lado * (tx + 14), ty + 14)}Z`
        : `M${p(lado * (tx + 2), ty - 4)}L${p(lado * 2, ty + 20)}L${p(lado * (tx + 15), ty + 20)}Z`;
      s += forma(L, sol, mezcla(arr.color, '#ffffff', 0.12), { borde: 1.3 });
    }
    if (arr.tipo === 'camisa') {
      s += linea(`M0,${n(ty + 30)}V${n(ca.y + 2)}`, t.sombra, 1.4, { op: 0.6 });
      for (let i = 0; i < 4; i++) s += circulo(0, ty + 44 + i * ((ca.y - ty - 50) / 3.4), 2.6, mezcla(arr.color, '#ffffff', 0.5), ` stroke="${t.borde}" stroke-width=".8"`);
      if (arr.bolsillos) {
        for (const lado of [-1, 1]) s += forma(L, T.rect(lado * h.x * 0.52 - 11, h.y + 30, 22, 20, 3), mezcla(arr.color, '#23124a', 0.08), { borde: 1.2 });
      }
    } else {
      for (let i = 0; i < 2; i++) s += circulo(3, ty + hondo + 14 + i * 22, 3.2, mezcla(arr.color, '#23124a', 0.3));
      s += linea(`M${p(1, ty + hondo)}Q${p(6, (ty + hondo + ca.y) / 2)} ${p(2, ca.y + 4)}`, t.sombra, 1.5, { op: 0.6 });
      if (arr.panuelo) s += forma(L, `M${p(h.x * 0.36, h.y + 44)}l8,-11l6,8l7,-7l2,12Z`, arr.panuelo, { borde: 1 });
    }
  } else {
    s += escote(0, 15);
  }
  s += sombraEn(L, d, T.elipse(0, ty + 8, tx + 18, 13), { op: 0.2, sd: 6 });
  if (arr.dobladillo !== false) s += linea(`M${p(-ca.x + 3, ca.y - 5)}Q${p(0, ca.y + 4)} ${p(ca.x - 3, ca.y - 5)}`, t.sombra, 1.3, { op: 0.35 });
  return { svg: s, d, tx, ty };
}

export function delantal(L, P, del, rnd) {
  const { hombro: h, cadera: ca, cintura: ci, cuello: cu } = P;
  const c = del.color || '#f4efe6';
  const t = tonos(c);
  const bw = ci.x * 0.7;
  const tx = cu.w / 2 + 5;
  const yb = ca.y + (del.largo ?? 48);
  const peto = `M${p(-bw, h.y + 26)}Q${p(0, h.y + 20)} ${p(bw, h.y + 26)}L${p(bw + 3, ci.y + 2)}L${p(-bw - 3, ci.y + 2)}Z`;
  const falda = `M${p(-ci.x - 4, ci.y - 3)}L${p(ci.x + 4, ci.y - 3)}L${p(ca.x + 9, yb - 8)}Q${p(ca.x + 8, yb)} ${p(ca.x, yb)}L${p(-ca.x, yb)}Q${p(-ca.x - 8, yb)} ${p(-ca.x - 9, yb - 8)}Z`;
  let s = '';
  for (const lado of [-1, 1]) s += linea(`M${p(lado * bw * 0.86, h.y + 25)}L${p(lado * (tx + 2), h.y - 8)}`, t.sombra, 5) + linea(`M${p(lado * bw * 0.86, h.y + 25)}L${p(lado * (tx + 2), h.y - 8)}`, c, 3.4);
  s += forma(L, peto, c) + forma(L, falda, c);
  s += linea(`M${p(-ci.x - 4, ci.y - 1)}L${p(ci.x + 4, ci.y - 1)}`, t.sombra, 2.4, { op: 0.6 });
  s += forma(L, T.rect(-17, ci.y + 16, 34, 24, 5), mezcla(c, '#23124a', 0.06), { borde: 1.2 });
  if (del.manchas) {
    const r = rnd.rama('delantal');
    const col = del.manchas === 'harina' ? '#ffffff' : mezcla(c, '#23124a', 0.4);
    let m = '';
    for (let i = 0; i < 8; i++) m += `<ellipse cx="${n(r.entre(-ca.x, ca.x))}" cy="${n(r.entre(h.y + 30, yb - 4))}" rx="${n(r.entre(5, 13))}" ry="${n(r.entre(4, 9))}" fill="${col}" opacity="${del.manchas === 'harina' ? 0.85 : 0.3}"/>`;
    s += `<g clip-path="url(#${L.recorte(peto + falda)})" filter="url(#${L.desenfoque(1.6)})">${m}</g>`;
  }
  return s;
}

// ---------- Brazos ------------------------------------------------------------
// Ángulos en grados desde "hacia abajo": 0 = caído, 90 = horizontal hacia fuera, 180 = arriba, negativo = hacia el cuerpo.

export function brazo(L, P, spec, lado, ang, abierta = false) {
  const { hombro: h, brazo: b } = P;
  const arr = spec.arriba || {};
  const manga = arr.manga || (arr.tipo === 'saco' || arr.tipo === 'camisa' ? 'larga' : 'corta');
  const [a1, a2] = ang;
  const S = { x: lado * h.x * 0.93, y: h.y + 10 };
  const E = { x: S.x + lado * Math.sin(rad(a1)) * b.l1, y: S.y + Math.cos(rad(a1)) * b.l1 };
  const H = { x: E.x + lado * Math.sin(rad(a2)) * b.l2, y: E.y + Math.cos(rad(a2)) * b.l2 };
  const dAlto = T.cono(S.x, S.y, E.x, E.y, b.w, b.w * 0.9);
  const dBajo = T.cono(E.x, E.y, H.x, H.y, b.w * 0.9, b.w * 0.78);
  const larga = manga === 'larga';
  const color = larga ? arr.color : spec.piel;
  const tipo = larga ? 'tela' : 'piel';
  let s = forma(L, dBajo, color, { tipo }) + forma(L, dAlto, color, { tipo });
  s += forma(L, dBajo, color, { tipo, borde: 0 }) + forma(L, dAlto, color, { tipo, borde: 0 });
  if (manga === 'corta') {
    const k = 0.5;
    const M = { x: S.x + (E.x - S.x) * k, y: S.y + (E.y - S.y) * k };
    const dM = T.cono(S.x, S.y, M.x, M.y, b.w + 5, b.w + 5.5);
    s += sombraEn(L, dAlto + dBajo, T.elipse(M.x + (E.x - S.x) * 0.16, M.y + (E.y - S.y) * 0.16, b.w * 0.75, b.w * 0.5), { op: 0.16, sd: 3, color: '#3a0f18' });
    s += forma(L, dM, arr.color || '#ffffff');
    if (arr.rayas) s += rayas(L, dM, arr.rayas);
  }
  // Mano: manopla con pulgar.
  const ux = lado * Math.sin(rad(a2));
  const uy = Math.cos(rad(a2));
  const mx = H.x + ux * b.mano * 0.5;
  const my = H.y + uy * b.mano * 0.5;
  let mano = '';
  if (abierta) {
    // Mano abierta: cuatro dedos en abanico y el pulgar hacia el cuerpo.
    const base = Math.atan2(uy, ux);
    const dedo = (grados, largo, ancho) => {
      const a = base + rad(grados);
      return forma(L, T.capsula(mx + Math.cos(a) * b.mano * 0.5, my + Math.sin(a) * b.mano * 0.5, mx + Math.cos(a) * (b.mano * 0.5 + largo), my + Math.sin(a) * (b.mano * 0.5 + largo), ancho), spec.piel, { tipo: 'piel', borde: 1.2 });
    };
    for (const gr of [-36, -12, 12, 36]) mano += dedo(gr, b.mano * 0.95, b.mano * 0.5);
    mano += dedo(lado * 84, b.mano * 0.7, b.mano * 0.52);
  } else {
    mano += forma(L, T.elipse(mx - uy * lado * -b.mano * 0.7, my + ux * lado * -b.mano * 0.7, b.mano * 0.42, b.mano * 0.42), spec.piel, { tipo: 'piel', borde: 1.2 });
  }
  mano += forma(L, T.elipse(mx, my, b.mano, b.mano), spec.piel, { tipo: 'piel', borde: 1.3 });
  if (larga) {
    const colorPuno = arr.tipo === 'saco' ? (arr.camisa || '#bfe0f5') : mezcla(arr.color, '#ffffff', 0.15);
    s += forma(L, T.capsula(H.x - ux * 3, H.y - uy * 3, H.x + ux * 3, H.y + uy * 3, b.w * 0.86), colorPuno, { borde: 1.2 });
  }
  return { svg: s, mano, punto: { x: mx, y: my }, codo: E, hombro: S, dir: { x: ux, y: uy } };
}

// ---------- Accesorios fijos al cuerpo ---------------------------------------

export const ACCESORIOS = {
  collar_conchita(L, P) {
    const { hombro: h, cuello: cu } = P;
    const tx = cu.w / 2 + 4;
    const ty = h.y - 8;
    const y = ty + 30;
    return linea(`M${p(-tx, ty)}Q${p(0, ty + 40)} ${p(tx, ty)}`, '#f4e6c2', 1.8) +
      forma(L, `M${p(-8, y)}Q${p(-9, y + 11)} ${p(0, y + 13)}Q${p(9, y + 11)} ${p(8, y)}Q${p(0, y - 4)} ${p(-8, y)}Z`, '#fff1dc', { borde: 1.1 }) +
      [-4.5, 0, 4.5].map((k) => linea(`M${p(k, y + 1)}L${p(k * 0.4, y + 11)}`, '#e0b88c', 1)).join('');
  },

  bolso_tejido(L, P, rnd, o = {}) {
    const { hombro: h, cadera: ca, cuello: cu } = P;
    const c = o.color || '#d9a15c';
    const x = -ca.x - 16;
    const y = ca.y - 14;
    let s = linea(`M${p(cu.w / 2 + 8, h.y - 6)}L${p(x + 12, y + 4)}`, mezcla(c, '#1b0f33', 0.5), 8.5);
    s += linea(`M${p(cu.w / 2 + 8, h.y - 6)}L${p(x + 12, y + 4)}`, c, 6.5);
    s += linea(`M${p(cu.w / 2 + 8, h.y - 6)}L${p(x + 12, y + 4)}`, '#b8402e', 1.8, { attrs: ' stroke-dasharray="5 6"' });
    const bolsa = T.rect(x - 8, y, 42, 44, 9);
    s += forma(L, bolsa, c);
    const zig = (yy, color) => {
      let d = `M${p(x - 8, yy)}`;
      for (let i = 0; i < 7; i++) d += `l3,${i % 2 ? 5 : -5}l3,${i % 2 ? -5 : 5}`;
      return linea(d, color, 2.2);
    };
    s += `<g clip-path="url(#${L.recorte(bolsa)})">${zig(y + 14, '#b8402e')}${zig(y + 23, '#2c2530')}${zig(y + 32, '#f4e6c2')}</g>`;
    // La jícara cuelga del bolso.
    const jx = x - 3;
    const jy = y + 62;
    s += linea(`M${p(x + 2, y + 42)}Q${p(jx - 6, jy - 16)} ${p(jx, jy - 12)}`, '#8b6a3e', 1.8);
    s += forma(L, `M${p(jx - 14, jy - 8)}Q${p(jx - 15, jy + 13)} ${p(jx, jy + 14)}Q${p(jx + 15, jy + 13)} ${p(jx + 14, jy - 8)}Q${p(jx, jy - 14)} ${p(jx - 14, jy - 8)}Z`, '#7a4a24');
    s += linea(`M${p(jx - 10, jy)}q5,-5 10,0q5,5 10,0`, '#e2b98a', 1.5) + linea(`M${p(jx - 8, jy + 6)}q4,-4 8,0q4,4 8,0`, '#e2b98a', 1.3);
    s += brillo(L, T.elipse(jx - 6, jy - 4, 4, 3), { op: 0.4, sd: 1.5 });
    return s;
  },

  // El salveque se ve en los tirantes y asomando detrás del cuerpo.
  salveque(L, P, rnd, o = {}) {
    const { hombro: h, cintura: ci, cuello: cu } = P;
    const c = o.color || '#7c9a5b';
    const t = tonos(c);
    const r = rnd.rama('salveque');
    const parches = ['#e2563f', '#f2c230', '#3d8fd1', '#8e5bb5', '#35c9a5'];
    let s = '';
    for (const lado of [-1, 1]) {
      const d = `M${p(lado * (cu.w / 2 + 9), h.y - 8)}Q${p(lado * h.x * 0.86, h.y + 20)} ${p(lado * h.x * 0.8, ci.y - 6)}`;
      s += linea(d, t.borde, 11) + linea(d, c, 8.5);
      const py = h.y + 22 + r.entre(0, 14);
      const px = lado * h.x * 0.78;
      s += `<g transform="translate(${n(px)},${n(py)}) rotate(${n(r.entre(-14, 14))})">` +
        `<rect x="-6" y="-6" width="12" height="12" rx="2" fill="${r.elige(parches)}" stroke="#fff5dc" stroke-width="1" stroke-dasharray="2 1.5"/></g>`;
    }
    return s;
  },

  binoculares(L, P) {
    const { hombro: h, cuello: cu } = P;
    const y = h.y + 46;
    let s = linea(`M${p(-cu.w / 2 - 3, h.y - 6)}L${p(-9, y - 8)}`, '#2c2530', 2.4) + linea(`M${p(cu.w / 2 + 3, h.y - 6)}L${p(9, y - 8)}`, '#2c2530', 2.4);
    for (const lado of [-1, 1]) {
      s += forma(L, T.rect(lado * 9 - 8, y - 10, 16, 24, 6), '#3a3542');
      s += forma(L, T.elipse(lado * 9, y + 13, 8, 4), '#6fb6d9', { borde: 1.2 });
    }
    s += forma(L, T.rect(-4, y - 4, 8, 8, 2), '#55505e', { borde: 1 });
    return s;
  },

  llaves(L, P) {
    const { cadera: ca, cintura: ci } = P;
    const x = ca.x * 0.7;
    const y = ci.y + 8;
    let s = `<circle cx="${n(x)}" cy="${n(y)}" r="6" fill="none" stroke="#c9ced6" stroke-width="2"/>`;
    for (const k of [-1, 1]) {
      s += `<g transform="translate(${n(x)},${n(y + 5)}) rotate(${k * 14})"><path d="M-2,0h4v15h3v3h-3v3h-4Z" fill="#e2b33c" stroke="#8a6412" stroke-width=".9"/><circle cx="0" cy="1" r="3.6" fill="#e2b33c" stroke="#8a6412" stroke-width=".9"/></g>`;
    }
    return s;
  },
};

// ---------- Objetos en la mano -----------------------------------------------
// Se dibujan con la mano en (0,0).

export const OBJETOS = {
  libreta(L) {
    let s = forma(L, T.rect(-17, -40, 34, 44, 4), '#fff6dc');
    s += `<path d="${T.rect(-17, -40, 34, 9, 4)}" fill="#e2563f"/>`;
    for (let i = 0; i < 6; i++) s += `<circle cx="${-13 + i * 5.2}" cy="-40" r="1.9" fill="none" stroke="#6b6470" stroke-width="1.2"/>`;
    for (let i = 0; i < 4; i++) s += linea(`M-11,${-24 + i * 6.5}h22`, '#8fb3d9', 1.1, { op: 0.9 });
    return s;
  },
  cuaderno(L) {
    let s = forma(L, T.rect(-18, -42, 36, 46, 5), '#3d6fd1');
    s += `<path d="M0,-33l3,9l9,3l-9,3l-3,9l-3,-9l-9,-3l9,-3Z" fill="#ffd23f" stroke="#c9850f" stroke-width="1"/>`;
    s += linea('M-18,-36v34', '#27478f', 3);
    return s;
  },
  bola(L) {
    let s = forma(L, T.elipse(0, 0, 23, 23), '#ffffff');
    s += `<g clip-path="url(#${L.recorte(T.elipse(0, 0, 23, 23))})">` +
      `<path d="M0,-9l8.5,6.2l-3.2,10h-10.6l-3.2,-10Z" fill="#2c2530"/>` +
      [[-20, -12], [20, -12], [-13, 20], [13, 20], [0, -26]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="8" fill="#2c2530"/>`).join('') + '</g>';
    s += brillo(L, T.elipse(-8, -10, 6, 4), { op: 0.5, sd: 2 });
    return s;
  },
  baguette(L) {
    let s = forma(L, T.capsula(0, 18, 0, -92, 19), '#e0a95a');
    for (let i = 0; i < 5; i++) s += linea(`M-6,${-76 + i * 19}q6,-7 12,-1`, '#a8672a', 2, { op: 0.8 });
    s += brillo(L, T.elipse(-4, -36, 2.6, 34), { op: 0.35, sd: 2 });
    return s;
  },
  copo(L) {
    let s = forma(L, 'M-13,-14L0,22L13,-14Z', '#f6efe0');
    s += forma(L, T.elipse(0, -22, 17, 16), '#e8394a');
    s += `<path d="M-12,-27q5,-9 12,-4q7,-5 12,4q-6,5 -12,1q-6,4 -12,-1Z" fill="#fffbee" opacity=".95"/>`;
    s += brillo(L, T.elipse(-6, -29, 4, 3), { op: 0.6, sd: 1.5 });
    return s;
  },
  cacao(L) {
    let s = forma(L, 'M0,-30C16,-24 17,12 0,26C-17,12 -16,-24 0,-30Z', '#f0a52e');
    for (const k of [-7, 0, 7]) s += linea(`M${k * 0.3},-26Q${k * 1.5},-2 ${k * 0.3},22`, '#b5651d', 1.6, { op: 0.7 });
    return s;
  },
  jicara(L) {
    let s = forma(L, 'M-17,-8Q-17,14 0,15Q17,14 17,-8Z', '#7a4a24');
    s += forma(L, T.elipse(0, -8, 17, 5.5), '#4a2814', { borde: 1.2 });
    s += linea('M-11,2q5,-5 11,0q6,5 11,0', '#e2b98a', 1.5);
    return s;
  },
  canasto(L) {
    let s = `<path d="M-21,-6Q0,-52 21,-6" fill="none" stroke="#a8743a" stroke-width="5" stroke-linecap="round"/>`;
    s += forma(L, T.elipse(-8, -8, 11, 8), '#d99a4e') + forma(L, T.elipse(8, -9, 11, 8), '#c98a3e');
    s += forma(L, 'M-24,-6L24,-6L19,22Q0,27 -19,22Z', '#c98f4c');
    for (const y of [1, 9, 17]) s += linea(`M-22,${y}Q0,${y + 5} 22,${y}`, '#8a5a26', 1.4, { op: 0.7 });
    return s;
  },
  remo(L) {
    let s = forma(L, T.capsula(0, 40, 0, -150, 7), '#b88652');
    s += forma(L, 'M-13,-150Q-16,-196 0,-214Q16,-196 13,-150Z', '#d6a56c');
    return s;
  },
  lapiz(L) {
    return forma(L, T.rect(-19, -3, 32, 6, 1), '#f7c531', { borde: 1 }) + forma(L, 'M13,-3l9,3l-9,3Z', '#f0d2a8', { borde: 1 }) +
      `<path d="M19,-1l3,1l-3,1Z" fill="#2c2530"/>` + forma(L, T.rect(-24, -3, 6, 6, 2), '#f58fa3', { borde: 1 });
  },
};
