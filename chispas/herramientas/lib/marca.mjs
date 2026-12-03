// La marca: la chispa (firma de la serie), el logotipo CHISPAS y el texto.
import { n, tonos, azar } from './base.mjs';

export const FUENTE = "'Arial Rounded MT Bold','Baloo 2','Nunito','Trebuchet MS',Verdana,sans-serif";
export const PALETA = {
  rojo: '#e8443a', naranja: '#f5892a', amarillo: '#f7c531', verde: '#3fa56b', turquesa: '#22b8b0', azul: '#2f6fd1', rosa: '#d94f8a',
  tinta: '#3a1a3f', crema: '#fffaf0', arena: '#f4d9a0',
};

export const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

// El lema de la serie. Vive aquí y lo usan el logotipo, las portadas y el sitio.
export const LEMA = 'Historieta de una niñez llena de chispas y curiosidad';

export function texto(x, y, cadena, o = {}) {
  const { size = 20, fill = PALETA.tinta, anchor = 'middle', weight = 700, attrs = '', font = FUENTE } = o;
  return `<text x="${n(x)}" y="${n(y)}" font-family="${font}" font-size="${size}" font-weight="${weight}" text-anchor="${anchor}" fill="${fill}"${attrs}>${esc(cadena)}</text>`;
}

// Estrella de ocho puntas con lados curvos: cuatro largas (la vertical más) y cuatro cortas.
export function trazoChispa(r) {
  const pt = (k, q) => {
    const a = -Math.PI / 2 + (k * Math.PI) / 8;
    return `${n(Math.cos(a) * q)},${n(Math.sin(a) * q)}`;
  };
  const punta = (k) => (k % 4 === 0 ? (k % 8 === 0 ? r : r * 0.8) : r * 0.5);
  let d = `M${pt(0, punta(0))}`;
  for (let k = 0; k < 16; k += 2) d += `Q${pt(k + 1, r * 0.17)} ${pt(k + 2, punta((k + 2) % 16))}`;
  return d + 'Z';
}

function destello(x, y, q, color = '#fff6b8') {
  return `<path d="M${n(x)},${n(y - q)}Q${n(x)},${n(y)} ${n(x + q)},${n(y)}Q${n(x)},${n(y)} ${n(x)},${n(y + q)}Q${n(x)},${n(y)} ${n(x - q)},${n(y)}Q${n(x)},${n(y)} ${n(x)},${n(y - q)}Z" fill="${color}"/>`;
}

// La chispa se dibuja siempre igual. Es lo que aparece sobre la cabeza de quien grita «¡Chispa!».
export function chispa(L, x, y, r, o = {}) {
  const { halo = true, destellos = true } = o;
  const g = L.radial([[0, '#ffffff'], [0.28, '#fff6b8'], [0.6, '#ffd23f'], [1, '#ff9a1f']]);
  const gh = L.radial([[0, '#ffe45c', 0.8], [0.45, '#ffb52e', 0.32], [1, '#ffb52e', 0]]);
  let s = `<g transform="translate(${n(x)},${n(y)})">`;
  if (halo) s += `<circle r="${n(r * 1.75)}" fill="url(#${gh})"/>`;
  s += `<path d="${trazoChispa(r)}" fill="url(#${g})" stroke="#e8760f" stroke-width="${n(Math.max(1.2, r * 0.05))}" stroke-linejoin="round"/>`;
  s += `<path d="${trazoChispa(r * 0.42)}" fill="#ffffff" opacity=".85"/>`;
  if (destellos) {
    s += destello(r * 1.05, -r * 0.82, r * 0.2) + destello(-r * 1.12, -r * 0.5, r * 0.14) + destello(r * 0.9, r * 0.92, r * 0.12) + destello(-r * 0.86, r * 0.98, r * 0.17);
  }
  return s + '</g>';
}

// Letras hechas con trazo grueso y redondo: no dependen de ninguna tipografía instalada.
const GLIFOS = {
  C: { d: 'M67,23A38,38 0 1,0 67,77', w: 86 },
  H: { d: 'M13,8V92M67,8V92M13,50H67', w: 92 },
  I: { d: 'M15,44V92', w: 42, chispa: [15, 12] },
  S: { d: 'M60,24C52,5 14,4 12,28C10,52 62,46 62,72C62,98 18,98 8,76', w: 82 },
  P: { d: 'M13,92V8H38A23,23 0 0,1 38,54H13', w: 78 },
  A: { d: 'M8,92L40,8L72,92M21,62H59', w: 88 },
};
const COLORES_LOGO = [PALETA.rojo, PALETA.naranja, PALETA.amarillo, PALETA.verde, PALETA.turquesa, PALETA.azul, PALETA.rosa];

// Devuelve { svg, ancho, alto }. El origen es la esquina superior izquierda de las letras (la chispa de la I sobresale hacia arriba).
export function logo(L, o = {}) {
  const { lema = false } = o;
  const rnd = azar('CHISPAS/logotipo');
  const grosor = 26;
  const capas = { sombra: '', borde: '', blanco: '', color: '', luz: '', extra: '' };
  let x = 0;
  [...'CHISPAS'].forEach((letra, i) => {
    const gl = GLIFOS[letra];
    const tr = `transform="translate(${n(x)},${n(rnd.entre(-6, 6))}) rotate(${n(rnd.entre(-5, 5))},${gl.w / 2},50)"`;
    const t = tonos(COLORES_LOGO[i]);
    const grad = L.linealUsuario([[0, t.luz], [0.5, t.base], [1, t.sombra]], 0, 0, 0, 100);
    const trazo = (color, ancho, extra = '') => `<path ${tr} d="${gl.d}" fill="none" stroke="${color}" stroke-width="${ancho}" stroke-linecap="round" stroke-linejoin="round"${extra}/>`;
    capas.sombra += trazo('#2a1245', grosor + 15);
    capas.borde += trazo(PALETA.tinta, grosor + 15);
    capas.blanco += trazo(PALETA.crema, grosor + 7);
    capas.color += trazo(`url(#${grad})`, grosor);
    capas.luz += trazo('#ffffff', 5, ' opacity=".5"');
    if (gl.chispa) capas.extra += `<g ${tr}>${chispa(L, gl.chispa[0], gl.chispa[1], 25)}</g>`;
    x += gl.w + 6;
  });
  const ancho = x - 6;
  let s = `<g transform="translate(5,10)" opacity=".28" filter="url(#${L.desenfoque(3)})">${capas.sombra}</g>` +
    capas.borde + capas.blanco + capas.color + `<g transform="translate(-4.5,-5.5)">${capas.luz}</g>` + capas.extra;
  let alto = 100;
  if (lema) {
    // El lema no puede salirse del ancho de las letras: si es largo, se achica.
    const frase = typeof lema === 'string' ? lema : LEMA;
    s += texto(ancho / 2, 166, frase, { size: n(Math.min(27, (ancho + 24) / (frase.length * 0.5))), fill: o.colorLema || PALETA.tinta });
    alto = 176;
  }
  return { svg: `<g>${s}</g>`, ancho, alto };
}
