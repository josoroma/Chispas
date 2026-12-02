// Las almas del elenco: un SOUL.md por personaje (chispas/almas/ID.md), al estilo de Hermes Agent.
// Un alma dice quién es el personaje, cómo suena, qué no haría y qué hace ante la duda. Está escrita en
// segunda persona («Sos Isa…», «Usted es Namú…») para que sirva tal cual como identidad de un agente,
// y para escribir sus diálogos sin que se salga del personaje.
// El sitio publica cada una en docs/elenco/<nombre>/ (página y SOUL.md); ver lib/sitio.mjs.
import { readFileSync, existsSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { RAIZ, BIBLIA, leeGuion, listaHistorias } from './guion.mjs';
import { ELENCO } from '../elenco.mjs';

export const CARPETA_ALMAS = join(RAIZ, 'almas');
// Las secciones de toda alma, en este orden. Las cuatro primeras son las de la guía de Hermes
// (Identity, Style, Avoid, Defaults); las otras tres son de Chispas.
export const SECCIONES_ALMA = ['Identidad', 'Estilo', 'Evitar', 'Ante la duda', 'Con los demás', 'Así suena', 'Fuera de la historieta'];
export const rutaAlma = (id) => join(CARPETA_ALMAS, `${id}.md`);
export const leeAlma = (id) => readFileSync(rutaAlma(id), 'utf8');
// ISA → isa, MISS_HAZEL → miss-hazel: el nombre de su carpeta en el sitio.
export const slugDe = (id) => id.toLowerCase().replace(/_/g, '-');
export const anclaDe = (titulo) => titulo.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

// Markdown de un alma → secciones con bloques: { titulo, bloques: [{ tipo: 'p' | 'lista' | 'cita', … }] }.
// Solo entiende lo que un alma usa: «# Título», párrafos, listas de «- » y citas de «> ».
export function seccionesDeAlma(md) {
  const secciones = [];
  let actual = null;
  let parrafo = [];
  let lista = null;
  const cierra = () => {
    if (parrafo.length) { actual.bloques.push({ tipo: 'p', texto: parrafo.join(' ') }); parrafo = []; }
    lista = null;
  };
  for (const cruda of md.split('\n')) {
    const l = cruda.trimEnd();
    const titulo = l.match(/^# (.+)$/);
    if (titulo) { if (actual) cierra(); actual = { titulo: titulo[1].trim(), bloques: [] }; secciones.push(actual); continue; }
    if (!actual) { if (l.trim()) throw new Error('Un alma empieza por «# Identidad»: hay texto antes del primer título.'); continue; }
    if (!l.trim()) { cierra(); continue; }
    const item = l.match(/^- (.+)$/);
    if (item) {
      if (parrafo.length) cierra();
      if (!lista) { lista = { tipo: 'lista', items: [] }; actual.bloques.push(lista); }
      lista.items.push(item[1]);
      continue;
    }
    const cita = l.match(/^> (.+)$/);
    if (cita) {
      cierra();
      // «> «Palabra es palabra.» (n.º 1)»: el número dice de qué historia sale la frase.
      const m = cita[1].match(/^(.*?)\s+\(n\.º (\d+)([^)]*)\)$/);
      actual.bloques.push(m ? { tipo: 'cita', texto: m[1], numero: +m[2], nota: m[3].replace(/^[,\s]+/, '') } : { tipo: 'cita', texto: cita[1] });
      continue;
    }
    lista = null;
    parrafo.push(l.trim());
  }
  if (actual) cierra();
  return secciones;
}

// Comprueba todas las almas. Devuelve la lista de problemas (vacía si todo está bien).
export function validaAlmas() {
  const problemas = [];
  const guiones = {};
  for (const archivo of listaHistorias()) { const g = leeGuion(archivo); guiones[g.numero] = readFileSync(g.ruta, 'utf8'); }
  const biblia = readFileSync(BIBLIA, 'utf8');
  for (const [id, ficha] of Object.entries(ELENCO)) {
    if (!existsSync(rutaAlma(id))) { problemas.push(`A ${id} le falta el alma: chispas/almas/${id}.md.`); continue; }
    const md = leeAlma(id);
    let secciones;
    try { secciones = seccionesDeAlma(md); } catch (e) { problemas.push(`Alma de ${id}: ${e.message}`); continue; }
    const titulos = secciones.map((s) => s.titulo);
    if (titulos.join('|') !== SECCIONES_ALMA.join('|')) problemas.push(`Alma de ${id}: las secciones deben ser, en orden, ${SECCIONES_ALMA.join(' · ')}. Tiene: ${titulos.join(' · ')}.`);
    const de = (t) => secciones.find((s) => s.titulo === t);
    if (!de('Identidad')?.bloques.some((b) => b.tipo === 'p')) problemas.push(`Alma de ${id}: «Identidad» necesita un párrafo que diga quién es.`);
    for (const t of ['Estilo', 'Evitar', 'Ante la duda', 'Con los demás']) {
      const cuantos = de(t)?.bloques.filter((b) => b.tipo === 'lista').reduce((a, b) => a + b.items.length, 0) || 0;
      if (cuantos < 2) problemas.push(`Alma de ${id}: «${t}» necesita al menos dos renglones.`);
    }
    const citas = de('Así suena')?.bloques.filter((b) => b.tipo === 'cita') || [];
    if (citas.length < 2) problemas.push(`Alma de ${id}: «Así suena» necesita al menos dos citas.`);
    for (const c of citas) {
      if (!c.numero) continue;
      const frase = c.texto.replace(/^«|»$/g, '');
      if (!guiones[c.numero]) problemas.push(`Alma de ${id}: cita del n.º ${c.numero}, que no existe.`);
      else if (!guiones[c.numero].includes(frase)) problemas.push(`Alma de ${id}: la cita «${frase.slice(0, 50)}…» no está en el guion del n.º ${c.numero}. Las citas se copian tal cual.`);
    }
    // Canon: Cinco y Patacón no hablan, tampoco en su alma.
    if (ficha.tipo !== 'humano' && !/No hablás/.test(md)) problemas.push(`Alma de ${id}: es un animal y no habla; su «Estilo» tiene que decirlo («No hablás»).`);
    if (!biblia.includes(`almas/${id}.md`)) problemas.push(`personajes.md no enlaza el alma de ${id} (almas/${id}.md).`);
  }
  if (existsSync(CARPETA_ALMAS)) {
    for (const f of readdirSync(CARPETA_ALMAS)) {
      if (f.endsWith('.md') && !ELENCO[f.replace(/\.md$/, '')]) problemas.push(`chispas/almas/${f} no corresponde a nadie del elenco.`);
    }
  }
  return problemas;
}
