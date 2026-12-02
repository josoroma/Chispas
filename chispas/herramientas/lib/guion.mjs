// Lectura, validación y andamio de los guiones de chispas/historias.
import { readFileSync, readdirSync, writeFileSync, existsSync } from 'node:fs';
import { join, dirname, basename } from 'node:path';
import { fileURLToPath } from 'node:url';
import { ELENCO } from '../elenco.mjs';

export const RAIZ = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
export const DIR_HISTORIAS = join(RAIZ, 'historias');
export const BIBLIA = join(RAIZ, 'personajes.md');
export const LUGARES = ['PUNTA_CANDELILLA', 'LA_PANGA', 'LAS_CHISPAS', 'RIO_ARRIBA'];
const SECCIONES = ['Ideas que quedan sembradas', 'Queda establecido para historias futuras', 'Notas de tono y dibujo'];
const NO_HABLAN = ['CINCO', 'PATACON'];
const ROTULOS = ['TÍTULO', 'CARTELA', 'ONOMATOPEYA', 'POSTAL', 'RADIO'];

export function listaHistorias() {
  return readdirSync(DIR_HISTORIAS).filter((f) => /^\d\d-.*\.md$/.test(f)).sort();
}

export function rutaHistoria(ref) {
  if (existsSync(ref)) return ref;
  const directa = join(DIR_HISTORIAS, ref);
  if (existsSync(directa)) return directa;
  const num = String(ref).padStart(2, '0');
  const hallada = listaHistorias().find((f) => f.startsWith(`${num}-`));
  if (!hallada) throw new Error(`No encuentro la historia «${ref}» en ${DIR_HISTORIAS}`);
  return join(DIR_HISTORIAS, hallada);
}

const ids = (texto) => [...texto.matchAll(/`([A-ZÑ_]+)`/g)].map((m) => m[1]);

// Convierte un guion en datos: páginas, viñetas, diálogos, cartelas y secciones de cierre.
export function leeGuion(ref) {
  const ruta = rutaHistoria(ref);
  const texto = readFileSync(ruta, 'utf8');
  const g = { archivo: basename(ruta), ruta, numero: null, titulo: null, declarado: {}, reparto: [], lugares: '', trata: '', paginas: [], secciones: {}, texto };
  let pagina = null;
  let vineta = null;
  let seccion = null;
  for (const linea of texto.split('\n')) {
    let m;
    if ((m = linea.match(/^# Chispas n\.º (\d+) — «(.+)»\s*$/))) { g.numero = +m[1]; g.titulo = m[2]; continue; }
    if ((m = linea.match(/^\*\*Extensión:\*\* (\d+) páginas, (\d+) viñetas/))) { g.declarado = { paginas: +m[1], vinetas: +m[2] }; continue; }
    if (linea.startsWith('**Reparto:**')) { g.reparto = ids(linea); continue; }
    if (linea.startsWith('**Lugares:**')) { g.lugares = linea.replace('**Lugares:**', '').trim(); continue; }
    if (linea.startsWith('**De qué trata:**')) { g.trata = linea.replace('**De qué trata:**', '').trim(); continue; }
    if ((m = linea.match(/^## PÁGINA (\d+)\s*$/))) { pagina = { numero: +m[1], vinetas: [] }; g.paginas.push(pagina); vineta = null; seccion = null; continue; }
    if ((m = linea.match(/^## (.+?)\s*$/))) { seccion = m[1]; g.secciones[seccion] = []; pagina = null; vineta = null; continue; }
    if (seccion) { if (linea.startsWith('- ')) g.secciones[seccion].push(linea.slice(2).trim()); continue; }
    if (!pagina) continue;
    if ((m = linea.match(/^\*\*Viñeta (\d+)\*\* — ?(.*)$/))) {
      // lineas guarda todo en el orden en que está escrito (lo usa la página web); los demás campos lo agrupan por tipo.
      vineta = { numero: +m[1], descripcion: m[2].trim(), ids: ids(m[2]), dialogos: [], cartelas: [], onomatopeyas: [], titulo: null, otros: [], lineas: [] };
      pagina.vinetas.push(vineta);
      continue;
    }
    if (vineta && (m = linea.match(/^- ([^:]+): (.*)$/))) {
      const quien = m[1].trim();
      const dicho = m[2].trim();
      if (quien === 'TÍTULO') { vineta.titulo = dicho; vineta.lineas.push({ tipo: 'titulo', texto: dicho }); }
      else if (quien === 'CARTELA') { vineta.cartelas.push(dicho); vineta.lineas.push({ tipo: 'cartela', texto: dicho }); }
      else if (quien === 'ONOMATOPEYA') { vineta.onomatopeyas.push(dicho); vineta.lineas.push({ tipo: 'onomatopeya', texto: dicho }); }
      else if (ROTULOS.includes(quien)) { vineta.otros.push({ rotulo: quien, texto: dicho }); vineta.lineas.push({ tipo: 'rotulo', rotulo: quien, texto: dicho }); }
      else {
        const pm = quien.match(/^(.*?)\s*\((.+)\)$/);
        const nombres = (pm ? pm[1] : quien).split(/,| y /).map((x) => x.trim()).filter(Boolean);
        const d = { quien: nombres, acotacion: pm ? pm[2] : '', texto: dicho };
        vineta.dialogos.push(d);
        vineta.lineas.push({ tipo: 'dialogo', ...d });
      }
    }
  }
  return g;
}

// Devuelve una lista de { nivel: 'error' | 'aviso', msg }.
export function validaGuion(g) {
  const r = [];
  const error = (msg) => r.push({ nivel: 'error', msg });
  const aviso = (msg) => r.push({ nivel: 'aviso', msg });
  if (!g.numero || !g.titulo) error('Falta el encabezado «# Chispas n.º N — «Título»».');
  const totalVinetas = g.paginas.reduce((a, p) => a + p.vinetas.length, 0);
  if (g.declarado.paginas !== g.paginas.length) error(`Extensión declara ${g.declarado.paginas} páginas y hay ${g.paginas.length}.`);
  if (g.declarado.vinetas !== totalVinetas) error(`Extensión declara ${g.declarado.vinetas} viñetas y hay ${totalVinetas}.`);
  if (g.paginas.length !== 10) aviso(`La serie usa 10 páginas; esta tiene ${g.paginas.length}.`);
  if (totalVinetas < 50 || totalVinetas > 60) aviso(`La serie usa entre 55 y 57 viñetas; esta tiene ${totalVinetas}.`);
  g.paginas.forEach((p, i) => {
    if (p.numero !== i + 1) error(`Página fuera de orden: esperaba ${i + 1} y encontré ${p.numero}.`);
    p.vinetas.forEach((v, k) => {
      if (v.numero !== k + 1) error(`Página ${p.numero}: esperaba la viñeta ${k + 1} y encontré la ${v.numero}.`);
      if (!v.descripcion) error(`Página ${p.numero}, viñeta ${v.numero}: sin descripción.`);
      for (const d of v.dialogos) {
        for (const q of d.quien) {
          if (NO_HABLAN.includes(q)) error(`Página ${p.numero}, viñeta ${v.numero}: ${q} no habla. Se expresa con ONOMATOPEYA, gestos o globos con dibujos.`);
        }
        if (d.quien.includes('NAMU') && /\b(vos|tenés|querés|podés|sabés|mirá|vení|decime|andá|hacé|sos)\b/i.test(d.texto)) {
          aviso(`Página ${p.numero}, viñeta ${v.numero}: Namú habla de usted, y aquí vosea («${d.texto.slice(0, 40)}…»).`);
        }
      }
    });
  });
  const conocidos = new Set([...Object.keys(ELENCO), ...LUGARES]);
  const usados = new Set();
  for (const p of g.paginas) for (const v of p.vinetas) for (const id of v.ids) usados.add(id);
  for (const id of new Set(ids(g.texto))) if (!conocidos.has(id)) error(`El ID \`${id}\` no existe en la biblia. Los extras van sin comillas invertidas.`);
  for (const id of g.reparto) if (!ELENCO[id]) error(`Reparto: \`${id}\` no es un personaje del elenco.`);
  for (const id of usados) if (ELENCO[id] && !g.reparto.includes(id)) error(`\`${id}\` aparece en el guion y no está en el Reparto.`);
  for (const id of g.reparto) if (!usados.has(id)) aviso(`\`${id}\` está en el Reparto y no aparece en ninguna viñeta.`);
  for (const s of SECCIONES) {
    if (!g.secciones[s]) error(`Falta la sección «${s}».`);
    else if (!g.secciones[s].length) error(`La sección «${s}» está vacía.`);
  }
  const titulos = g.paginas.flatMap((p) => p.vinetas.filter((v) => v.titulo).map((v) => ({ p: p.numero, t: v.titulo })));
  if (titulos.length !== 1) error(`Tiene que haber una sola línea «- TÍTULO:» (hay ${titulos.length}).`);
  else {
    if (titulos[0].p > 2) aviso(`El título va en la página 1 o 2; está en la ${titulos[0].p}.`);
    if (g.titulo && !titulos[0].t.includes(g.titulo)) error(`La línea TÍTULO («${titulos[0].t}») no coincide con el encabezado («${g.titulo}»).`);
  }
  const hayChispa = g.paginas.some((p) => p.vinetas.some((v) => v.dialogos.some((d) => /chispa/i.test(d.texto) && /[¡!]|^Chispa\.$/.test(d.texto))));
  if (!hayChispa) error('Nadie grita «¡Chispa!». Cada historia tiene su viñeta de chispa.');
  const ultima = g.paginas.at(-1)?.vinetas.at(-1);
  const cierre = ultima?.cartelas.at(-1) || '';
  if (!/CONTINUARÁ en «.+»|^FIN/.test(cierre)) error('La última viñeta termina con «- CARTELA: CONTINUARÁ en «…».» o «- CARTELA: FIN …».');
  if (/PENDIENTE/.test(g.texto)) error('Quedan marcas PENDIENTE del andamio.');
  if (/moraleja:/i.test(g.texto.split('## Ideas que quedan sembradas')[0] || '')) aviso('Aparece «moraleja» en el guion: las ideas pasan en la acción, no se dicen.');
  return r;
}

// Valida todas las historias y la cadena entre ellas.
export function validaTodo() {
  const informe = [];
  const guiones = listaHistorias().map((f) => leeGuion(f));
  const biblia = existsSync(BIBLIA) ? readFileSync(BIBLIA, 'utf8') : '';
  guiones.forEach((g, i) => {
    const r = validaGuion(g);
    if (g.numero !== i + 1) r.push({ nivel: 'error', msg: `El archivo ${g.archivo} dice ser el n.º ${g.numero} y ocupa el lugar ${i + 1}.` });
    if (!g.archivo.startsWith(String(g.numero).padStart(2, '0') + '-')) r.push({ nivel: 'error', msg: 'El nombre del archivo no empieza con el número de la historia.' });
    const sig = guiones[i + 1];
    const cierre = g.paginas.at(-1)?.vinetas.at(-1)?.cartelas.at(-1) || '';
    const m = cierre.match(/CONTINUARÁ en «(.+)»/);
    if (sig && m && m[1] !== sig.titulo) r.push({ nivel: 'error', msg: `Anuncia «${m[1]}» y la siguiente historia se llama «${sig.titulo}».` });
    if (sig && !m && !/^FIN/.test(cierre)) r.push({ nivel: 'error', msg: 'No anuncia la historia siguiente.' });
    if (biblia && !biblia.includes(`historias/${g.archivo}`)) r.push({ nivel: 'error', msg: 'No está en la tabla «Historias escritas» de personajes.md.' });
    informe.push({ guion: g, resultado: r });
  });
  return informe;
}

const sinAcentos = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
export const slug = (s) => sinAcentos(s).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

// Lo que hay que tener a la vista antes de escribir la historia siguiente.
export function contexto() {
  const archivos = listaHistorias();
  const ultimo = leeGuion(archivos.at(-1));
  const biblia = existsSync(BIBLIA) ? readFileSync(BIBLIA, 'utf8') : '';
  const semillas = (biblia.split('## Semillas de historias')[1] || '').split('\n## ')[0].split('\n').filter((l) => l.startsWith('- ')).map((l) => l.slice(2));
  return {
    siguiente: ultimo.numero + 1,
    ultimo: { numero: ultimo.numero, titulo: ultimo.titulo, archivo: ultimo.archivo, cierre: ultimo.paginas.at(-1)?.vinetas.at(-1)?.cartelas.at(-1) || '' },
    establecido: ultimo.secciones['Queda establecido para historias futuras'] || [],
    semillas,
    elenco: Object.entries(ELENCO).map(([id, f]) => `${id} — ${f.completo}`),
  };
}

// Crea el archivo de la historia siguiente con el formato de la serie y marcas PENDIENTE.
export function nuevaHistoria(titulo) {
  const ctx = contexto();
  const num = ctx.siguiente;
  const archivo = `${String(num).padStart(2, '0')}-${slug(titulo)}.md`;
  const ruta = join(DIR_HISTORIAS, archivo);
  if (existsSync(ruta)) throw new Error(`Ya existe ${archivo}`);
  const paginas = Array.from({ length: 10 }, (_, i) => {
    const p = i + 1;
    let cuerpo = `## PÁGINA ${p}\n\n**Viñeta 1** — PENDIENTE.${p === 1 ? ' Panorámica a todo el ancho. Aquí va el título.' : ''}\n`;
    if (p === 1) cuerpo += `\n- TÍTULO: CHISPAS — ${titulo}\n- CARTELA: PENDIENTE\n`;
    if (p === 10) cuerpo += `\n- CARTELA: CONTINUARÁ en «PENDIENTE».\n`;
    return cuerpo;
  }).join('\n---\n\n');
  const texto = `# Chispas n.º ${num} — «${titulo}»

**Extensión:** 10 páginas, 0 viñetas.
**Reparto:** \`ISA\`, \`CINCO\`, \`RUBY\`, \`NAMU\`, \`PATACON\`.
**Lugares:** \`PUNTA_CANDELILLA\` y \`LA_PANGA\`.
**De qué trata:** PENDIENTE

Los personajes se citan por su ID de [personajes.md](../personajes.md). PENDIENTE: cuándo pasa respecto al n.º ${ctx.ultimo.numero}.

---

${paginas}
---

## Ideas que quedan sembradas

Ninguna se dice como moraleja; todas pasan en la acción.

- **PENDIENTE:** PENDIENTE

## Queda establecido para historias futuras

- PENDIENTE

## Notas de tono y dibujo

- PENDIENTE
`;
  writeFileSync(ruta, texto);
  return { ruta, archivo, numero: num, contexto: ctx };
}
