// El video de una historia: un plan de tomas que parte de las ilustraciones ya publicadas, las filma con el
// modelo de video (ia/filma_openrouter.mjs) y las monta con ffmpeg en un solo MP4 con subtítulos en español.
// El plan vive junto al de ilustraciones, en chispas/arte/historias/NN-titulo/video.json. El guion no se toca:
// todo lo que se dice en el video se copia tal cual de él.
import { readFileSync, existsSync, writeFileSync, mkdirSync, mkdtempSync, rmSync, copyFileSync, readdirSync } from 'node:fs';
import { join, relative } from 'node:path';
import { tmpdir } from 'node:os';
import { execFileSync } from 'node:child_process';
import { RAIZ, leeGuion, listaHistorias } from './guion.mjs';
import { carpetaArte, carpetaDe, leePlan, rutaPlan } from './plan.mjs';
import { SITIO } from './sitio.mjs';
import { ELENCO } from '../elenco.mjs';
import { MOTES } from '../estilos.mjs';
import { RESOLUCIONES, PROPORCIONES, SEGUNDOS, estimaCosto, mide, filmaNube, recorteA } from '../ia/filma_openrouter.mjs';

// La promo no es de una sola historia: su plan y sus carteles viven en chispas/arte/promo/.
export const CARPETA_PROMO = join(RAIZ, 'arte', 'promo');
export const rutaVideo = (g) => (g.promo ? join(CARPETA_PROMO, 'video.json') : join(carpetaArte(g), 'video.json'));
// Los videos quedan junto al sitio, en docs/videos/NN-titulo/, pero git no los sube (.gitignore): pesan.
export const carpetaVideo = (g) => join(SITIO, 'videos', carpetaDe(g));
export const rutaToma = (g, id) => join(carpetaVideo(g), 'tomas', `${id}.mp4`);
export const rutaHoja = (g, id) => join(carpetaVideo(g), 'tomas', `${id}-hoja.jpg`);
const dos = (k) => String(k).padStart(2, '0');
const corta = (ruta) => relative(join(RAIZ, '..'), ruta);
const ENCUADRES = ['centro', 'arriba', 'abajo', 'izquierda', 'derecha'];
const CARTELES = ['portada-armada', 'final-armada'];

// Cómo suena cada quien, en inglés, para el modelo. La narradora lee las cartelas. Cinco y Patacón no hablan nunca.
export const VOCES = {
  NARRADORA: 'a warm, calm woman storyteller, off screen, as if reading a picture book aloud to children',
  ISA: "a bright, quick twelve-year-old girl's voice",
  RUBY: "a clear, confident twelve-year-old girl's voice",
  NAMU: "a calm, soft-spoken eleven-year-old boy's voice",
  LUCHO: "a cheerful, cocky twelve-year-old boy's voice",
  YANN: "a gentle man's voice, about forty years old, with a light French accent",
  ELENA: "a friendly woman's voice, about forty years old",
  MISS_HAZEL: "a warm elderly woman's voice with a Caribbean lilt",
  DON_SABINO: "a slow, kind elderly man's voice",
  DON_CHEPE: "a gruff but friendly old farmer's voice",
  TIO_GASTON: "a booming, cheerful man's voice, about forty-five years old, with a French accent",
  DONA_NATI: "a soft elderly woman's voice",
  TIO_WINSTON: "a deep, relaxed man's voice, about fifty-five years old, with a Caribbean lilt",
  MARITZA: "a brisk woman's voice, about forty years old",
  DON_TONO: "a jolly elderly man's voice",
};
const MUDOS = ['CINCO', 'PATACON'];

// El texto como se dice y se subtitula: sin los asteriscos de las cursivas del guion.
const limpia = (s) => String(s).replace(/\*/g, '').replace(/\s+/g, ' ').trim();
const palabras = (s) => limpia(s).split(' ').filter(Boolean).length;
// Solo la primera letra: lo que va entre comillas es del guion y no se toca.
const mayuscula = (s) => s.charAt(0).toUpperCase() + s.slice(1);
// A paso de cuento: unas 2,4 palabras por segundo, más un respiro al principio y al final.
export const sugiereSegundos = (dice) => Math.max(5, Math.min(SEGUNDOS[1], Math.ceil((dice || []).reduce((a, d) => a + palabras(d.texto), 0) / 2.4) + 2));

// Las medidas del video montado: el lado corto lo da la resolución; el largo, la proporción (siempre par).
export function medidasVideo(resolucion, proporcion) {
  const corto = { '480p': 480, '720p': 720, '1080p': 1080 }[resolucion];
  const [a, b] = proporcion.split(':').map(Number);
  const par = (n) => Math.round(n / 2) * 2;
  return a >= b ? [par((corto * a) / b), corto] : [corto, par((corto * b) / a)];
}

// La imagen de un ancla («p3.v5», «portada», «final») o de un cartel («portada-armada», «final-armada»).
// En la promo las anclas llevan el número de la historia («4/p7.v4», «1/final-armada») y hay carteles propios.
const esImagenDeCartel = (plan, en) => (plan.carteles ? en in plan.carteles : CARTELES.includes(en));
function imagenDe(g, plan, en) {
  if (plan.carteles) return plan.carteles[en] || plan.ilustraciones.find((i) => i.en === en)?.ruta || null;
  if (CARTELES.includes(en)) return join(carpetaArte(g), `${en}.png`);
  return plan.ilustraciones.find((i) => i.en === en)?.ruta || null;
}

// El guion y el plan «de mentira» de la promo: todo lo que dicen los doce guiones y todas las ilustraciones
// publicadas, más las tomas ya filmadas de cada historia («1/t05»), que la promo puede reutilizar sin pagar.
export function contextoPromo() {
  const g = { numero: 'promo', promo: true, titulo: 'Promo', archivo: 'promo.md', paginas: [] };
  const plan = { ilustraciones: [], carteles: {}, tomas: {} };
  for (const archivo of listaHistorias()) {
    const h = leeGuion(archivo);
    g.paginas.push(...h.paginas);
    if (!existsSync(rutaPlan(h))) continue;
    for (const i of leePlan(h).ilustraciones) plan.ilustraciones.push({ ...i, en: `${h.numero}/${i.en}` });
    for (const c of CARTELES) plan.carteles[`${h.numero}/${c}`] = join(carpetaArte(h), `${c}.png`);
    const tomas = join(carpetaVideo(h), 'tomas');
    if (existsSync(tomas)) for (const f of readdirSync(tomas)) { const m = f.match(/^([a-z0-9][a-z0-9-]*)\.mp4$/); if (m && !m[1].includes('-anterior')) plan.tomas[`${h.numero}/${m[1]}`] = join(tomas, f); }
  }
  if (existsSync(CARPETA_PROMO)) for (const f of readdirSync(CARPETA_PROMO)) if (f.endsWith('.png')) plan.carteles[f.replace(/\.png$/, '')] = join(CARPETA_PROMO, f);
  return { g, plan };
}
// La toma de la que sale el primer cuadro: una que «sigue» a otra hereda la ilustración de la primera de la cadena.
function raiz(v, t, vistos = new Set()) {
  if (!t?.sigue || vistos.has(t.id)) return t;
  vistos.add(t.id);
  return raiz(v, v.tomas.find((x) => x.id === t.sigue), vistos);
}
const esCartel = (t) => t.tipo === 'cartel';
// Una toma ya filmada en otro video, que se reutiliza tal cual (o un pedazo: «corte»). No se paga otra vez.
const esClip = (t) => t.tipo === 'clip';
export const seFilma = (t) => !esCartel(t) && !esClip(t);
const rutaClip = (plan, t) => plan.tomas?.[t.clip] || null;
// Quiénes salen en una toma: los de la ilustración de la que parte, o los de sus referencias.
function elencoDe(plan, v, t) {
  const r = raiz(v, t);
  if (r?.desde) return plan.ilustraciones.find((i) => i.en === r.desde)?.personajes || [];
  return r?.referencias || [];
}

export function leeVideo(g) {
  const ruta = rutaVideo(g);
  if (!existsSync(ruta)) throw new Error(g.promo ? `La promo no tiene plan de tomas (${corta(ruta)}): se escribe a mano; vea la skill chispas-video.` : `La historia ${g.numero} no tiene plan de tomas (${corta(ruta)}). Créelo con «video ${g.numero} --plan».`);
  let v;
  try { v = JSON.parse(readFileSync(ruta, 'utf8')); } catch (e) { throw new Error(`El plan de tomas de ${g.promo ? 'la promo' : `la historia ${g.numero}`} no es JSON válido: ${e.message}`); }
  v.resolucion = v.resolucion || '720p';
  v.proporcion = v.proporcion || '4:3';
  v.audio = v.audio !== false;
  v.tomas = (v.tomas || []).map((t) => ({ ...t, dice: t.dice || [] }));
  return v;
}

// Esqueleto del plan de tomas: el cartel de la portada, una toma por ilustración (con lo que se dice en su viñeta,
// copiado del guion), la imagen final y el cartel de cierre. Faltan los movimientos, que se escriben a mano.
export function nuevoVideo(g, plan) {
  const ruta = rutaVideo(g);
  if (existsSync(ruta)) throw new Error(`Ya existe ${corta(ruta)}.`);
  const tomas = [{ id: 't01', tipo: 'cartel', imagen: 'portada-armada', segundos: 4 }];
  const siguiente = () => `t${dos(tomas.length + 1)}`;
  for (const i of plan.ilustraciones.filter((x) => x.tipo === 'vineta')) {
    const vineta = g.paginas.find((p) => p.numero === i.pagina)?.vinetas.find((x) => x.numero === i.vineta);
    const dice = (vineta?.lineas || []).flatMap((l) => {
      if (l.tipo === 'cartela') return [{ quien: 'NARRADORA', texto: limpia(l.texto) }];
      if (l.tipo === 'dialogo' && !l.quien.some((q) => MUDOS.includes(q))) return [{ quien: l.quien[0], texto: limpia(l.texto), ...(ELENCO[l.quien[0]] ? {} : { voz: '' }) }];
      return [];
    });
    tomas.push({ id: siguiente(), desde: i.en, segundos: sugiereSegundos(dice), movimiento: '', sonido: '', dice });
  }
  tomas.push({ id: siguiente(), desde: 'final', segundos: 6, movimiento: '', sonido: '', dice: [] });
  tomas.push({ id: siguiente(), tipo: 'cartel', imagen: 'final-armada', segundos: 5 });
  const v = {
    historia: g.numero,
    _nota: 'Plan de tomas del video. «movimiento», «camara» y «sonido» van en inglés; «dice» se copia tal cual del guion. Ver la skill chispas-video.',
    resolucion: '720p', proporcion: '4:3', audio: true, tomas,
  };
  writeFileSync(ruta, JSON.stringify(v, null, 2) + '\n');
  return ruta;
}

// Todo lo que el guion dice (cartelas, diálogos y título), para comprobar que el video no inventa texto.
function dichos(g) {
  const lista = [];
  for (const p of g.paginas) for (const x of p.vinetas) {
    for (const c of x.cartelas) lista.push(limpia(c));
    for (const d of x.dialogos) lista.push(limpia(d.texto));
    if (x.titulo) lista.push(limpia(x.titulo));
  }
  return lista;
}

// «{ISA} lifts the coin» → «The ponytail girl lifts the coin».
function nombra(texto) {
  const frase = texto.replace(/\{([A-ZÑ_]+)\}/g, (_, id) => {
    if (!MOTES[id]) throw new Error(`«{${id}}» no es un ID del elenco.`);
    return MOTES[id];
  });
  return frase.replace(/(^|[.!?]\s+)([a-z])/g, (_, antes, letra) => antes + letra.toUpperCase());
}

// Devuelve [{ nivel: 'error' | 'aviso', msg }].
const YOUTUBE = /^https:\/\/www\.youtube\.com\/watch\?v=[\w-]{11}$/;
export function validaVideo(g, plan, v) {
  const r = [];
  const error = (msg) => r.push({ nivel: 'error', msg });
  const aviso = (msg) => r.push({ nivel: 'aviso', msg });
  if (!RESOLUCIONES.includes(v.resolucion)) error(`«resolucion» debe ser una de ${RESOLUCIONES.join(', ')} (es «${v.resolucion}»).`);
  if (!PROPORCIONES.includes(v.proporcion)) error(`«proporcion» debe ser una de ${PROPORCIONES.join(', ')} (es «${v.proporcion}»).`);
  if (!v.tomas.length) error('El plan no tiene tomas.');
  // Dónde quedó publicado el video y de qué ilustración sale su póster (hoy los usa la promo: README y portada del sitio).
  if (v.youtube !== undefined && !YOUTUBE.test(String(v.youtube))) error('«youtube» es la dirección del video ya subido, así: https://www.youtube.com/watch?v=XXXXXXXXXXX.');
  if (v.poster !== undefined && !plan.ilustraciones.some((i) => i.en === v.poster)) error(`«poster»: «${v.poster}» no es una ilustración del plan${g.promo ? ' de ninguna historia publicada (se escribe «2/p6.v5»)' : ''}.`);
  const guion = dichos(g);
  const vistos = new Set();
  // Lo que se dice: quién puede hablar, con qué voz, y que el texto esté en el guion tal cual.
  // En la promo, la narradora dice el texto de la promo (no sale de ningún guion); los personajes, solo lo suyo.
  const revisaDice = (t, donde) => {
    if (!Array.isArray(t.dice)) { error(`${donde}: «dice» es una lista de { quien, texto }.`); return false; }
    for (const d of t.dice) {
      if (!d.quien || !d.texto) { error(`${donde}: cada línea de «dice» lleva «quien» y «texto».`); continue; }
      if (MUDOS.includes(d.quien)) error(`${donde}: ${d.quien} no habla nunca.`);
      else if (d.quien !== 'NARRADORA' && !ELENCO[d.quien] && !d.voz) error(`${donde}: «${d.quien}» no es del elenco: descríbale la voz en «voz», en inglés.`);
      else if ((d.quien === 'NARRADORA' || ELENCO[d.quien]) && !VOCES[d.quien] && !d.voz) error(`${donde}: ${d.quien} no tiene voz en VOCES (lib/video.mjs).`);
      const texto = limpia(d.texto);
      if (g.promo && d.quien === 'NARRADORA') continue;
      if (!guion.some((linea) => linea.includes(texto))) error(`${donde}: «${texto.slice(0, 60)}${texto.length > 60 ? '…' : ''}» no está en ${g.promo ? 'ningún guion' : 'el guion'}. ${g.promo ? 'En la promo, los personajes dicen solo lo que ya dijeron en una historia' : 'El video dice solo lo que el guion dice'}, copiado tal cual.`);
    }
    return true;
  };
  for (const t of v.tomas) {
    const donde = `Toma «${t.id}»`;
    if (!/^[a-z0-9][a-z0-9-]*$/.test(t.id || '')) { error(`${donde}: el «id» va en minúsculas, sin espacios (t01, t02…).`); continue; }
    if (vistos.has(t.id)) error(`${donde} está dos veces.`);
    if (esCartel(t)) {
      vistos.add(t.id);
      const img = imagenDe(g, plan, t.imagen);
      if (!img) error(`${donde}: «imagen» debe ser ${CARTELES.join(', ')} o un ancla del plan de ilustraciones.`);
      else if (!existsSync(img)) error(`${donde}: falta ${corta(img)}; publique la historia primero.`);
      if (!(t.segundos >= 1 && t.segundos <= 20)) error(`${donde}: un cartel dura de 1 a 20 segundos.`);
      continue;
    }
    if (esClip(t)) {
      vistos.add(t.id);
      if (!rutaClip(plan, t)) error(`${donde}: «clip» debe nombrar una toma ya filmada de una historia, como «1/t05». Hay: ${Object.keys(plan.tomas || {}).join(', ') || 'ninguna'}.`);
      if (t.corte !== undefined && !(Array.isArray(t.corte) && t.corte.length === 2 && t.corte[0] >= 0 && t.corte[1] > t.corte[0])) error(`${donde}: «corte» es [desde, hasta], en segundos.`);
      revisaDice(t, donde);
      continue;
    }
    const origenes = ['desde', 'sigue', 'referencias'].filter((k) => t[k] !== undefined);
    if (origenes.length > 1) error(`${donde}: lleva «${origenes.join('» y «')}»; una toma parte de una sola cosa.`);
    if (t.desde !== undefined) {
      const img = imagenDe(g, plan, t.desde);
      if (!img || esImagenDeCartel(plan, t.desde)) error(`${donde}: «desde» debe ser un ancla del plan de ilustraciones (${g.promo ? 'con el número de la historia delante, como «4/p7.v4»' : plan.ilustraciones.map((i) => i.en).join(', ')}).`);
      else if (!existsSync(img)) error(`${donde}: la ilustración «${t.desde}» no está pintada.`);
    } else if (t.sigue !== undefined) {
      const antes = v.tomas.find((x) => x.id === t.sigue);
      if (!antes || !seFilma(antes) || !vistos.has(t.sigue)) error(`${donde}: «sigue» debe nombrar una toma filmada que esté antes en el plan.`);
    } else if (t.referencias !== undefined) {
      if (!Array.isArray(t.referencias) || !t.referencias.length) error(`${donde}: «referencias» es una lista de IDs del elenco.`);
      else for (const id of t.referencias) {
        if (!ELENCO[id]) error(`${donde}: «${id}» no es un ID del elenco.`);
        else if (!existsSync(join(RAIZ, 'arte', 'ilustraciones', `${id}.png`))) error(`${donde}: ${id} no tiene retrato canónico en arte/ilustraciones.`);
      }
      aviso(`${donde}: sin ilustración de partida el modelo compone la escena a su manera; revise más de cerca que los personajes sean ellos.`);
    } else aviso(`${donde}: no parte de ninguna ilustración ni referencia (texto a video): el modelo inventa a los personajes.`);
    vistos.add(t.id);
    if (t.hasta !== undefined) {
      const img = imagenDe(g, plan, t.hasta);
      if (!img || esImagenDeCartel(plan, t.hasta)) error(`${donde}: «hasta» debe ser un ancla del plan de ilustraciones.`);
      else if (!existsSync(img)) error(`${donde}: la ilustración «${t.hasta}» no está pintada.`);
      if (t.referencias !== undefined) error(`${donde}: «hasta» va con «desde» o con «sigue», no con «referencias».`);
    }
    if (!Number.isInteger(t.segundos) || t.segundos < SEGUNDOS[0] || t.segundos > SEGUNDOS[1]) error(`${donde}: «segundos» es un entero de ${SEGUNDOS[0]} a ${SEGUNDOS[1]}.`);
    for (const k of ['encuadre', 'encuadreFinal']) if (t[k] !== undefined && !ENCUADRES.includes(t[k])) error(`${donde}: «${k}» debe ser ${ENCUADRES.join(', ')}.`);
    if (!t.movimiento) error(`${donde}: falta «movimiento» (en inglés): qué se mueve y cómo.`);
    else {
      try { nombra(t.movimiento); } catch (e) { error(`${donde}: ${e.message}`); }
      const presentes = elencoDe(plan, v, t);
      for (const [, id] of t.movimiento.matchAll(/\{([A-ZÑ_]+)\}/g)) if (MOTES[id] && presentes.length && !presentes.includes(id)) aviso(`${donde}: el movimiento nombra a {${id}}, que no está en la ilustración de partida (${presentes.join(', ')}).`);
      if (/[áéíóúñ¿¡]/i.test(t.movimiento)) aviso(`${donde}: el movimiento parece estar en español; el modelo lo entiende mejor en inglés.`);
    }
    if (t.sonido && /[áéíóúñ¿¡]/i.test(t.sonido)) aviso(`${donde}: el sonido parece estar en español; va en inglés.`);
    if (!revisaDice(t, donde)) continue;
    const enCuadro = elencoDe(plan, v, t);
    for (const quien of new Set(t.dice.map((d) => d.quien))) if (ELENCO[quien] && enCuadro.length && !enCuadro.includes(quien)) aviso(`${donde}: ${quien} habla pero no sale en la ilustración de partida (${enCuadro.join(', ')}): su voz quedaría fuera de cuadro, o el modelo lo metería a la fuerza.`);
    const n = t.dice.reduce((a, d) => a + palabras(d.texto || ''), 0);
    if (Number.isInteger(t.segundos) && n / t.segundos > 2.8) aviso(`${donde}: ${n} palabras en ${t.segundos} s no caben a paso de cuento; suba los segundos (sugerido: ${sugiereSegundos(t.dice)}) o reparta el texto en otra toma.`);
  }
  if (v.tomas.length && !v.tomas.some(seFilma)) aviso('El plan no tiene tomas nuevas: no hay nada que filmar.');
  return r;
}

// Cuánto dura y cuánto costaría: por toma y en total. Lo ya filmado no se vuelve a cobrar.
export function presupuesto(g, v, plan = null) {
  const duraClip = (t) => { const c = plan && rutaClip(plan, t); return c && existsSync(c) ? mide(c).segundos : 0; };
  const filas = v.tomas.map((t) => {
    // gratis: un cartel (imagen quieta) o una toma ya filmada en otro video.
    const gratis = esCartel(t) ? 'cartel' : esClip(t) ? 'toma ya filmada' : '';
    const hecha = !gratis && existsSync(rutaToma(g, t.id));
    const segundos = esClip(t) ? (t.corte ? t.corte[1] - t.corte[0] : duraClip(t)) : t.segundos || 0;
    return { id: t.id, de: esCartel(t) ? `cartel ${t.imagen}` : esClip(t) ? `clip ${t.clip}` : t.desde || (t.sigue ? `sigue a ${t.sigue}` : t.referencias ? `refs ${t.referencias.join('+')}` : 'texto'), segundos, cartel: !!gratis, gratis, hecha, costo: gratis ? 0 : estimaCosto(t.segundos || 0, v.resolucion) };
  });
  const suma = (f, k) => filas.filter(f).reduce((a, x) => a + x[k], 0);
  return { filas, segundos: suma(() => true, 'segundos'), total: suma((x) => !x.cartel, 'costo'), falta: suma((x) => !x.cartel && !x.hecha, 'costo'), porFilmar: filas.filter((x) => !x.cartel && !x.hecha).length, filmadas: filas.filter((x) => x.hecha).length };
}

const ABRE = 'A hand-painted watercolor picture-book illustration comes gently to life. For the whole clip the picture keeps exactly the look of its first frame: soft watercolor washes and fine ink outlines on textured paper, the same characters with the same faces, hair, clothes and colors, the same place and the same light. It stays a flat, hand-painted 2D illustration from the first frame to the last. Everybody who is in the first frame stays in the picture, and nobody new comes in. The picture carries no written words.';
const ABRE_SIN_CUADRO = 'A hand-painted watercolor picture-book illustration in gentle motion: soft watercolor washes and fine ink outlines on textured paper, warm Caribbean light. It is a flat, hand-painted 2D illustration from the first frame to the last, and the characters look exactly like their reference images. The picture carries no written words.';
const CAMARA = 'The camera holds still, like a page of a picture book. One continuous shot, without cuts.';

// El prompt de una toma filmada, en inglés; lo que se dice va entre comillas, en español, tal cual.
export function promptToma(plan, v, t) {
  const partes = [raiz(v, t)?.referencias || (!t.desde && !t.sigue) ? ABRE_SIN_CUADRO : ABRE];
  if (t.hasta) partes.push('The clip ends on the composition of its last frame.');
  partes.push(`What happens: ${nombra(t.movimiento)}`.replace(/\.?$/, '.'));
  partes.push(t.camara ? `Camera: ${t.camara}`.replace(/\.?$/, '.') : CAMARA);
  if (v.audio) {
    const presentes = elencoDe(plan, v, t);
    if (t.dice.length) {
      // A cada quien se le describe la voz la primera vez que habla; después basta con nombrarlo.
      const oidos = new Set();
      const lineas = t.dice.map((d) => {
        const voz = d.voz || VOCES[d.quien];
        const texto = limpia(d.texto).replace(/"/g, "'");
        const primera = !oidos.has(d.quien);
        oidos.add(d.quien);
        if (d.quien === 'NARRADORA') return primera ? `a narrator (${voz}) says: "${texto}"` : `the narrator says: "${texto}"`;
        return `${MOTES[d.quien] || (primera ? 'one more voice' : 'that same voice')} says${primera ? `, in ${voz}` : ''}: "${texto}"`;
      });
      partes.push(`Voices: everybody speaks Spanish with a Costa Rican accent, clearly and without hurry, and each line is said once, in this order, exactly as written. ${mayuscula(lineas.join('; then '))} Nobody says anything else.`);
      // Si solo habla la narradora, que a nadie se le mueva la boca con su voz.
      if (t.dice.every((d) => d.quien === 'NARRADORA')) partes.push('The narrator is a voice-over: nobody in the picture speaks, and their mouths do not move with her words.');
    } else partes.push('Nobody speaks in this clip.');
    const animales = MUDOS.filter((id) => presentes.includes(id)).map((id) => MOTES[id]);
    if (animales.length) partes.push(mayuscula(`${animales.join(' and ')} ${animales.length > 1 ? 'never talk: they make' : 'never talks: it makes'} only small animal sounds.`));
    partes.push(`Sound: ${t.sonido || 'the quiet natural sounds of the place'}`.replace(/\.?$/, '.') + ' No background music.');
  }
  return partes.join(' ');
}

const ffmpeg = (args) => execFileSync('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-y', ...args], { stdio: ['ignore', 'ignore', 'pipe'] });

// El último cuadro de una toma, para que la siguiente arranque donde esa terminó.
function ultimoCuadro(clip, salida) {
  ffmpeg(['-sseof', '-0.1', '-i', clip, '-frames:v', '1', '-update', '1', salida]);
  return salida;
}

// Los trabajos para el modelo, en el orden del plan. solo: lista de ids; rehacer: filma aunque exista.
function trabajoDe(g, plan, v, t, rehacer) {
  const base = { id: t.id, prompt: promptToma(plan, v, t), segundos: t.segundos, resolucion: v.resolucion, proporcion: v.proporcion, audio: v.audio, semilla: t.semilla, encuadre: t.encuadre || 'centro', encuadreFinal: t.encuadreFinal, salida: rutaToma(g, t.id), rehacer };
  if (t.desde) base.primerCuadro = imagenDe(g, plan, t.desde);
  if (t.sigue) {
    const antes = rutaToma(g, t.sigue);
    if (!existsSync(antes)) throw new Error(`La toma ${t.id} sigue a ${t.sigue}, que todavía no está filmada.`);
    base.primerCuadro = ultimoCuadro(antes, join(carpetaVideo(g), 'tomas', `${t.sigue}-ultimo.png`));
  }
  if (t.hasta) base.ultimoCuadro = imagenDe(g, plan, t.hasta);
  if (t.referencias) base.referencias = t.referencias.map((id) => join(RAIZ, 'arte', 'ilustraciones', `${id}.png`));
  return base;
}

// Seis cuadros de una toma en una sola imagen (del primero al último), para mirarla sin reproducirla.
export function hoja(clip, salida) {
  const { segundos } = mide(clip);
  const tmp = mkdtempSync(join(tmpdir(), 'chispas-hoja-'));
  try {
    const cuadros = [0, 0.2, 0.4, 0.6, 0.8].map((f, i) => { const s = join(tmp, `${i}.png`); ffmpeg(['-ss', (segundos * f).toFixed(2), '-i', clip, '-frames:v', '1', '-update', '1', s]); return s; });
    cuadros.push(ultimoCuadro(clip, join(tmp, '5.png')));
    execFileSync('magick', ['montage', ...cuadros, '-tile', '3x2', '-geometry', '560x+6+6', '-background', '#1b1b1f', '-quality', '88', salida]);
  } finally { rmSync(tmp, { recursive: true, force: true }); }
  return salida;
}

// Filma lo que falte (o lo que diga «solo»), una toma por vez y sin pasar del tope. Deja la hoja de cada toma nueva.
export async function filma(g, plan, v, o = {}) {
  const { solo = null, rehacer = false, tope } = o;
  const pendientes = v.tomas.filter((t) => seFilma(t) && (!solo || solo.includes(t.id)));
  const resumen = { filmadas: [], gasto: 0, fallas: [], detenida: '' };
  for (const t of pendientes) {
    if (existsSync(rutaToma(g, t.id)) && !rehacer) continue;
    // El tope se mira antes de cada toma, con lo que de verdad se lleva gastado.
    const estimado = estimaCosto(t.segundos, v.resolucion);
    if (resumen.gasto + estimado > tope + 1e-9) { resumen.detenida = `Tope alcanzado en ${t.id}: van US$ ${resumen.gasto.toFixed(2)} y esa toma costaría cerca de US$ ${estimado.toFixed(2)}; el tope aprobado es US$ ${tope.toFixed(2)}.`; break; }
    let trabajo;
    try { trabajo = trabajoDe(g, plan, v, t, rehacer); } catch (e) { resumen.fallas.push({ id: t.id, error: e.message }); console.log(`FALLO ${t.id}: ${e.message}`); continue; }
    // Una toma que se rehace no borra la que había: antes de filmar se copia aparte, con su hoja
    // (tNN-anterior.mp4, tNN-anterior-2.mp4…), por si la nueva sale peor. Si no se filma nada, la copia sobra.
    let guardada = null;
    if (existsSync(rutaToma(g, t.id))) {
      for (let k = 1; !guardada; k++) { const n = `${t.id}-anterior${k > 1 ? `-${k}` : ''}`; if (!existsSync(rutaToma(g, n))) guardada = n; }
      copyFileSync(rutaToma(g, t.id), rutaToma(g, guardada));
      if (existsSync(rutaHoja(g, t.id))) copyFileSync(rutaHoja(g, t.id), rutaHoja(g, guardada));
    }
    const suelta = () => { if (guardada) { rmSync(rutaToma(g, guardada), { force: true }); rmSync(rutaHoja(g, guardada), { force: true }); } };
    let r;
    // Lo grave (llave, crédito, un pedido del que no se sabe si llegó) detiene la filmación, pero no el informe.
    try { r = await filmaNube([trabajo], { tope: tope - resumen.gasto }); } catch (e) { suelta(); resumen.detenida = `Se detuvo en ${t.id}: ${e.message}`; break; }
    resumen.gasto += r.gasto;
    resumen.fallas.push(...r.fallas);
    if (!r.filmadas.length) suelta();
    for (const clip of r.filmadas) { resumen.filmadas.push(t.id); hoja(clip, rutaHoja(g, t.id)); }
  }
  return resumen;
}

const marca = (s) => { const ms = Math.round(s * 1000); const p = (n, k = 2) => String(n).padStart(k, '0'); return `${p(Math.floor(ms / 3600000))}:${p(Math.floor(ms / 60000) % 60)}:${p(Math.floor(ms / 1000) % 60)},${p(ms % 1000, 3)}`; };

// Monta el video: cada cartel como imagen quieta con fundido, cada toma filmada llevada a las mismas medidas,
// todo pegado en orden y con los subtítulos del plan como pista de texto (y como .srt y .vtt aparte).
// animatica: en vez de las tomas filmadas usa su ilustración quieta; sirve para ver ritmo y textos sin gastar.
// parcial: monta con las tomas que haya y deja fuera las que falten.
export function monta(g, plan, v, o = {}) {
  const { animatica = false, parcial = false } = o;
  let [W, H] = medidasVideo(v.resolucion, v.proporcion);
  // Con tomas filmadas, el montaje toma las medidas de la primera: el modelo decide los píxeles exactos de «720p 4:3»
  // y así ninguna toma se achica ni se agranda.
  // Dónde está el video de una toma: el de una reutilizada, en la historia de la que viene; el de una propia, en sus tomas.
  const videoDe = (t) => (esClip(t) ? rutaClip(plan, t) : rutaToma(g, t.id));
  const hayVideo = (t) => !esCartel(t) && (esClip(t) || !animatica) && !!videoDe(t) && existsSync(videoDe(t));
  const primera = v.tomas.find(hayVideo);
  if (primera) { const m = mide(videoDe(primera)); if (m.ancho > 1 && m.alto > 1) [W, H] = [m.ancho - (m.ancho % 2), m.alto - (m.alto % 2)]; }
  const faltan = animatica ? [] : v.tomas.filter((t) => seFilma(t) && !existsSync(rutaToma(g, t.id))).map((t) => t.id);
  if (faltan.length && !parcial) throw new Error(`Faltan tomas por filmar: ${faltan.join(', ')}. Fílmelas, o monte lo que hay con «--parcial», o vea el borrador con «--animatica».`);
  const carpeta = carpetaVideo(g);
  mkdirSync(carpeta, { recursive: true });
  const tmp = mkdtempSync(join(tmpdir(), 'chispas-montaje-'));
  const codifica = ['-c:v', 'libx264', '-preset', 'medium', '-crf', '18', '-r', '24', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '160k', '-ar', '48000', '-ac', '2'];
  const silencio = (s) => ['-f', 'lavfi', '-t', String(s), '-i', 'anullsrc=r=48000:cl=stereo'];
  try {
    const partes = [];
    const subtitulos = [];
    let reloj = 0;
    for (const t of v.tomas) {
      const salida = join(tmp, `${t.id}.mp4`);
      const quieta = esCartel(t) ? imagenDe(g, plan, t.imagen) : animatica && !esClip(t) ? (raiz(v, t)?.desde ? imagenDe(g, plan, raiz(v, t).desde) : null) : null;
      if (esCartel(t) || (animatica && !esClip(t))) {
        if (!quieta) continue;   // en la animática, una toma sin ilustración de partida no tiene qué mostrar
        const s = t.segundos;
        // El cartel entra entero, sobre su propia imagen desenfocada; la ilustración de una toma, recortada como se va a filmar.
        const filtro = esCartel(t)
          ? `[0:v]scale=${W}:${H}:force_original_aspect_ratio=increase,crop=${W}:${H},gblur=sigma=24,lutyuv=y=val*0.7[f];[0:v]scale=${W}:${H}:force_original_aspect_ratio=decrease[c];[f][c]overlay=(W-w)/2:(H-h)/2,fade=t=in:st=0:d=0.4,fade=t=out:st=${(s - 0.4).toFixed(2)}:d=0.4[v]`
          : `[0:v]scale=${W}:${H}:force_original_aspect_ratio=increase,crop=${W}:${H}:${{ izquierda: '0', derecha: 'iw-ow' }[t.encuadre] || '(iw-ow)/2'}:${{ arriba: '0', abajo: 'ih-oh' }[t.encuadre] || '(ih-oh)/2'}[v]`;
        ffmpeg(['-loop', '1', '-framerate', '24', '-t', String(s), '-i', quieta, ...silencio(s), '-filter_complex', filtro, '-map', '[v]', '-map', '1:a', ...codifica, '-shortest', salida]);
      } else {
        const clip = videoDe(t);
        if (!clip || !existsSync(clip)) continue;
        const m = mide(clip);
        // De una toma reutilizada se puede tomar solo un pedazo («corte»: [desde, hasta], en segundos).
        const pedazo = esClip(t) && t.corte ? ['-ss', String(t.corte[0]), '-to', String(t.corte[1])] : [];
        const video = `scale=${W}:${H}:force_original_aspect_ratio=increase,crop=${W}:${H},fps=24`;
        if (m.sonido) ffmpeg([...pedazo, '-i', clip, '-vf', video, '-map', '0:v:0', '-map', '0:a:0', ...codifica, salida]);
        else ffmpeg([...pedazo, '-i', clip, ...silencio(m.segundos), '-vf', video, '-map', '0:v:0', '-map', '1:a', ...codifica, '-shortest', salida]);
      }
      const dura = mide(salida).segundos;
      // Los subtítulos de la toma se reparten por su duración, según cuántas palabras tiene cada línea.
      // (Dos palabras de más por línea: hasta un «¡Chispa!» necesita su segundo para leerse.)
      const peso = (d) => palabras(d.texto) + 2;
      const total = (t.dice || []).reduce((a, d) => a + peso(d), 0);
      let desde = reloj + Math.min(0.4, dura * 0.05);
      const util = dura - Math.min(0.8, dura * 0.1);
      for (const d of t.dice || []) {
        const largo = util * (peso(d) / total);
        const texto = limpia(d.texto);
        subtitulos.push({ a: desde, b: desde + largo - 0.05, texto: d.quien === 'NARRADORA' ? texto : `${ELENCO[d.quien]?.nombre || d.quien}: ${texto}`, cursiva: d.quien === 'NARRADORA' });
        desde += largo;
      }
      reloj += dura;
      partes.push(salida);
    }
    if (!partes.length) throw new Error('No hay nada que montar.');
    const nombre = `${carpetaDe(g)}${animatica ? '-animatica' : faltan.length ? '-parcial' : ''}`;
    const srt = join(carpeta, `${nombre}.srt`);
    writeFileSync(srt, subtitulos.map((x, i) => `${i + 1}\n${marca(x.a)} --> ${marca(x.b)}\n${x.cursiva ? `<i>${x.texto}</i>` : x.texto}\n`).join('\n'));
    writeFileSync(join(carpeta, `${nombre}.vtt`), `WEBVTT\n\n${subtitulos.map((x) => `${marca(x.a).replace(',', '.')} --> ${marca(x.b).replace(',', '.')}\n${x.cursiva ? `<i>${x.texto}</i>` : x.texto}\n`).join('\n')}`);
    const lista = join(tmp, 'lista.txt');
    writeFileSync(lista, partes.map((p) => `file '${p.replace(/'/g, "'\\''")}'`).join('\n') + '\n');
    const salida = join(carpeta, `${nombre}.mp4`);
    const conTexto = subtitulos.length > 0;
    ffmpeg(['-f', 'concat', '-safe', '0', '-i', lista, ...(conTexto ? ['-i', srt] : []), '-map', '0:v', '-map', '0:a', ...(conTexto ? ['-map', '1:0', '-c:s', 'mov_text', '-metadata:s:s:0', 'language=spa'] : []), '-c:v', 'copy', '-c:a', 'copy', '-movflags', '+faststart', salida]);
    return { salida, srt, segundos: reloj, tomas: partes.length, faltan, medidas: `${W}x${H}` };
  } finally { rmSync(tmp, { recursive: true, force: true }); }
}

// Para la animática y para revisar el encuadre: qué parte de la ilustración entra en el video.
export function recorteDe(g, plan, v, t) {
  const img = raiz(v, t)?.desde ? imagenDe(g, plan, raiz(v, t).desde) : null;
  if (!img || !existsSync(img)) return null;
  const [ancho, alto] = execFileSync('magick', ['identify', '-format', '%w %h', img]).toString().trim().split(' ').map(Number);
  const [w, h] = recorteA(ancho, alto, v.proporcion);
  return { ancho, alto, w, h, pierde: ancho - w ? `${ancho - w} px de ancho` : alto - h ? `${alto - h} px de alto` : 'nada' };
}
