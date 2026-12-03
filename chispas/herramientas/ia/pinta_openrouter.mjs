// Pinta ilustraciones con un modelo de imágenes en la nube, por la API de imágenes de OpenRouter
// (POST /api/v1/images). Por defecto, Seedream 5.0 Pro.
//
// Mismo contrato que ia/pinta.py: una lista de trabajos
//   { prompt, semilla, ancho, alto, referencias: ['a.png', …], salida: 'x.png', rehacer }
// y los mismos nombres y medidas de salida. Se activa con CHISPAS_PINTOR=openrouter (ver lib/ilustrar.mjs).
//
// La llave (OPENROUTER_API_KEY) se lee del entorno o de .env, en la raíz del repositorio, y solo vive en
// memoria: no se imprime, no se registra y no se escribe en ningún archivo. A OpenRouter se le mandan el
// prompt, la semilla y las referencias; ningún encabezado dice quién pinta ni para qué proyecto.
import { readFileSync, writeFileSync, existsSync, mkdirSync, appendFileSync, mkdtempSync, rmSync } from 'node:fs';
import { join, dirname, relative } from 'node:path';
import { tmpdir } from 'node:os';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const TALLER = join(dirname(fileURLToPath(import.meta.url)), '..');
const REPO = join(TALLER, '..', '..');
const URL_IMAGENES = 'https://openrouter.ai/api/v1/images';

export const MODELO_NUBE = process.env.CHISPAS_MODELO_NUBE || 'bytedance-seed/seedream-5-0-pro';
// Escalón de resolución que se le pide al modelo (1K, 1.5K o 2K). La imagen se ajusta después a las medidas
// exactas del trabajo. A 1K el modelo entrega menos píxeles de los que se usan (860x1074 para un retrato de
// 896x1152) y habría que agrandar; a 1.5K sobran y se reduce. Los dos cuestan lo mismo; 2K cuesta el doble.
export const RESOLUCION_NUBE = process.env.CHISPAS_RESOLUCION || '1.5K';
// Una línea por imagen pintada: modelo, prompt, referencias, semilla y lo que la API dijo que costó.
export const REGISTRO = join(TALLER, '..', 'arte', 'registro-pintor.jsonl');

// Las proporciones que acepta el modelo (GET /api/v1/images/models/<modelo>/endpoints).
const PROPORCIONES = ['1:1', '1:2', '2:1', '2:3', '3:2', '3:4', '4:3', '4:5', '5:4', '9:16', '16:9', '9:21', '21:9'];
const LADO_REFERENCIA = 1024;   // px del lado mayor de cada referencia que se envía
const ESPERAS = [5, 15, 40];    // segundos entre reintentos de un mismo trabajo
const TOPE_MS = 300000;         // cuánto se espera una respuesta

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

export function listoParaPintarNube() {
  const faltas = [];
  if (!llave()) faltas.push('Falta OPENROUTER_API_KEY: en el entorno o en el archivo .env de la raíz del repositorio (que git no sube).');
  if (!['1K', '1.5K', '2K'].includes(RESOLUCION_NUBE)) faltas.push(`CHISPAS_RESOLUCION debe ser 1K, 1.5K o 2K (es «${RESOLUCION_NUBE}»).`);
  try { execFileSync('magick', ['-version'], { stdio: 'ignore' }); } catch { faltas.push('Falta ImageMagick («magick»): ajusta cada imagen a sus medidas.'); }
  return faltas;
}

// La proporción aceptada más cercana a ancho:alto.
export function proporcionDe(ancho, alto) {
  const r = Math.log(ancho / alto);
  return PROPORCIONES.map((p) => { const [a, b] = p.split(':').map(Number); return [Math.abs(Math.log(a / b) - r), p]; }).sort((x, y) => x[0] - y[0])[0][1];
}

// Una referencia, lista para enviar: sobre blanco, con el lado mayor acotado y en JPEG (pesa la décima parte).
function referencia(ruta, carpeta, i) {
  const tmp = join(carpeta, `ref-${i}.jpg`);
  execFileSync('magick', [ruta, '-background', 'white', '-alpha', 'remove', '-alpha', 'off', '-resize', `${LADO_REFERENCIA}x${LADO_REFERENCIA}>`, '-quality', '92', tmp]);
  return { type: 'image_url', image_url: { url: `data:image/jpeg;base64,${readFileSync(tmp).toString('base64')}` } };
}

class Grave extends Error {}       // no tiene sentido seguir con los demás trabajos (llave, crédito)
class Rechazada extends Error {}   // este trabajo no va a pasar por más que se repita (pedido inválido o rechazado)

async function pide(cuerpo, clave) {
  let r;
  try {
    r = await fetch(URL_IMAGENES, {
      method: 'POST',
      headers: { Authorization: `Bearer ${clave}`, 'Content-Type': 'application/json' },
      body: JSON.stringify(cuerpo),
      signal: AbortSignal.timeout(TOPE_MS),
    });
  } catch (e) {
    throw new Error(`sin respuesta (${e.name === 'TimeoutError' ? 'se agotó el tiempo' : e.cause?.code || e.message})`);
  }
  const texto = await r.text();
  let datos = null;
  try { datos = JSON.parse(texto); } catch { /* una página de error, no JSON */ }
  if (r.ok && datos?.data?.length) return datos;
  const err = datos?.error || {};
  const dice = `${r.status} ${err.message || texto.slice(0, 200) || r.statusText}`.replace(/\s+/g, ' ').trim();
  const fuente = err.metadata?.limit_source || '';
  if (r.status === 401) throw new Grave(`OpenRouter no aceptó la llave (${dice}).`);
  if (r.status === 402 && fuente !== 'openrouter_in_flight_budget') throw new Grave(`No hay crédito suficiente en OpenRouter (${dice}).`);
  if (r.status === 403) throw new Grave(`OpenRouter no autorizó el pedido (${dice}${fuente ? `; ${fuente}` : ''}).`);
  if (r.status === 400 || r.status === 404 || r.status === 422) throw new Rechazada(dice);
  const e = new Error(dice);
  e.reintentarEn = Number(r.headers.get('retry-after')) || 0;
  throw e;
}

async function bytesDe(dato) {
  if (dato.b64_json) return Buffer.from(dato.b64_json, 'base64');
  if (dato.url) {
    const r = await fetch(dato.url, { signal: AbortSignal.timeout(TOPE_MS) });
    if (!r.ok) throw new Error(`no se pudo bajar la imagen (${r.status})`);
    return Buffer.from(await r.arrayBuffer());
  }
  throw new Error('la respuesta no trae imagen');
}

// trabajos: los mismos de lib/ilustrar.mjs. Uno por vez. Devuelve las rutas pintadas.
export async function pintaNube(trabajos, o = {}) {
  const faltas = listoParaPintarNube();
  if (faltas.length) throw new Error(faltas.join('\n'));
  const clave = llave();
  const di = (...a) => { if (!o.silencioso) console.log(...a); };
  const carpeta = mkdtempSync(join(tmpdir(), 'chispas-nube-'));
  const fallas = [];
  let gasto = 0;
  let pintadas = 0;
  try {
    for (const t of trabajos) {
      if (existsSync(t.salida) && !t.rehacer) { di(`YA ${t.salida} (ya existe; use --rehacer para pintarla de nuevo)`); continue; }
      const proporcion = proporcionDe(t.ancho, t.alto);
      const cuerpo = {
        model: MODELO_NUBE,
        prompt: t.prompt,
        seed: Number(t.semilla),
        aspect_ratio: proporcion,
        resolution: RESOLUCION_NUBE,
        output_format: 'png',
        ...(t.referencias?.length ? { input_references: t.referencias.map((r, i) => referencia(r, carpeta, i)) } : {}),
      };
      const apunta = (extra) => appendFileSync(REGISTRO, JSON.stringify({
        fecha: new Date().toISOString(), modelo: MODELO_NUBE, salida: corta(t.salida), semilla: cuerpo.seed,
        proporcion, resolucion: RESOLUCION_NUBE, referencias: (t.referencias || []).map(corta), ...extra, prompt: t.prompt,
      }) + '\n');
      let hecho = false;
      for (let intento = 0; intento <= ESPERAS.length && !hecho; intento++) {
        const t0 = Date.now();
        try {
          const datos = await pide(cuerpo, clave);
          const cruda = join(carpeta, 'cruda.png');
          writeFileSync(cruda, await bytesDe(datos.data[0]));
          const medidasModelo = execFileSync('magick', ['identify', '-format', '%wx%h', cruda]).toString().trim();
          mkdirSync(dirname(t.salida), { recursive: true });
          // A las medidas exactas del trabajo: se cubre el marco y se recorta lo que sobre, centrado.
          execFileSync('magick', [cruda, '-resize', `${t.ancho}x${t.alto}^`, '-gravity', 'center', '-extent', `${t.ancho}x${t.alto}`, '-strip', `png:${t.salida}`]);
          const costo = Number(datos.usage?.cost ?? NaN);
          if (!Number.isNaN(costo)) gasto += costo;
          pintadas++;
          const segundos = Math.round((Date.now() - t0) / 1000);
          apunta({ medidas_modelo: medidasModelo, medidas: `${t.ancho}x${t.alto}`, costo_usd: Number.isNaN(costo) ? null : costo, segundos });
          di(`OK ${t.salida} (${segundos} s, semilla ${cuerpo.seed}, ${proporcion} ${medidasModelo}${Number.isNaN(costo) ? '' : `, US$ ${costo.toFixed(3)}`})`);
          hecho = true;
        } catch (e) {
          if (e instanceof Grave) { apunta({ error: e.message }); throw e; }
          if (e instanceof Rechazada) { apunta({ error: e.message }); di(`RECHAZADA ${t.salida}: ${e.message.slice(0, 200)}`); break; }
          if (intento === ESPERAS.length) { apunta({ error: e.message }); break; }
          const s = Math.max(ESPERAS[intento], e.reintentarEn || 0);
          di(`REINTENTO ${t.salida.split('/').pop()} en ${s} s: ${e.message.slice(0, 140)}`);
          await espera(s);
        }
      }
      if (!hecho) { fallas.push(t.salida); di(`FALLO ${t.salida}`); }
    }
  } finally {
    rmSync(carpeta, { recursive: true, force: true });
    if (pintadas) di(`[${pintadas} imagen(es) con ${MODELO_NUBE}: US$ ${gasto.toFixed(3)} según la API]`);
  }
  if (fallas.length) throw new Error(`${fallas.length} sin pintar: ${fallas.map(corta).join(', ')}`);
  return trabajos.map((t) => t.salida);
}
