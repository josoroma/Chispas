// Cinco (el chanchito) y Patacón (el zaguate). Origen: el piso, al centro.
import { azar, n, T, tonos, mezcla, forma, sombraEn, brillo, linea, circulo, sombraPiso, grupo } from './base.mjs';

const p = (x, y) => `${n(x)},${n(y)}`;

// Ojo redondo de animal. modo: 'abierto' | 'cerrado' (contento) | 'apretado' (estornudo) | 'grande' (susto)
function ojo(L, x, y, r, modo, lado, colorLinea) {
  if (modo === 'cerrado') return linea(`M${p(x - r, y + 2)}Q${p(x, y - r * 0.9)} ${p(x + r, y + 2)}`, colorLinea, 3.4);
  if (modo === 'apretado') return linea(`M${p(x + lado * r, y - r * 0.7)}L${p(x - lado * r * 0.5, y)}L${p(x + lado * r, y + r * 0.7)}`, colorLinea, 3.4);
  const k = modo === 'grande' ? 1.22 : 1;
  const d = T.elipse(x, y, r * k, r * 1.14 * k);
  const gBlanco = L.lineal([[0, '#dfe4f0'], [0.3, '#ffffff'], [1, '#f6f8fc']]);
  let s = `<path d="${d}" fill="url(#${gBlanco})"/>`;
  s += `<g clip-path="url(#${L.recorte(d)})">` + circulo(x, y + r * 0.1, r * 0.8, '#2a1710') +
    circulo(x - r * 0.3, y - r * 0.32, r * 0.3, '#ffffff') + circulo(x + r * 0.3, y + r * 0.4, r * 0.13, '#ffffff', ' opacity=".85"') + '</g>';
  s += linea(`M${p(x - r * 0.95 * k, y - r * 0.34 * k)}A${n(r * k)},${n(r * 1.14 * k)} 0 0,1 ${p(x + r * 0.95 * k, y - r * 0.34 * k)}`, colorLinea, 3);
  return s;
}

export const GESTOS_CERDO = {
  feliz: { ojos: 'abierto', boca: 'sonrisa' },
  contento: { ojos: 'cerrado', boca: 'sonrisa' },
  estornudo: { ojos: 'apretado', boca: 'o', efecto: 'estornudo' },
  olfatea: { ojos: 'abierto', boca: 'sonrisa', efecto: 'olfatea' },
  susto: { ojos: 'grande', boca: 'o' },
  dormido: { ojos: 'cerrado', boca: 'linea', efecto: 'zzz' },
};

// Cinco mira hacia la izquierda de quien ve el dibujo: así enseña su costado izquierdo, donde lleva la mancha de moneda.
export function cerdo(L, spec, o = {}) {
  const rnd = azar(spec.semilla || spec.id || 'CINCO');
  const g = GESTOS_CERDO[o.expresion || spec.expresion] || GESTOS_CERDO.feliz;
  const c = spec.piel || '#f7a8b4';
  const t = tonos(c, 'piel');
  const oscuro = mezcla(c, '#a0344f', 0.45);
  const lineaOjo = '#3a1a22';
  const derecha = o.mira === 'der';
  let s = sombraPiso(L, 14, 2, 86, 11, 0.34);

  // Colita de resorte.
  const cola = `M${p(80, -70)}c14,-4 22,-20 10,-26c-12,-6 -20,8 -10,13c12,6 22,-10 16,-22`;
  s += linea(cola, t.borde, 8) + linea(cola, c, 5.2) + linea(cola, t.luz, 1.6, { op: 0.6 });

  // Patas del lado de allá (más oscuras).
  for (const x of [-4, 44]) {
    s += forma(L, T.capsula(x, -34, x, -9, 19), mezcla(c, '#7a2e4a', 0.22), { tipo: 'piel' });
    s += forma(L, T.rect(x - 9.5, -10, 19, 9, 4), oscuro, { borde: 1.2 });
  }

  // Cuerpo.
  const dCuerpo = T.elipse(24, -62, 64, 50);
  s += forma(L, dCuerpo, c, { tipo: 'piel', grad: { cx: 0.4, cy: 0.24, r: 0.86 } });
  s += brillo(L, T.elipse(18, -96, 30, 9), { op: 0.28, sd: 6, dRecorte: dCuerpo });

  // La mancha: café, redonda, con canto de moneda.
  const mx = 44;
  const my = -66;
  const mancha = spec.mancha || '#8a5230';
  if (!derecha) s += `<g clip-path="url(#${L.recorte(dCuerpo)})">` + forma(L, T.elipse(mx, my, 18, 18), mancha, { tipo: 'pelo', borde: 1.3 }) +
    `<circle cx="${mx}" cy="${my}" r="13.5" fill="none" stroke="${mezcla(mancha, '#ffe0a8', 0.45)}" stroke-width="1.4" opacity=".75"/>` +
    brillo(L, T.elipse(mx - 6, my - 7, 5, 3), { op: 0.35, sd: 2 }) + '</g>';

  // Patas del lado de acá.
  for (const x of [-22, 62]) {
    s += forma(L, T.capsula(x, -30, x, -9, 20), c, { tipo: 'piel' });
    s += forma(L, T.rect(x - 10, -10, 20, 10, 4), oscuro, { borde: 1.2 });
  }
  s += sombraEn(L, dCuerpo, T.elipse(-34, -70, 40, 44), { op: 0.22, sd: 6, color: '#7a1f3a' });

  // Oreja del lado de allá. Mirando a la izquierda es la derecha (doblada); mirando a la derecha, la izquierda (parada).
  const ox = -74;
  const oy = -118;
  if (derecha) {
    s += forma(L, `M${p(ox + 8, oy + 14)}Q${p(ox - 2, oy - 24)} ${p(ox + 14, oy - 32)}Q${p(ox + 30, oy - 10)} ${p(ox + 30, oy + 6)}Z`, mezcla(c, '#7a2e4a', 0.12), { tipo: 'piel' });
  } else {
    s += forma(L, `M${p(ox + 12, oy + 12)}Q${p(ox - 6, oy - 16)} ${p(ox + 6, oy - 22)}Q${p(ox + 26, oy - 12)} ${p(ox + 30, oy + 4)}Z`, mezcla(c, '#7a2e4a', 0.12), { tipo: 'piel' });
    s += forma(L, `M${p(ox + 6, oy - 22)}Q${p(ox - 16, oy - 16)} ${p(ox - 12, oy + 2)}Q${p(ox, oy - 6)} ${p(ox + 18, oy - 10)}Z`, c, { tipo: 'piel' });
  }

  // Cabeza.
  const hx = -40;
  const hy = -86;
  const dCab = T.elipse(hx, hy, 48, 45);
  s += forma(L, dCab, c, { tipo: 'piel', grad: { cx: 0.36, cy: 0.28, r: 0.84 } });
  s += brillo(L, T.elipse(hx - 14, hy - 24, 18, 9), { op: 0.25, sd: 5, dRecorte: dCab });

  // Oreja del lado de acá: parada si mira a la izquierda; doblada si mira a la derecha.
  const ex = -10;
  const ey = -120;
  if (derecha) {
    s += forma(L, `M${p(ex - 16, ey + 10)}Q${p(ex - 10, ey - 18)} ${p(ex + 8, ey - 22)}Q${p(ex + 20, ey - 6)} ${p(ex + 12, ey + 14)}Z`, mezcla(c, '#7a2e4a', 0.1), { tipo: 'piel' });
    s += forma(L, `M${p(ex + 8, ey - 22)}Q${p(ex + 30, ey - 14)} ${p(ex + 26, ey + 6)}Q${p(ex + 14, ey - 4)} ${p(ex - 6, ey - 10)}Z`, c, { tipo: 'piel' });
  } else {
    s += forma(L, `M${p(ex - 16, ey + 10)}Q${p(ex - 8, ey - 26)} ${p(ex + 12, ey - 30)}Q${p(ex + 20, ey - 6)} ${p(ex + 12, ey + 14)}Z`, c, { tipo: 'piel' });
    s += `<path d="M${p(ex - 8, ey + 6)}Q${p(ex - 3, ey - 16)} ${p(ex + 9, ey - 20)}Q${p(ex + 12, ey - 4)} ${p(ex + 7, ey + 8)}Z" fill="${oscuro}" opacity=".5"/>`;
  }

  // Rubor, ojos, hocico.
  const gRubor = L.radial([[0, '#ff5f7a', 0.5], [1, '#ff5f7a', 0]]);
  s += `<ellipse cx="${hx + 24}" cy="${hy + 14}" rx="12" ry="8" fill="url(#${gRubor})"/><ellipse cx="${hx - 34}" cy="${hy + 12}" rx="9" ry="7" fill="url(#${gRubor})"/>`;
  s += ojo(L, hx - 24, hy - 12, 8.5, g.ojos, -1, lineaOjo) + ojo(L, hx + 12, hy - 13, 9.5, g.ojos, 1, lineaOjo);
  const sx = hx - 12;
  const sy = hy + 14 - (g.efecto === 'olfatea' ? 5 : 0);
  s += forma(L, T.elipse(sx, sy, 22, 16.5), mezcla(c, '#ff6f8f', 0.38), { tipo: 'piel', borde: 1.6 });
  s += `<ellipse cx="${sx - 8}" cy="${sy}" rx="3.6" ry="5.6" fill="#8a2f4a"/><ellipse cx="${sx + 7}" cy="${sy}" rx="3.6" ry="5.6" fill="#8a2f4a"/>`;
  s += brillo(L, T.elipse(sx - 6, sy - 9, 8, 3), { op: 0.45, sd: 1.8 });
  if (g.boca === 'o') s += `<ellipse cx="${sx + 6}" cy="${sy + 23}" rx="6" ry="7" fill="#7a1f3a"/>`;
  else if (g.boca === 'linea') s += linea(`M${p(sx - 2, sy + 21)}h14`, '#8a2f4a', 2.6);
  else s += linea(`M${p(sx - 6, sy + 19)}Q${p(sx + 8, sy + 29)} ${p(sx + 22, sy + 17)}`, '#8a2f4a', 2.8);

  if (g.efecto === 'estornudo') {
    for (const [dx, dy, r] of [[-34, 4, 4], [-44, -8, 3], [-46, 12, 3.4], [-56, 2, 2.6]]) s += circulo(sx + dx, sy + dy, r, '#bfe8ff', ' stroke="#6fb6d9" stroke-width="1"');
    s += linea(`M${p(sx - 28, sy - 14)}l-14,-8`, '#6fb6d9', 2.4) + linea(`M${p(sx - 28, sy + 16)}l-14,8`, '#6fb6d9', 2.4);
  }
  if (g.efecto === 'olfatea') {
    for (const k of [0, 1, 2]) s += linea(`M${p(sx - 30 - k * 9, sy - 6 - k * 5)}q-5,-5 0,-10`, '#b88aa0', 2.2, { op: 0.7 });
  }
  if (g.efecto === 'zzz') {
    s += `<text x="${hx + 30}" y="${hy - 50}" font-family="Arial Rounded MT Bold, Trebuchet MS, sans-serif" font-size="22" font-weight="700" fill="#7f8fd0">z</text>` +
      `<text x="${hx + 46}" y="${hy - 68}" font-family="Arial Rounded MT Bold, Trebuchet MS, sans-serif" font-size="30" font-weight="700" fill="#7f8fd0">z</text>`;
  }
  void rnd;
  return { svg: grupo(s, derecha ? 'transform="scale(-1,1)"' : ''), alto: 190, ancho: 230 };
}

export const GESTOS_PERRO = {
  feliz: { ojos: 'abierto', lengua: true },
  atento: { ojos: 'abierto', lengua: false },
  contento: { ojos: 'cerrado', lengua: true },
  susto: { ojos: 'grande', lengua: false, orejas: 'atras' },
  culpa: { ojos: 'abierto', lengua: false, cejas: 'pena' },
};

// Patacón, sentado y de frente: una oreja parada, la otra doblada, pecho blanco y cola en signo de pregunta. Sin collar.
export function perro(L, spec, o = {}) {
  const g = GESTOS_PERRO[o.expresion || spec.expresion] || GESTOS_PERRO.feliz;
  const c = spec.piel || '#d99a3a';
  const tostado = mezcla(c, '#8a4a16', 0.42);
  const claro = spec.pecho || '#fff6e6';
  const t = tonos(c, 'pelo');
  const lineaOjo = '#2a1710';
  let s = sombraPiso(L, 4, 2, 66, 10, 0.34);

  // Cola: signo de pregunta.
  const cola = `M${p(32, -30)}C${p(74, -34)} ${p(92, -76)} ${p(72, -98)}C${p(58, -113)} ${p(38, -102)} ${p(46, -86)}`;
  s += linea(cola, t.borde, 14) + linea(cola, c, 11) + linea(cola, mezcla(c, '#fff0c2', 0.4), 3, { op: 0.6 });

  // Ancas y patas traseras.
  for (const lado of [-1, 1]) {
    s += forma(L, T.elipse(lado * 34, -24, 21, 24), c, { tipo: 'pelo' });
    s += forma(L, T.elipse(lado * 42, -7, 15, 8.5), mezcla(c, '#fff0c2', 0.2), { tipo: 'pelo', borde: 1.3 });
  }

  // Cuerpo y pecho blanco.
  const dCuerpo = `M${p(-30, -96)}C${p(-48, -70)} ${p(-46, -14)} ${p(-22, -6)}L${p(22, -6)}C${p(46, -14)} ${p(48, -70)} ${p(30, -96)}Z`;
  s += forma(L, dCuerpo, c, { tipo: 'pelo', grad: { cx: 0.36, cy: 0.2, r: 0.9 } });
  const dPecho = `M${p(-17, -92)}Q${p(-27, -66)} ${p(-13, -48)}Q${p(-6, -40)} ${p(0, -34)}Q${p(6, -40)} ${p(13, -48)}Q${p(27, -66)} ${p(17, -92)}Z`;
  s += `<g clip-path="url(#${L.recorte(dCuerpo)})">` + forma(L, dPecho, claro, { borde: 0 }) + '</g>';
  s += linea(`M${p(-8, -48)}l3,7M${p(0, -42)}v8M${p(8, -48)}l-3,7`, mezcla(claro, '#b89a6a', 0.5), 1.6, { op: 0.7 });

  // Patas delanteras.
  for (const lado of [-1, 1]) {
    s += forma(L, T.cono(lado * 15, -52, lado * 17, -12, 19, 17), c, { tipo: 'pelo' });
    s += forma(L, T.elipse(lado * 18, -7, 14.5, 9), mezcla(c, '#fff0c2', 0.25), { tipo: 'pelo', borde: 1.3 });
    for (const k of [-5, 0, 5]) s += linea(`M${p(lado * 18 + k, -4)}v-5`, t.sombra, 1.2, { op: 0.5 });
  }
  s += sombraEn(L, dCuerpo, T.elipse(0, -94, 40, 16), { op: 0.3, sd: 5 });

  const hy = -130;
  const atras = g.orejas === 'atras';
  // Oreja parada (izquierda de quien mira).
  s += forma(L, atras ? `M${p(-38, hy - 18)}Q${p(-74, hy - 22)} ${p(-78, hy + 4)}Q${p(-56, hy + 2)} ${p(-40, hy + 6)}Z` : `M${p(-40, hy - 14)}Q${p(-52, hy - 58)} ${p(-30, hy - 66)}Q${p(-12, hy - 46)} ${p(-12, hy - 30)}Z`, tostado, { tipo: 'pelo' });
  if (!atras) s += `<path d="M${p(-35, hy - 22)}Q${p(-42, hy - 48)} ${p(-30, hy - 56)}Q${p(-20, hy - 42)} ${p(-20, hy - 32)}Z" fill="#f2a0a8" opacity=".55"/>`;

  // Cabeza.
  const dCab = `M${p(0, hy - 42)}C${p(30, hy - 42)} ${p(48, hy - 24)} ${p(48, hy - 2)}C${p(48, hy + 22)} ${p(28, hy + 40)} ${p(0, hy + 40)}C${p(-28, hy + 40)} ${p(-48, hy + 22)} ${p(-48, hy - 2)}C${p(-48, hy - 24)} ${p(-30, hy - 42)} ${p(0, hy - 42)}Z`;
  s += forma(L, dCab, c, { tipo: 'pelo', grad: { cx: 0.36, cy: 0.28, r: 0.84 } });
  s += brillo(L, T.elipse(-16, hy - 26, 18, 8), { op: 0.25, sd: 5, dRecorte: dCab });

  // Oreja doblada (derecha de quien mira).
  s += forma(L, atras ? `M${p(38, hy - 18)}Q${p(74, hy - 22)} ${p(78, hy + 4)}Q${p(56, hy + 2)} ${p(40, hy + 6)}Z` : `M${p(14, hy - 34)}Q${p(34, hy - 52)} ${p(46, hy - 34)}Q${p(60, hy - 16)} ${p(52, hy + 2)}Q${p(40, hy - 14)} ${p(24, hy - 22)}Z`, tostado, { tipo: 'pelo' });

  // Hocico claro.
  const dHocico = T.elipse(0, hy + 16, 25, 19);
  s += forma(L, dHocico, mezcla(c, '#fff6e6', 0.62), { tipo: 'pelo', borde: 1.2 });
  // Ojos y cejitas.
  s += ojo(L, -19, hy - 8, 8.5, g.ojos, -1, lineaOjo) + ojo(L, 19, hy - 8, 8.5, g.ojos, 1, lineaOjo);
  for (const lado of [-1, 1]) {
    const pena = g.cejas === 'pena' ? lado * -5 : 0;
    s += `<g transform="rotate(${pena},${lado * 19},${hy - 24})"><ellipse cx="${lado * 19}" cy="${hy - 24}" rx="6.5" ry="3.4" fill="${mezcla(c, '#fff0c2', 0.5)}" opacity=".9"/></g>`;
  }
  // Nariz y boca.
  s += forma(L, `M${p(-9, hy + 5)}Q${p(0, hy + 0)} ${p(9, hy + 5)}Q${p(8, hy + 14)} ${p(0, hy + 16)}Q${p(-8, hy + 14)} ${p(-9, hy + 5)}Z`, '#2a1a1c', { tipo: 'pelo', borde: 0 });
  s += brillo(L, T.elipse(-3, hy + 6, 3.4, 1.8), { op: 0.6, sd: 1 });
  s += linea(`M${p(0, hy + 16)}v6`, '#3a2018', 2.2);
  s += linea(`M${p(-14, hy + 20)}Q${p(-8, hy + 28)} ${p(0, hy + 22)}Q${p(8, hy + 28)} ${p(14, hy + 20)}`, '#3a2018', 2.6);
  if (g.lengua) {
    s += forma(L, `M${p(-7, hy + 25)}Q${p(-8, hy + 42)} ${p(0, hy + 43)}Q${p(8, hy + 42)} ${p(7, hy + 25)}Q${p(0, hy + 21)} ${p(-7, hy + 25)}Z`, '#f27a8d', { borde: 1.2 });
    s += linea(`M${p(0, hy + 27)}v10`, '#c94f66', 1.4, { op: 0.7 });
  }
  return { svg: grupo(s), alto: 215, ancho: 200 };
}
