// La portada y la imagen final de una historia: la ilustración pintada, con el logotipo de Chispas,
// el título y el logotipo de josoroma encima. Devuelven TRABAJOS de composición para tres/render.mjs.
import { readFileSync, openSync, readSync, closeSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { Lienzo, n, mezcla } from './base.mjs';
import { logo, texto, chispa, PALETA, LEMA } from './marca.mjs';
import { parte } from './escena.mjs';

const TALLER = join(dirname(fileURLToPath(import.meta.url)), '..');

// El logotipo de josoroma, sacado del SVG de la guía de diseño (sitio/josoroma.svg). Mide 200 × 40 unidades.
export function logoJosoroma(o = {}) {
  const crudo = readFileSync(join(TALLER, 'sitio', 'josoroma.svg'), 'utf8');
  const dentro = crudo.slice(crudo.indexOf('<g transform="scale(5)"'), crudo.lastIndexOf('</svg>'));
  const svg = dentro
    .replace('<g transform="scale(5)"', '<g')
    .replace(/var\(--josoroma-primary,\s*(#[0-9a-f]+)\)/gi, o.primario || '$1')
    .replace(/var\(--josoroma-accent,\s*(#[0-9a-f]+)\)/gi, o.acento || '$1');
  return { svg, ancho: 200, alto: 40 };
}

const pon = (pieza, x, y, k) => `<g transform="translate(${n(x)},${n(y)}) scale(${n(k)})">${pieza.svg}</g>`;

// Ancho y alto de un PNG, leídos de su cabecera (sin depender de ningún programa).
function medidasPng(ruta) {
  const b = Buffer.alloc(24);
  const f = openSync(ruta, 'r');
  try { readSync(f, b, 0, 24, 0); } finally { closeSync(f); }
  return { w: b.readUInt32BE(16), h: b.readUInt32BE(20) };
}

// Portada: la ilustración entera, con el logotipo de Chispas arriba (sobre el cielo) y, DEBAJO, una banda de papel
// con el número, el título, el lema y josoroma. La banda no tapa el dibujo. Con una ilustración «alto» mide 900 × 1427.
const BANDA_PORTADA = 270;
export function planPortada(g, rutaIlustracion) {
  const L = new Lienzo(`portada${g.numero}`);
  const W = 900;
  const { w, h } = medidasPng(rutaIlustracion);
  const altoDibujo = Math.round((W * h) / w);
  const H = altoDibujo + BANDA_PORTADA;
  const velo = L.lineal([[0, PALETA.crema, 0.82], [0.5, PALETA.crema, 0.45], [1, PALETA.crema, 0]]);
  let s = `<rect x="0" y="0" width="${W}" height="290" fill="url(#${velo})"/>`;
  const lg = logo(L, {});
  const k = 600 / lg.ancho;
  s += pon(lg, (W - 600) / 2, 56, k);
  // La banda del título.
  const y0 = altoDibujo;
  const margen = 56;
  s += `<rect x="0" y="${y0}" width="${W}" height="${BANDA_PORTADA}" fill="${PALETA.crema}"/>`;
  s += `<rect x="0" y="${y0 - 2.5}" width="${W}" height="5" fill="${PALETA.tinta}"/>`;
  const etiqueta = `n.º ${g.numero}`;
  const anchoEtiqueta = 66 + etiqueta.length * 21;
  s += `<rect x="${margen}" y="${y0 - 31}" width="${anchoEtiqueta}" height="62" rx="31" fill="${PALETA.tinta}"/>` + texto(margen + anchoEtiqueta / 2, y0 + 12, etiqueta, { size: 34, fill: PALETA.crema });
  const lineas = g.titulo.length > 20 ? parte(g.titulo, Math.ceil(g.titulo.length / 2) + 3) : [g.titulo];
  const cuerpo = lineas.length > 1 ? 56 : g.titulo.length > 15 ? 64 : 76;
  const paso = cuerpo + 8;
  const centro = y0 + 118;   // el centro óptico del bloque del título, entre la etiqueta y el pie
  lineas.forEach((l, i) => { s += texto(W / 2, centro + cuerpo * 0.34 + (i - (lineas.length - 1) / 2) * paso, l, { size: cuerpo, fill: PALETA.tinta }); });
  const pie = H - 36;
  s += texto(margen, pie, LEMA, { size: 20, fill: mezcla(PALETA.tinta, '#ffffff', 0.3), anchor: 'start', weight: 400 });
  const jo = logoJosoroma();
  s += pon(jo, W - margen - 150, pie - 25, 0.75);
  return {
    tipo: 'composicion', ancho: W, alto: H, densidad: 1.5,
    capas: [{ imagen: rutaIlustracion, caja: [0, 0, W, altoDibujo], cubrir: true, fondo: '#fffdf6' }, { svg: L.svg(W, H, s) }],
  };
}

// Imagen final: la ilustración entera y, DEBAJO, una banda de papel: Chispas a la izquierda, el rótulo al centro,
// josoroma a la derecha. La banda no tapa el dibujo (en la última viñeta casi siempre hay alguien sentado abajo).
export function planFinal(g, rutaIlustracion, rotulo) {
  const L = new Lienzo(`final${g.numero}`);
  const W = 1200;
  const { w, h } = medidasPng(rutaIlustracion);
  const altoDibujo = Math.round((W * h) / w);
  const banda = 128;
  const H = altoDibujo + banda;
  const cy = altoDibujo + banda / 2;
  const margen = 48;
  let s = `<rect x="0" y="${altoDibujo}" width="${W}" height="${banda}" fill="${PALETA.crema}"/>`;
  s += `<rect x="0" y="${altoDibujo - 2}" width="${W}" height="4" fill="${PALETA.tinta}"/>`;
  const lg = logo(L, {});
  const k = 230 / lg.ancho;
  s += pon(lg, margen, cy - 50 * k + 2, k);
  const jo = logoJosoroma();
  s += pon(jo, W - margen - 170, cy - 17, 0.85);
  const hueco = W - margen - 170 - (margen + 230) - 60;
  const cuerpo = Math.min(38, Math.max(22, hueco / (rotulo.length * 0.56)));
  s += texto((margen + 230 + W - margen - 170) / 2, cy + cuerpo * 0.36, rotulo, { size: n(cuerpo), fill: PALETA.tinta });
  return {
    tipo: 'composicion', ancho: W, alto: H, densidad: 1.5,
    capas: [{ imagen: rutaIlustracion, caja: [0, 0, W, altoDibujo], cubrir: true, fondo: '#fffdf6' }, { svg: L.svg(W, H, s) }],
  };
}

// «CONTINUARÁ en «Los tres tarros».» → «Continuará en «Los tres tarros»». Si la historia no lo dice, «Fin».
export function rotuloFinal(g) {
  const cartelas = g.paginas.flatMap((p) => p.vinetas.flatMap((v) => v.cartelas));
  const m = cartelas.map((c) => c.match(/CONTINUARÁ en «(.+?)»/i)).find(Boolean);
  return m ? `Continuará en «${m[1]}»` : 'Fin';
}

// El póster de un video, para el README y la portada del sitio: una ilustración a 4:3 (como los videos) con el
// logotipo arriba y el botón de reproducir en el centro. No lleva texto: sirve en español y en inglés.
export function planPoster(rutaIlustracion) {
  const L = new Lienzo('poster');
  const W = 1200;
  const H = 900;
  const lg = logo(L, {});
  const ancho = 400;
  let s = pon(lg, (W - ancho) / 2, 48, ancho / lg.ancho);
  const cx = W / 2;
  const cy = H / 2 + 30;
  const r = 64;
  s += `<circle cx="${cx}" cy="${cy}" r="${r + 7}" fill="#ffffff" opacity=".92"/><circle cx="${cx}" cy="${cy}" r="${r}" fill="${LUMA.fondo}" opacity=".88"/>`
    + `<path d="M${cx - 19},${cy - 29}L${cx + 33},${cy}L${cx - 19},${cy + 29}Z" fill="#ffffff" stroke="#ffffff" stroke-width="8" stroke-linejoin="round"/>`;
  return { tipo: 'composicion', ancho: W, alto: H, densidad: 1, capas: [{ imagen: rutaIlustracion, caja: [0, 0, W, H], cubrir: true, fondo: '#fffdf6' }, { svg: L.svg(W, H, s) }] };
}

// Cartel de marca para un video (el inicio y el cierre de la promo): «Chispas by Josoroma» sobre el fondo oscuro
// del tema Luma, y debajo lo que haga falta: un lema, un titular, un enlace en su tarjeta y un aviso.
// Mide 1200 × 900 (4:3), como los videos. Los colores son los del modo oscuro de la guía de diseño
// (docs/Design-Common.md de josoroma/OhMyOrch; aquí, sitio/luma.css y sitio/chispas.css), pasados a hexadecimal.
const LUMA = {
  fondo: '#0a0a0a', tarjeta: '#171717', borde: 'rgba(255,255,255,0.10)', texto: '#fafafa', apagado: '#a1a1a1',
  primario: '#193cb8', sobrePrimario: '#eff6ff', josoroma: '#f0639a', josoromaAcento: '#3fb6dd',
};
export function planCartelMarca(o = {}) {
  const { lema = '', titular = '', enlace = null, aviso = '' } = o;
  const L = new Lienzo(`cartel-${o.id || titular || lema}`);
  const W = 1200;
  const H = 900;
  const lg = logo(L, {});
  const jo = logoJosoroma({ primario: LUMA.josoroma, acento: LUMA.josoromaAcento });
  const solo = !titular && !enlace && !aviso;   // el cartel de inicio: solo la marca, grande
  const anchoLogo = solo ? 720 : 480;
  const k = anchoLogo / lg.ancho;
  const kj = solo ? 1.6 : 1.2;                  // josoroma mide 200 × 40
  const lineas = Array.isArray(titular) ? titular : titular.length > 30 ? parte(titular, Math.ceil(titular.length / 2) + 4) : titular ? [titular] : [];
  // Los bloques, de arriba abajo: [espacio antes, alto, cómo se pinta a partir de y]. Después se centran en el cartel.
  const bloques = [];
  const sobra = 30 * k;                         // la chispa de la I sobresale por encima de las letras
  bloques.push([0, lg.alto * k + sobra, (y) => pon(lg, (W - anchoLogo) / 2, y + sobra, k)]);
  // «by» y el logotipo de josoroma, en un renglón, centrados. La línea de base de sus letras está a 34 de 40.
  const cuerpoBy = 27 * kj;
  const anchoBy = cuerpoBy * 1.08;
  const hueco = 12 * kj;
  const x0 = (W - (anchoBy + hueco + jo.ancho * kj)) / 2;
  bloques.push([26 * k, jo.alto * kj, (y) => texto(x0, y + 34 * kj, 'by', { size: n(cuerpoBy), fill: LUMA.apagado, anchor: 'start', weight: 400 }) + pon(jo, x0 + anchoBy + hueco, y, kj)]);
  if (lema) bloques.push([solo ? 70 : 34, 34, (y) => texto(W / 2, y + 27, lema, { size: 30, fill: LUMA.apagado, weight: 400 })]);
  if (lineas.length) {
    const cuerpo = lineas.length > 1 ? 52 : 44;
    bloques.push([58, lineas.length * (cuerpo + 10), (y) => lineas.map((l, i) => texto(W / 2, y + cuerpo * 0.82 + i * (cuerpo + 10), l, { size: cuerpo, fill: LUMA.texto })).join('')]);
  }
  if (enlace) {
    const [rotulo, direccion] = enlace;
    const ancho = Math.max(620, direccion.length * 40 * 0.58 + 120);
    bloques.push([40, 128, (y) => `<rect x="${n((W - ancho) / 2)}" y="${n(y)}" width="${n(ancho)}" height="128" rx="26" fill="${LUMA.tarjeta}" stroke="${LUMA.borde}" stroke-width="2"/>`
      + texto(W / 2, y + 46, rotulo, { size: 25, fill: LUMA.apagado, weight: 400 }) + texto(W / 2, y + 97, direccion, { size: 40, fill: LUMA.texto })]);
  }
  if (aviso) {
    const ancho = aviso.length * 28 * 0.51 + 84;
    bloques.push([30, 68, (y) => `<rect x="${n((W - ancho) / 2)}" y="${n(y)}" width="${n(ancho)}" height="68" rx="34" fill="${LUMA.primario}"/>` + texto(W / 2, y + 44, aviso, { size: 28, fill: LUMA.sobrePrimario })]);
  }
  const alto = bloques.reduce((a, [antes, h]) => a + antes + h, 0);
  let y = (H - alto) / 2;
  let s = `<rect x="0" y="0" width="${W}" height="${H}" fill="${LUMA.fondo}"/>`;
  // Unas chispas chiquitas, de adorno, lejos del texto.
  for (const [cx, cy, r] of [[118, 132, 15], [1066, 96, 20], [1128, 318, 9], [86, 742, 11], [1090, 792, 16], [228, 846, 7], [960, 866, 8], [64, 420, 7]]) s += `<g opacity="0.85">${chispa(L, cx, cy, r, { destellos: false })}</g>`;
  for (const [antes, h, pinta] of bloques) { y += antes; s += pinta(y); y += h; }
  return { tipo: 'composicion', ancho: W, alto: H, densidad: 1.5, capas: [{ svg: L.svg(W, H, s) }] };
}
