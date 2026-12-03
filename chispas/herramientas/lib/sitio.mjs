// El sitio de GitHub Pages (carpeta docs/ del repositorio): una página por historia y la portada con el estante.
// HTML estático, sin compilación: lo que escribe este archivo es lo que se publica.
// El estilo sale de sitio/luma.css (los tokens de la guía de diseño) y sitio/chispas.css.
import { readFileSync, writeFileSync, existsSync, mkdirSync, statSync, copyFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';
import { RAIZ, BIBLIA, leeGuion, listaHistorias } from './guion.mjs';
import { leePlan, rutaPlan, carpetaDe, carpetaArte } from './plan.mjs';
import { Lienzo } from './base.mjs';
import { chispa, LEMA } from './marca.mjs';
import { ELENCO, PRINCIPALES, APOYO } from '../elenco.mjs';
import { leeAlma, seccionesDeAlma, slugDe, anclaDe, rutaAlma } from './almas.mjs';

const TALLER = join(dirname(fileURLToPath(import.meta.url)), '..');
export const REPO = join(RAIZ, '..');
export const SITIO = join(REPO, 'docs');
const ARTE = join(RAIZ, 'arte');
const NOMBRES_LUGAR = { PUNTA_CANDELILLA: 'Punta Candelilla', LA_PANGA: 'la Panga', LAS_CHISPAS: 'Las Chispas', RIO_ARRIBA: 'Río Arriba' };

// ── Texto ────────────────────────────────────────────────────────────────────
export const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const frase = (s) => s.charAt(0).toUpperCase() + s.slice(1).toLowerCase();
export const nombreDe = (id) => ELENCO[id]?.nombre || NOMBRES_LUGAR[id] || frase(id.replace(/_/g, ' '));
// Texto del guion → HTML: `ID` pasa a ser el nombre; *cursiva* y **negrita** se respetan.
export const enLinea = (s) => esc(s)
  .replace(/`([A-ZÑ_]+)`/g, (_, id) => esc(nombreDe(id)))
  .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
  .replace(/\*(.+?)\*/g, '<em>$1</em>');
const mayuscula = (s) => s.charAt(0).toUpperCase() + s.slice(1);
const sinMarcas = (s) => s.replace(/`([A-ZÑ_]+)`/g, (_, id) => nombreDe(id)).replace(/\*/g, '');

// ── Imágenes ─────────────────────────────────────────────────────────────────
const viejo = (destino, ...origenes) => !existsSync(destino) || origenes.some((o) => statSync(o).mtimeMs > statSync(destino).mtimeMs);
const magick = (...args) => execFileSync('magick', args, { stdio: ['ignore', 'pipe', 'pipe'] }).toString();
export function medidas(ruta) {
  const [w, h] = magick('identify', '-format', '%w %h', ruta).trim().split(' ').map(Number);
  return { w, h };
}
// Copia para la web: WebP, a lo sumo «ancho» píxeles. Solo se rehace si el original cambió.
export function paraWeb(origen, destino, o = {}) {
  const { ancho = 1600, calidad = 82, recorte = null } = o;
  if (viejo(destino, origen)) {
    mkdirSync(dirname(destino), { recursive: true });
    const args = [origen];
    if (recorte) args.push('-crop', recorte, '+repage');
    args.push('-resize', `${ancho}x${ancho}>`, '-strip', '-quality', String(calidad), destino);
    magick(...args);
  }
  return medidas(destino);
}

// Dónde está la cara en cada retrato canónico: [centro x, centro y, lado], en fracciones del ancho de la imagen.
const CARA = { humano: [0.5, 0.245, 0.44], CINCO: [0.3, 0.4, 0.46], PATACON: [0.5, 0.3, 0.44] };
function avatar(id) {
  const origen = join(ARTE, 'ilustraciones', `${id}.png`);
  if (!existsSync(origen)) return null;
  const destino = join(SITIO, 'images', 'elenco', `${id}.webp`);
  if (viejo(destino, origen)) {
    const { w } = medidas(origen);
    const [cx, cy, lado] = CARA[id] || CARA.humano;
    const l = Math.round(lado * w);
    paraWeb(origen, destino, { ancho: 192, recorte: `${l}x${l}+${Math.round(cx * w - l / 2)}+${Math.round(cy * w - l / 2)}` });
  }
  return `images/elenco/${id}.webp`;
}

// El retrato canónico entero, para la página del personaje.
function retrato(id) {
  const origen = join(ARTE, 'ilustraciones', `${id}.png`);
  if (!existsSync(origen)) return null;
  return { src: `images/elenco/${id}-retrato.webp`, ...paraWeb(origen, join(SITIO, 'images', 'elenco', `${id}-retrato.webp`), { ancho: 900 }) };
}
// La ficha visual del personaje, tal como está en la biblia («Fichas visuales fijas»): sirve de texto alternativo.
function fichaVisual(id) {
  const m = readFileSync(BIBLIA, 'utf8').match(new RegExp('^- \\*\\*`' + id + '`\\*\\*: (.+)$', 'm'));
  return m ? m[1].replace(/\s*\(Desde[^)]*\)\s*$/, '') : '';
}
const ORDEN_ELENCO = [...PRINCIPALES, ...APOYO];
const carpetaPersonaje = (id) => `elenco/${slugDe(id)}/`;

// ── Qué historias hay ────────────────────────────────────────────────────────
// Una historia está publicada cuando tiene plan y están pintadas y armadas todas sus imágenes.
export function estado(g) {
  if (!existsSync(rutaPlan(g))) return { publicada: false, falta: 'no tiene plan de ilustraciones' };
  const plan = leePlan(g);
  const sinPintar = plan.ilustraciones.filter((i) => i.ruta && !existsSync(i.ruta)).map((i) => i.en);
  if (sinPintar.length) return { publicada: false, plan, falta: `faltan por pintar: ${sinPintar.join(', ')}` };
  const armadas = ['portada-armada.png', 'final-armada.png'].filter((f) => !existsSync(join(carpetaArte(g), f)));
  if (armadas.length) return { publicada: false, plan, falta: `faltan por armar: ${armadas.join(', ')}` };
  return { publicada: true, plan };
}
export function historias() {
  return listaHistorias().map((archivo) => {
    const g = leeGuion(archivo);
    return { g, carpeta: carpetaDe(g), ...estado(g) };
  });
}

// ── La promo ──────────────────────────────────────────────────────────────────
// La promo de la serie, si ya está en YouTube. Su plan (arte/promo/video.json) dice dónde, en «youtube», y el póster
// lo dibuja «video promo --carteles». Devuelve { id, enlace, poster } o null.
const MARCO_VIDEO = 'https://www.youtube-nocookie.com';
export function promoPublicada() {
  const plan = join(ARTE, 'promo', 'video.json');
  const poster = join(ARTE, 'promo', 'poster.png');
  if (!existsSync(plan) || !existsSync(poster)) return null;
  let enlace = '';
  try { enlace = String(JSON.parse(readFileSync(plan, 'utf8')).youtube || ''); } catch { return null; }
  const id = enlace.match(/^https:\/\/www\.youtube\.com\/watch\?v=([\w-]{11})$/)?.[1];
  return id ? { id, enlace, poster } : null;
}

// ── Piezas comunes ───────────────────────────────────────────────────────────
function cabeza({ titulo, descripcion, raiz, marcos = '' }) {
  return `<!doctype html>
<html lang="es" class="dark" data-theme="dark">
<head>
  <meta charset="utf-8">
  <meta http-equiv="Content-Security-Policy" content="default-src 'none'; img-src 'self'; style-src 'self'; script-src 'self';${marcos ? ` frame-src ${marcos};` : ''} base-uri 'none'; object-src 'none'">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="color-scheme" content="dark light">
  <meta name="theme-color" content="#0a0a0a">
  <meta name="description" content="${esc(descripcion)}">
  <title>${esc(titulo)}</title>
  <link rel="icon" href="${raiz}images/favicon.svg" type="image/svg+xml">
  <link rel="stylesheet" href="${raiz}assets/chispas.css">
  <script src="${raiz}assets/chispas.js" defer></script>
</head>
<body>
`;
}
// Las medidas reales del logotipo ya convertido (el navegador reserva el hueco justo).
const medidasLogo = (archivo) => { const r = join(SITIO, 'images', archivo); return existsSync(r) ? medidas(r) : { w: 400, h: 105 }; };
function encabezado(raiz, salto) {
  const m = medidasLogo('chispas-logo.webp');
  return `  <a class="skip-link" href="#${salto}">Saltar al contenido</a>
  <header class="site-header">
    <a class="marca" href="${raiz || './'}"><img src="${raiz}images/chispas-logo.webp" alt="Chispas, inicio" width="${m.w}" height="${m.h}"></a>
    <nav aria-label="Secciones">
${promoPublicada() ? `      <a href="${raiz}#video">Video</a>
` : ''}      <a href="${raiz}#historias">Historias</a>
      <a href="${raiz}#elenco">Elenco</a>
      <button class="theme-toggle" type="button" aria-label="Cambiar a modo claro">Modo claro</button>
    </nav>
  </header>
`;
}
function logoJosoromaEnLinea() {
  return readFileSync(join(TALLER, 'sitio', 'josoroma.svg'), 'utf8').trim().replace(' width="1000" height="200"', '').split('\n').map((l) => `    ${l}`).join('\n');
}
function pie() {
  return `  <footer class="site-footer">
    <p>Chispas. ${LEMA}.</p>
${logoJosoromaEnLinea()}
  </footer>
</body>
</html>
`;
}
const img = (src, alt, m, extra = '') => `<img src="${src}" alt="${esc(alt)}" width="${m.w}" height="${m.h}"${extra}>`;

// ── La página de una historia ────────────────────────────────────────────────
function linea(l, raiz) {
  if (l.tipo === 'titulo') return '';
  if (l.tipo === 'cartela') return `        <p class="cartela">${enLinea(l.texto)}</p>\n`;
  if (l.tipo === 'onomatopeya') return `        <p class="onomatopeya">${enLinea(l.texto)}</p>\n`;
  if (l.tipo === 'rotulo') return `        <p class="rotulo"><b>${esc(frase(l.rotulo))}</b>${enLinea(l.texto)}</p>\n`;
  const delElenco = l.quien.filter((q) => ELENCO[q]);
  const caras = delElenco.map((q) => avatar(q)).filter(Boolean);
  const piensa = /^piensa/i.test(l.acotacion);
  const clases = ['globo', delElenco.length === 1 ? `de-${delElenco[0]}` : '', piensa ? 'piensa' : '', caras.length ? '' : 'sin-avatar'].filter(Boolean).join(' ');
  const quienes = l.quien.map(nombreDe).join(' y ');
  const como = l.acotacion ? ` <span class="como">(${enLinea(l.acotacion)})</span>` : '';
  const fotos = caras.length ? `<span class="avatares">${caras.map((c) => `<img class="avatar" src="${raiz}${c}" alt="" width="192" height="192" loading="lazy">`).join('')}</span>` : '';
  return `        <div class="${clases}">${fotos}<p class="dicho"><b class="quien">${esc(quienes)}${como}</b>${enLinea(l.texto)}</p></div>\n`;
}

export function htmlHistoria(h, todas) {
  const { g, plan, carpeta } = h;
  const raiz = '../../';
  const dir = join(SITIO, 'historias', carpeta);
  const web = (archivo, origen, ancho) => ({ src: `img/${archivo}`, ...paraWeb(origen, join(dir, 'img', archivo), { ancho }) });
  const portada = plan.ilustraciones.find((i) => i.tipo === 'portada');
  const final = plan.ilustraciones.find((i) => i.tipo === 'final');
  const mPortada = web('portada.webp', join(carpetaArte(g), 'portada-armada.png'), 1200);
  const mFinal = web('final.webp', join(carpetaArte(g), 'final-armada.png'), 1800);
  const totalVinetas = g.paginas.reduce((a, p) => a + p.vinetas.length, 0);

  let s = cabeza({ titulo: `${g.titulo} · Chispas n.º ${g.numero}`, descripcion: mayuscula(sinMarcas(g.trata)), raiz });
  s += encabezado(raiz, 'historia');
  s += `  <div class="layout">
    <aside class="contents">
      <details open>
        <summary>En esta historia</summary>
        <nav aria-label="Páginas de la historia"><ol>
          <li><a href="#portada">Portada</a></li>
${g.paginas.map((p) => `          <li><a href="#pagina-${p.numero}">Página ${p.numero}</a></li>`).join('\n')}
          <li><a href="#final">Final</a></li>
        </ol></nav>
      </details>
      <p class="ficha-historia">Chispas n.º ${g.numero}<br>${g.paginas.length} páginas · ${totalVinetas} viñetas</p>
    </aside>
    <main id="historia" tabindex="-1">
      <article>
      <header class="portada" id="portada">
        <figure class="portada-imagen">${img(mPortada.src, `Portada de Chispas n.º ${g.numero}, «${g.titulo}». ${portada.alt}`, mPortada)}</figure>
        <div>
          <p class="sobretitulo">Chispas n.º ${g.numero}</p>
          <h1>${esc(g.titulo)}</h1>
          <p class="entrada">${mayuscula(enLinea(g.trata))}</p>
          <ul class="reparto" aria-label="Quiénes salen">
${g.reparto.filter((id) => ELENCO[id]).map((id) => `            <li class="de-${id}"><a href="${raiz}${carpetaPersonaje(id)}">${avatar(id) ? `<img class="avatar" src="${raiz}${avatar(id)}" alt="" width="192" height="192">` : ''}${esc(nombreDe(id))}</a></li>`).join('\n')}
          </ul>
          <p><a class="boton" href="#pagina-1">Empezar a leer</a></p>
        </div>
      </header>
`;
  for (const p of g.paginas) {
    s += `      <section class="pagina" id="pagina-${p.numero}" aria-labelledby="titulo-${p.numero}">\n        <h2 class="numero-pagina" id="titulo-${p.numero}">Página ${p.numero}</h2>\n`;
    for (const v of p.vinetas) {
      const clave = `${p.numero}.${v.numero}`;
      const pintada = plan.ilustraciones.find((i) => i.pagina === p.numero && i.vineta === v.numero);
      let dentro = '';
      if (pintada) {
        const m = web(pintada.archivo.replace(/\.png$/, '.webp'), pintada.ruta, 1600);
        dentro += `        <figure class="lamina">${img(m.src, pintada.alt, m, ' loading="lazy" decoding="async"')}</figure>\n`;
      }
      // La acotación cuenta lo que pasa en una viñeta sin dibujo. Si el plan trae una, manda; si no, la descripción del guion.
      const acotacion = plan.acotaciones[clave] ?? (pintada ? '' : v.descripcion);
      if (acotacion) dentro += `        <p class="acotacion">${enLinea(acotacion)}</p>\n`;
      dentro += v.lineas.map((l) => linea(l, raiz)).join('');
      if (dentro) s += `        <div class="vineta">\n${dentro.replace(/^ {8}/gm, '          ')}        </div>\n`;
    }
    s += '      </section>\n';
  }
  const i = todas.findIndex((x) => x.carpeta === carpeta);
  const vecina = (x, rotulo, clase) => {
    if (!x) return '<span></span>';
    const nombre = `n.º ${x.g.numero} · ${esc(x.g.titulo)}`;
    return x.publicada
      ? `<a class="boton ${clase}" href="../${x.carpeta}/"><small>${rotulo}</small>${nombre}</a>`
      : `<span class="boton suave" aria-disabled="true"><small>${rotulo} · próximamente</small>${nombre}</span>`;
  };
  const ideas = g.secciones['Ideas que quedan sembradas'] || [];
  s += `      <footer class="cierre" id="final">
        <figure class="lamina">${img(mFinal.src, final.alt, mFinal, ' loading="lazy" decoding="async"')}</figure>
${ideas.length ? `        <details class="ideas">
          <summary>Para conversar después (para la persona adulta que acompaña)</summary>
          <ul>
${ideas.map((x) => `            <li>${enLinea(x)}</li>`).join('\n')}
          </ul>
        </details>
` : ''}        <nav class="otras" aria-label="Otras historias">
          ${vecina(todas[i - 1], 'Anterior', 'suave')}
          ${vecina(todas[i + 1], 'Siguiente', '')}
        </nav>
        <p><a href="${raiz}#historias">Todas las historias</a></p>
      </footer>
      </article>
    </main>
  </div>
`;
  s += pie();
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, 'index.html'), s);
  return join(dir, 'index.html');
}

// ── La página de un personaje, con su alma ──────────────────────────────────
const HERMES = 'https://hermes-agent.nousresearch.com/docs/user-guide/features/personality';
export function htmlPersonaje(id, todas) {
  const f = ELENCO[id];
  const raiz = '../../';
  const dir = join(SITIO, 'elenco', slugDe(id));
  const md = leeAlma(id);
  const secciones = seccionesDeAlma(md);
  const m = retrato(id);
  const sale = todas.filter((x) => x.g.reparto.includes(id));
  const porNumero = Object.fromEntries(todas.map((x) => [x.g.numero, x]));
  const identidad = secciones.find((x) => x.titulo === 'Identidad')?.bloques.find((b) => b.tipo === 'p')?.texto || f.lema || '';
  const ficha = fichaVisual(id);
  const principal = f.grupo === 'principal';

  let s = cabeza({ titulo: `${f.nombre} · El elenco de Chispas`, descripcion: sinMarcas(identidad).slice(0, 200), raiz });
  s += encabezado(raiz, 'personaje');
  s += `  <div class="layout">
    <aside class="contents">
      <details open>
        <summary>El alma de ${esc(f.nombre)}</summary>
        <nav aria-label="Secciones del alma"><ol>
          <li><a href="#personaje">${esc(f.nombre)}</a></li>
${secciones.map((x) => `          <li><a href="#${anclaDe(x.titulo)}">${esc(x.titulo)}</a></li>`).join('\n')}
        </ol></nav>
      </details>
      <p class="ficha-historia"><code>${id}</code><br>${principal ? 'Reparto principal' : 'Elenco de apoyo'}</p>
    </aside>
    <main id="personaje" tabindex="-1">
      <article class="de-${id} alma">
      <header class="persona">
${m ? `        <figure>${img(`${raiz}${m.src}`, `Retrato en acuarela de ${f.nombre}${ficha ? `: ${ficha}` : '.'}`, m)}</figure>\n` : ''}        <div>
          <p class="sobretitulo">${principal ? 'Reparto principal' : 'Elenco de apoyo'}</p>
          <h1>${esc(f.nombre)}</h1>
${f.completo && f.completo !== f.nombre ? `          <p class="completo">${esc(f.completo)}</p>\n` : ''}${f.lema ? `          <p class="entrada">${esc(f.lema)}</p>\n` : ''}${sale.length ? `          <p class="sale-titulo" id="sale-en">Sale en</p>
          <ul class="sale-en" aria-labelledby="sale-en">
${sale.map((x) => `            <li>${x.publicada ? `<a href="${raiz}historias/${x.carpeta}/" title="${esc(x.g.titulo)}">n.º ${x.g.numero}</a>` : `<span title="${esc(x.g.titulo)} (próximamente)">n.º ${x.g.numero}</span>`}</li>`).join('\n')}
          </ul>
` : ''}          <p class="botones"><a class="boton" href="#identidad">Leer su alma</a> <a class="boton suave" href="SOUL.md">SOUL.md</a></p>
        </div>
      </header>
      <p class="nota">Esta es el alma de ${esc(f.nombre)}: un archivo <a href="SOUL.md"><code>SOUL.md</code></a> como los de <a href="${HERMES}" rel="noopener">Hermes Agent</a>. Dice quién es, cómo suena y qué no haría nunca. Sirve para escribir sus diálogos sin que se salga del personaje, y para dárselo a un agente que lo interprete.</p>
`;
  for (const x of secciones) {
    s += `      <section id="${anclaDe(x.titulo)}" aria-labelledby="t-${anclaDe(x.titulo)}">\n        <h2 id="t-${anclaDe(x.titulo)}">${esc(x.titulo)}</h2>\n`;
    for (const b of x.bloques) {
      if (b.tipo === 'p') s += `        <p${x.titulo === 'Identidad' ? ' class="identidad"' : ''}>${enLinea(b.texto)}</p>\n`;
      else if (b.tipo === 'lista') s += `        <ul>\n${b.items.map((i) => `          <li>${enLinea(i)}</li>`).join('\n')}\n        </ul>\n`;
      else {
        const h = b.numero ? porNumero[b.numero] : null;
        const donde = h ? `n.º ${h.g.numero} · ${esc(h.g.titulo)}${b.nota ? `, ${enLinea(b.nota)}` : ''}` : '';
        const pie = h ? `<figcaption>${h.publicada ? `<a href="${raiz}historias/${h.carpeta}/">${donde}</a>` : donde}</figcaption>` : '';
        s += `        <figure class="cita"><blockquote><p>${enLinea(b.texto)}</p></blockquote>${pie}</figure>\n`;
      }
    }
    s += '      </section>\n';
  }
  const i = ORDEN_ELENCO.indexOf(id);
  const vecino = (otro, rotulo, clase) => (otro
    ? `<a class="boton ${clase}" href="../${slugDe(otro)}/"><small>${rotulo}</small>${esc(ELENCO[otro].nombre)}</a>`
    : '<span></span>');
  s += `      <footer class="cierre">
        <nav class="otras" aria-label="Otros personajes">
          ${vecino(ORDEN_ELENCO[i - 1], 'Anterior', 'suave')}
          ${vecino(ORDEN_ELENCO[i + 1], 'Siguiente', '')}
        </nav>
        <p><a href="${raiz}#elenco">Todo el elenco</a></p>
      </footer>
      </article>
    </main>
  </div>
`;
  s += pie();
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, 'index.html'), s);
  // El alma tal cual, con el nombre que espera Hermes: se puede copiar a ~/.hermes/SOUL.md.
  copyFileSync(rutaAlma(id), join(dir, 'SOUL.md'));
  return join(dir, 'index.html');
}

// ── La portada del sitio ─────────────────────────────────────────────────────
export function htmlInicio(todas) {
  const raiz = '';
  const grupo = join(ARTE, 'ilustraciones', 'las-chispas.png');
  const mGrupo = existsSync(grupo) ? paraWeb(grupo, join(SITIO, 'images', 'las-chispas.webp'), { ancho: 1600 }) : null;
  const primera = todas.find((x) => x.publicada);
  const promo = promoPublicada();
  const mPromo = promo ? paraWeb(promo.poster, join(SITIO, 'images', 'promo.webp'), { ancho: 1200 }) : null;
  let s = cabeza({ titulo: `Chispas · ${LEMA}`, descripcion: 'Isa, Ruby y Namú, con Cinco el chanchito y Patacón el perro, en Punta Candelilla, Caribe de Costa Rica. Historietas sobre tratos, ahorro y buenas ideas.', raiz, marcos: promo ? MARCO_VIDEO : '' });
  s += encabezado(raiz, 'inicio');
  s += `  <main class="inicio" id="inicio" tabindex="-1">
    <section class="heroe">
      <div>
        <h1>${LEMA}.</h1>
        <p>Isa, Ruby y Namú viven en Punta Candelilla, en el Caribe de Costa Rica, donde el mar y la selva comparten la misma calle. Con ellos andan Cinco, el chanchito, y Patacón, el perro. En cada historia se les ocurre algo: un trato, un ahorro, un negocio.</p>
${primera ? `        <p><a class="boton" href="historias/${primera.carpeta}/">Leer el n.º ${primera.g.numero}</a></p>\n` : ''}      </div>
${mGrupo ? `      <figure>${img('images/las-chispas.webp', 'Namú, Patacón, Isa, Cinco y Ruby en la playa al atardecer, junto a una panga turquesa varada.', mGrupo)}</figure>\n` : ''}    </section>
${promo ? `    <section class="promo" aria-labelledby="video">
      <h2 id="video">La serie en un minuto</h2>
      <div class="cine">
        <a class="video" href="${promo.enlace}" data-youtube="${promo.id}" data-titulo="Chispas: la serie en un minuto">${img('images/promo.webp', 'Ver el video: Isa, Ruby y Namú comparten un copo en un tronco, en la playa.', mPromo, ' loading="lazy"')}</a>
        <div>
          <p>Doce historietas para aprender a cooperar en paz: ponerse de acuerdo, cumplir la palabra, trabajar en equipo, ayudar cuando hace falta y competir sin pelear.</p>
          <p class="nota">Muy pronto, cada historieta será un video en nuestro canal de YouTube.</p>
          <p><a class="boton suave" href="${promo.enlace}">Verlo en YouTube</a></p>
        </div>
      </div>
    </section>
` : ''}    <section aria-labelledby="historias">
      <h2 id="historias">Historias</h2>
      <ol class="estante">
`;
  for (const x of todas) {
    const datos = `<div class="datos"><p class="numero">n.º ${x.g.numero}${x.publicada ? '' : ' · próximamente'}</p><h3>${esc(x.g.titulo)}</h3><p class="trata">${mayuscula(enLinea(x.g.trata))}</p></div>`;
    if (x.publicada) {
      const m = medidas(join(SITIO, 'historias', x.carpeta, 'img', 'portada.webp'));
      s += `        <li><a class="tomo" href="historias/${x.carpeta}/">${img(`historias/${x.carpeta}/img/portada.webp`, `Portada de «${x.g.titulo}»`, m, ' loading="lazy"')}${datos}</a></li>\n`;
    } else s += `        <li><div class="tomo pronto"><div class="hueco" aria-hidden="true">${x.g.numero}</div>${datos}</div></li>\n`;
  }
  s += `      </ol>
    </section>
    <section aria-labelledby="elenco">
      <h2 id="elenco">El elenco</h2>
      <p class="nota">Cada personaje tiene su página y su alma: quién es, cómo suena y qué no haría nunca.</p>
      <ul class="gente">
${ORDEN_ELENCO.map((id) => `        <li class="de-${id}"><a href="${carpetaPersonaje(id)}">${avatar(id) ? `<img class="avatar" src="${avatar(id)}" alt="" width="192" height="192" loading="lazy">` : ''}<div><b>${esc(ELENCO[id].nombre)}</b><span>${esc(ELENCO[id].lema || '')}</span></div></a></li>`).join('\n')}
      </ul>
    </section>
  </main>
`;
  s += pie();
  writeFileSync(join(SITIO, 'index.html'), s);
}

// ── Recursos fijos: estilos, guion, logotipos, icono ─────────────────────────
export function escribeRecursos() {
  mkdirSync(join(SITIO, 'assets'), { recursive: true });
  mkdirSync(join(SITIO, 'images'), { recursive: true });
  const lee = (f) => readFileSync(join(TALLER, 'sitio', f), 'utf8');
  const colores = Object.entries(ELENCO).filter(([, f]) => f.color).map(([id, f]) => `.de-${id} { --pj: ${f.color}; }`).join('\n');
  writeFileSync(join(SITIO, 'assets', 'chispas.css'), `${lee('luma.css')}\n${lee('chispas.css')}\n/* Un color por personaje (de elenco.mjs). */\n${colores}\n`);
  copyFileSync(join(TALLER, 'sitio', 'chispas.js'), join(SITIO, 'assets', 'chispas.js'));
  copyFileSync(join(TALLER, 'sitio', 'josoroma.svg'), join(SITIO, 'images', 'josoroma.svg'));
  const logo = join(ARTE, 'marca', 'chispas-logo-sin-lema.png');
  if (existsSync(logo)) {
    paraWeb(logo, join(SITIO, 'images', 'chispas-logo.webp'), { ancho: 400, calidad: 90 });
  }
  const L = new Lienzo('icono');
  writeFileSync(join(SITIO, 'images', 'favicon.svg'), L.svg(64, 64, `<rect width="64" height="64" rx="16" fill="#171717"/>${chispa(L, 32, 33, 22)}`));
  writeFileSync(join(SITIO, '.nojekyll'), '');
}

// Reescribe todo el sitio con lo que haya: recursos, cada historia publicada y la portada.
export function escribeSitio() {
  escribeRecursos();
  const todas = historias();
  const escritas = todas.filter((x) => x.publicada).map((x) => htmlHistoria(x, todas));
  const personajes = ORDEN_ELENCO.filter((id) => existsSync(rutaAlma(id))).map((id) => htmlPersonaje(id, todas));
  htmlInicio(todas);
  return { todas, escritas, personajes };
}
