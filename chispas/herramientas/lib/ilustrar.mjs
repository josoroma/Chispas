// Ilustración con un modelo de imágenes. Hay dos pintores y se escoge con CHISPAS_PINTOR:
//   local       FLUX.2 klein 4B sobre mflux/MLX, en esta Mac (ia/pinta.py). Es el valor por defecto.
//   openrouter  Seedream 5.0 Pro en la nube, por OpenRouter (ia/pinta_openrouter.mjs). Cuesta por imagen.
// Los dos reciben los mismos trabajos y dejan los mismos archivos, con las mismas medidas.
// La semilla sale del nombre: el mismo personaje, con el mismo prompt, pide siempre la misma tirada.
import { writeFileSync, existsSync, mkdtempSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { homedir, tmpdir } from 'node:os';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { azar } from './base.mjs';
import { ESTILOS, RETRATOS, POSES_CANONICAS, VARIANTE_CANONICA, RETOQUES, LUGARES, SENAS, MOTES, SIN_ENSER, sinEnser } from '../estilos.mjs';
import { ELENCO } from '../elenco.mjs';
import { pintaNube, listoParaPintarNube, MODELO_NUBE } from '../ia/pinta_openrouter.mjs';

const TALLER = join(dirname(fileURLToPath(import.meta.url)), '..');
export const MODELO_IA = process.env.CHISPAS_MODELO_IA || join(homedir(), 'Models', 'FLUX.2-klein-4B');
const PYTHON = join(TALLER, '.venv', 'bin', 'python');
// Qué pintor se usa: 'local' u 'openrouter'.
export const PINTOR = (process.env.CHISPAS_PINTOR || 'local').toLowerCase();
export const NOMBRE_PINTOR = PINTOR === 'openrouter' ? `${MODELO_NUBE.split('/').pop()} (OpenRouter)` : `${MODELO_IA.split('/').pop()} (local)`;

// Semilla de difusión a partir de un nombre (entero de 31 bits). variante cambia la tirada sin cambiar el nombre.
export const semillaDe = (nombre, variante = 0) => (azar(`${nombre}/ilustracion/${variante}`).semilla % 2147483647);

const SIN = 'No text, no lettering, no speech bubbles, no watermark, no border.';

// Prompt para volver a dibujar a un personaje a partir de su render 3D de referencia.
export function promptConReferencia(id, estilo = 'acuarela', accion = '') {
  const e = ESTILOS[estilo];
  if (!e) throw new Error(`Estilo desconocido: ${estilo}. Hay: ${Object.keys(ESTILOS).join(', ')}`);
  const animal = id === 'CINCO' || id === 'PATACON';
  return [
    `Redraw the character from the reference image as a hand-painted illustration. ${e.prompt}`,
    `The character is ${RETRATOS[id]}.`,
    'Keep exactly the same outfit, colors, hairstyle, accessories and skin tone as the reference.',
    animal
      ? 'Draw a real little animal with natural anatomy and lots of personality, not a toy.'
      : 'Do not copy the 3D toy look: give natural children\'s-book proportions with a normal-sized head, a slim living body, soft hand-drawn features and an expressive face.',
    `Full body, ${accion || 'standing relaxed, looking at the viewer with a gentle smile'}.`,
    e.paleta,
    e.fondo,
    SIN,
  ].join(' ');
}

export function promptSoloTexto(id, estilo = 'acuarela', accion = '') {
  const e = ESTILOS[estilo];
  if (!e) throw new Error(`Estilo desconocido: ${estilo}.`);
  const animal = id === 'CINCO' || id === 'PATACON';
  return [
    e.prompt,
    `Full-body illustration of ${RETRATOS[id]}.`,
    accion ? `${accion[0].toUpperCase()}${accion.slice(1)}.` : POSES_CANONICAS[id] || 'Standing relaxed, looking at the viewer with a gentle smile.',
    animal ? 'Natural animal anatomy, drawn with affection and personality.' : 'Natural children\'s-book proportions, soft hand-drawn features, an expressive face.',
    e.paleta,
    e.fondo,
    SIN,
  ].join(' ');
}

export function listoParaPintar() {
  if (PINTOR === 'openrouter') return listoParaPintarNube();
  if (PINTOR !== 'local') return [`CHISPAS_PINTOR debe ser «local» u «openrouter» (es «${PINTOR}»).`];
  const faltas = [];
  if (!existsSync(PYTHON)) faltas.push('Falta el entorno de mflux: en chispas/herramientas, «uv venv .venv --python 3.12 && uv pip install --python .venv/bin/python mflux».');
  if (!existsSync(join(MODELO_IA, 'transformer', 'diffusion_pytorch_model.safetensors'))) faltas.push(`Faltan los pesos de FLUX.2 klein 4B en ${MODELO_IA} (o defina CHISPAS_MODELO_IA).`);
  return faltas;
}

// trabajos: [{ prompt, semilla, ancho, alto, pasos, referencias, salida }]. Una sola carga del modelo para todos.
export function pinta(trabajos, o = {}) {
  const faltas = listoParaPintar();
  if (faltas.length) return Promise.reject(new Error(faltas.join('\n')));
  if (PINTOR === 'openrouter') return pintaNube(trabajos, o);
  const archivo = join(mkdtempSync(join(tmpdir(), 'chispas-ia-')), 'trabajos.json');
  writeFileSync(archivo, JSON.stringify({ modelo: MODELO_IA, trabajos }));
  return new Promise((ok, falla) => {
    const p = spawn(PYTHON, [join(TALLER, 'ia', 'pinta.py'), archivo], { stdio: o.silencioso ? 'ignore' : 'inherit' });
    p.on('error', falla);
    p.on('exit', (codigo) => (codigo === 0 ? ok(trabajos.map((t) => t.salida)) : falla(new Error(`El pintor terminó con código ${codigo}.`))));
  });
}

const ARTE = join(TALLER, '..', 'arte');
const esAnimal = (id) => id === 'CINCO' || id === 'PATACON';

// Prompt para una pose nueva del MISMO personaje, a partir de su retrato canónico ya pintado.
// La acción va primero y dos veces: si no, el modelo copia la postura (y el fondo) de la referencia.
// lugar: dónde ocurre («on the beach at sunset…»). Sin lugar, se usa el fondo botánico del estilo.
export function promptMismoPersonaje(id, estilo = 'acuarela', accion = '', lugar = '') {
  const e = ESTILOS[estilo];
  if (!e) throw new Error(`Estilo desconocido: ${estilo}.`);
  const hace = accion || 'standing relaxed, looking at the viewer with a gentle smile';
  return [
    `A new illustration of the character from the reference image, ${hace}.`,
    `The whole body shows this action: the position of the body, arms, legs and head and the facial expression are clearly different from the reference image, which shows the character just standing.`,
    'It is the same character, drawn by the same illustrator in the same style: identical face, hairstyle, outfit, colors, accessories and proportions.',
    `The character is ${RETRATOS[id]}.`,
    e.prompt,
    e.paleta,
    lugar ? `Setting, painted in the same watercolor style around the character: ${lugar}. Do not copy the background of the reference image.` : e.fondo,
    `Full body in frame, ${hace}.`,
    SIN,
  ].join(' ');
}

// El trabajo de pintar a un personaje.
// referencia: 'ninguna' (retrato canónico: solo texto y la semilla del nombre), 'ilustracion' (pose nueva a partir
// del retrato canónico), '3d' (a partir del render 3D) o 'auto' (canónico si no hay acción; si la hay, 'ilustracion').
export function trabajoPersonaje(id, o = {}) {
  const { estilo = 'acuarela', accion = '', lugar = '' } = o;
  const variante = o.variante ?? VARIANTE_CANONICA[id] ?? 0;
  if (!RETRATOS[id]) throw new Error(`No hay retrato para ${id}.`);
  const canonico = join(ARTE, 'ilustraciones', `${id}.png`);
  let modo = o.referencia ?? 'auto';
  if (modo === true) modo = '3d';
  if (modo === false) modo = 'ninguna';
  if (modo === 'auto') modo = accion && existsSync(canonico) ? 'ilustracion' : 'ninguna';
  if (modo === 'ilustracion' && !existsSync(canonico)) throw new Error(`${id} todavía no tiene retrato canónico (arte/ilustraciones/${id}.png). Píntelo primero con «ilustrar ${id}».`);
  const prompt = modo === 'ilustracion' ? promptMismoPersonaje(id, estilo, accion, lugar) : modo === '3d' ? promptConReferencia(id, estilo, accion) : promptSoloTexto(id, estilo, accion);
  return {
    id, modo, prompt,
    // La semilla de una pose sale del nombre, la acción y el lugar: la misma orden repite la imagen,
    // y una acción distinta no arranca del mismo ruido que el retrato (que tiraría hacia la misma postura).
    semilla: o.semilla ?? (modo === 'ilustracion' ? semillaDe(`${id}/${accion}/${lugar}`, variante) : semillaDe(id, variante)),
    ancho: o.ancho ?? (esAnimal(id) ? 1024 : 896),
    alto: o.alto ?? (esAnimal(id) ? 1024 : 1152),
    pasos: o.pasos ?? 4,
    rehacer: !!o.rehacer,
    referencias: modo === 'ilustracion' ? [canonico] : modo === '3d' ? [join(ARTE, 'referencias', `${id}.png`)] : [],
    salida: o.salida || canonico,
  };
}

// Las Chispas juntas. Las referencias son los cinco retratos canónicos, en el orden en que aparecen.
export const ORDEN_GRUPO = ['NAMU', 'PATACON', 'ISA', 'CINCO', 'RUBY'];
export function trabajoGrupo(o = {}) {
  const { estilo = 'acuarela', variante = 0 } = o;
  const e = ESTILOS[estilo];
  if (!e) throw new Error(`Estilo desconocido: ${estilo}.`);
  const refs = ORDEN_GRUPO.map((id) => join(ARTE, 'ilustraciones', `${id}.png`));
  const faltan = ORDEN_GRUPO.filter((id, i) => !existsSync(refs[i]));
  if (faltan.length) throw new Error(`Para pintar el grupo faltan los retratos canónicos de: ${faltan.join(', ')}.`);
  return {
    id: 'GRUPO', modo: 'ilustracion',
    prompt: [
      `One wide illustration that brings together the five characters from the five reference images, drawn by the same illustrator in the same style. ${e.prompt}`,
      'From left to right: the boy with straight shoulder-length black hair, green t-shirt, brown shorts, black rubber boots and his woven crossbody bag (image 1); the small short-haired golden dog with a white chest and no collar, standing on his four legs beside the boy, one ear pointing straight up and his other ear folded over and flopping down (image 2); in the middle, the girl with ONE high ponytail, the blue-and-white striped t-shirt, yellow shorts and red rubber boots, wearing her brown patched cloth backpack with both straps over her shoulders, both arms raised with a sudden idea (image 3); the small pink piglet with the round brown coin spot on his side (image 4); the girl with two afro puffs, a yellow pencil tucked behind her ear, turquoise t-shirt and denim shorts, holding her spiral notebook (image 5). Exactly three children, exactly one dog and exactly one piglet: nobody else, no extra animals, no extra legs.',
      'Keep each character\'s face, hairstyle, outfit and colors identical to its reference. All five stand together on the sand, full bodies visible, the same size relative to each other as real children and small animals: the dog and the piglet reach the children\'s knees.',
      'Setting: a small Caribbean beach in Costa Rica at sunset, at the mouth of a creek; jungle with a few glowing fireflies on the left, the calm sea sparkling with the last light on the right. Behind them, lying on the sand, one small old turquoise wooden rowboat with peeling paint, no mast and no sail, about as long as two children.',
      e.paleta,
      SIN,
    ].join(' '),
    semilla: o.semilla ?? semillaDe('LAS_CHISPAS', variante),
    ancho: o.ancho ?? 1216,
    alto: o.alto ?? 704,
    pasos: o.pasos ?? 4,
    rehacer: !!o.rehacer,
    ladoReferencia: 384,
    referencias: refs,
    salida: o.salida || join(ARTE, 'ilustraciones', 'las-chispas.png'),
  };
}

// Una escena de una historia: uno o varios personajes haciendo algo en un lugar.
// Las referencias son los retratos canónicos de quienes aparecen, en el orden dado. Sin personajes, es un paisaje.
// accion: en inglés, con los personajes entre llaves: «{DON_CHEPE} raises one finger. {ISA} looks up at him».
// nombre: el de la viñeta («n01-p02-v6»); de ahí sale la semilla, así que la misma viñeta se repinta igual.
// extras: true si la escena pide gente o animales que no son del elenco (una turista, la camada de chanchos).
export const FORMATOS = { ancho: [1216, 832], alto: [896, 1152], cuadro: [1024, 1024], pano: [1344, 704] };
const LADO_POR_REFERENCIAS = [640, 640, 512, 448, 384, 384];
const plural = (k, uno, varios) => (k === 1 ? `one ${uno}` : `${['zero', 'one', 'two', 'three', 'four', 'five'][k]} ${varios}`);

// Cambia «{ID}» por la seña del personaje (la primera vez, con su número de imagen) o por su mote (después).
// sin: los personajes que en esta viñeta dejan su enser (ver SIN_ENSER en estilos.mjs).
export function nombraPersonajes(accion, personajes, sin = []) {
  for (const id of sin) {
    if (!SIN_ENSER[id]) throw new Error(`«sin» nombra a ${id}, que no tiene enser que dejar. Hay: ${Object.keys(SIN_ENSER).join(', ')}.`);
    if (!personajes.includes(id)) throw new Error(`«sin» nombra a ${id}, que no está en «personajes».`);
  }
  const vistos = new Set();
  const frase = accion.replace(/\{([A-ZÑ_]+)\}/g, (_, id) => {
    const i = personajes.indexOf(id);
    if (i < 0) throw new Error(`La acción nombra a {${id}}, que no está en «personajes» (${personajes.join(', ') || 'nadie'}).`);
    if (vistos.has(id)) return MOTES[id];
    vistos.add(id);
    return `${sin.includes(id) ? sinEnser(id, 'sena', SENAS[id]) : SENAS[id]} (image ${i + 1})`;
  });
  return frase.replace(/(^|[.!?]\s+)([a-z])/g, (_, antes, letra) => antes + letra.toUpperCase());
}

// «Exactly two children, one adult and one piglet; no dog.»
function cuenta(personajes) {
  const de = (f) => personajes.filter(f).length;
  const ninos = de((id) => ELENCO[id].tipo === 'humano' && ELENCO[id].edad === 'nino');
  const grandes = de((id) => ELENCO[id].tipo === 'humano' && ELENCO[id].edad !== 'nino');
  const hay = [ninos && plural(ninos, 'child', 'children'), grandes && plural(grandes, 'adult', 'adults'), personajes.includes('CINCO') && 'one piglet', personajes.includes('PATACON') && 'one dog'].filter(Boolean);
  // «no pig and no dog» le servía a FLUX.2 klein; a Seedream una negación le siembra lo que niega (n.º 9, p9.v4), así que en la nube no se dice.
  const noHay = PINTOR === 'openrouter' ? [] : [!personajes.includes('CINCO') && 'no pig', !personajes.includes('PATACON') && 'no dog'].filter(Boolean);
  return `In the whole picture there are exactly ${hay.join(', ')}${noHay.length ? `; ${noHay.join(' and ')}` : ''}. Nobody appears twice and nobody else is in the picture.`;
}

export function trabajoEscena(o = {}) {
  const { personajes = [], accion = '', lugar = '', luz = '', estilo = 'acuarela', variante = 0, nombre = '', formato = 'ancho', extras = false, sin = [] } = o;
  const e = ESTILOS[estilo];
  if (!e) throw new Error(`Estilo desconocido: ${estilo}.`);
  if (!accion) throw new Error('A la escena le falta «accion»: qué pasa, en inglés.');
  if (!FORMATOS[formato]) throw new Error(`Formato desconocido: ${formato}. Hay: ${Object.keys(FORMATOS).join(', ')}.`);
  if (personajes.length > 5) throw new Error('Una escena admite hasta cinco personajes del elenco: con más, el modelo los confunde.');
  for (const id of personajes) if (!RETRATOS[id]) throw new Error(`No hay retrato para ${id}.`);
  const refs = personajes.map((id) => join(ARTE, 'ilustraciones', `${id}.png`));
  const faltan = personajes.filter((id, i) => !existsSync(refs[i]));
  if (faltan.length) throw new Error(`Faltan los retratos canónicos de: ${faltan.join(', ')}. Píntelos con «ilustrar».`);
  const n = personajes.length;
  // lugar: una clave de LUGARES o un texto libre. luz: la hora o el ambiente («sunset, long shadows»), que se le suma.
  const donde = [LUGARES[lugar] || lugar, luz].filter(Boolean).join('; ');
  const pasa = nombraPersonajes(accion.trim().replace(/[.\s]+$/, ''), personajes, sin);
  // El orden importa: primero qué pasa y dónde (lo que más se pierde), después quién es quién y al final la técnica.
  const unaSola = 'One single continuous picture that fills the frame: not a comic page, no panels, no split image, no inset frames.';
  const escenario = donde ? `Setting, painted around them in the same style: ${donde}. Do not copy the backgrounds of the reference images.` : e.fondo;
  const partes = n === 0
    // Sin elenco pero con extras (el grabado del mercado colonial del n.º 3) sí hay gente: no se dice «sin gente».
    ? [e.prompt, extras ? `${pasa}.` : `Scene with no people in it: ${pasa}.`, unaSola, escenario]
    : [
      n === 1
        ? 'A new storybook illustration of the character from the reference image, in a scene.'
        : `One storybook illustration that brings together the ${n} characters from the ${n} reference images in a single scene, drawn by the same illustrator in the same style.`,
      `${pasa}.`,
      escenario,
      unaSola,
      extras ? 'Each character from the reference images appears exactly once.' : cuenta(personajes),
      personajes.map((id, i) => `Image ${i + 1} is ${sin.includes(id) ? sinEnser(id, 'retrato', RETRATOS[id]) : RETRATOS[id]}.`).join(' '),
      'Keep each character\'s face, hairstyle and hair length, skin tone, outfit, colors and accessories identical to its reference image; only the pose and expression change.',
      // Quien deja su enser en esta viñeta: se dice después de la regla general, como su única excepción.
      sin.map((id) => SIN_ENSER[id].nota).join(' '),
      // Los tamaños: cada animal se nombra solo si está en la escena (nombrarlos de más los siembra entre los extras).
      [
        'Children are child-sized next to adults.',
        personajes.includes('CINCO') && 'The piglet is small, the size of a large cat: standing on his four legs, his back is no higher than a child\'s knee.',
        personajes.includes('PATACON') && 'The dog is a medium-sized dog: standing, his back reaches a child\'s knee, and sitting, his head is no higher than a child\'s waist.',
      ].filter(Boolean).join(' '),
      e.prompt,
    ];
  const [ancho, alto] = FORMATOS[formato];
  return {
    id: nombre || 'ESCENA', modo: n ? 'escena' : 'paisaje',
    prompt: [...partes, e.paleta, SIN].filter(Boolean).join(' '),
    semilla: o.semilla ?? semillaDe(`ESCENA/${nombre || accion}`, variante),
    ancho: o.ancho ?? ancho, alto: o.alto ?? alto, pasos: o.pasos ?? 4, rehacer: !!o.rehacer,
    ...(n ? { ladoReferencia: LADO_POR_REFERENCIAS[n] } : {}),
    referencias: refs,
    salida: o.salida,
  };
}

// El retoque de un retrato canónico recién pintado (ver RETOQUES en estilos.mjs). Devuelve null si no tiene.
export function trabajoRetoque(id, trabajoBase) {
  const r = RETOQUES[id];
  if (!r) return null;
  return {
    id, modo: 'retoque', prompt: r.instruccion, semilla: semillaDe(id, r.variante ?? 0),
    ancho: trabajoBase.ancho, alto: trabajoBase.alto, pasos: trabajoBase.pasos, rehacer: true,
    referencias: [trabajoBase.salida], salida: trabajoBase.salida,
    ...(r.ladoReferencia ? { ladoReferencia: r.ladoReferencia } : {}),
  };
}
