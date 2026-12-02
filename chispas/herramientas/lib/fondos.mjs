// Fondos de Punta Candelilla. Cada uno devuelve { svg, piso }: piso es la y donde se paran los personajes.
import { n, T, azar, mezcla, tonos, forma, linea, circulo, brillo } from './base.mjs';

const p = (x, y) => `${n(x)},${n(y)}`;
const caja = (x, y, w, h, relleno, extra = '') => `<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}" fill="${relleno}"${extra}/>`;

function cielo(L, W, H, paradas) {
  return caja(0, 0, W, H, `url(#${L.lineal(paradas)})`);
}

function nubes(L, W, y0, y1, rnd, cuantas, color = '#ffffff', op = 0.85) {
  let s = '';
  for (let i = 0; i < cuantas; i++) {
    const x = rnd.entre(0, W);
    const y = rnd.entre(y0, y1);
    const r = rnd.entre(W * 0.02, W * 0.045);
    s += `<g opacity="${op}" fill="${color}"><ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(r * 2)}" ry="${n(r * 0.6)}"/><circle cx="${n(x - r * 0.7)}" cy="${n(y - r * 0.4)}" r="${n(r * 0.75)}"/><circle cx="${n(x + r * 0.5)}" cy="${n(y - r * 0.55)}" r="${n(r)}"/></g>`;
  }
  return s;
}

function mar(L, x0, x1, y0, y1, colores, rnd, o = {}) {
  const { brillos = 26, colorBrillo = '#ffffff' } = o;
  let s = caja(x0, y0, x1 - x0, y1 - y0, `url(#${L.lineal(colores)})`);
  for (let i = 0; i < 7; i++) {
    const y = y0 + ((y1 - y0) * (i + 0.6)) / 7;
    const x = rnd.entre(x0, x1 - 120);
    s += linea(T.onda(x, y, x + rnd.entre(70, 160), y, 3, 2), '#ffffff', 2, { op: 0.35 });
  }
  for (let i = 0; i < brillos; i++) {
    const x = rnd.entre(x0 + 6, x1 - 6);
    const y = rnd.entre(y0 + 6, y1 - 4);
    const q = rnd.entre(2.5, 6);
    s += `<path d="M${p(x, y - q)}Q${p(x, y)} ${p(x + q, y)}Q${p(x, y)} ${p(x, y + q)}Q${p(x, y)} ${p(x - q, y)}Q${p(x, y)} ${p(x, y - q)}Z" fill="${colorBrillo}" opacity="${n(rnd.entre(0.5, 0.95))}"/>`;
  }
  return s;
}

function arena(L, W, H, y0, colores, curva = 16) {
  const g = L.lineal(colores);
  return `<path d="M0,${n(y0 + curva)}Q${n(W * 0.3)},${n(y0 - curva)} ${n(W * 0.62)},${n(y0 + curva * 0.5)}T${n(W)},${n(y0)}V${n(H)}H0Z" fill="url(#${g})"/>`;
}

function selva(L, x0, x1, yBase, alto, rnd, tono, capas = 3) {
  let s = '';
  for (let k = 0; k < capas; k++) {
    const color = mezcla(tono, '#0d2b22', 0.5 - k * 0.2);
    const cuantos = Math.max(3, Math.round((x1 - x0) / (alto * 0.5)));
    for (let i = 0; i < cuantos; i++) {
      const x = x0 + ((x1 - x0) * (i + rnd.entre(0.1, 0.9))) / cuantos;
      const r = alto * rnd.entre(0.3, 0.5) * (1 - k * 0.12);
      s += forma(L, T.nube(x, yBase - alto * (0.72 - k * 0.2) + rnd.entre(-12, 12), r, rnd, 9, 0.1), color, { borde: 0 });
    }
  }
  // Matorral bajo: una fila de copas pequeñas en lugar de un bloque recto.
  const bajos = Math.max(4, Math.round((x1 - x0) / (alto * 0.3)));
  for (let i = 0; i <= bajos; i++) {
    const x = x0 + ((x1 - x0) * i) / bajos + rnd.entre(-10, 10);
    s += forma(L, T.nube(x, yBase - alto * 0.1 + rnd.entre(-6, 6), alto * rnd.entre(0.17, 0.23), rnd, 8, 0.1), mezcla(tono, '#0d2b22', i % 2 ? 0.18 : 0.3), { borde: 0 });
  }
  return s;
}

export function palmera(L, x, y, alto, rnd, tono = '#2f8a57') {
  const cx = x + alto * 0.16;
  const cy = y - alto;
  const tronco = `M${p(x, y)}Q${p(x - alto * 0.08, y - alto * 0.5)} ${p(cx, cy)}`;
  let s = linea(tronco, '#5a3e28', alto * 0.07) + linea(tronco, '#8a6240', alto * 0.045);
  for (let i = 0; i < 7; i++) {
    const a = -Math.PI * 0.95 + (i / 6) * Math.PI * 0.9 + rnd.entre(-0.08, 0.08);
    const largo = alto * rnd.entre(0.4, 0.54);
    const ex = cx + Math.cos(a) * largo;
    const ey = cy + Math.sin(a) * largo * 0.6 + largo * 0.34;
    const mx = cx + Math.cos(a) * largo * 0.55;
    const my = cy + Math.sin(a) * largo * 0.75 - largo * 0.12;
    s += `<path d="M${p(cx, cy)}Q${p(mx, my - 9)} ${p(ex, ey)}Q${p(mx, my + 13)} ${p(cx, cy)}Z" fill="${mezcla(tono, i % 2 ? '#0d2b22' : '#b8e06a', 0.22)}"/>`;
  }
  s += circulo(cx - 4, cy + 5, alto * 0.03, '#6b4a2a') + circulo(cx + 6, cy + 7, alto * 0.03, '#5a3e28');
  return s;
}

export function candelillas(L, x0, x1, y0, y1, rnd, cuantas = 24) {
  const g = L.radial([[0, '#fbffb0', 1], [0.3, '#d9f25a', 0.75], [1, '#b6e63a', 0]]);
  let s = '';
  for (let i = 0; i < cuantas; i++) {
    const r = rnd.entre(5, 13);
    s += `<circle cx="${n(rnd.entre(x0, x1))}" cy="${n(rnd.entre(y0, y1))}" r="${n(r)}" fill="url(#${g})"/>`;
  }
  return s;
}

// La Panga: el bote viejo varado, cuartel de la pandilla. (x,y) es el centro de la quilla.
export function panga(L, x, y, w, o = {}) {
  const h = w * 0.2;
  const c = o.color || '#5fb8b0';
  const d = `M${p(-w * 0.5, -h * 0.95)}Q${p(-w * 0.44, 0)} ${p(-w * 0.3, 0)}L${p(w * 0.32, 0)}Q${p(w * 0.5, -h * 0.3)} ${p(w * 0.58, -h * 1.2)}Q${p(0, -h * 0.72)} ${p(-w * 0.5, -h * 0.95)}Z`;
  let s = `<g transform="translate(${n(x)},${n(y)}) rotate(${o.giro ?? -3})">`;
  s += `<ellipse cx="0" cy="6" rx="${n(w * 0.5)}" ry="${n(h * 0.16)}" fill="#1d0f3a" opacity=".28"/>`;
  s += `<path d="M${p(-w * 0.5, -h * 0.95)}Q${p(0, -h * 1.5)} ${p(w * 0.58, -h * 1.2)}Q${p(0, -h * 0.72)} ${p(-w * 0.5, -h * 0.95)}Z" fill="${mezcla(c, '#12202a', 0.6)}"/>`;
  s += forma(L, d, c, { borde: 2 });
  s += `<g clip-path="url(#${L.recorte(d)})">` +
    `<path d="M${p(-w * 0.5, -h * 0.72)}Q${p(0, -h * 0.5)} ${p(w * 0.6, -h * 0.92)}L${p(w * 0.6, -h * 0.74)}Q${p(0, -h * 0.34)} ${p(-w * 0.5, -h * 0.56)}Z" fill="#e2563f" opacity=".9"/>` +
    [0.25, 0.05].map((k) => linea(`M${p(-w * 0.5, -h * k - h * 0.1)}Q${p(0, -h * k + h * 0.08)} ${p(w * 0.6, -h * k - h * 0.3)}`, mezcla(c, '#12202a', 0.4), 1.6, { op: 0.6 })).join('') +
    brillo(L, T.elipse(-w * 0.15, -h * 0.5, w * 0.2, h * 0.14), { op: 0.22, sd: 6 }) + '</g>';
  if (o.banderin !== false) {
    s += linea(`M${p(w * 0.57, -h * 1.18)}v${n(-h * 0.7)}`, '#6b4a2a', 3);
    s += `<path d="M${p(w * 0.57, -h * 1.86)}l${n(h * 0.5)},${n(h * 0.14)}l${n(-h * 0.5)},${n(h * 0.16)}Z" fill="#e2563f" stroke="#8a2318" stroke-width="1.2" stroke-linejoin="round"/>`;
  }
  return s + '</g>';
}

function toldos(L, W, yBase, rnd) {
  const colores = ['#e8443a', '#f7c531', '#22b8b0', '#2f6fd1', '#d94f8a', '#3fa56b', '#f5892a'];
  let s = '';
  const cuantos = Math.ceil(W / 230);
  for (let i = 0; i < cuantos; i++) {
    const x = (W * (i + 0.5)) / cuantos + rnd.entre(-18, 18);
    const w = rnd.entre(150, 190);
    const h = rnd.entre(110, 135);
    const c = colores[(i + rnd.entero(0, 6)) % colores.length];
    s += linea(`M${p(x - w / 2 + 8, yBase)}V${n(yBase - h)}`, '#7a5a3c', 5) + linea(`M${p(x + w / 2 - 8, yBase)}V${n(yBase - h)}`, '#7a5a3c', 5);
    s += forma(L, T.rect(x - w / 2 + 10, yBase - 46, w - 20, 40, 4), '#c9a070', { borde: 1.4 });
    const d = `M${p(x - w / 2, yBase - h + 18)}L${p(x - w / 2 + 16, yBase - h - 22)}L${p(x + w / 2 - 16, yBase - h - 22)}L${p(x + w / 2, yBase - h + 18)}Z`;
    s += forma(L, d, c, { borde: 1.6 });
    let franjas = '';
    for (let k = 0; k < 6; k += 2) franjas += caja(x - w / 2 + (w / 6) * k, yBase - h - 24, w / 6, 46, '#ffffff', ' opacity=".8"');
    s += `<g clip-path="url(#${L.recorte(d)})">${franjas}</g>`;
    for (let k = 0; k < 6; k++) s += `<path d="M${p(x - w / 2 + (w / 6) * k, yBase - h + 18)}q${n(w / 12)},13 ${n(w / 6)},0Z" fill="${k % 2 ? c : '#ffffff'}" stroke="${tonos(c).borde}" stroke-width="1"/>`;
  }
  return s;
}

function banderines(W, y, rnd) {
  const colores = ['#e8443a', '#f7c531', '#22b8b0', '#2f6fd1', '#d94f8a', '#3fa56b'];
  let s = linea(`M0,${n(y)}Q${n(W / 2)},${n(y + 46)} ${n(W)},${n(y)}`, '#7a5a3c', 2);
  const cuantos = Math.round(W / 56);
  for (let i = 1; i < cuantos; i++) {
    const t = i / cuantos;
    const x = W * t;
    const yy = y + 46 * 2 * t * (1 - t) * 1 + 0;
    s += `<path d="M${p(x - 15, yy)}L${p(x + 15, yy)}L${p(x, yy + 30)}Z" fill="${colores[(i + rnd.entero(0, 1)) % colores.length]}"/>`;
  }
  return s;
}

function tarro(L, x, y, h, monedas, etiqueta) {
  const w = h * 0.62;
  let s = forma(L, T.rect(x - w / 2, y - h, w, h, 6), '#d6eef2', { borde: 1.6 });
  s += `<g clip-path="url(#${L.recorte(T.rect(x - w / 2 + 2, y - h + 2, w - 4, h - 4, 5))})">`;
  for (let i = 0; i < monedas; i++) s += `<ellipse cx="${n(x + ((i * 7) % 9) - 4)}" cy="${n(y - 5 - i * 4.2)}" rx="${n(w * 0.36)}" ry="3" fill="#f2c230" stroke="#b8860b" stroke-width=".9"/>`;
  s += '</g>' + forma(L, T.rect(x - w / 2 - 2, y - h - 7, w + 4, 9, 3), '#c94f3a', { borde: 1.2 });
  if (etiqueta) s += caja(x - w * 0.34, y - h * 0.62, w * 0.68, h * 0.26, '#fff8ea', ' rx="2" stroke="#8a6a45" stroke-width=".8"');
  s += brillo(L, T.elipse(x - w * 0.26, y - h * 0.55, 2.2, h * 0.3), { op: 0.6, sd: 1.2 });
  return s;
}

export const FONDOS = {
  playa(L, W, H, rnd) {
    const hz = H * 0.5;
    let s = cielo(L, W, H, [[0, '#59bdf0'], [0.5, '#c9ecfb'], [1, '#fff6dc']]);
    s += nubes(L, W, H * 0.06, H * 0.3, rnd, 5);
    s += mar(L, 0, W, hz, H * 0.7, [[0, '#2fb7c9'], [1, '#8fe3da']], rnd);
    s += selva(L, 0, W * 0.24, hz + 12, H * 0.3, rnd, '#2f8a57');
    s += arena(L, W, H, H * 0.66, [[0, '#fbe6b4'], [1, '#e9c583']]);
    s += palmera(L, W * 0.1, H * 0.7, H * 0.5, rnd);
    return { svg: s, piso: H * 0.9 };
  },

  // El mar a la derecha, la selva a la izquierda: los dos mundos de la serie.
  atardecer(L, W, H, rnd) {
    const hz = H * 0.56;
    let s = cielo(L, W, H, [[0, '#35307a'], [0.3, '#b04f95'], [0.5, '#ff9f5a'], [0.6, '#ffe2a0'], [1, '#ffe2a0']]);
    s += nubes(L, W, H * 0.2, H * 0.42, rnd, 5, '#ffd0b0', 0.45);
    const gSol = L.radial([[0, '#fffbe0', 1], [0.35, '#ffd96a', 0.95], [1, '#ffb347', 0]]);
    s += `<circle cx="${n(W * 0.66)}" cy="${n(hz)}" r="${n(H * 0.2)}" fill="url(#${gSol})"/>`;
    s += mar(L, W * 0.3, W, hz, H * 0.76, [[0, '#f7a567'], [0.4, '#3a8fa8'], [1, '#1f6c8c']], rnd, { brillos: 46, colorBrillo: '#fff3c4' });
    s += selva(L, -20, W * 0.36, hz + 30, H * 0.44, rnd, '#1f6b4a');
    s += candelillas(L, 0, W * 0.34, H * 0.2, hz + 20, rnd, 26);
    s += arena(L, W, H, H * 0.72, [[0, '#f7d49a'], [1, '#d9a468']]);
    return { svg: s, piso: H * 0.9 };
  },

  noche(L, W, H, rnd) {
    const hz = H * 0.56;
    let s = cielo(L, W, H, [[0, '#0f1238'], [0.6, '#2a2f6e'], [1, '#3d4a8a']]);
    for (let i = 0; i < 70; i++) s += circulo(rnd.entre(0, W), rnd.entre(0, hz * 0.9), rnd.entre(0.7, 2), '#ffffff', ` opacity="${n(rnd.entre(0.4, 1))}"`);
    const gLuna = L.radial([[0, '#fffbe6', 1], [0.6, '#f7efc4', 1], [1, '#f7efc4', 0]]);
    s += `<circle cx="${n(W * 0.92)}" cy="${n(H * 0.24)}" r="${n(H * 0.08)}" fill="url(#${gLuna})"/>`;
    s += mar(L, W * 0.3, W, hz, H * 0.76, [[0, '#24407a'], [1, '#12254f']], rnd, { brillos: 60, colorBrillo: '#8ff5e6' });
    s += selva(L, -20, W * 0.36, hz + 30, H * 0.44, rnd, '#16473a');
    s += candelillas(L, 0, W * 0.4, H * 0.14, H * 0.74, rnd, 40);
    s += arena(L, W, H, H * 0.72, [[0, '#6f7aa8'], [1, '#4a5486']]);
    return { svg: s, piso: H * 0.9 };
  },

  feria(L, W, H, rnd) {
    let s = cielo(L, W, H, [[0, '#6cc7f2'], [0.6, '#e2f5fd'], [1, '#fff6dc']]);
    s += nubes(L, W, H * 0.05, H * 0.2, rnd, 4);
    s += mar(L, 0, W, H * 0.46, H * 0.56, [[0, '#2fb7c9'], [1, '#8fe3da']], rnd, { brillos: 14 });
    s += arena(L, W, H, H * 0.55, [[0, '#f4e2ba'], [1, '#e2c58c']], 6);
    s += toldos(L, W, H * 0.7, rnd);
    s += banderines(W, H * 0.07, rnd);
    return { svg: s, piso: H * 0.92 };
  },

  panaderia(L, W, H, rnd) {
    const y = H * 0.74;
    let s = caja(0, 0, W, H, '#f8e6c4') + caja(0, y - H * 0.2, W, H * 0.2, '#e9cfa0') + caja(0, y - H * 0.2, W, 6, '#c9a070');
    for (const k of [0.2, 0.4]) {
      s += caja(W * 0.06, H * k, W * 0.56, 12, '#a8743a', ' rx="4"');
      for (let i = 0; i < 6; i++) s += forma(L, T.elipse(W * 0.11 + i * W * 0.09, H * k - 14, W * 0.036, 15), i % 2 ? '#d99a4e' : '#c98237', { borde: 1.3 });
    }
    s += forma(L, T.rect(W * 0.7, H * 0.12, W * 0.22, H * 0.32, 10), '#8fd3f0', { borde: 3 });
    s += linea(`M${p(W * 0.81, H * 0.12)}v${n(H * 0.32)}M${p(W * 0.7, H * 0.28)}h${n(W * 0.22)}`, '#a8743a', 5);
    s += caja(0, y, W, H - y, `url(#${L.lineal([[0, '#d9a878'], [1, '#b98454']])})`);
    for (let i = 1; i < 9; i++) s += linea(`M${p((W * i) / 9, y)}L${p((W * i) / 9 + (i - 4.5) * 26, H)}`, '#a8743a', 1.5, { op: 0.5 });
    void rnd;
    return { svg: s, piso: H * 0.93 };
  },

  // La cocina de Miss Hazel: amarilla y verde, con el estante de los tarros bien arriba.
  cocina(L, W, H, rnd) {
    const y = H * 0.76;
    let s = caja(0, 0, W, H, '#f7d560');
    for (let i = 0; i < W / 46; i++) s += linea(`M${n(i * 46)},0V${n(y)}`, '#d9b53c', 2, { op: 0.6 });
    s += caja(0, y - 26, W, 26, '#3fa56b') + caja(0, 0, W, 16, '#3fa56b');
    s += caja(W * 0.04, H * 0.2, W * 0.6, 12, '#8a5a36', ' rx="4"');
    const cuantos = Math.floor((W * 0.56) / 62);
    for (let i = 0; i < cuantos; i++) s += tarro(L, W * 0.08 + i * 62, H * 0.2, rnd.entre(52, 72), rnd.entero(2, 10), i % 2 === 0);
    s += forma(L, T.rect(W * 0.72, H * 0.16, W * 0.2, H * 0.32, 8), '#9ad9f2', { borde: 3 });
    s += linea(`M${p(W * 0.82, H * 0.16)}v${n(H * 0.32)}`, '#3fa56b', 6);
    s += caja(0, y, W, H - y, `url(#${L.lineal([[0, '#b98454'], [1, '#8f6238']])})`);
    for (let i = 1; i < 8; i++) s += linea(`M0,${n(y + ((H - y) * i) / 8)}H${n(W)}`, '#7a5230', 1.3, { op: 0.45 });
    return { svg: s, piso: H * 0.93 };
  },

  selva(L, W, H, rnd) {
    let s = cielo(L, W, H, [[0, '#bfe9c8'], [1, '#e9f7c4']]);
    s += selva(L, -20, W + 20, H * 0.62, H * 0.62, rnd, '#2f8a57', 3);
    for (let i = 0; i < 4; i++) {
      const x = W * (0.1 + i * 0.27) + rnd.entre(-30, 30);
      const w = rnd.entre(26, 40);
      s += forma(L, T.rect(x, 0, w, H * 0.76, 4), '#6b4a2e', { borde: 1.6 });
      for (let k = 0; k < 3; k++) {
        const cy = H * rnd.entre(0.2, 0.6);
        s += `<g transform="translate(${n(x + (k % 2 ? w + 6 : -6))},${n(cy)}) rotate(${k % 2 ? 14 : -14})">${forma(L, 'M0,-17C10,-13 10,9 0,17C-10,9 -10,-13 0,-17Z', k % 2 ? '#e8443a' : '#f0a52e', { borde: 1.2 })}</g>`;
      }
    }
    s += arena(L, W, H, H * 0.74, [[0, '#9a7a4c'], [1, '#7a5c36']], 10);
    for (let i = 0; i < 14; i++) s += `<ellipse cx="${n(rnd.entre(0, W))}" cy="${n(rnd.entre(H * 0.8, H))}" rx="12" ry="5" fill="#4f8a3f" opacity=".7" transform="rotate(${n(rnd.entre(-30, 30))},${n(rnd.entre(0, W))},${n(H * 0.9)})"/>`;
    return { svg: s, piso: H * 0.92 };
  },

  liso(L, W, H, rnd, o = {}) {
    const c = o.color || '#fdf3dc';
    const g = L.radial([[0, mezcla(c, '#ffffff', 0.7)], [1, c]], { cx: 0.5, cy: 0.42, r: 0.75 });
    void rnd;
    return { svg: caja(0, 0, W, H, `url(#${g})`), piso: H * 0.9 };
  },
};

export function fondo(L, nombre, W, H, semilla = 'fondo', o = {}) {
  const fn = FONDOS[nombre] || FONDOS.liso;
  return fn(L, W, H, azar(`${semilla}/${nombre}`), o);
}
