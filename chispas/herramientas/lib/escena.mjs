// Compositor de viñetas y de páginas de storyboard.
// Una escena es un objeto (o JSON): fondo + personajes + globos + cartelas + onomatopeyas.
// Aquí se decide DÓNDE va cada cosa. El fondo y los rótulos se pintan en 2D; los personajes
// se renderizan en 3D (tres/) y se colocan en los lugares que este módulo calcula.
import { Lienzo, azar, n, mezcla } from './base.mjs';
import { dibuja } from './personaje.mjs';
import { ELENCO } from '../elenco.mjs';
import { extra } from './extras.mjs';
import { fondo, palmera } from './fondos.mjs';
import { chispa, logo, texto, esc, FUENTE, PALETA } from './marca.mjs';

const TINTA = PALETA.tinta;
const mide = (ficha, o) => dibuja(new Lienzo('m'), ficha, o);

export function parte(cadena, maxLetras) {
  const lineas = [];
  let actual = '';
  for (const palabra of String(cadena).split(/\s+/)) {
    if (actual && (actual + ' ' + palabra).length > maxLetras) { lineas.push(actual); actual = palabra; } else actual = actual ? `${actual} ${palabra}` : palabra;
  }
  if (actual) lineas.push(actual);
  return lineas;
}

const anchoLinea = (l, size) => [...l].reduce((a, ch) => a + (/[A-ZÁÉÍÓÚÑ¡!¿?MW]/.test(ch) ? 0.68 : /[il.,;:'’ ]/.test(ch) ? 0.3 : 0.55), 0) * size;

function bloque(lineas, x, y, size, o = {}) {
  const { fill = TINTA, weight = 700, anchor = 'middle', italica = false } = o;
  return `<text font-family="${FUENTE}" font-size="${size}" font-weight="${weight}" text-anchor="${anchor}" fill="${fill}"${italica ? ' font-style="italic"' : ''}>` +
    lineas.map((l, i) => `<tspan x="${n(x)}" y="${n(y + i * size * 1.2)}">${esc(l)}</tspan>`).join('') + '</text>';
}

// Mide un globo. tipo: habla | piensa | grito | susurro
function mideGlobo(g, W) {
  const grito = g.tipo === 'grito';
  const size = (g.size || (grito ? 30 : 18)) * (W < 520 ? 0.9 : 1);
  const lineas = parte(g.texto, Math.max(12, Math.floor((W * (grito ? 0.5 : 0.4)) / (size * 0.52))));
  const w = Math.max(...lineas.map((l) => anchoLinea(l, size))) + (grito ? 60 : 34);
  const h = lineas.length * size * 1.2 + (grito ? 44 : 22);
  return { ...g, size, lineas, w, h };
}

function dibujaGlobo(g) {
  const { x, y, w, h, tx, ty, tipo } = g;
  const cx = x + w / 2;
  const trazo = `stroke="${TINTA}" stroke-width="2.6" stroke-linejoin="round"`;
  let s = '';
  const hayCola = tx !== undefined && ty > y + h + 6;
  if (tipo === 'piensa') {
    s += `<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}" rx="${n(Math.min(h / 2, 30))}" fill="#ffffff" ${trazo}/>`;
    if (hayCola) {
      const bx = Math.max(x + 22, Math.min(x + w - 22, tx));
      for (let i = 0; i < 3; i++) {
        const k = (i + 1) / 4;
        s += `<circle cx="${n(bx + (tx - bx) * k)}" cy="${n(y + h + (Math.min(ty, y + h + 80) - (y + h)) * k)}" r="${n(8 - i * 2.2)}" fill="#ffffff" ${trazo}/>`;
      }
    }
  } else if (tipo === 'grito') {
    const puntas = 18;
    let d = '';
    for (let i = 0; i < puntas * 2; i++) {
      const a = (i / (puntas * 2)) * Math.PI * 2;
      const k = i % 2 ? 0.86 : 1.12;
      d += `${i ? 'L' : 'M'}${n(cx + Math.cos(a) * (w / 2) * k)},${n(y + h / 2 + Math.sin(a) * (h / 2) * k)}`;
    }
    s += `<path d="${d}Z" fill="#fff6b8" stroke="${PALETA.rojo}" stroke-width="3.4" stroke-linejoin="round"/>`;
  } else {
    const bx = Math.max(x + 24, Math.min(x + w - 24, tx ?? cx));
    const largo = hayCola ? Math.min(ty - (y + h), 64) : 0;
    const px = bx + ((tx ?? bx) - bx) * 0.5;
    const cola = hayCola ? `M${n(bx - 11)},${n(y + h - 3)}L${n(px)},${n(y + h + largo)}L${n(bx + 11)},${n(y + h - 3)}Z` : '';
    if (cola) s += `<path d="${cola}" fill="#ffffff" ${trazo}/>`;
    s += `<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}" rx="${n(Math.min(h / 2, 22))}" fill="#ffffff" ${trazo}${tipo === 'susurro' ? ' stroke-dasharray="7 6"' : ''}/>`;
    if (cola) s += `<path d="M${n(bx - 8.6)},${n(y + h - 4)}L${n(px)},${n(y + h + largo - 6)}L${n(bx + 8.6)},${n(y + h - 4)}Z" fill="#ffffff"/>`;
  }
  const grito = tipo === 'grito';
  s += bloque(g.lineas, cx, y + (grito ? 22 : 11) + g.size * 0.86, g.size, { fill: grito ? PALETA.rojo : TINTA, italica: tipo === 'piensa' || tipo === 'susurro', weight: tipo === 'piensa' ? 400 : 700 });
  return s;
}

export function fichaDe(p) {
  if (p.id && ELENCO[p.id]) return { id: p.id, semilla: p.id, ...ELENCO[p.id] };
  return extra(p.extra || p.id || 'alguien', p);
}

// Calcula una viñeta. Devuelve sus capas: { fondo, frente } en SVG (sin envolver) y la lista de
// personajes con su lugar en píxeles, para que el estudio 3D los ponga ahí.
export function compone(L, e, W, H) {
  const semilla = e.semilla || 'escena';
  const rnd = azar(semilla);
  const fondoNombre = typeof e.fondo === 'object' ? e.fondo.nombre : e.fondo || 'liso';
  const f = fondo(L, fondoNombre, W, H, e.semillaFondo || (typeof e.fondo === 'string' ? e.fondo : semilla), typeof e.fondo === 'object' ? e.fondo : {});
  let atras = f.svg;
  const piso = e.piso ? e.piso * H : f.piso;
  const px = (v, total) => (v <= 1.5 ? v * total : v);
  const utileria = [];
  let adelante = '';

  for (const el of e.elementos || []) {
    if (el.tipo === 'panga') utileria.push({ tipo: 'panga', x: px(el.x ?? 0.7, W), ancho: el.ancho || W * 0.55, z: el.z });
    if (el.tipo === 'palmera') atras += palmera(L, px(el.x ?? 0.1, W), px(el.y ?? 0.8, H), el.alto || H * 0.6, rnd.rama('palmera'));
    if (el.tipo === 'chispa') adelante += chispa(L, px(el.x ?? 0.5, W), px(el.y ?? 0.3, H), el.radio || 30);
  }

  // Cartelas y título, arriba a la izquierda.
  let yLibre = 14;
  let rotulos = '';
  if (e.titulo) {
    const lg = logo(L);
    const k = Math.min(0.5, (W * 0.42) / lg.ancho);
    rotulos += `<g transform="translate(${n((W - lg.ancho * k) / 2)},${n(18 + 14 * k)}) scale(${n(k * 100) / 100})">${lg.svg}</g>`;
    const size = Math.min(34, W / 22);
    const yT = 18 + 128 * k + size;
    rotulos += `<text x="${n(W / 2)}" y="${n(yT)}" font-family="${FUENTE}" font-size="${n(size)}" font-weight="700" text-anchor="middle" fill="#ffffff" stroke="${TINTA}" stroke-width="6" paint-order="stroke" stroke-linejoin="round">${esc(e.titulo)}</text>`;
    yLibre = yT + 16;
  }
  for (const c of e.cartelas || []) {
    const size = 15.5;
    const lineas = parte(c, Math.floor((W * 0.62) / (size * 0.5)));
    const w = Math.max(...lineas.map((l) => anchoLinea(l, size))) + 24;
    const h = lineas.length * size * 1.2 + 14;
    rotulos += `<rect x="12" y="${n(yLibre)}" width="${n(w)}" height="${n(h)}" rx="4" fill="#fff3b8" stroke="${TINTA}" stroke-width="2.2"/>` +
      bloque(lineas, 24, yLibre + 7 + size * 0.86, size, { anchor: 'start', weight: 400 });
    yLibre += h + 8;
  }

  // Globos: se acomodan de arriba abajo, en orden de lectura, sobre quien habla.
  const gente = (e.personajes || []).map((p, i, todos) => ({ ...p, ficha: fichaDe(p), x: px(p.x ?? (i + 1) / (todos.length + 1), W) }));
  const quien = (ref) => gente.find((p) => p.id === ref || p.extra === ref || p.ficha.nombre === ref);
  const globos = (e.globos || []).map((g) => mideGlobo(g, W));
  const puestos = [];
  for (const g of globos) {
    const h = quien(g.de);
    const cx = g.x !== undefined ? px(g.x, W) : h ? h.x : W / 2;
    g.x = Math.max(10, Math.min(W - g.w - 10, cx - g.w / 2));
    g.y = yLibre;
    const choca = (o) => g.x < o.x + o.w + 12 && g.x + g.w + 12 > o.x && g.y < o.y + o.h + 14 && g.y + g.h + 14 > o.y;
    while (puestos.some(choca)) g.y += 8;
    puestos.push(g);
  }
  const bajo = puestos.reduce((a, g) => Math.max(a, g.y + g.h), yLibre);

  // Escala común: la figura más alta cabe entre los globos y el piso.
  const medidas = gente.map((p) => mide(p.ficha, p));
  const altoMax = Math.max(1, ...medidas.map((m, i) => (gente[i].ficha.tipo === 'humano' ? m.alto : 0)));
  const techo = Math.max(bajo + 22, H * 0.24);
  const base = Math.max(0.3, Math.min(e.escala || 1.25, (piso - techo) / altoMax));
  const personajes = [];
  gente.forEach((p, i) => {
    const animal = p.ficha.tipo !== 'humano';
    const k = base * (p.escala || 1) * (animal ? 1.05 : 1);
    const m = medidas[i];
    const visto = k * (p.fila === 'fondo' ? 0.88 : 1);
    const medio = Math.min(W / 2, (m.ancho * visto) / 2 - (animal ? 0 : m.ancho * visto * 0.16));
    p.x = Math.max(medio + 6, Math.min(W - medio - 6, p.x));
    p.cabezaY = piso - m.alto * visto + 58 * visto - (p.fila === 'fondo' ? H * 0.03 : 0);
    personajes.push({
      quien: p.ficha, x: p.x, k, fila: p.fila, z: p.z,
      o: { pose: p.pose, expresion: p.expresion, mirada: p.mirada, mira: p.mira, chispa: p.chispa, objetos: p.objetos, giro: p.giro },
    });
  });

  adelante += rotulos;
  for (const g of puestos) {
    const h = quien(g.de);
    if (h) { g.tx = h.x; g.ty = h.cabezaY; }
    adelante += dibujaGlobo(g);
  }
  for (const o of e.onomatopeyas || []) {
    const ob = typeof o === 'string' ? { texto: o } : o;
    const r = rnd.rama(`ono/${ob.texto}`);
    const size = ob.size || Math.min(60, Math.max(28, (W * 0.5) / Math.max(4, ob.texto.length * 0.55)));
    const x = px(ob.x ?? r.entre(0.3, 0.7), W);
    const y = px(ob.y ?? r.entre(0.42, 0.56), H);
    adelante += `<text x="${n(x)}" y="${n(y)}" transform="rotate(${n(ob.giro ?? r.entre(-9, 9))},${n(x)},${n(y)})" font-family="${FUENTE}" font-size="${n(size)}" font-weight="900" text-anchor="middle" fill="${ob.color || PALETA.amarillo}" stroke="${TINTA}" stroke-width="${n(size * 0.16)}" paint-order="stroke" stroke-linejoin="round">${esc(ob.texto)}</text>`;
  }
  if (e.nota) {
    const size = 12.5;
    const lineas = parte(e.nota, Math.floor((W - 30) / (size * 0.5))).slice(0, 3);
    const h = lineas.length * size * 1.2 + 10;
    adelante += `<rect x="0" y="${n(H - h)}" width="${W}" height="${n(h)}" fill="#ffffff" opacity=".86"/>` + bloque(lineas, 12, H - h + 5 + size * 0.86, size, { anchor: 'start', weight: 400, fill: mezcla(TINTA, '#ffffff', 0.15) });
  }
  return { fondo: atras, frente: adelante, personajes, utileria, piso, fondoNombre, luz: e.luz };
}

const trazoMarco = (x, y, W, H) => `M${x + 10},${y}h${W - 20}a10,10 0 0,1 10,10v${H - 20}a10,10 0 0,1 -10,10h${-(W - 20)}a10,10 0 0,1 -10,-10v${-(H - 20)}a10,10 0 0,1 10,-10Z`;
const recorta = (L, contenido, x, y, W, H) => `<g clip-path="url(#${L.recorte(trazoMarco(x, y, W, H))})"><g transform="translate(${x},${y})">${contenido}</g></g>`;
const borde = (x, y, W, H) => `<path d="${trazoMarco(x, y, W, H)}" fill="none" stroke="${TINTA}" stroke-width="5"/>`;

// Una escena suelta, como trabajo para el estudio 3D (ver tres/render.mjs).
export function planEscena(e) {
  const W = e.ancho || 900;
  const H = e.alto || 600;
  const L = new Lienzo(e.semilla || 'esc');
  const c = compone(L, e, W, H);
  const m = 8;
  return {
    tipo: 'composicion', ancho: W + 2 * m, alto: H + 2 * m, densidad: e.densidad || 2,
    capas: [
      { svg: L.svg(W + 2 * m, H + 2 * m, recorta(L, c.fondo, m, m, W, H)) },
      { personajes: c.personajes, utileria: c.utileria, piso: c.piso, fondo: c.fondoNombre, luz: c.luz, caja: [m, m, W, H] },
      { svg: L.svg(W + 2 * m, H + 2 * m, recorta(L, c.frente, m, m, W, H) + borde(m, m, W, H)) },
    ],
  };
}

// ---------- Del guion al storyboard ------------------------------------------

const PISTAS_FONDO = [
  [/calle de arena|entre el mar y la selva|por la playa|en la playa/i, 'playa'],
  [/panader|horno|mostrador|bandeja/i, 'panaderia'],
  [/cocina|estante|tarro|frasco|casa de `MISS_HAZEL`|corredor/i, 'cocina'],
  [/noche|anochec|candelillas|de noche|foco/i, 'noche'],
  [/atardecer|sol de la tarde|sombras larg/i, 'atardecer'],
  [/feria|plaza|puesto|toldo|carrito|rótulo/i, 'feria'],
  [/`RIO_ARRIBA`|selva|sendero|cacao|secadero|río|monte|congos/i, 'selva'],
  [/`LA_PANGA`|playa|mar|muelle|arrecife|arena|lancha|parada del bus|calle|finca|portón|cabinas/i, 'playa'],
];

const PISTAS_GESTO = [
  [/llora|derrotad|desinflad|pálid|triste|frente sobre/i, { expresion: 'triste' }],
  [/furios|indignad|colorad|puños|estallar/i, { expresion: 'enojo', pose: 'cintura' }],
  [/ojos (enormes|como platos)|boca abierta|asombrad|desconcertad|atragant/i, { expresion: 'sorpresa' }],
  [/señala|apunta/i, { pose: 'senalar' }],
  [/brazos cruzados|de brazos cruzados/i, { pose: 'cruzados', expresion: 'serio' }],
  [/manos en la cintura/i, { pose: 'cintura' }],
  [/saluda|levanta una mano/i, { pose: 'saludo' }],
  [/triunfal|feliz|dichos|brinca|ríe|risa|sonríe/i, { expresion: 'alegre' }],
];

function gestoDe(id, v) {
  const o = {};
  const oraciones = v.descripcion.split(/(?<=[.!?])\s+/).filter((t) => t.includes(`\`${id}\``));
  for (const t of oraciones) for (const [re, g] of PISTAS_GESTO) if (re.test(t)) Object.assign(o, g);
  const todo = `${v.descripcion} ${v.onomatopeyas.join(' ')}`;
  if (id === 'CINCO') {
    if (/ACH[IÍ]S/i.test(todo)) o.expresion = 'estornudo';
    else if (/snif|olfate/i.test(todo)) o.expresion = 'olfatea';
    else if (/duerme|dormid|BURP/i.test(todo)) o.expresion = 'dormido';
  }
  if (id === 'PATACON') {
    if (/AÚ|pánico|tiembla|esconde|culpa/i.test(todo)) o.expresion = /culpa/i.test(todo) ? 'culpa' : 'susto';
    else if (/GUAU/i.test(todo)) o.expresion = 'feliz';
  }
  for (const d of v.dialogos.filter((x) => x.quien.includes(id))) {
    if (/chispa/i.test(d.texto) && /[¡!]|^Chispa\.$/.test(d.texto)) Object.assign(o, { pose: 'chispa', expresion: id === 'NAMU' && !/¡/.test(d.texto) ? 'calmo' : 'chispa', chispa: true });
    else if (/^…/.test(d.texto)) o.expresion ??= 'serio';
    else if (/piensa/.test(d.acotacion)) o.expresion ??= 'pensativo';
    else if (/[¡!]{2}|¿¿|¡¿/.test(d.texto)) o.expresion ??= 'sorpresa';
    else if (/^¿/.test(d.texto)) o.expresion ??= 'pensativo';
    else if (/¡/.test(d.texto) && id !== 'NAMU') o.expresion ??= 'alegre';
  }
  return o;
}

// Convierte una viñeta del guion en una escena. memoria.fondo recuerda dónde estaban.
export function escenaDeVineta(g, pagina, v, memoria = {}) {
  for (const [re, nombre] of PISTAS_FONDO) if (re.test(v.descripcion)) { memoria.fondo = nombre; break; }
  const hablantes = v.dialogos.flatMap((d) => d.quien);
  const idsElenco = [...new Set([...v.ids.filter((id) => ELENCO[id]), ...hablantes.filter((q) => ELENCO[q])])];
  const extras = [...new Set(hablantes.filter((q) => !ELENCO[q] && !/^[A-ZÑÁÉÍÓÚ ]+ y [A-ZÑÁÉÍÓÚ ]+$/.test(q)))];
  const personajes = [
    ...idsElenco.slice(0, 5).map((id) => ({ id, pose: ELENCO[id].tipo === 'humano' ? 'neutral' : undefined, ...gestoDe(id, v) })),
    ...extras.slice(0, Math.max(0, 5 - idsElenco.length)).map((q) => ({ extra: q.toLowerCase(), id: q })),
  ];
  // Los animales, al frente y a los lados; las personas se reparten el ancho.
  const personas = personajes.filter((p) => !p.id || !ELENCO[p.id] || ELENCO[p.id].tipo === 'humano');
  const animales = personajes.filter((p) => !personas.includes(p));
  personas.forEach((p, i) => { p.x = (i + 1) / (personas.length + 1); });
  animales.forEach((p, i) => { p.x = personas.length ? (i % 2 ? 0.88 : 0.12) : (i + 1) / (animales.length + 1); });
  const globos = v.dialogos.filter((d) => d.texto && d.texto !== '…').map((d) => ({
    de: d.quien[0], texto: d.texto.replace(/\*/g, ''),
    tipo: /piensa/.test(d.acotacion) ? 'piensa' : /bajito|aparte|susurro/.test(d.acotacion) ? 'susurro' : /^¡¡[^a-záéíóú]+!!$/.test(d.texto) ? 'grito' : 'habla',
  }));
  return {
    semilla: `n${g.numero}-p${pagina.numero}-v${v.numero}`, fondo: memoria.fondo || 'playa', semillaFondo: `n${g.numero}/${memoria.fondo || 'playa'}`,
    titulo: v.titulo ? g.titulo : undefined, personajes, globos,
    cartelas: v.cartelas.map((c) => c.replace(/\*/g, '')), onomatopeyas: v.onomatopeyas.map((o) => o.replace(/\*/g, '')),
    nota: `${pagina.numero}.${v.numero} — ${v.descripcion.replace(/`/g, '')}`,
  };
}

const ANCHA = /Panorámica|todo el ancho|Viñeta (grande|ancha|enorme|final)|viñeta más grande|Tira ancha|media página/i;

// Una página de storyboard como trabajo para el estudio 3D: todas las viñetas de la página, compuestas solas.
export function planPagina(g, numero, memoria = {}) {
  const pagina = g.paginas.find((p) => p.numero === numero);
  if (!pagina) throw new Error(`La historia ${g.numero} no tiene página ${numero}.`);
  const W = 1240;
  const H = 1754;
  const L = new Lienzo(`n${g.numero}p${numero}`);
  const filas = [];
  let pendiente = null;
  for (const v of pagina.vinetas) {
    if (ANCHA.test(v.descripcion) || v.dialogos.length > 3) { if (pendiente) { filas.push([pendiente]); pendiente = null; } filas.push([v]); } else if (pendiente) { filas.push([pendiente, v]); pendiente = null; } else pendiente = v;
  }
  if (pendiente) filas.push([pendiente]);
  const margen = 28;
  const yCab = 76;
  const hueco = 16;
  const pesos = filas.map((f) => (f.length === 1 ? 1.12 : 1));
  const altoUtil = H - yCab - margen - hueco * (filas.length - 1);
  const total = pesos.reduce((a, b) => a + b, 0);
  let atras = `<rect width="${W}" height="${H}" fill="#fffaf0"/>`;
  atras += texto(margen, 50, `CHISPAS n.º ${g.numero} — «${g.titulo}»`, { size: 26, anchor: 'start' });
  atras += texto(W - margen, 50, `página ${numero} de ${g.paginas.length} · storyboard`, { size: 18, anchor: 'end', weight: 400, fill: mezcla(TINTA, '#ffffff', 0.3) });
  let adelante = '';
  const sets = [];
  let y = yCab;
  filas.forEach((fila, i) => {
    const h = Math.round((altoUtil * pesos[i]) / total);
    const w = Math.round((W - margen * 2 - hueco * (fila.length - 1)) / fila.length);
    fila.forEach((v, k) => {
      const x = margen + k * (w + hueco);
      const c = compone(L, escenaDeVineta(g, pagina, v, memoria), w, h);
      atras += recorta(L, c.fondo, x, y, w, h);
      adelante += recorta(L, c.frente, x, y, w, h) + borde(x, y, w, h);
      if (c.personajes.length) sets.push({ personajes: c.personajes, utileria: c.utileria, piso: c.piso, fondo: c.fondoNombre, caja: [x, y, w, h] });
    });
    y += h + hueco;
  });
  return { tipo: 'composicion', ancho: W, alto: H, densidad: 1, capas: [{ svg: L.svg(W, H, atras) }, ...sets, { svg: L.svg(W, H, adelante) }] };
}
