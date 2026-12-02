// Base del taller de arte de Chispas: semillas, color, lienzo SVG y trazos.
// Sin dependencias. Todo lo que se dibuja pasa por aquí para que el volumen
// (luz arriba a la izquierda, sombra fría abajo a la derecha) sea igual en toda la serie.

export const n = (x) => +(+x).toFixed(1);

// ---------- Semillas ----------------------------------------------------------
// La misma semilla (el ID o el nombre del personaje) da siempre el mismo dibujo.

function hashTexto(texto) {
  let h = 1779033703 ^ texto.length;
  for (let i = 0; i < texto.length; i++) {
    h = Math.imul(h ^ texto.charCodeAt(i), 3432918353);
    h = (h << 13) | (h >>> 19);
  }
  h = Math.imul(h ^ (h >>> 16), 2246822507);
  h = Math.imul(h ^ (h >>> 13), 3266489909);
  return (h ^= h >>> 16) >>> 0;
}

export function azar(nombre) {
  const semilla = hashTexto(String(nombre));
  let a = semilla;
  const r = () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  r.entre = (min, max) => min + (max - min) * r();
  r.entero = (min, max) => Math.floor(r.entre(min, max + 1));
  r.elige = (lista) => lista[Math.floor(r() * lista.length)];
  r.signo = () => (r() < 0.5 ? -1 : 1);
  r.semilla = semilla;
  r.rama = (etiqueta) => azar(`${nombre}/${etiqueta}`);
  return r;
}

// ---------- Color -------------------------------------------------------------

export function rgb(hex) {
  const h = hex.replace('#', '');
  const v = h.length === 3 ? h.split('').map((c) => c + c).join('') : h;
  return [0, 2, 4].map((i) => parseInt(v.slice(i, i + 2), 16));
}

export function hex(c) {
  return '#' + c.map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
}

export function mezcla(a, b, t) {
  const A = rgb(a);
  const B = rgb(b);
  return hex(A.map((v, i) => v + (B[i] - v) * t));
}

export function luma(c) {
  const [r, g, b] = rgb(c);
  return (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
}

// Rampa de tres tonos para dar volumen. La piel se ilumina cálida y se sombrea
// rojiza (para que se vea viva); el pelo oscuro brilla azulado; la tela, neutra.
export function tonos(color, tipo = 'tela') {
  const l = luma(color);
  if (tipo === 'piel') {
    const oscura = l < 0.36;
    return {
      luz: mezcla(color, oscura ? '#f2b98a' : '#ffe6c8', oscura ? 0.3 : 0.4),
      base: color,
      sombra: mezcla(color, oscura ? '#2b0f18' : '#8a3329', oscura ? 0.42 : 0.3),
      borde: mezcla(color, '#3a1410', 0.55),
    };
  }
  if (tipo === 'pelo') {
    const oscuro = l < 0.2;
    return {
      luz: mezcla(color, oscuro ? '#93a6e0' : '#fff0c2', oscuro ? 0.36 : 0.4),
      base: color,
      sombra: mezcla(color, '#0c0718', 0.5),
      borde: mezcla(color, '#0c0718', 0.62),
    };
  }
  const claro = l > 0.8;
  return {
    luz: mezcla(color, '#ffffff', l < 0.25 ? 0.3 : 0.38),
    base: color,
    sombra: mezcla(color, '#23124a', claro ? 0.26 : 0.4),
    borde: mezcla(color, '#1b0f33', claro ? 0.45 : 0.58),
  };
}

// ---------- Lienzo ------------------------------------------------------------
// Guarda las definiciones compartidas (degradados, desenfoques, recortes) y
// reparte IDs únicos, para poder juntar varios personajes en un mismo SVG.

export class Lienzo {
  constructor(prefijo = 'ch') {
    this.p = String(prefijo).toLowerCase().replace(/[^a-z0-9]/g, '') || 'ch';
    this.defs = [];
    this.mapa = new Map();
    this.k = 0;
  }

  nuevoId() {
    return `${this.p}-${(this.k++).toString(36)}`;
  }

  def(clave, crear) {
    let id = this.mapa.get(clave);
    if (!id) {
      id = this.nuevoId();
      this.mapa.set(clave, id);
      this.defs.push(crear(id));
    }
    return id;
  }

  // Degradado radial de volumen para un color.
  volumen(color, tipo = 'tela', o = {}) {
    const { cx = 0.33, cy = 0.26, r = 0.92 } = o;
    const t = tonos(color, tipo);
    return this.def(`v|${color}|${tipo}|${cx}|${cy}|${r}`, (id) =>
      `<radialGradient id="${id}" cx="${cx}" cy="${cy}" r="${r}" fx="${n(cx - 0.04)}" fy="${n(cy - 0.04)}">` +
      `<stop offset="0" stop-color="${t.luz}"/><stop offset=".52" stop-color="${t.base}"/>` +
      `<stop offset="1" stop-color="${t.sombra}"/></radialGradient>`);
  }

  radial(paradas, o = {}) {
    const { cx = 0.5, cy = 0.5, r = 0.5 } = o;
    return this.def(`r|${JSON.stringify(paradas)}|${cx}|${cy}|${r}`, (id) =>
      `<radialGradient id="${id}" cx="${cx}" cy="${cy}" r="${r}">` +
      paradas.map(([of, c, op = 1]) => `<stop offset="${of}" stop-color="${c}" stop-opacity="${op}"/>`).join('') +
      `</radialGradient>`);
  }

  lineal(paradas, o = {}) {
    const { x1 = 0, y1 = 0, x2 = 0, y2 = 1 } = o;
    return this.def(`l|${JSON.stringify(paradas)}|${x1}|${y1}|${x2}|${y2}`, (id) =>
      `<linearGradient id="${id}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}">` +
      paradas.map(([of, c, op = 1]) => `<stop offset="${of}" stop-color="${c}" stop-opacity="${op}"/>`).join('') +
      `</linearGradient>`);
  }

  // Degradado lineal en coordenadas del dibujo (sirve para trazos sin área, como una línea vertical).
  linealUsuario(paradas, x1, y1, x2, y2) {
    return this.def(`lu|${JSON.stringify(paradas)}|${x1}|${y1}|${x2}|${y2}`, (id) =>
      `<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}">` +
      paradas.map(([of, c, op = 1]) => `<stop offset="${of}" stop-color="${c}" stop-opacity="${op}"/>`).join('') +
      `</linearGradient>`);
  }

  desenfoque(sd) {
    return this.def(`b|${sd}`, (id) =>
      `<filter id="${id}" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="${sd}"/></filter>`);
  }

  recorte(d) {
    return this.def(`c|${d}`, (id) => `<clipPath id="${id}"><path d="${d}"/></clipPath>`);
  }

  patron(clave, ancho, alto, contenido) {
    return this.def(`p|${clave}`, (id) =>
      `<pattern id="${id}" width="${ancho}" height="${alto}" patternUnits="userSpaceOnUse">${contenido}</pattern>`);
  }

  svg(ancho, alto, cuerpo, o = {}) {
    const titulo = o.titulo ? `<title>${o.titulo}</title>` : '';
    const desc = o.desc ? `<desc>${o.desc}</desc>` : '';
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${ancho} ${alto}" width="${ancho}" height="${alto}" role="img">` +
      `${titulo}${desc}<defs>${this.defs.join('')}</defs>${cuerpo}</svg>\n`;
  }
}

// ---------- Trazos ------------------------------------------------------------

export const T = {
  elipse: (cx, cy, rx, ry) =>
    `M${n(cx - rx)},${n(cy)}a${n(rx)},${n(ry)} 0 1,0 ${n(2 * rx)},0a${n(rx)},${n(ry)} 0 1,0 ${n(-2 * rx)},0Z`,

  // Cápsula (miembro) entre dos puntos, con extremos redondos.
  capsula: (x1, y1, x2, y2, w) => {
    const dx = x2 - x1;
    const dy = y2 - y1;
    const l = Math.hypot(dx, dy) || 1;
    const nx = (-dy / l) * (w / 2);
    const ny = (dx / l) * (w / 2);
    const r = n(w / 2);
    return `M${n(x1 + nx)},${n(y1 + ny)}L${n(x2 + nx)},${n(y2 + ny)}A${r},${r} 0 0,0 ${n(x2 - nx)},${n(y2 - ny)}` +
      `L${n(x1 - nx)},${n(y1 - ny)}A${r},${r} 0 0,0 ${n(x1 + nx)},${n(y1 + ny)}Z`;
  },

  // Cápsula que cambia de grosor (w1 en el origen, w2 en el destino).
  cono: (x1, y1, x2, y2, w1, w2) => {
    const dx = x2 - x1;
    const dy = y2 - y1;
    const l = Math.hypot(dx, dy) || 1;
    const ux = -dy / l;
    const uy = dx / l;
    const a = w1 / 2;
    const b = w2 / 2;
    return `M${n(x1 + ux * a)},${n(y1 + uy * a)}L${n(x2 + ux * b)},${n(y2 + uy * b)}A${n(b)},${n(b)} 0 0,0 ${n(x2 - ux * b)},${n(y2 - uy * b)}` +
      `L${n(x1 - ux * a)},${n(y1 - uy * a)}A${n(a)},${n(a)} 0 0,0 ${n(x1 + ux * a)},${n(y1 + uy * a)}Z`;
  },

  rect: (x, y, w, h, r = 0) =>
    r
      ? `M${n(x + r)},${n(y)}h${n(w - 2 * r)}a${r},${r} 0 0,1 ${r},${r}v${n(h - 2 * r)}a${r},${r} 0 0,1 ${-r},${r}h${n(-(w - 2 * r))}a${r},${r} 0 0,1 ${-r},${-r}v${n(-(h - 2 * r))}a${r},${r} 0 0,1 ${r},${-r}Z`
      : `M${n(x)},${n(y)}h${n(w)}v${n(h)}h${n(-w)}Z`,

  // Contorno abultado (moños afro, nubes, copas de árbol): círculo con bultos.
  nube: (cx, cy, r, rnd, bultos = 11, variacion = 0.12) => {
    const pts = [];
    for (let i = 0; i < bultos; i++) {
      const ang = (i / bultos) * Math.PI * 2 + rnd.entre(-0.08, 0.08);
      const rr = r * (1 + rnd.entre(-variacion, variacion));
      pts.push([cx + Math.cos(ang) * rr, cy + Math.sin(ang) * rr]);
    }
    let d = `M${n(pts[0][0])},${n(pts[0][1])}`;
    const rb = n(((2 * Math.PI * r) / bultos) * 0.62);
    for (let i = 1; i <= bultos; i++) {
      const p = pts[i % bultos];
      d += `A${rb},${rb} 0 0,1 ${n(p[0])},${n(p[1])}`;
    }
    return d + 'Z';
  },

  // Línea ondulada entre dos puntos (pelo, cuerdas).
  onda: (x1, y1, x2, y2, amp, ciclos = 2) => {
    const dx = x2 - x1;
    const dy = y2 - y1;
    const l = Math.hypot(dx, dy) || 1;
    const ux = -dy / l;
    const uy = dx / l;
    let d = `M${n(x1)},${n(y1)}`;
    const pasos = ciclos * 2;
    for (let i = 1; i <= pasos; i++) {
      const t0 = (i - 0.5) / pasos;
      const t1 = i / pasos;
      const s = i % 2 ? 1 : -1;
      d += `Q${n(x1 + dx * t0 + ux * amp * s)},${n(y1 + dy * t0 + uy * amp * s)} ${n(x1 + dx * t1)},${n(y1 + dy * t1)}`;
    }
    return d;
  },
};

// ---------- Pintura -----------------------------------------------------------

// Forma con volumen y contorno fino del mismo tono.
export function forma(L, d, color, o = {}) {
  const { tipo = 'tela', borde = 1.5, grad, attrs = '' } = o;
  const t = tonos(color, tipo);
  const g = L.volumen(color, tipo, grad);
  const trazo = borde ? ` stroke="${t.borde}" stroke-width="${borde}" stroke-linejoin="round"` : '';
  return `<path d="${d}" fill="url(#${g})"${trazo}${attrs}/>`;
}

// Sombra suave proyectada sobre una forma (se recorta contra dRecorte).
export function sombraEn(L, dRecorte, dSombra, o = {}) {
  const { op = 0.3, sd = 4, color = '#2a1245' } = o;
  return `<g clip-path="url(#${L.recorte(dRecorte)})"><path d="${dSombra}" fill="${color}" opacity="${op}" filter="url(#${L.desenfoque(sd)})"/></g>`;
}

// Brillo suave. Si se da dRecorte, no se sale de la forma.
export function brillo(L, d, o = {}) {
  const { op = 0.3, sd = 3, color = '#ffffff', dRecorte } = o;
  const b = `<path d="${d}" fill="${color}" opacity="${op}" filter="url(#${L.desenfoque(sd)})"/>`;
  return dRecorte ? `<g clip-path="url(#${L.recorte(dRecorte)})">${b}</g>` : b;
}

export function linea(d, color, ancho = 2, o = {}) {
  const { op = 1, attrs = '' } = o;
  return `<path d="${d}" fill="none" stroke="${color}" stroke-width="${ancho}" stroke-linecap="round" stroke-linejoin="round"${op < 1 ? ` opacity="${op}"` : ''}${attrs}/>`;
}

export function circulo(cx, cy, r, relleno, attrs = '') {
  return `<circle cx="${n(cx)}" cy="${n(cy)}" r="${n(r)}" fill="${relleno}"${attrs}/>`;
}

export function grupo(contenido, attrs = '') {
  return `<g${attrs ? ' ' + attrs : ''}>${contenido}</g>`;
}

// Sombra de contacto en el piso.
export function sombraPiso(L, cx, cy, rx, ry = rx * 0.2, op = 0.3) {
  const g = L.radial([[0, '#1d0f3a', op], [0.6, '#1d0f3a', op * 0.55], [1, '#1d0f3a', 0]]);
  return `<ellipse cx="${n(cx)}" cy="${n(cy)}" rx="${n(rx)}" ry="${n(ry)}" fill="url(#${g})"/>`;
}
