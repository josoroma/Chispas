// Pelo y sombreros. Coordenadas de cabeza: centro en (0,0).
// Cada estilo devuelve capas: fondo (detrás del cuerpo), medio (entre cuerpo y cabeza) y frente (sobre la cara).
import { n, T, tonos, mezcla, forma, linea, circulo, brillo } from './base.mjs';

const p = (x, y) => `${n(x)},${n(y)}`;

// Línea del pelo: tramo que va de la sien derecha a la sien izquierda.
function lineaPelo(tipo, rx, ry) {
  switch (tipo) {
    case 'atras':
      return `L${p(rx * 0.96, -ry * 0.1)}C${p(rx * 0.86, -ry * 0.52)} ${p(rx * 0.45, -ry * 0.72)} ${p(0, -ry * 0.72)}` +
        `C${p(-rx * 0.45, -ry * 0.72)} ${p(-rx * 0.86, -ry * 0.52)} ${p(-rx * 0.96, -ry * 0.1)}`;
    case 'raya':
      return `L${p(rx * 0.98, 0)}C${p(rx * 0.9, -ry * 0.42)} ${p(rx * 0.5, -ry * 0.62)} ${p(0, -ry * 0.88)}` +
        `C${p(-rx * 0.5, -ry * 0.62)} ${p(-rx * 0.9, -ry * 0.42)} ${p(-rx * 0.98, 0)}`;
    case 'lado':
      return `L${p(rx * 0.97, -ry * 0.05)}C${p(rx * 0.95, -ry * 0.42)} ${p(rx * 0.72, -ry * 0.68)} ${p(rx * 0.44, -ry * 0.76)}` +
        `Q${p(rx * 0.36, -ry * 0.34)} ${p(rx * 0.04, -ry * 0.38)}Q${p(-rx * 0.12, -ry * 0.12)} ${p(-rx * 0.44, -ry * 0.26)}` +
        `Q${p(-rx * 0.62, -ry * 0.0)} ${p(-rx * 0.93, -ry * 0.12)}`;
    default: // corto
      return `L${p(rx * 0.94, -ry * 0.18)}C${p(rx * 0.82, -ry * 0.54)} ${p(rx * 0.4, -ry * 0.62)} ${p(0, -ry * 0.62)}` +
        `C${p(-rx * 0.4, -ry * 0.62)} ${p(-rx * 0.82, -ry * 0.54)} ${p(-rx * 0.94, -ry * 0.18)}`;
  }
}

function casco(rx, ry, tipo, alto = 12, ancho = 4) {
  return `M${p(-rx - ancho, ry * 0.05)}C${p(-rx - ancho - 3, -ry * 0.74)} ${p(-rx * 0.62, -ry - alto)} ${p(0, -ry - alto)}` +
    `C${p(rx * 0.62, -ry - alto)} ${p(rx + ancho + 3, -ry * 0.74)} ${p(rx + ancho, ry * 0.05)}${lineaPelo(tipo, rx, ry)}Z`;
}

function brilloPelo(L, rx, ry, color, d) {
  const t = tonos(color, 'pelo');
  return `<g clip-path="url(#${L.recorte(d)})">` +
    `<path d="M${p(-rx * 0.66, -ry * 0.78)}Q${p(-rx * 0.1, -ry * 1.14)} ${p(rx * 0.5, -ry * 0.9)}" fill="none" stroke="${t.luz}" stroke-width="9" stroke-linecap="round" opacity=".5" filter="url(#${L.desenfoque(3)})"/></g>`;
}

function sombraFrente(L, dCabeza, d, dy = 6, op = 0.22) {
  return `<g clip-path="url(#${L.recorte(dCabeza)})"><path d="${d}" transform="translate(0,${dy})" fill="#2a1245" opacity="${op}" filter="url(#${L.desenfoque(4)})"/></g>`;
}

function mechones(rx, ry, color, rnd, cuantos = 5) {
  const t = tonos(color, 'pelo');
  let s = '';
  for (let i = 0; i < cuantos; i++) {
    const x = rnd.entre(-rx * 0.5, rx * 0.6);
    const y = -ry - rnd.entre(6, 11);
    const dx = rnd.entre(-14, 14);
    s += linea(`M${p(x, y)}q${n(dx * 0.4)},${n(-rnd.entre(8, 16))} ${n(dx)},${n(-rnd.entre(4, 12))}`, i % 2 ? t.base : t.luz, 2.2, { op: 0.9 });
  }
  return s;
}

function trenza(L, x0, y0, x1, y1, color, tramos = 7) {
  const t = tonos(color, 'pelo');
  let s = '';
  for (let i = 0; i < tramos; i++) {
    const k = i / (tramos - 1);
    const x = x0 + (x1 - x0) * k + Math.sin(k * 3) * 3;
    const y = y0 + (y1 - y0) * k;
    const r = 13 - k * 4.5;
    const giro = i % 2 ? 24 : -24;
    s += `<g transform="translate(${n(x)},${n(y)}) rotate(${giro})">${forma(L, T.elipse(0, 0, r, r * 0.68), color, { tipo: 'pelo', borde: 1.2 })}</g>`;
  }
  s += forma(L, T.elipse(x1, y1 + 9, 5, 3.4), '#e2563f', { borde: 1 });
  s += `<path d="M${p(x1 - 5, y1 + 11)}q5,16 0,22q6,-6 10,-22Z" fill="${t.base}" stroke="${t.borde}" stroke-width="1.2" stroke-linejoin="round"/>`;
  return s;
}

const ESTILOS = {
  // Isa: flequillo de lado y cola despeinada.
  cola_ondulada(L, c, pelo, rnd, dCabeza) {
    const { rx, ry } = c;
    const col = pelo.color;
    const cola = `M${p(rx * 0.3, -ry * 0.98)}C${p(rx * 1.25, -ry * 1.5)} ${p(rx * 1.8, -ry * 0.72)} ${p(rx * 1.48, -ry * 0.02)}` +
      `C${p(rx * 1.32, ry * 0.36)} ${p(rx * 1.66, ry * 0.6)} ${p(rx * 1.36, ry * 1.0)}C${p(rx * 1.3, ry * 0.58)} ${p(rx * 0.98, ry * 0.4)} ${p(rx * 1.04, -ry * 0.06)}` +
      `C${p(rx * 1.1, -ry * 0.5)} ${p(rx * 0.92, -ry * 0.7)} ${p(rx * 0.56, -ry * 0.62)}Z`;
    const t = tonos(col, 'pelo');
    let fondo = forma(L, cola, col, { tipo: 'pelo' });
    fondo += linea(`M${p(rx * 1.02, -ry * 1.0)}C${p(rx * 1.5, -ry * 0.8)} ${p(rx * 1.34, -ry * 0.1)} ${p(rx * 1.24, ry * 0.2)}`, t.luz, 3, { op: 0.45 });
    fondo += linea(`M${p(rx * 1.38, ry * 0.3)}q8,16 -2,36`, t.sombra, 2, { op: 0.5 });
    const d = casco(rx, ry, 'lado', 13, 5);
    let frente = sombraFrente(L, dCabeza, d);
    frente += forma(L, d, col, { tipo: 'pelo' });
    frente += brilloPelo(L, rx, ry, col, d);
    frente += linea(`M${p(rx * 0.44, -ry * 0.76)}Q${p(rx * 0.3, -ry * 1.0)} ${p(rx * 0.05, -ry * 1.1)}`, t.sombra, 1.8, { op: 0.6 });
    frente += `<g transform="translate(${n(rx * 0.7)},${n(-ry * 1.0)}) rotate(38)">${forma(L, T.elipse(0, 0, 5, 10), pelo.liga || '#f2c230', { borde: 1.1 })}</g>`;
    frente += mechones(rx, ry, col, rnd.rama('mechones'), 6);
    return { fondo, medio: '', frente };
  },

  // Ruby: dos moños afro con ligas de colores.
  monos_afro(L, c, pelo, rnd, dCabeza) {
    const { rx, ry } = c;
    const col = pelo.color;
    const t = tonos(col, 'pelo');
    const r = rnd.rama('monos');
    let fondo = '';
    for (const lado of [-1, 1]) {
      const cx = lado * rx * 0.78;
      const cy = -ry * 1.04;
      const d = T.nube(cx, cy, rx * 0.5, r, 12, 0.07);
      fondo += forma(L, d, col, { tipo: 'pelo' });
      for (let i = 0; i < 9; i++) {
        const a = r.entre(0, Math.PI * 2);
        const q = r.entre(0.1, 0.78) * rx * 0.5;
        const x = cx + Math.cos(a) * q;
        const y = cy + Math.sin(a) * q;
        fondo += linea(`M${p(x, y)}q4,-5 8,0`, i % 3 ? t.luz : t.sombra, 2, { op: 0.45 });
      }
    }
    const d = casco(rx, ry, 'atras', 9, 3);
    let frente = sombraFrente(L, dCabeza, d, 5, 0.18);
    frente += forma(L, d, col, { tipo: 'pelo' });
    frente += brilloPelo(L, rx, ry, col, d);
    frente += linea(`M${p(0, -ry - 8)}L${p(0, -ry * 0.73)}`, t.luz, 1.6, { op: 0.5 });
    const ligas = pelo.ligas || ['#ff4f6d', '#ffd23f', '#35c9a5'];
    for (const lado of [-1, 1]) {
      ligas.forEach((color, i) => {
        const k = i - (ligas.length - 1) / 2;
        frente += `<g transform="translate(${n(lado * (rx * 0.6 + k * 5.5))},${n(-ry * 0.93 - Math.abs(k) * 1.5 + k * lado * 3)}) rotate(${n(lado * 38)})">` +
          forma(L, T.elipse(0, 0, 4.2, 9.5), color, { borde: 1 }) + '</g>';
      });
    }
    return { fondo, medio: '', frente };
  },

  // Namú: lacio hasta los hombros, raya al medio.
  lacio_hombros(L, c, pelo, rnd, dCabeza) {
    const { rx, ry } = c;
    const col = pelo.color;
    const t = tonos(col, 'pelo');
    const atras = `M${p(-rx - 8, -ry * 0.2)}C${p(-rx - 14, -ry * 1.3)} ${p(rx + 14, -ry * 1.3)} ${p(rx + 8, -ry * 0.2)}` +
      `L${p(rx + 13, ry * 1.1)}Q${p(rx * 0.7, ry * 1.34)} ${p(rx * 0.5, ry * 0.9)}L${p(-rx * 0.5, ry * 0.9)}Q${p(-rx * 0.7, ry * 1.34)} ${p(-rx - 13, ry * 1.1)}Z`;
    const fondo = forma(L, atras, col, { tipo: 'pelo' });
    const d = `M${p(-rx - 7, ry * 0.86)}C${p(-rx - 12, -ry * 0.5)} ${p(-rx * 0.66, -ry - 13)} ${p(0, -ry - 13)}` +
      `C${p(rx * 0.66, -ry - 13)} ${p(rx + 12, -ry * 0.5)} ${p(rx + 7, ry * 0.86)}Q${p(rx * 0.92, ry * 0.94)} ${p(rx * 0.8, ry * 0.74)}` +
      `C${p(rx * 0.78, ry * 0.1)} ${p(rx * 0.62, -ry * 0.52)} ${p(0, -ry * 0.88)}C${p(-rx * 0.62, -ry * 0.52)} ${p(-rx * 0.78, ry * 0.1)} ${p(-rx * 0.8, ry * 0.74)}` +
      `Q${p(-rx * 0.92, ry * 0.94)} ${p(-rx - 7, ry * 0.86)}Z`;
    let frente = sombraFrente(L, dCabeza, d, 4, 0.2);
    frente += forma(L, d, col, { tipo: 'pelo' });
    frente += brilloPelo(L, rx, ry, col, d);
    frente += linea(`M${p(0, -ry - 12)}L${p(0, -ry * 0.89)}`, t.luz, 1.6, { op: 0.45 });
    for (const lado of [-1, 1]) {
      frente += linea(`M${p(lado * rx * 0.94, -ry * 0.2)}Q${p(lado * rx * 1.0, ry * 0.3)} ${p(lado * rx * 0.93, ry * 0.76)}`, t.luz, 2, { op: 0.3 });
    }
    return { fondo, medio: '', frente };
  },

  corto(L, c, pelo, rnd, dCabeza) {
    const { rx, ry } = c;
    const d = casco(rx, ry, 'corto', pelo.alto ?? 10, 3);
    let frente = sombraFrente(L, dCabeza, d, 5, 0.18);
    frente += forma(L, d, pelo.color, { tipo: 'pelo' });
    frente += brilloPelo(L, rx, ry, pelo.color, d);
    if (pelo.despeinado) frente += mechones(rx, ry, pelo.color, rnd.rama('mechones'), 4);
    return { fondo: '', medio: '', frente };
  },

  // Recogido en moño alto.
  mono(L, c, pelo, rnd, dCabeza) {
    const { rx, ry } = c;
    const fondo = forma(L, T.nube(0, -ry - 20, rx * 0.4, rnd.rama('mono'), 9, 0.05), pelo.color, { tipo: 'pelo' });
    const d = casco(rx, ry, 'atras', 9, 3);
    const frente = sombraFrente(L, dCabeza, d, 5, 0.18) + forma(L, d, pelo.color, { tipo: 'pelo' }) + brilloPelo(L, rx, ry, pelo.color, d);
    return { fondo, medio: '', frente };
  },

  // Raya al medio y una trenza larga sobre el hombro.
  trenza(L, c, pelo, rnd, dCabeza) {
    const { rx, ry } = c;
    const t = tonos(pelo.color, 'pelo');
    const d = casco(rx, ry, 'raya', 10, 4);
    let frente = sombraFrente(L, dCabeza, d, 5, 0.18) + forma(L, d, pelo.color, { tipo: 'pelo' }) + brilloPelo(L, rx, ry, pelo.color, d);
    frente += linea(`M${p(0, -ry - 9)}L${p(0, -ry * 0.89)}`, t.sombra, 1.6, { op: 0.5 });
    const k = pelo.lado ?? 1;
    const medio = trenza(L, k * rx * 0.78, ry * 0.66, k * rx * 0.5, ry * 2.35, pelo.color);
    return { fondo: '', medio, frente };
  },

  // Dos trenzas, una a cada lado.
  trenzas(L, c, pelo, rnd, dCabeza) {
    const { rx, ry } = c;
    const d = casco(rx, ry, 'raya', 10, 4);
    const frente = sombraFrente(L, dCabeza, d, 5, 0.18) + forma(L, d, pelo.color, { tipo: 'pelo' }) + brilloPelo(L, rx, ry, pelo.color, d);
    const medio = trenza(L, rx * 0.9, ry * 0.55, rx * 0.98, ry * 1.95, pelo.color, 6) + trenza(L, -rx * 0.9, ry * 0.55, -rx * 0.98, ry * 1.95, pelo.color, 6);
    return { fondo: '', medio, frente };
  },

  // Recogido con cola baja sobre un hombro.
  cola_baja(L, c, pelo, rnd, dCabeza) {
    const { rx, ry } = c;
    const d = casco(rx, ry, 'atras', 9, 3);
    const frente = sombraFrente(L, dCabeza, d, 5, 0.18) + forma(L, d, pelo.color, { tipo: 'pelo' }) + brilloPelo(L, rx, ry, pelo.color, d);
    const cola = `M${p(rx * 0.5, ry * 0.7)}C${p(rx * 1.2, ry * 0.8)} ${p(rx * 1.22, ry * 1.5)} ${p(rx * 0.92, ry * 2.0)}` +
      `C${p(rx * 0.9, ry * 1.5)} ${p(rx * 0.7, ry * 1.2)} ${p(rx * 0.36, ry * 0.98)}Z`;
    const medio = forma(L, cola, pelo.color, { tipo: 'pelo' });
    return { fondo: '', medio, frente };
  },

  ninguno() {
    return { fondo: '', medio: '', frente: '' };
  },
};

export function pelo(L, c, spec, rnd, dCabeza) {
  const pl = spec.pelo || { estilo: 'corto', color: '#2a1a14' };
  const estilo = ESTILOS[pl.estilo] || ESTILOS.corto;
  return estilo(L, c, pl, rnd, dCabeza);
}

// ---------- Sombreros ---------------------------------------------------------

function alaYCopa(L, c, s, rnd, dCabeza, o) {
  const { rx, ry } = c;
  const { ala, altoCopa, anchoCopa = 0.86, banda, textura, pliegue, ondas } = o;
  const yAla = -ry * 0.6;
  let dAla = T.elipse(0, yAla, rx * ala, ry * 0.21);
  if (ondas) {
    const a = rx * ala;
    dAla = `M${p(-a, yAla)}C${p(-a * 0.9, yAla - 17)} ${p(-a * 0.4, yAla - 12)} ${p(0, yAla - 15)}C${p(a * 0.4, yAla - 18)} ${p(a * 0.92, yAla - 10)} ${p(a, yAla + 3)}` +
      `C${p(a * 0.7, yAla + 19)} ${p(a * 0.3, yAla + 12)} ${p(0, yAla + 15)}C${p(-a * 0.4, yAla + 18)} ${p(-a * 0.8, yAla + 14)} ${p(-a, yAla)}Z`;
  }
  const w = rx * anchoCopa;
  const top = -ry * altoCopa;
  const dCopa = pliegue
    ? `M${p(-w, yAla)}L${p(-w * 0.9, top + 12)}Q${p(-w * 0.5, top - 10)} ${p(0, top + 6)}Q${p(w * 0.5, top - 10)} ${p(w * 0.9, top + 12)}L${p(w, yAla)}Q${p(0, yAla + 12)} ${p(-w, yAla)}Z`
    : `M${p(-w, yAla)}C${p(-w * 0.98, top - 4)} ${p(w * 0.98, top - 4)} ${p(w, yAla)}Q${p(0, yAla + 12)} ${p(-w, yAla)}Z`;
  let f = `<g clip-path="url(#${L.recorte(dCabeza)})"><ellipse cx="0" cy="${n(yAla + 15)}" rx="${n(rx * 1.05)}" ry="${n(ry * 0.26)}" fill="#2a1245" opacity=".3" filter="url(#${L.desenfoque(5)})"/></g>`;
  f += forma(L, dAla, s.color, { grad: { cx: 0.35, cy: 0.2, r: 0.95 } });
  f += forma(L, dCopa, s.color);
  if (banda) {
    f += `<g clip-path="url(#${L.recorte(dCopa)})"><path d="M${p(-w - 4, yAla - 15)}Q${p(0, yAla - 3)} ${p(w + 4, yAla - 15)}L${p(w + 4, yAla + 14)}L${p(-w - 4, yAla + 14)}Z" fill="${banda}"/></g>`;
  }
  if (textura) {
    const r = rnd.rama('paja');
    const t = tonos(s.color);
    for (let i = 0; i < 16; i++) {
      const a = r.entre(0, Math.PI * 2);
      const q0 = r.entre(0.62, 0.8);
      const q1 = q0 + r.entre(0.08, 0.16);
      f += linea(`M${p(Math.cos(a) * rx * ala * q0, yAla + Math.sin(a) * ry * 0.2 * q0)}L${p(Math.cos(a) * rx * ala * q1, yAla + Math.sin(a) * ry * 0.2 * q1)}`, t.sombra, 1.3, { op: 0.45 });
    }
    f += `<g clip-path="url(#${L.recorte(dCopa)})">` +
      [0.25, 0.5, 0.75].map((k) => linea(`M${p(-w, yAla - (yAla - top) * k)}Q${p(0, yAla - (yAla - top) * k + 9)} ${p(w, yAla - (yAla - top) * k)}`, t.sombra, 1.2, { op: 0.35 })).join('') + '</g>';
  }
  f += brillo(L, T.elipse(-w * 0.4, top + (yAla - top) * 0.35, w * 0.3, (yAla - top) * 0.2), { op: 0.22, sd: 5, dRecorte: dCopa });
  return { detras: '', frente: f };
}

const SOMBREROS = {
  lona: (L, c, s, rnd, d) => alaYCopa(L, c, s, rnd, d, { ala: 1.36, altoCopa: 1.36 }),
  paja: (L, c, s, rnd, d) => alaYCopa(L, c, s, rnd, d, { ala: 1.62, altoCopa: 1.3, banda: s.banda || '#c8402f', textura: true }),
  viejo: (L, c, s, rnd, d) => alaYCopa(L, c, s, rnd, d, { ala: 1.5, altoCopa: 1.32, banda: s.banda || '#5b3a22', textura: true, ondas: true }),
  panama: (L, c, s, rnd, d) => alaYCopa(L, c, s, rnd, d, { ala: 1.5, altoCopa: 1.42, anchoCopa: 0.84, banda: s.banda || '#2b2330', pliegue: true }),

  gorra(L, c, s, rnd, dCabeza) {
    const { rx, ry } = c;
    const t = tonos(s.color);
    const domo = `M${p(-rx * 1.0, -ry * 0.5)}C${p(-rx * 1.05, -ry * 1.46)} ${p(rx * 1.05, -ry * 1.46)} ${p(rx * 1.0, -ry * 0.5)}Q${p(0, -ry * 0.84)} ${p(-rx * 1.0, -ry * 0.5)}Z`;
    let f = '';
    if (!s.alreves) {
      const visera = `M${p(-rx * 0.9, -ry * 0.6)}Q${p(0, -ry * 0.9)} ${p(rx * 0.9, -ry * 0.6)}Q${p(rx * 0.96, -ry * 0.4)} ${p(0, -ry * 0.33)}Q${p(-rx * 0.96, -ry * 0.4)} ${p(-rx * 0.9, -ry * 0.6)}Z`;
      f += `<g clip-path="url(#${L.recorte(dCabeza)})"><ellipse cx="0" cy="${n(-ry * 0.3)}" rx="${n(rx * 0.9)}" ry="${n(ry * 0.12)}" fill="#2a1245" opacity=".22" filter="url(#${L.desenfoque(4)})"/></g>`;
      f += forma(L, visera, mezcla(s.color, '#1b0f33', 0.22));
    }
    f += forma(L, domo, s.color);
    f += linea(`M${p(-rx * 0.5, -ry * 0.56)}Q${p(-rx * 0.44, -ry * 1.1)} ${p(0, -ry * 1.18)}`, t.sombra, 1.3, { op: 0.4 });
    f += linea(`M${p(rx * 0.5, -ry * 0.56)}Q${p(rx * 0.44, -ry * 1.1)} ${p(0, -ry * 1.18)}`, t.sombra, 1.3, { op: 0.4 });
    if (s.alreves) {
      f += `<path d="M${p(-rx * 0.26, -ry * 0.7)}A${n(rx * 0.26)},${n(ry * 0.22)} 0 0,1 ${p(rx * 0.26, -ry * 0.7)}Q${p(0, -ry * 0.76)} ${p(-rx * 0.26, -ry * 0.7)}Z" fill="${s.pelo || '#2a1a14'}" stroke="${t.borde}" stroke-width="1.3"/>`;
      f += linea(`M${p(-rx * 0.26, -ry * 0.71)}Q${p(0, -ry * 0.77)} ${p(rx * 0.26, -ry * 0.71)}`, t.borde, 3);
    }
    if (s.gastada) {
      f += brillo(L, T.elipse(rx * 0.3, -ry * 0.9, rx * 0.3, ry * 0.2), { op: 0.3, sd: 6, dRecorte: domo });
    }
    f += brillo(L, T.elipse(-rx * 0.4, -ry * 1.0, rx * 0.26, ry * 0.16), { op: 0.25, sd: 5, dRecorte: domo });
    return { detras: '', frente: f };
  },

  // Pañuelo de cabeza amarrado arriba.
  panuelo(L, c, s, rnd, dCabeza) {
    const { rx, ry } = c;
    const t = tonos(s.color);
    const d = `M${p(-rx * 1.03, -ry * 0.28)}C${p(-rx * 1.2, -ry * 1.6)} ${p(rx * 1.2, -ry * 1.6)} ${p(rx * 1.03, -ry * 0.28)}Q${p(0, -ry * 0.8)} ${p(-rx * 1.03, -ry * 0.28)}Z`;
    let f = `<g clip-path="url(#${L.recorte(dCabeza)})"><path d="${d}" transform="translate(0,6)" fill="#2a1245" opacity=".24" filter="url(#${L.desenfoque(4)})"/></g>`;
    f += forma(L, d, s.color);
    const r = rnd.rama('panuelo');
    let motivo = '';
    for (let i = 0; i < 22; i++) {
      motivo += circulo(r.entre(-rx, rx), r.entre(-ry * 1.45, -ry * 0.4), r.entre(3, 5.5), s.motivo || '#ffffff', ' opacity=".8"');
    }
    f += `<g clip-path="url(#${L.recorte(d)})">${motivo}` +
      linea(`M${p(-rx * 0.9, -ry * 0.5)}Q${p(-rx * 0.2, -ry * 1.2)} ${p(rx * 0.3, -ry * 1.36)}`, t.sombra, 2, { op: 0.4 }) +
      linea(`M${p(rx * 0.9, -ry * 0.5)}Q${p(rx * 0.6, -ry * 1.1)} ${p(rx * 0.3, -ry * 1.36)}`, t.sombra, 2, { op: 0.4 }) + '</g>';
    const nx = rx * 0.3;
    const ny = -ry * 1.38;
    f += forma(L, `M${p(nx, ny)}C${p(nx - 30, ny - 34)} ${p(nx - 44, ny - 6)} ${p(nx - 4, ny + 4)}Z`, s.color);
    f += forma(L, `M${p(nx, ny)}C${p(nx + 34, ny - 30)} ${p(nx + 42, ny + 2)} ${p(nx + 4, ny + 5)}Z`, s.color);
    f += forma(L, T.elipse(nx, ny + 1, 8, 7), mezcla(s.color, '#1b0f33', 0.12));
    f += brillo(L, T.elipse(-rx * 0.4, -ry * 1.1, rx * 0.3, ry * 0.18), { op: 0.22, sd: 6, dRecorte: d });
    return { detras: '', frente: f };
  },
};

export function sombrero(L, c, spec, rnd, dCabeza) {
  const s = spec.sombrero;
  if (!s) return { detras: '', frente: '' };
  const fn = SOMBREROS[s.tipo];
  return fn ? fn(L, c, s, rnd, dCabeza) : { detras: '', frente: '' };
}

// ---------- Vello facial ------------------------------------------------------
// Se dibuja dentro de la cara: `antes` va debajo de la boca; `despues`, encima.

export function vello(L, c, m, spec, dCabeza) {
  const v = spec.vello;
  if (!v) return { antes: '', despues: '' };
  const { rx, ry } = c;
  const color = v.color || spec.pelo?.color || '#2a1a14';
  let antes = '';
  let despues = '';
  const y0 = m.ny + (spec.nariz ?? 7) + 3;
  if (v.barba) {
    const d = `M${p(-rx, ry * 0.1)}C${p(-rx * 0.8, ry * 0.5)} ${p(-rx * 0.52, ry * 0.5)} ${p(-rx * 0.36, ry * 0.47)}` +
      `C${p(-rx * 0.2, ry * 0.42)} ${p(rx * 0.2, ry * 0.42)} ${p(rx * 0.36, ry * 0.47)}C${p(rx * 0.52, ry * 0.5)} ${p(rx * 0.8, ry * 0.5)} ${p(rx, ry * 0.1)}` +
      `L${p(rx + 4, ry + 6)}L${p(-rx - 4, ry + 6)}Z`;
    antes += `<g clip-path="url(#${L.recorte(dCabeza)})" opacity="${v.barba === true ? 0.9 : v.barba}">${forma(L, d, color, { tipo: 'pelo', borde: 0 })}</g>`;
  }
  if (v.bigote === 'manubrio') {
    for (const lado of [-1, 1]) {
      const q = (x, y) => p(lado * x, y0 + y);
      despues += forma(L, `M${q(0, 1)}C${q(6, -5)} ${q(18, -4)} ${q(25, 4)}C${q(29, 10)} ${q(37, 8)} ${q(38, 0)}C${q(41, 11)} ${q(31, 17)} ${q(23, 13)}C${q(14, 9)} ${q(6, 10)} ${q(0, 7)}Z`, color, { tipo: 'pelo', borde: 1.2 });
    }
  } else if (v.bigote) {
    const d = `M${p(-21, y0 + 9)}Q${p(-13, y0 - 5)} ${p(0, y0 + 1)}Q${p(13, y0 - 5)} ${p(21, y0 + 9)}Q${p(10, y0 + 6)} ${p(0, y0 + 8)}Q${p(-10, y0 + 6)} ${p(-21, y0 + 9)}Z`;
    despues += forma(L, d, color, { tipo: 'pelo', borde: 1.2 });
  }
  return { antes, despues };
}
