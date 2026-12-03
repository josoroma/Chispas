// Filma tomas de video con un modelo de la nube, por la API de video de OpenRouter (POST /api/v1/videos).
// Por defecto, Seedance 2.5 de ByteDance (bytedance/seedance-2.5-20260807).
//
// La API es asíncrona: se manda el pedido, devuelve un trabajo, se sondea su «polling_url» hasta que termine
// y se baja el MP4. Cada toma se cobra por segundo de video, así que aquí nada se repite solo: un pedido que
// el servicio rechaza o un trabajo que falla se apunta y se deja, y «tope» corta la filmación antes de pasarse.
//
// La llave (OPENROUTER_API_KEY) se lee del entorno o de .env, en la raíz del repositorio, y solo vive en
// memoria: no se imprime, no se registra y no se escribe en ningún archivo. Solo viaja al origen de OpenRouter.
// A OpenRouter se le mandan el prompt y los cuadros o las referencias (como datos, no como enlaces al sitio);
// ningún encabezado dice quién filma ni para qué proyecto.
import { readFileSync, writeFileSync, existsSync, mkdirSync, appendFileSync, mkdtempSync, rmSync } from 'node:fs';
import { join, dirname, relative } from 'node:path';
import { tmpdir } from 'node:os';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const TALLER = join(dirname(fileURLToPath(import.meta.url)), '..');
const REPO = join(TALLER, '..', '..');
const ORIGEN = 'https://openrouter.ai';
const URL_VIDEOS = `${ORIGEN}/api/v1/videos`;

export const MODELO_VIDEO = process.env.CHISPAS_MODELO_VIDEO || 'bytedance/seedance-2.5-20260807';
// Una línea por toma pedida: modelo, prompt, cuadros, duración y lo que la API dijo que costó (o el error).
export const REGISTRO_VIDEO = join(TALLER, '..', 'arte', 'registro-video.jsonl');

// Lo que acepta Seedance 2.x según el catálogo de OpenRouter (GET /api/v1/videos/models, 2026-12-03). Para la 2.5
// el catálogo todavía no declara listas: si la API rechaza un valor, su error 400 dice cuáles acepta.
// Comprobado con tomas de verdad: 720p, 4:3, 7 s, con sonido y con primer cuadro.
export const RESOLUCIONES = ['480p', '720p', '1080p'];
export const PROPORCIONES = ['16:9', '4:3', '1:1', '3:4', '9:16', '21:9', '9:21'];
export const SEGUNDOS = [4, 15];   // mínimo y máximo por toma
// US$ por segundo de video, calculado del precio por ficha de Seedance 2.5 (10,70 US$ por millón; 11,70 a 1080p):
// fichas = ancho × alto × cuadros / 1024, a 24 cuadros por segundo más uno. Es una estimación para decidir antes
// de filmar; lo que de verdad costó cada toma lo dice la API y queda en el registro.
// Medido el 2026-12-03: «720p 4:3» sale a 1112×834 y una toma de 7 s (169 cuadros) costó US$ 1,6377. La cuenta da
// eso mismo. Las de 480p y 1080p no se han medido: salen de la lista de precios.
export const PRECIO_SEGUNDO = { '480p': 0.1028, '720p': 0.2326, '1080p': 0.5686 };
export const estimaCosto = (segundos, resolucion) => (segundos + 1 / 24) * (PRECIO_SEGUNDO[resolucion] ?? PRECIO_SEGUNDO['1080p']);

const SONDEO_S = 15;             // cada cuánto se pregunta por un trabajo
const TOPE_ESPERA_S = 1500;      // cuánto se espera un trabajo antes de dejarlo (25 min)
const TOPE_PEDIDO_MS = 120000;   // cuánto se espera una respuesta de la API
const ESPERAS_ENVIO = [20, 60];  // segundos entre reintentos de un envío que el servicio dijo no haber recibido

const espera = (s) => new Promise((ok) => setTimeout(ok, s * 1000));
// Para el registro: la ruta dentro del repositorio; de lo que quede fuera, solo el nombre del archivo.
const corta = (ruta) => { const r = relative(REPO, ruta); return r && !r.startsWith('..') ? r : `(fuera del repositorio) ${ruta.split('/').pop()}`; };

function llave() {
  if (process.env.OPENROUTER_API_KEY) return process.env.OPENROUTER_API_KEY.trim();
  const env = join(REPO, '.env');
  if (!existsSync(env)) return '';
  for (const linea of readFileSync(env, 'utf8').split('\n')) {
    const m = linea.match(/^\s*(?:export\s+)?OPENROUTER_API_KEY\s*=\s*(.*?)\s*$/);
    if (m) return m[1].replace(/^["']|["']$/g, '');
  }
  return '';
}

const hay = (programa) => { try { execFileSync(programa, ['-version'], { stdio: 'ignore' }); return true; } catch { return false; } };

export function listoParaFilmar() {
  const faltas = [];
  if (!llave()) faltas.push('Falta OPENROUTER_API_KEY: en el entorno o en el archivo .env de la raíz del repositorio (que git no sube).');
  if (!hay('magick')) faltas.push('Falta ImageMagick («magick»): prepara los cuadros que se le mandan al modelo.');
  if (!hay('ffmpeg') || !hay('ffprobe')) faltas.push('Falta ffmpeg (con ffprobe): mide y monta las tomas.');
  return faltas;
}

// Un cuadro, listo para enviar: recortado a la proporción del video (sin agrandar) y en JPEG, como datos.
// encuadre dice qué se conserva al recortar: centro, arriba, abajo, izquierda o derecha.
const GRAVEDAD = { centro: 'center', arriba: 'north', abajo: 'south', izquierda: 'west', derecha: 'east' };
export function recorteA(ancho, alto, proporcion) {
  const [a, b] = proporcion.split(':').map(Number);
  const r = a / b;
  return ancho / alto > r ? [Math.round(alto * r), alto] : [ancho, Math.round(ancho / r)];
}
function cuadro(ruta, proporcion, encuadre, carpeta, nombre) {
  const [ancho, alto] = execFileSync('magick', ['identify', '-format', '%w %h', `${ruta}[0]`]).toString().trim().split(' ').map(Number);
  const [w, h] = recorteA(ancho, alto, proporcion);
  const tmp = join(carpeta, `${nombre}.jpg`);
  execFileSync('magick', [`${ruta}[0]`, '-background', 'white', '-alpha', 'remove', '-alpha', 'off', '-gravity', GRAVEDAD[encuadre] || 'center', '-crop', `${w}x${h}+0+0`, '+repage', '-quality', '93', tmp]);
  return `data:image/jpeg;base64,${readFileSync(tmp).toString('base64')}`;
}

class Grave extends Error {}       // no tiene sentido seguir con las demás tomas (llave, crédito, tope)
class Rechazada extends Error {}   // esta toma no va a pasar por más que se repita (pedido inválido o rechazado)
class Incierta extends Error {}    // no se sabe si el servicio recibió el pedido: no se repite, para no pagar dos veces

// Solo se habla con el origen de OpenRouter, y nunca se sigue una redirección con la llave puesta.
async function habla(url, clave, opciones = {}) {
  if (!url.startsWith(`${ORIGEN}/api/v1/videos`)) throw new Error('la API devolvió una dirección que no es de OpenRouter');
  return fetch(url, { ...opciones, redirect: 'error', headers: { Authorization: `Bearer ${clave}`, ...(opciones.headers || {}) }, signal: AbortSignal.timeout(opciones.tope || TOPE_PEDIDO_MS) });
}

async function envia(cuerpo, clave) {
  let r;
  try {
    r = await habla(URL_VIDEOS, clave, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(cuerpo) });
  } catch (e) {
    throw new Incierta(`sin respuesta al enviar (${e.name === 'TimeoutError' ? 'se agotó el tiempo' : e.cause?.code || e.message}); puede que el trabajo exista: revise la actividad de OpenRouter antes de repetir`);
  }
  const texto = await r.text();
  let datos = null;
  try { datos = JSON.parse(texto); } catch { /* una página de error, no JSON */ }
  if (r.ok && datos?.id) return datos;
  const err = datos?.error || {};
  const dice = `${r.status} ${err.message || texto.slice(0, 300) || r.statusText}`.replace(/\s+/g, ' ').trim();
  if (r.status === 401) throw new Grave(`OpenRouter no aceptó la llave (${dice}).`);
  if (r.status === 402) throw new Grave(`No hay crédito suficiente en OpenRouter (${dice}).`);
  if (r.status === 403) throw new Grave(`OpenRouter no autorizó el pedido (${dice}).`);
  if (r.status === 400 || r.status === 404 || r.status === 422) throw new Rechazada(dice);
  const e = new Error(dice);   // 429 o 5xx: el trabajo no se creó, se puede reintentar
  e.reintentarEn = Number(r.headers.get('retry-after')) || 0;
  throw e;
}

// Sondea hasta un estado final. Los tropiezos de red al sondear no cuentan: el trabajo sigue en el servicio.
async function aguarda(trabajo, clave, di) {
  const url = trabajo.polling_url?.startsWith('/') ? `${ORIGEN}${trabajo.polling_url}` : trabajo.polling_url || `${URL_VIDEOS}/${trabajo.id}`;
  const t0 = Date.now();
  let estado = trabajo;
  let avisado = '';
  while (!['completed', 'failed', 'cancelled', 'expired'].includes(estado.status)) {
    if ((Date.now() - t0) / 1000 > TOPE_ESPERA_S) throw new Incierta(`el trabajo ${trabajo.id} sigue «${estado.status}» después de ${Math.round(TOPE_ESPERA_S / 60)} min; no se repite: puede terminar (y cobrarse) más tarde`);
    await espera(SONDEO_S);
    try {
      const r = await habla(url, clave);
      if (r.ok) estado = await r.json();
    } catch { /* se vuelve a preguntar */ }
    if (estado.status !== avisado && estado.status === 'in_progress') { di(`   … en marcha (${Math.round((Date.now() - t0) / 1000)} s)`); avisado = estado.status; }
  }
  return estado;
}

async function baja(estado, clave) {
  const propia = (estado.unsigned_urls || []).find((u) => typeof u === 'string' && u.startsWith(`${ORIGEN}/api/v1/videos/`));
  const url = propia || `${URL_VIDEOS}/${estado.id}/content?index=0`;
  const r = await habla(url, clave, { tope: 300000 });
  if (!r.ok) throw new Error(`no se pudo bajar el video (${r.status})`);
  return Buffer.from(await r.arrayBuffer());
}

// Lo que mide de verdad un MP4: ancho, alto, segundos y si trae sonido.
export function mide(ruta) {
  const j = JSON.parse(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'stream=codec_type,width,height:format=duration', '-of', 'json', ruta]).toString());
  const v = (j.streams || []).find((s) => s.codec_type === 'video') || {};
  return { ancho: v.width || 0, alto: v.height || 0, segundos: Number(j.format?.duration || 0), sonido: (j.streams || []).some((s) => s.codec_type === 'audio') };
}

// El cuerpo del pedido de una toma. Con cuadros, es imagen a video; con referencias, referencia a video; sin nada, texto a video.
// Los cuadros y las referencias no se mezclan: cada proveedor hace algo distinto con la mezcla, y Seedance ignora las referencias.
export function cuerpoDe(t, carpeta) {
  const img = (url, extra = {}) => ({ type: 'image_url', image_url: { url }, ...extra });
  const cuadros = [];
  if (t.primerCuadro) cuadros.push(img(carpeta ? cuadro(t.primerCuadro, t.proporcion, t.encuadre, carpeta, 'primero') : '(datos)', { frame_type: 'first_frame' }));
  if (t.ultimoCuadro) cuadros.push(img(carpeta ? cuadro(t.ultimoCuadro, t.proporcion, t.encuadreFinal || t.encuadre, carpeta, 'ultimo') : '(datos)', { frame_type: 'last_frame' }));
  const referencias = cuadros.length ? [] : (t.referencias || []).map((r, i) => img(carpeta ? cuadro(r, '1:1', 'centro', carpeta, `ref-${i}`) : '(datos)'));
  return {
    model: MODELO_VIDEO,
    prompt: t.prompt,
    duration: t.segundos,
    resolution: t.resolucion,
    aspect_ratio: t.proporcion,
    generate_audio: !!t.audio,
    ...(Number.isInteger(t.semilla) ? { seed: t.semilla } : {}),
    ...(cuadros.length ? { frame_images: cuadros } : {}),
    ...(referencias.length ? { input_references: referencias } : {}),
    // Seedance 2.5 la sirve el proveedor «seed», que acepta «watermark»: sin marca de agua.
    provider: { options: { seed: { watermark: false } } },
  };
}

// trabajos: { id, prompt, segundos, resolucion, proporcion, audio, semilla?, primerCuadro?, ultimoCuadro?, encuadre?, referencias?, salida, rehacer }
// o.tope: US$ que no se pueden pasar en esta corrida (obligatorio). Una toma por vez. Devuelve { filmadas, gasto, fallas }.
export async function filmaNube(trabajos, o = {}) {
  const faltas = listoParaFilmar();
  if (faltas.length) throw new Error(faltas.join('\n'));
  if (!(o.tope > 0)) throw new Error('Filmar cuesta: diga el tope aprobado, en dólares, con «--tope».');
  const clave = llave();
  const di = (...a) => { if (!o.silencioso) console.log(...a); };
  const carpeta = mkdtempSync(join(tmpdir(), 'chispas-video-'));
  const fallas = [];
  const filmadas = [];
  let gasto = 0;
  try {
    for (const t of trabajos) {
      if (existsSync(t.salida) && !t.rehacer) { di(`YA ${corta(t.salida)} (ya existe; use --rehacer para filmarla de nuevo)`); continue; }
      const estimado = estimaCosto(t.segundos, t.resolucion);
      if (gasto + estimado > o.tope + 1e-9) throw new Grave(`Tope alcanzado: van US$ ${gasto.toFixed(2)} y la toma ${t.id} costaría cerca de US$ ${estimado.toFixed(2)}; el tope es US$ ${o.tope.toFixed(2)}.`);
      const cuerpo = cuerpoDe(t, carpeta);
      const apunta = (extra) => appendFileSync(REGISTRO_VIDEO, JSON.stringify({
        fecha: new Date().toISOString(), modelo: MODELO_VIDEO, salida: corta(t.salida), toma: t.id, segundos: t.segundos, resolucion: t.resolucion,
        proporcion: t.proporcion, audio: !!t.audio, primer_cuadro: t.primerCuadro ? corta(t.primerCuadro) : null, ultimo_cuadro: t.ultimoCuadro ? corta(t.ultimoCuadro) : null,
        referencias: cuerpo.input_references ? (t.referencias || []).map(corta) : [], ...extra, prompt: t.prompt,
      }) + '\n');
      di(`Filmando ${t.id} (${t.segundos} s, ${t.resolucion}, ${t.proporcion}${t.audio ? ', con sonido' : ''}; cerca de US$ ${estimado.toFixed(2)})…`);
      const t0 = Date.now();
      let trabajo = null;
      let cobrado = null;   // lo que la API dijo que costó este trabajo, aunque después algo falle
      try {
        for (let intento = 0; !trabajo; intento++) {
          try { trabajo = await envia(cuerpo, clave); } catch (e) {
            if (e instanceof Grave || e instanceof Rechazada || e instanceof Incierta || intento === ESPERAS_ENVIO.length) throw e;
            const s = Math.max(ESPERAS_ENVIO[intento], e.reintentarEn || 0);
            di(`   REINTENTO del envío en ${s} s: ${e.message.slice(0, 140)}`);
            await espera(s);
          }
        }
        const fin = await aguarda(trabajo, clave, di);
        const costo = Number(fin.usage?.cost ?? NaN);
        if (!Number.isNaN(costo)) { gasto += costo; cobrado = costo; }
        if (fin.status !== 'completed') {
          const error = typeof fin.error === 'string' ? fin.error : fin.error?.message || JSON.stringify(fin.error || {});
          apunta({ trabajo: trabajo.id, generacion: fin.generation_id || null, estado: fin.status, costo_usd: Number.isNaN(costo) ? null : costo, error });
          throw new Rechazada(`el trabajo terminó «${fin.status}»: ${error}`);
        }
        const bytes = await baja(fin, clave);
        mkdirSync(dirname(t.salida), { recursive: true });
        writeFileSync(t.salida, bytes);
        const m = mide(t.salida);
        const segundos = Math.round((Date.now() - t0) / 1000);
        apunta({ trabajo: trabajo.id, generacion: fin.generation_id || null, costo_usd: Number.isNaN(costo) ? null : costo, espera_s: segundos, medidas: `${m.ancho}x${m.alto}`, duracion_real: Number(m.segundos.toFixed(2)), sonido: m.sonido });
        filmadas.push(t.salida);
        di(`OK ${corta(t.salida)} (${segundos} s de espera, ${m.ancho}x${m.alto}, ${m.segundos.toFixed(1)} s${m.sonido ? ', con sonido' : ', sin sonido'}${Number.isNaN(costo) ? '' : `, US$ ${costo.toFixed(3)}`})`);
      } catch (e) {
        if (e instanceof Grave) { apunta({ error: e.message }); throw e; }
        if (!(e instanceof Rechazada && trabajo)) apunta({ trabajo: trabajo?.id || null, costo_usd: cobrado, error: e.message });
        fallas.push({ id: t.id, error: e.message });
        di(`${e instanceof Rechazada ? 'RECHAZADA' : 'FALLO'} ${t.id}: ${e.message.slice(0, 300)}`);
        // Sin saber si el pedido se recibió no se sigue: la toma siguiente podría pasar el tope sin que se note.
        if (e instanceof Incierta) throw new Grave(`Se detiene la filmación en ${t.id}: ${e.message}`);
      }
    }
  } finally {
    rmSync(carpeta, { recursive: true, force: true });
    if (filmadas.length || gasto) di(`[${filmadas.length} toma(s) con ${MODELO_VIDEO}: US$ ${gasto.toFixed(3)} según la API]`);
  }
  return { filmadas, gasto, fallas };
}
