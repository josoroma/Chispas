// El plan de ilustraciones de una historia: qué viñetas se pintan, con quién, haciendo qué y dónde.
// Vive junto a los originales, en chispas/arte/historias/NN-titulo/plan.json. El guion (el .md) no se toca.
import { readFileSync, existsSync, writeFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { RAIZ } from './guion.mjs';
import { trabajoEscena, nombraPersonajes, FORMATOS } from './ilustrar.mjs';
import { ELENCO } from '../elenco.mjs';
import { LUGARES } from '../estilos.mjs';

export const carpetaDe = (g) => g.archivo.replace(/\.md$/, '');
export const carpetaArte = (g) => join(RAIZ, 'arte', 'historias', carpetaDe(g));
export const rutaPlan = (g) => join(carpetaArte(g), 'plan.json');
const dos = (k) => String(k).padStart(2, '0');

// «portada», «final» o «p3.v5» → { tipo, pagina, vineta, nombre (de ahí sale la semilla), archivo }.
export function ancla(g, en) {
  const n = `n${dos(g.numero)}`;
  if (en === 'portada' || en === 'final') return { tipo: en, nombre: `${n}-${en}`, archivo: `${en}.png` };
  const m = String(en).match(/^p(\d+)\.v(\d+)$/);
  if (!m) return null;
  return { tipo: 'vineta', pagina: +m[1], vineta: +m[2], nombre: `${n}-p${dos(m[1])}-v${m[2]}`, archivo: `p${dos(m[1])}-v${m[2]}.png` };
}

export function leePlan(g) {
  const ruta = rutaPlan(g);
  if (!existsSync(ruta)) throw new Error(`La historia ${g.numero} no tiene plan de ilustraciones (${ruta.replace(RAIZ + '/', 'chispas/')}). Créelo con «plan ${g.numero}».`);
  let plan;
  try { plan = JSON.parse(readFileSync(ruta, 'utf8')); } catch (e) { throw new Error(`El plan de la historia ${g.numero} no es JSON válido: ${e.message}`); }
  plan.ilustraciones = (plan.ilustraciones || []).map((i) => ({ ...i, ...(ancla(g, i.en) || {}), ruta: ancla(g, i.en) ? join(carpetaArte(g), ancla(g, i.en).archivo) : null }));
  plan.acotaciones = plan.acotaciones || {};
  return plan;
}

// Jerga de dibujante que no debe llegar a quien lee. Si una viñeta sin ilustración empieza así, pide su acotación.
const JERGA = /^(Panorámica|Primer(ísimo)? plano|Plano |Viñeta |La viñeta |Tira |Contrapicado|Picado|Detalle )/;
export const tieneJerga = (descripcion) => JERGA.test(descripcion) || /Aquí va el título|globo de recuerdo|viñeta/i.test(descripcion);

// Devuelve [{ nivel: 'error' | 'aviso', msg }].
export function validaPlan(g, plan) {
  const r = [];
  const error = (msg) => r.push({ nivel: 'error', msg });
  const aviso = (msg) => r.push({ nivel: 'aviso', msg });
  const vistos = new Set();
  for (const i of plan.ilustraciones) {
    const donde = `«${i.en}»`;
    if (!i.tipo) { error(`${donde}: el ancla debe ser «portada», «final» o «pN.vN».`); continue; }
    if (vistos.has(i.en)) error(`${donde} está dos veces.`);
    vistos.add(i.en);
    if (i.tipo === 'vineta') {
      const p = g.paginas.find((x) => x.numero === i.pagina);
      if (!p) error(`${donde}: la historia no tiene página ${i.pagina}.`);
      else if (!p.vinetas.find((v) => v.numero === i.vineta)) error(`${donde}: la página ${i.pagina} no tiene viñeta ${i.vineta}.`);
    }
    for (const id of i.personajes || []) if (!ELENCO[id]) error(`${donde}: «${id}» no es un ID del elenco.`);
    if ((i.personajes || []).length > 3 && i.tipo !== 'final') aviso(`${donde}: con ${i.personajes.length} personajes el modelo suele duplicar a alguno. Mejor tres o menos; si no, pinte variantes y cuente.`);
    if (!i.accion) error(`${donde}: falta «accion» (en inglés).`);
    else {
      if (i.sin !== undefined && !Array.isArray(i.sin)) error(`${donde}: «sin» debe ser una lista de IDs, como ["ISA", "RUBY"].`);
      try { nombraPersonajes(i.accion, i.personajes || [], Array.isArray(i.sin) ? i.sin : []); } catch (e) { error(`${donde}: ${e.message}`); }
      for (const id of i.personajes || []) if (!i.accion.includes(`{${id}}`)) aviso(`${donde}: ${id} está en «personajes» pero la acción no lo nombra como {${id}}.`);
      if (/[áéíóúñ¿¡]/i.test(i.accion)) aviso(`${donde}: la acción parece estar en español; el modelo la entiende mejor en inglés.`);
    }
    if (i.lugar && /^[A-Z_]+$/.test(i.lugar) && !LUGARES[i.lugar]) error(`${donde}: no existe el lugar «${i.lugar}». Hay: ${Object.keys(LUGARES).join(', ')}.`);
    if (!i.lugar) aviso(`${donde}: sin «lugar» sale el fondo botánico de los retratos.`);
    if (i.formato && !FORMATOS[i.formato]) error(`${donde}: formato desconocido «${i.formato}».`);
    if (!i.alt) error(`${donde}: falta «alt», la descripción en español para quien no ve la imagen.`);
  }
  if (!vistos.has('portada')) error('Falta la ilustración de «portada».');
  if (!vistos.has('final')) error('Falta la ilustración «final».');
  for (const p of g.paginas) {
    if (!plan.ilustraciones.some((i) => i.pagina === p.numero)) aviso(`La página ${p.numero} no tiene ninguna ilustración.`);
    for (const v of p.vinetas) {
      const clave = `${p.numero}.${v.numero}`;
      const pintada = plan.ilustraciones.some((i) => i.pagina === p.numero && i.vineta === v.numero);
      if (!pintada && plan.acotaciones[clave] === undefined && tieneJerga(v.descripcion)) aviso(`Viñeta ${clave}: su descripción trae jerga de dibujante («${v.descripcion.slice(0, 40)}…»). Escriba su acotación en el plan.`);
    }
  }
  for (const clave of Object.keys(plan.acotaciones)) {
    const m = clave.match(/^(\d+)\.(\d+)$/);
    const p = m && g.paginas.find((x) => x.numero === +m[1]);
    if (!p || !p.vinetas.find((v) => v.numero === +m[2])) error(`Acotación «${clave}»: esa viñeta no existe.`);
  }
  return r;
}

// Los trabajos para el pintor. solo: lista de anclas («p3.v5»); rehacer: repinta aunque exista.
export function trabajosDePintura(g, plan, o = {}) {
  const { solo = null, rehacer = false, variante } = o;
  return plan.ilustraciones
    .filter((i) => i.tipo && (!solo || solo.includes(i.en)))
    .map((i) => trabajoEscena({
      nombre: i.nombre, personajes: i.personajes || [], accion: i.accion, lugar: i.lugar || '', luz: i.luz || '', extras: !!i.extras, sin: i.sin || [],
      formato: i.formato || (i.tipo === 'portada' ? 'alto' : 'ancho'), variante: variante ?? i.variante ?? 0, rehacer, salida: i.ruta,
    }));
}

// Esqueleto de plan para una historia que todavía no lo tiene: una entrada por página, por llenar.
export function nuevoPlan(g) {
  const ruta = rutaPlan(g);
  if (existsSync(ruta)) throw new Error(`Ya existe ${ruta.replace(RAIZ + '/', 'chispas/')}.`);
  const vacia = (en, nota) => ({ en, personajes: [], accion: '', lugar: '', alt: '', _nota: nota });
  const plan = {
    historia: g.numero,
    ilustraciones: [
      vacia('portada', 'Formato alto. Uno o dos personajes, cielo despejado arriba para el logotipo.'),
      ...g.paginas.map((p) => vacia(`p${p.numero}.v?`, `Escoja la viñeta más visual de la página ${p.numero} (tiene ${p.vinetas.length}).`)),
      vacia('final', 'La última imagen: lleva los dos logotipos y el «Continuará».'),
    ],
    acotaciones: {},
  };
  mkdirSync(carpetaArte(g), { recursive: true });
  writeFileSync(ruta, JSON.stringify(plan, null, 2) + '\n');
  return ruta;
}
