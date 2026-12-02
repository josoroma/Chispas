// Cabeza y cara. Todo se dibuja con el centro de la cabeza en (0,0).
import { n, T, tonos, mezcla, luma, forma, brillo, linea, circulo } from './base.mjs';
import { vello } from './pelo.mjs';

// cejas: [altura (negativo = levantadas), inclinación (positivo = ceño, negativo = pena), asimétrica]
export const EXPRESIONES = {
  feliz: { ojos: 1, mira: [0, 0], cejas: [-4, 0], boca: 'sonrisa' },
  alegre: { ojos: 'arco', cejas: [-7, 0], boca: 'abierta' },
  chispa: { ojos: 1.14, mira: [0, -0.2], cejas: [-12, 0], boca: 'abierta', destello: true },
  sorpresa: { ojos: 1.16, mira: [0, 0], cejas: [-13, 0], boca: 'o' },
  pensativo: { ojos: 0.96, mira: [0.5, -0.5], cejas: [-5, -2, true], boca: 'lado' },
  serio: { ojos: 0.9, mira: [0, 0], cejas: [1, 3], boca: 'linea', parpado: 0.2 },
  calmo: { ojos: 0.96, mira: [0, 0], cejas: [-2, 0], boca: 'media', parpado: 0.1 },
  picardia: { ojos: 0.94, mira: [0.35, 0], cejas: [-6, 2, true], boca: 'media', parpado: 0.16 },
  triste: { ojos: 0.94, mira: [0, 0.4], cejas: [-3, -14], boca: 'triste' },
  enojo: { ojos: 0.9, mira: [0, 0], cejas: [3, 13], boca: 'mueca', parpado: 0.2 },
  guino: { ojos: 1, guino: true, mira: [0, 0], cejas: [-6, 0], boca: 'abierta' },
  socarron: { ojos: 0.96, mira: [0.25, 0], cejas: [-5, 0, true], boca: 'sonrisa', parpado: 0.1 },
  tierno: { ojos: 1.06, mira: [0, 0], cejas: [-5, -5], boca: 'sonrisa' },
  miedo: { ojos: 1.16, mira: [0, 0.1], cejas: [-9, -12], boca: 'mueca' },
};

export function expresion(x) {
  if (x && typeof x === 'object') return x;
  return EXPRESIONES[x] || EXPRESIONES.feliz;
}

export function trazoCabeza(rx, ry) {
  return `M0,${n(-ry)}C${n(rx * 0.62)},${n(-ry)} ${n(rx)},${n(-ry * 0.56)} ${n(rx)},${n(-ry * 0.04)}` +
    `C${n(rx)},${n(ry * 0.56)} ${n(rx * 0.6)},${n(ry)} 0,${n(ry)}` +
    `C${n(-rx * 0.6)},${n(ry)} ${n(-rx)},${n(ry * 0.56)} ${n(-rx)},${n(-ry * 0.04)}` +
    `C${n(-rx)},${n(-ry * 0.56)} ${n(-rx * 0.62)},${n(-ry)} 0,${n(-ry)}Z`;
}

export function medidasCara(c, spec = {}) {
  const k = spec.ojoEscala ?? 1;
  return {
    ex: c.rx * 0.41,
    ey: c.ry * 0.12,
    ew: c.rx * 0.2 * k,
    eh: c.rx * 0.235 * k,
    ny: c.ry * 0.41,
    my: c.ry * 0.63 + (spec.vello?.bigote ? 9 : 0),
    mw: c.rx * 0.23,
    orejaX: c.rx - 1,
    orejaY: c.ry * 0.16,
  };
}

function ojo(L, x, y, m, e, spec, lado, colorLinea) {
  const { ew, eh } = m;
  if (e.ojos === 'arco' || (e.guino && lado > 0)) {
    return linea(`M${n(x - ew)},${n(y + 3)}Q${n(x)},${n(y - eh * 0.9)} ${n(x + ew)},${n(y + 3)}`, colorLinea, 4.2);
  }
  const ry = eh * e.ojos;
  const d = T.elipse(x, y, ew, ry);
  const clip = L.recorte(d);
  const ir = ew * 0.74;
  const mira = e.mira || [0, 0];
  const ix = x + mira[0] * ew * 0.34;
  const iy = y + mira[1] * ry * 0.34 + ry * 0.05;
  const iris = spec.ojos || '#4a2a16';
  const gBlanco = L.lineal([[0, '#dfe4f0'], [0.3, '#ffffff'], [1, '#f6f8fc']]);
  const gIris = L.radial([[0, mezcla(iris, '#ffe2a0', 0.5)], [0.55, iris], [1, mezcla(iris, '#0a0508', 0.62)]], { cx: 0.5, cy: 0.66, r: 0.62 });
  let s = `<path d="${d}" fill="url(#${gBlanco})"/>`;
  s += `<g clip-path="url(#${clip})">`;
  s += circulo(ix, iy, ir, `url(#${gIris})`);
  s += circulo(ix, iy, ir * 0.5, '#170c12');
  s += circulo(ix - ir * 0.36, iy - ir * 0.4, ir * 0.3, '#ffffff');
  s += circulo(ix + ir * 0.36, iy + ir * 0.4, ir * 0.13, '#ffffff', ' opacity=".85"');
  if (e.destello) {
    const sx = ix + ir * 0.3;
    const sy = iy - ir * 0.05;
    const q = ir * 0.42;
    s += `<path d="M${n(sx)},${n(sy - q)}Q${n(sx)},${n(sy)} ${n(sx + q)},${n(sy)}Q${n(sx)},${n(sy)} ${n(sx)},${n(sy + q)}Q${n(sx)},${n(sy)} ${n(sx - q)},${n(sy)}Q${n(sx)},${n(sy)} ${n(sx)},${n(sy - q)}Z" fill="#fff7c4"/>`;
  }
  let yParpado = null;
  if (e.parpado) {
    yParpado = y - ry + 2 * ry * e.parpado;
    s += `<path d="${T.rect(x - ew - 2, y - ry - 2, 2 * ew + 4, yParpado - (y - ry) + 2)}" fill="${tonos(spec.piel, 'piel').base}"/>`;
  }
  s += '</g>';
  // Línea de pestañas (párpado superior).
  if (yParpado !== null) {
    s += linea(`M${n(x - ew * 0.97)},${n(yParpado + 1)}Q${n(x)},${n(yParpado - 2.5)} ${n(x + ew * 0.97)},${n(yParpado + 1)}`, colorLinea, 3.6);
  } else {
    s += linea(`M${n(x - ew * 0.95)},${n(y - ry * 0.3)}A${n(ew)},${n(ry)} 0 0,1 ${n(x + ew * 0.95)},${n(y - ry * 0.3)}`, colorLinea, 3.4);
  }
  if (spec.pestanas) {
    const bx = x + lado * ew * 0.93;
    const by = (yParpado ?? y - ry * 0.32) + 1;
    s += linea(`M${n(bx)},${n(by)}l${n(lado * 6)},${n(-4.5)}`, colorLinea, 2.6);
  }
  return s;
}

function boca(L, tipo, m, spec) {
  const { my, mw } = m;
  const col = mezcla(spec.piel, '#5c1422', 0.74);
  const g = 3.2;
  switch (tipo) {
    case 'abierta': {
      const d = `M${n(-mw)},${n(my - 2)}Q0,${n(my + 3)} ${n(mw)},${n(my - 2)}Q${n(mw * 0.92)},${n(my + mw * 0.98)} 0,${n(my + mw * 1.02)}Q${n(-mw * 0.92)},${n(my + mw * 0.98)} ${n(-mw)},${n(my - 2)}Z`;
      const clip = L.recorte(d);
      return `<path d="${d}" fill="#6b1a2b"/>` +
        `<g clip-path="url(#${clip})"><ellipse cx="0" cy="${n(my + mw * 0.95)}" rx="${n(mw * 0.6)}" ry="${n(mw * 0.42)}" fill="#f27a8d"/>` +
        `<path d="M${n(-mw)},${n(my - 6)}h${n(mw * 2)}v${n(mw * 0.36 + 4)}Q0,${n(my + mw * 0.44 + 3)} ${n(-mw)},${n(my + mw * 0.36 - 2)}Z" fill="#ffffff"/></g>` +
        `<path d="${d}" fill="none" stroke="${col}" stroke-width="2.4" stroke-linejoin="round"/>`;
    }
    case 'o':
      return `<ellipse cx="0" cy="${n(my + 5)}" rx="${n(mw * 0.42)}" ry="${n(mw * 0.55)}" fill="#6b1a2b" stroke="${col}" stroke-width="2.2"/>` +
        `<ellipse cx="0" cy="${n(my + 5 + mw * 0.3)}" rx="${n(mw * 0.24)}" ry="${n(mw * 0.16)}" fill="#f27a8d"/>`;
    case 'linea':
      return linea(`M${n(-mw * 0.62)},${n(my + 3)}Q0,${n(my + 4.5)} ${n(mw * 0.62)},${n(my + 3)}`, col, g);
    case 'media':
      return linea(`M${n(-mw * 0.7)},${n(my + 4)}Q${n(mw * 0.15)},${n(my + 8)} ${n(mw * 0.8)},${n(my - 1.5)}`, col, g) +
        linea(`M${n(mw * 0.8)},${n(my - 1.5)}q3,-1 4,-4`, col, 2.2, { op: 0.7 });
    case 'lado':
      return linea(`M${n(-mw * 0.15)},${n(my + 4)}Q${n(mw * 0.35)},${n(my + 7)} ${n(mw * 0.75)},${n(my + 1)}`, col, g);
    case 'triste':
      return linea(`M${n(-mw * 0.75)},${n(my + 9)}Q0,${n(my - 2)} ${n(mw * 0.75)},${n(my + 9)}`, col, g);
    case 'mueca':
      return linea(`M${n(-mw * 0.8)},${n(my + 6)}Q${n(-mw * 0.4)},${n(my - 1)} 0,${n(my + 4)}Q${n(mw * 0.4)},${n(my + 9)} ${n(mw * 0.8)},${n(my + 2)}`, col, g);
    default: // sonrisa
      return linea(`M${n(-mw)},${n(my)}Q0,${n(my + mw * 0.82)} ${n(mw)},${n(my)}`, col, g) +
        linea(`M${n(-mw - 3)},${n(my - 3)}q1,3 4,4`, col, 2, { op: 0.55 }) +
        linea(`M${n(mw + 3)},${n(my - 3)}q-1,3 -4,4`, col, 2, { op: 0.55 });
  }
}

// Devuelve { orejas, rostro }: las orejas van detrás del pelo de atrás; el rostro, encima.
export function cabeza(L, c, spec, expr, rnd, mirada) {
  let e = expresion(expr);
  if (mirada && typeof e.ojos === 'number') e = { ...e, mira: [mirada[0] ?? 0, mirada[1] ?? e.mira?.[1] ?? 0] };
  const { rx, ry } = c;
  const m = medidasCara(c, spec);
  const piel = spec.piel;
  const tp = tonos(piel, 'piel');
  const d = trazoCabeza(rx, ry);
  const colorLinea = mezcla(spec.pelo?.color || '#2a1a14', '#140a10', 0.62);
  const colorCeja = spec.cejas || mezcla(spec.pelo?.color || '#2a1a14', '#140a10', 0.3);

  let orejas = '';
  for (const lado of [-1, 1]) {
    const ox = lado * m.orejaX;
    orejas += forma(L, T.elipse(ox, m.orejaY, rx * 0.15, rx * 0.2), piel, { tipo: 'piel' });
    orejas += `<path d="${T.elipse(ox + lado, m.orejaY + 1, rx * 0.07, rx * 0.11)}" fill="${tp.sombra}" opacity=".45"/>`;
  }

  let s = forma(L, d, piel, { tipo: 'piel', grad: { cx: 0.36, cy: 0.3, r: 0.84 } });
  s += brillo(L, T.elipse(-rx * 0.34, -ry * 0.5, rx * 0.36, ry * 0.2), { op: 0.2, sd: 7, dRecorte: d });

  // Rubor.
  const oscura = luma(piel) < 0.36;
  const rubor = spec.rubor || (oscura ? '#c2453c' : '#ff6f77');
  const gRubor = L.radial([[0, rubor, oscura ? 0.42 : 0.5], [1, rubor, 0]]);
  for (const lado of [-1, 1]) {
    s += `<ellipse cx="${n(lado * rx * 0.6)}" cy="${n(ry * 0.44)}" rx="${n(rx * 0.22)}" ry="${n(rx * 0.14)}" fill="url(#${gRubor})"/>`;
  }

  if (spec.pecas) {
    const r = rnd.rama('pecas');
    const tono = mezcla(piel, '#9a5326', 0.62);
    for (let i = 0; i < 18; i++) {
      const lado = i % 2 ? 1 : -1;
      const px = lado * r.entre(rx * 0.1, rx * 0.66);
      const py = ry * 0.32 + r.entre(-ry * 0.1, ry * 0.13);
      s += circulo(px, py, r.entre(1.1, 2.1), tono, ' opacity=".7"');
    }
  }

  if (spec.arrugas) {
    const a = tp.sombra;
    for (const lado of [-1, 1]) {
      const cx = lado * (m.ex + m.ew + 4);
      s += linea(`M${n(cx)},${n(m.ey - 3)}l${n(lado * 7)},${n(-4)}`, a, 1.6, { op: 0.55 });
      s += linea(`M${n(cx)},${n(m.ey + 3)}l${n(lado * 7)},${n(2)}`, a, 1.6, { op: 0.55 });
      s += linea(`M${n(lado * rx * 0.2)},${n(m.ny + 2)}Q${n(lado * rx * 0.42)},${n(m.ny + 8)} ${n(lado * rx * 0.4)},${n(m.my + 2)}`, a, 1.7, { op: 0.5 });
    }
    s += linea(`M${n(-rx * 0.4)},${n(-ry * 0.4)}Q0,${n(-ry * 0.45)} ${n(rx * 0.4)},${n(-ry * 0.4)}`, a, 1.5, { op: 0.35 });
  }

  // Ojos.
  for (const lado of [-1, 1]) s += ojo(L, lado * m.ex, m.ey, m, e, spec, lado, colorLinea);

  // Cejas.
  const [alto, inc, asim] = e.cejas || [0, 0];
  const grosor = spec.cejaGrosor ?? 5;
  for (const lado of [-1, 1]) {
    const extra = asim && lado > 0 ? -7 : 0;
    const by = m.ey - m.eh - 12 + alto + extra;
    const xi = lado * (m.ex - m.ew * 1.05);
    const xo = lado * (m.ex + m.ew * 1.15);
    const yi = by + inc * 0.6;
    const yo = by - inc * 0.22 + 2;
    s += linea(`M${n(xi)},${n(yi)}Q${n(lado * m.ex)},${n(by - 6 - Math.abs(inc) * 0.1)} ${n(xo)},${n(yo)}`, colorCeja, grosor);
  }

  // Nariz: un botón con su luz y su sombra.
  const nw = spec.nariz ?? 7;
  s += `<ellipse cx="0" cy="${n(m.ny)}" rx="${n(nw)}" ry="${n(nw * 0.74)}" fill="${tp.luz}" opacity=".55"/>`;
  s += circulo(-nw * 0.3, m.ny - nw * 0.25, nw * 0.26, '#ffffff', ' opacity=".35"');
  s += linea(`M${n(-nw * 0.95)},${n(m.ny + nw * 0.42)}Q0,${n(m.ny + nw * 1.3)} ${n(nw * 0.95)},${n(m.ny + nw * 0.42)}`, tp.sombra, 2.2, { op: 0.8 });

  const v = vello(L, c, m, spec, d);
  s += v.antes + boca(L, e.boca, m, spec) + v.despues;
  return { orejas, rostro: s, trazo: d, medidas: m };
}
