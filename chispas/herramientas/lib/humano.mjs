// Ensambla una persona a partir de su ficha. Origen: el piso, entre los pies.
import { azar, n, sombraPiso, grupo } from './base.mjs';
import { cabeza } from './cara.mjs';
import { pelo, sombrero } from './pelo.mjs';
import { piernas, cuello, superior, delantal, brazo, ACCESORIOS, OBJETOS } from './cuerpo.mjs';

export const PROPORCIONES = {
  nino: {
    cab: { rx: 76, ry: 70 }, cuello: { w: 26, h: 13 }, hombro: { x: 43, y: -218 }, cintura: { x: 35, y: -160 }, cadera: { x: 38, y: -126 },
    brazo: { l1: 53, l2: 49, w: 21, mano: 12.5 }, pierna: { x: 19, w: 27 }, ojo: 1,
  },
  adulto: {
    cab: { rx: 66, ry: 67 }, cuello: { w: 30, h: 17 }, hombro: { x: 60, y: -316 }, cintura: { x: 45, y: -236 }, cadera: { x: 49, y: -190 },
    brazo: { l1: 62, l2: 56, w: 25, mano: 14 }, pierna: { x: 25, w: 33 }, ojo: 0.86,
  },
  mayor: {
    cab: { rx: 67, ry: 66 }, cuello: { w: 30, h: 14 }, hombro: { x: 58, y: -292 }, cintura: { x: 48, y: -218 }, cadera: { x: 52, y: -176 },
    brazo: { l1: 58, l2: 54, w: 25, mano: 14 }, pierna: { x: 26, w: 33 }, ojo: 0.82,
  },
};

// Cada brazo: [ángulo del brazo, ángulo del antebrazo]. "izq" y "der" son los lados de quien mira el dibujo.
// 0 = caído, 90 = horizontal hacia fuera, 180 = arriba, negativo = hacia el cuerpo.
export const POSES = {
  neutral: { izq: [9, 3], der: [9, 3] },
  saludo: { izq: [112, 150], der: [10, 4], sobre: ['izq'], abierta: ['izq'] },
  libreta: { izq: [44, -40], der: [16, -18] },
  chispa: { izq: [128, 160], der: [128, 160], sobre: ['izq', 'der'], abierta: ['izq', 'der'] },
  cintura: { izq: [44, -40], der: [44, -40] },
  pensar: { izq: [12, -14], der: [22, -160], sobre: ['der'] },
  senalar: { izq: [9, 3], der: [76, 94] },
  cruzados: { izq: [16, -80], der: [16, -76] },
  sostener: { izq: [9, 3], der: [18, -112] },
  mostrar: { izq: [20, -118], der: [20, -118] },
  abierto: { izq: [46, 112], der: [46, 112], abierta: ['izq', 'der'] },
  bajo_brazo: { izq: [26, -30], der: [9, 3] },
  canasto: { izq: [18, -112], der: [9, 3] },
  susto: { izq: [70, 150], der: [70, 150], abierta: ['izq', 'der'] },
};

export function proporciones(spec) {
  const P = structuredClone(PROPORCIONES[spec.edad || 'nino'] || PROPORCIONES.nino);
  const f = { delgado: 0.9, medio: 1, robusto: 1.18 }[spec.complexion || 'medio'] ?? 1;
  P.hombro.x *= f * (spec.hombros ?? 1);
  P.cintura.x *= f * (spec.complexion === 'robusto' ? 1.14 : 1) * (spec.panza ?? 1);
  P.cadera.x *= f * (spec.caderas ?? 1);
  P.brazo.w *= Math.sqrt(f) * (spec.brazos ?? 1);
  P.brazo.mano *= spec.manos ?? 1;
  P.pierna.w *= Math.sqrt(f);
  P.pierna.x *= f;
  P.cabezaY = P.hombro.y - P.cuello.h - P.cab.ry + 9;
  return P;
}

function objetoEnMano(L, obj, punto) {
  if (!obj) return '';
  const o = typeof obj === 'string' ? { tipo: obj } : obj;
  const fn = OBJETOS[o.tipo];
  if (!fn) return '';
  return `<g transform="translate(${n(punto.x + (o.dx || 0))},${n(punto.y + (o.dy || 0))}) rotate(${o.giro || 0}) scale(${o.escala || 1})">${fn(L)}</g>`;
}

// Devuelve { svg, alto, ancho }: un <g> con los pies en (0,0).
export function humano(L, spec, o = {}) {
  const rnd = azar(spec.semilla || spec.id || spec.nombre || 'anónimo');
  const P = proporciones(spec);
  const nombrePose = o.pose || spec.pose || 'neutral';
  const pose = POSES[nombrePose] || POSES.neutral;
  const expr = o.expresion || spec.expresion || 'feliz';
  const inclina = o.inclinacion ?? spec.inclinacion ?? rnd.rama('gesto').entre(-2.5, 2.5);
  const c = P.cab;
  const yC = P.cabezaY;

  const mirada = typeof o.mirada === 'number' ? [o.mirada, 0] : o.mirada;
  const cab = cabeza(L, c, { ...spec, ojoEscala: spec.ojoEscala ?? P.ojo }, expr, rnd, mirada);
  const pl = pelo(L, c, spec, rnd, cab.trazo);
  const som = sombrero(L, c, spec, rnd, cab.trazo);
  const trCab = `transform="translate(0,${n(yC)}) rotate(${n(inclina)},0,${n(c.ry)})"`;

  let s = sombraPiso(L, 0, 2, P.hombro.x * 1.55, 11, 0.34);
  if (pl.fondo) s += grupo(pl.fondo, trCab);
  s += piernas(L, P, spec, rnd);
  s += cuello(L, P, spec, yC + c.ry - 10);
  s += superior(L, P, spec, rnd).svg;
  if (spec.delantal) s += delantal(L, P, spec.delantal, rnd);
  for (const a of spec.accesorios || []) {
    const [nombre, opt] = Array.isArray(a) ? a : [a, {}];
    if (ACCESORIOS[nombre]) s += ACCESORIOS[nombre](L, P, rnd, opt);
  }
  if (pl.medio) s += grupo(pl.medio, trCab);

  // Los objetos se pueden cambiar por pose: o.objetos pisa a spec.objetos.
  const objetos = { ...(spec.objetos || {}), ...(o.objetos || {}) };
  const abierta = pose.abierta || [];
  const brazos = {
    izq: brazo(L, P, spec, -1, pose.izq, abierta.includes('izq') && !objetos.izq),
    der: brazo(L, P, spec, 1, pose.der, abierta.includes('der') && !objetos.der),
  };
  const pinta = (k) => brazos[k].svg + objetoEnMano(L, objetos[k], brazos[k].punto) + brazos[k].mano;
  const sobre = pose.sobre || [];
  for (const k of ['izq', 'der']) if (!sobre.includes(k)) s += pinta(k);

  let cabezaSvg = cab.orejas + cab.rostro + pl.frente + som.frente;
  if (spec.lapizEnOreja) {
    cabezaSvg += `<g transform="translate(${n(cab.medidas.orejaX - 5)},${n(cab.medidas.orejaY - 15)}) rotate(-22)">${OBJETOS.lapiz(L)}</g>`;
  }
  s += grupo(cabezaSvg, trCab);
  for (const k of sobre) s += pinta(k);

  const escala = spec.escala ?? 1;
  const arriba = -(yC - c.ry) + 64;
  return {
    svg: grupo(s, escala !== 1 ? `transform="scale(${escala})"` : ''),
    alto: arriba * escala,
    ancho: Math.max(c.rx * 3.6, (P.hombro.x + P.brazo.l1 + P.brazo.l2 + P.brazo.mano * 2) * 2 + 10) * escala,
    P,
  };
}
