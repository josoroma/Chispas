#!/usr/bin/env node
// Taller de Chispas: arte del elenco (render 3D a PNG) y arnés para escribir, validar y bocetar historias.
// Uso: node chispas/herramientas/chispas.mjs <comando> [opciones]   (ver «ayuda»)
import { readFileSync, existsSync, statSync, readdirSync } from 'node:fs';
import { join, resolve, relative, basename } from 'node:path';
import { ELENCO, PRINCIPALES, APOYO } from './elenco.mjs';
import { planFigura, planTarjeta, planTarjetaIlustrada, planReferencia, planReferenciaGrupo, planHoja, planGrupo, planElenco, planElencoIlustrado, planLogo, planChispa } from './lib/laminas.mjs';
import { pinta, trabajoPersonaje, trabajoGrupo, trabajoRetoque, listoParaPintar, PINTOR, NOMBRE_PINTOR } from './lib/ilustrar.mjs';
import { extra, EXTRAS_FIJOS } from './lib/extras.mjs';
import { planEscena, planPagina } from './lib/escena.mjs';
import { RAIZ, leeGuion, validaTodo, validaGuion, contexto, nuevaHistoria, listaHistorias } from './lib/guion.mjs';
import { POSES } from './lib/humano.mjs';
import { EXPRESIONES } from './lib/cara.mjs';
import { GESTOS_CERDO, GESTOS_PERRO } from './lib/animales.mjs';
import { FONDOS } from './lib/fondos.mjs';
import { renderiza, navegador } from './tres/render.mjs';
import { ESTILOS, promptPersonaje, promptGrupo, NOTA_REFERENCIA, promptSDXL, LORA_STORYBOOK } from './estilos.mjs';
import { writeFileSync, mkdirSync } from 'node:fs';
import { leePlan, validaPlan, trabajosDePintura, nuevoPlan, rutaPlan, carpetaArte } from './lib/plan.mjs';
import { planPortada, planFinal, rotuloFinal } from './lib/portadas.mjs';
import { escribeSitio, estado, SITIO, REPO } from './lib/sitio.mjs';
import { validaAlmas, rutaAlma, leeAlma, slugDe } from './lib/almas.mjs';

const ARTE = join(RAIZ, 'arte');
const TALLER = join(RAIZ, 'herramientas');
const [comando, ...resto] = process.argv.slice(2);

function opciones(args) {
  const o = { _: [] };
  for (let i = 0; i < args.length; i++) {
    const a = args[i];
    if (a.startsWith('--')) {
      const sig = args[i + 1];
      if (sig === undefined || sig.startsWith('--')) o[a.slice(2)] = true;
      else { o[a.slice(2)] = sig; i++; }
    } else o._.push(a);
  }
  return o;
}

const slug = (s) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

// Todo el arte de la biblia, como lista de trabajos para una sola sesión del estudio.
function trabajosDeArte() {
  const t = [
    { ...planLogo(true), salida: join(ARTE, 'marca', 'chispas-logo.png') },
    { ...planLogo(false), salida: join(ARTE, 'marca', 'chispas-logo-sin-lema.png') },
    { ...planChispa(), salida: join(ARTE, 'marca', 'chispa.png') },
  ];
  for (const id of Object.keys(ELENCO)) {
    // Si el personaje ya tiene ilustración de libro de cuentos, la tarjeta la usa; si no, lleva el render 3D.
    const ilustracion = join(ARTE, 'ilustraciones', `${id}.png`);
    t.push({ ...(existsSync(ilustracion) ? planTarjetaIlustrada(id, ilustracion) : planTarjeta(id)), salida: join(ARTE, 'personajes', `${id}.png`) });
    t.push({ ...planReferencia(id), salida: join(ARTE, 'referencias', `${id}.png`) });
    t.push({ ...planFigura(id), salida: join(ARTE, 'figuras', `${id}.png`) });
    t.push({ ...planHoja(id), salida: join(ARTE, 'hojas', `${id}.png`) });
  }
  t.push({ ...planReferenciaGrupo(), salida: join(ARTE, 'referencias', 'GRUPO.png') });
  t.push({ ...planGrupo(), salida: join(ARTE, 'grupo', 'las-chispas.png') });
  t.push({ ...planGrupo({ fondo: 'noche' }), salida: join(ARTE, 'grupo', 'las-chispas-noche.png') });
  t.push({ ...planElenco(), salida: join(ARTE, 'grupo', 'elenco.png') });
  // La lámina del elenco ilustrado, con los personajes que ya tengan ilustración.
  const rutas = Object.fromEntries(Object.keys(ELENCO).map((id) => [id, join(ARTE, 'ilustraciones', `${id}.png`)]).filter(([, r]) => existsSync(r)));
  if (Object.keys(rutas).length) t.push({ ...planElencoIlustrado(rutas), salida: join(ARTE, 'ilustraciones', 'elenco.png') });
  return t;
}

const AYUDA = `Taller de Chispas

  ARTE (render 3D a PNG; necesita Chrome o Chromium y «npm install» en chispas/herramientas)
  arte                              Regenera todo chispas/arte/ (marca, tarjetas, figuras, hojas, grupo, elenco)
  personaje ID [--pose P] [--expresion E] [--mira der] [--giro G] [--chispa] [--busto] [--tarjeta | --hoja] [--salida ruta.png]
  extra "Nombre" [--edad nino|adulto|mayor] [--genero f|m] [--pose P] [--expresion E] [--salida ruta.png]
  grupo [--fondo atardecer|noche|playa] [--salida ruta.png]
  elenco [--salida ruta.png]
  escena archivo.json [--salida ruta.png]
  storyboard N [--pagina P] [--salida carpeta]
  catalogo                          IDs, poses, expresiones, fondos, objetos y extras fijos

  ILUSTRACIÓN DE LIBRO DE CUENTOS (la semilla sale del nombre)
  Pintor: CHISPAS_PINTOR=local (FLUX.2 klein 4B en esta Mac; por defecto) u openrouter (Seedream 5.0 Pro; cuesta por imagen y pide OPENROUTER_API_KEY en .env)
  ilustrar ID [ID…]|grupo|todos [--accion "running, laughing"] [--lugar "on the beach at sunset"] [--variante N] [--rehacer] [--estilo acuarela|tinta|retro]\n           [--referencia auto|ninguna|ilustracion|3d] [--semilla N] [--salida ruta.png]
  prompt ID|grupo [--estilo acuarela|tinta|retro|storybook] [--accion "waving hello"]
  prompts [--estilo E]              Escribe chispas/arte/prompts/<estilo>.md con el prompt de cada personaje

  PUBLICACIÓN (sitio de GitHub Pages en docs/, una carpeta por historia)
  plan N                            Crea el esqueleto del plan de ilustraciones de la historia N (arte/historias/NN-titulo/plan.json)
  plan N --validar                  Revisa el plan contra el guion sin pintar nada
  publicar N [--solo p3.v5,final] [--rehacer] [--sin-pintar]
                                    Pinta lo que falte del plan, arma portada y final con los logotipos y escribe docs/historias/NN-titulo/
  sitio                             Reescribe docs/: estilos, portada, las historias publicadas y la página de cada personaje con su alma
  almas                             Revisa las almas (almas/ID.md): secciones, citas contra los guiones y enlaces desde la biblia

  HISTORIAS
  contexto                          Qué quedó establecido, qué semillas hay y cuál es el número siguiente
  nueva "Título"                    Crea el archivo de la historia siguiente con el formato de la serie
  validar [N]                       Revisa una historia o todas: viñetas, IDs, reparto, secciones, cadena
  guion N                           El guion N como JSON (páginas, viñetas, diálogos)
  revisar                           Comprobación completa: estudio 3D listo, arte al día, biblia enlazada, guiones válidos, almas y sitio al día
`;

async function principal() {
  const o = opciones(resto);
  const numero = (v) => (v === undefined || v === true ? undefined : +v);
  switch (comando) {
    case 'arte': {
      const t = trabajosDeArte();
      console.log(`Renderizando ${t.length} láminas…`);
      await renderiza(t, { espera: 600000 });
      break;
    }
    case 'personaje': {
      const id = (o._[0] || '').toUpperCase();
      if (!ELENCO[id]) throw new Error(`ID desconocido: «${o._[0]}». Válidos: ${Object.keys(ELENCO).join(', ')}`);
      const op = { pose: o.pose === true ? undefined : o.pose, expresion: o.expresion === true ? undefined : o.expresion, mira: o.mira === true ? undefined : o.mira, chispa: !!o.chispa, giro: numero(o.giro), mirada: numero(o.mirada) };
      const plan = o.tarjeta ? planTarjeta(id, op) : o.hoja ? planHoja(id) : planFigura(id, { ...op, encuadre: o.busto ? 'busto' : undefined });
      const sufijo = [op.pose, op.expresion, op.mira && `mira-${op.mira}`, o.busto && 'busto'].filter(Boolean).join('-');
      const salida = o.salida ? resolve(o.salida) : join(ARTE, o.tarjeta ? 'personajes' : o.hoja ? 'hojas' : 'figuras', `${id}${sufijo ? '-' + sufijo : ''}.png`);
      await renderiza([{ ...plan, salida }]);
      break;
    }
    case 'extra': {
      const nombre = o._[0];
      if (!nombre) throw new Error('Falta el nombre del extra, entre comillas.');
      const f = extra(nombre, { edad: o.edad === true ? undefined : o.edad, genero: o.genero === true ? undefined : o.genero });
      const salida = o.salida ? resolve(o.salida) : join(ARTE, 'extras', `${slug(nombre)}.png`);
      await renderiza([{ ...planFigura(f, { pose: o.pose === true ? undefined : o.pose, expresion: o.expresion === true ? undefined : o.expresion }), salida }]);
      break;
    }
    case 'grupo': {
      const fondoNombre = o.fondo === true ? undefined : o.fondo;
      const salida = o.salida ? resolve(o.salida) : join(ARTE, 'grupo', fondoNombre && fondoNombre !== 'atardecer' ? `las-chispas-${fondoNombre}.png` : 'las-chispas.png');
      await renderiza([{ ...planGrupo({ fondo: fondoNombre }), salida }]);
      break;
    }
    case 'elenco':
      await renderiza([{ ...planElenco(), salida: o.salida ? resolve(o.salida) : join(ARTE, 'grupo', 'elenco.png') }]);
      break;
    case 'escena': {
      const archivo = o._[0];
      if (!archivo) throw new Error('Falta el archivo JSON de la escena.');
      const e = JSON.parse(readFileSync(resolve(archivo), 'utf8'));
      const lista = Array.isArray(e) ? e : [e];
      const dir = o.salida && lista.length > 1 ? resolve(o.salida) : join(ARTE, 'escenas');
      await renderiza(lista.map((esc, i) => ({
        ...planEscena(esc),
        salida: o.salida && lista.length === 1 ? resolve(o.salida) : join(dir, `${esc.semilla || `${basename(archivo, '.json')}${lista.length > 1 ? '-' + (i + 1) : ''}`}.png`),
      })));
      break;
    }
    case 'storyboard': {
      const g = leeGuion(o._[0]);
      const dir = o.salida ? resolve(o.salida) : join(ARTE, 'storyboard', g.archivo.replace(/\.md$/, ''));
      const memoria = {};
      console.log(`Storyboard del n.º ${g.numero} — «${g.titulo}»`);
      const t = [];
      for (const p of g.paginas) {
        const plan = planPagina(g, p.numero, memoria);
        if (!o.pagina || +o.pagina === p.numero) t.push({ ...plan, salida: join(dir, `pagina-${String(p.numero).padStart(2, '0')}.png`) });
      }
      await renderiza(t, { espera: 600000 });
      break;
    }
    case 'ilustrar': {
      // Ilustración de libro de cuentos con el pintor que diga CHISPAS_PINTOR (local u openrouter). La semilla sale del nombre.
      const faltas = listoParaPintar();
      if (faltas.length) throw new Error(faltas.join('\n'));
      const quienes = o._.map((x) => x.toUpperCase());
      if (!quienes.length) throw new Error(`Diga a quién ilustrar: uno o varios ID (${Object.keys(ELENCO).join(', ')}), «grupo» o «todos».`);
      const estilo = o.estilo === true || !o.estilo ? 'acuarela' : o.estilo;
      const variante = numero(o.variante);
      const accion = o.accion === true ? '' : o.accion || '';
      const lugar = o.lugar === true ? '' : o.lugar || '';
      if (lugar && !accion) throw new Error('«--lugar» va con «--accion»: el retrato canónico no lleva escenario.');
      const referencia = o['sin-referencia'] ? 'ninguna' : o.referencia === true || !o.referencia ? 'auto' : o.referencia;
      const comun = { estilo, variante, semilla: numero(o.semilla), referencia, accion, lugar, rehacer: !!o.rehacer };
      const corto = (s, n) => slug(s).slice(0, n).replace(/-[^-]*$/, (m) => (slug(s).length > n ? '' : m));   // corta en una palabra entera
      const sufijo = [estilo !== 'acuarela' && estilo, accion && corto(accion, 40), lugar && corto(lugar, 24), variante && `v${variante}`, referencia === '3d' && '3d'].filter(Boolean).join('-');
      // Los retratos van a arte/ilustraciones; las poses (con --accion), a arte/ilustraciones/poses.
      const carpeta = accion ? join(ARTE, 'ilustraciones', 'poses') : join(ARTE, 'ilustraciones');
      const destino = (id) => (o.salida && quienes.length === 1 && quienes[0] !== 'TODOS' ? resolve(o.salida) : join(carpeta, `${id}${sufijo ? '-' + sufijo : ''}.png`));
      const t = [];
      for (const q of quienes.includes('TODOS') ? [...Object.keys(ELENCO), 'GRUPO'] : quienes) {
        if (q === 'GRUPO') t.push({ ...trabajoGrupo(comun), salida: destino('las-chispas') });
        else if (ELENCO[q]) t.push({ ...trabajoPersonaje(q, comun), salida: destino(q) });
        else throw new Error(`No conozco a «${q}». Válidos: ${Object.keys(ELENCO).join(', ')}, grupo, todos.`);
      }
      // Los retratos canónicos que se pinten ahora reciben después su retoque, si lo tienen.
      // Los retoques corrigen manías de FLUX.2 klein (orejas, cola, tonos de piel del grupo): solo van con el pintor local.
      const retoques = PINTOR !== 'local' ? [] : t.filter((x) => (x.modo === 'ninguna' || (x.id === 'GRUPO' && !variante)) && !accion && estilo === 'acuarela' && (x.rehacer || !existsSync(x.salida))).map((x) => trabajoRetoque(x.id, x)).filter(Boolean);
      console.log(`Pintando ${t.length} ilustración(es) con ${NOMBRE_PINTOR}…`);
      await pinta(t);
      if (retoques.length) {
        console.log(`Retocando ${retoques.length} retrato(s): ${retoques.map((x) => x.id).join(', ')}…`);
        await pinta(retoques);
      }
      break;
    }
    case 'prompt': {
      // El prompt de un personaje (o del grupo) para un generador de imágenes.
      const estilo = o.estilo === true || !o.estilo ? 'acuarela' : o.estilo;
      const id = (o._[0] || '').toUpperCase();
      if (estilo === 'storybook') {
        const r = promptSDXL(id, o.accion === true ? '' : o.accion || '');
        console.log(`${r.prompt}\n\nNEGATIVO: ${r.negativo}`);
      } else console.log(id === 'GRUPO' || !id ? promptGrupo(estilo) : promptPersonaje(id, estilo, o.accion === true ? '' : o.accion || ''));
      break;
    }
    case 'prompts': {
      // Un archivo por estilo con el prompt de cada personaje y su render de referencia.
      // Los prompts cortos para SDXL local con el LoRA StoryBookRedmond-V2.
      {
        let md = `# Prompts de Chispas — SDXL con ${LORA_STORYBOOK.repo}\n\nPrompts cortos (SDXL lee unas 77 palabras-pieza). El disparador del LoRA es \`${LORA_STORYBOOK.disparador}\`; etiquetas que admite: ${LORA_STORYBOOK.etiquetas.join(', ')}.\n`;
        for (const id of Object.keys(ELENCO)) {
          const r = promptSDXL(id);
          md += `\n## ${ELENCO[id].nombre} (\`${id}\`)\n\nReferencia para imagen a imagen: [../figuras/${id}.png](../figuras/${id}.png)\n\n\`\`\`text\n${r.prompt}\n\`\`\`\n\nNegativo:\n\n\`\`\`text\n${r.negativo}\n\`\`\`\n`;
        }
        mkdirSync(join(ARTE, 'prompts'), { recursive: true });
        writeFileSync(join(ARTE, 'prompts', 'storybook-sdxl.md'), md);
        console.log(`  ${relative(process.cwd(), join(ARTE, 'prompts', 'storybook-sdxl.md'))}`);
      }
      const estilos = o.estilo && o.estilo !== true ? [o.estilo] : Object.keys(ESTILOS);
      for (const estilo of estilos) {
        const e = ESTILOS[estilo];
        let md = `# Prompts de Chispas — ${e.nombre}\n\nPara cualquier generador de imágenes. Cada bloque se pega tal cual. Si el generador acepta una imagen de referencia, adjunte la que se indica y agregue esta línea al final del prompt:\n\n\`\`\`text\n${NOTA_REFERENCIA}\n\`\`\`\n\n## Las Chispas (grupo)\n\nReferencia: [../grupo/las-chispas.png](../grupo/las-chispas.png)\n\n\`\`\`text\n${promptGrupo(estilo)}\n\`\`\`\n`;
        for (const id of Object.keys(ELENCO)) {
          md += `\n## ${ELENCO[id].nombre} (\`${id}\`)\n\nReferencia: [../figuras/${id}.png](../figuras/${id}.png) · hoja de modelo: [../hojas/${id}.png](../hojas/${id}.png)\n\n\`\`\`text\n${promptPersonaje(id, estilo)}\n\`\`\`\n`;
        }
        const ruta = join(ARTE, 'prompts', `${estilo}.md`);
        mkdirSync(join(ARTE, 'prompts'), { recursive: true });
        writeFileSync(ruta, md);
        console.log(`  ${relative(process.cwd(), ruta)}`);
      }
      break;
    }
    case 'catalogo':
      console.log(JSON.stringify({
        principales: PRINCIPALES, apoyo: APOYO, poses: Object.keys(POSES), expresiones: Object.keys(EXPRESIONES),
        gestosCinco: Object.keys(GESTOS_CERDO), gestosPatacon: Object.keys(GESTOS_PERRO), fondos: Object.keys(FONDOS),
        objetos: ['libreta', 'cuaderno', 'bola', 'baguette', 'copo', 'cacao', 'jicara', 'canasto', 'remo', 'lapiz'],
        accesorios: ['salveque', 'bolso_tejido', 'collar_conchita', 'binoculares', 'llaves'], extrasFijos: Object.keys(EXTRAS_FIJOS),
      }, null, 2));
      break;
    case 'plan': {
      const g = leeGuion(o._[0] ?? '');
      if (o.validar || existsSync(rutaPlan(g))) {
        const r = validaPlan(g, leePlan(g));
        for (const x of r) console.log(`${x.nivel === 'error' ? '✗' : '!'} ${x.msg}`);
        console.log(r.length ? `${r.filter((x) => x.nivel === 'error').length} error(es), ${r.filter((x) => x.nivel === 'aviso').length} aviso(s).` : `✓ El plan del n.º ${g.numero} está completo.`);
        if (r.some((x) => x.nivel === 'error')) process.exitCode = 1;
      } else console.log(`Plan creado: ${relative(process.cwd(), nuevoPlan(g))}. Llénelo y corra «plan ${g.numero} --validar».`);
      break;
    }
    case 'publicar': {
      // De un guion y su plan a una historia publicada: pinta, arma portada y final, y escribe la página.
      const g = leeGuion(o._[0] ?? '');
      const plan = leePlan(g);
      const r = validaPlan(g, plan);
      for (const x of r) console.log(`${x.nivel === 'error' ? '✗' : '!'} ${x.msg}`);
      if (r.some((x) => x.nivel === 'error')) throw new Error('El plan tiene errores: corríjalo antes de publicar.');
      const solo = o.solo && o.solo !== true ? String(o.solo).split(',').map((x) => x.trim()) : null;
      if (solo) for (const en of solo) if (!plan.ilustraciones.some((i) => i.en === en)) throw new Error(`«${en}» no está en el plan. Hay: ${plan.ilustraciones.map((i) => i.en).join(', ')}.`);
      if (!o['sin-pintar']) {
        const faltas = listoParaPintar();
        if (faltas.length) throw new Error(faltas.join('\n'));
        // La variante de cada ilustración se anota en el plan (campo «variante»), no aquí: así la historia se puede repintar igual.
        const t = trabajosDePintura(g, plan, { solo, rehacer: !!o.rehacer });
        const porPintar = t.filter((x) => x.rehacer || !existsSync(x.salida));
        if (porPintar.length) {
          console.log(`Pintando ${porPintar.length} ilustración(es) del n.º ${g.numero} con ${NOMBRE_PINTOR}…`);
          await pinta(porPintar);
        } else console.log('Todas las ilustraciones del plan ya están pintadas.');
      }
      const de = (tipo) => plan.ilustraciones.find((i) => i.tipo === tipo);
      const armar = [];
      if (existsSync(de('portada').ruta)) armar.push({ ...planPortada(g, de('portada').ruta), salida: join(carpetaArte(g), 'portada-armada.png') });
      if (existsSync(de('final').ruta)) armar.push({ ...planFinal(g, de('final').ruta, de('final').rotulo || rotuloFinal(g)), salida: join(carpetaArte(g), 'final-armada.png') });
      if (armar.length) { console.log('Armando portada y final con los logotipos…'); await renderiza(armar, { espera: 120000 }); }
      const e = estado(g);
      if (!e.publicada) { console.log(`La historia ${g.numero} todavía no se publica: ${e.falta}.`); process.exitCode = 1; break; }
      const { escritas, todas } = escribeSitio();
      console.log(`✓ Sitio escrito en ${relative(process.cwd(), SITIO) || 'docs'}: ${escritas.length} historia(s) publicada(s) de ${todas.length}.`);
      console.log(`  Ábrala en ${relative(process.cwd(), join(SITIO, 'historias', g.archivo.replace(/\.md$/, ''), 'index.html'))}`);
      break;
    }
    case 'almas': {
      // Revisa las almas (chispas/almas/ID.md): secciones, citas contra los guiones y enlaces desde la biblia.
      const problemas = validaAlmas();
      if (problemas.length) { problemas.forEach((x) => console.log(`✗ ${x}`)); process.exitCode = 1; } else console.log(`✓ ${Object.keys(ELENCO).length} almas completas: cada cita está en su guion y la biblia las enlaza.`);
      break;
    }
    case 'sitio': {
      const { escritas, todas, personajes } = escribeSitio();
      for (const x of todas) console.log(`${x.publicada ? '✓' : '·'} n.º ${x.g.numero} «${x.g.titulo}»${x.publicada ? '' : `: ${x.falta}`}`);
      console.log(`Sitio escrito en ${relative(process.cwd(), SITIO) || 'docs'}: ${escritas.length} historia(s) publicada(s) y ${personajes.length} personaje(s) con su alma.`);
      break;
    }
    case 'contexto': {
      const c = contexto();
      console.log(`Última historia: n.º ${c.ultimo.numero} — «${c.ultimo.titulo}» (${c.ultimo.archivo})`);
      console.log(`Cierra con: ${c.ultimo.cierre}`);
      console.log(`La siguiente es el n.º ${c.siguiente}.\n\nQueda establecido:`);
      c.establecido.forEach((l) => console.log(`  - ${l}`));
      console.log('\nSemillas de historias (personajes.md):');
      c.semillas.forEach((l) => console.log(`  - ${l}`));
      console.log('\nElenco con ID:');
      c.elenco.forEach((l) => console.log(`  ${l}`));
      break;
    }
    case 'nueva': {
      if (!o._[0]) throw new Error('Falta el título, entre comillas.');
      const r = nuevaHistoria(o._.join(' '));
      console.log(`Creado ${relative(process.cwd(), r.ruta)} (n.º ${r.numero}). Tiene marcas PENDIENTE: «validar ${r.numero}» falla hasta que se llenen.`);
      break;
    }
    case 'validar': {
      const informe = o._[0] ? [{ guion: leeGuion(o._[0]), resultado: validaGuion(leeGuion(o._[0])) }] : validaTodo();
      let errores = 0;
      for (const { guion: g, resultado } of informe) {
        const vinetas = g.paginas.reduce((a, p) => a + p.vinetas.length, 0);
        const malos = resultado.filter((x) => x.nivel === 'error');
        errores += malos.length;
        console.log(`${malos.length ? '✗' : '✓'} ${g.archivo} — ${g.paginas.length} páginas, ${vinetas} viñetas`);
        for (const x of resultado) console.log(`    ${x.nivel === 'error' ? 'ERROR' : 'aviso'}: ${x.msg}`);
      }
      console.log(errores ? `\n${errores} error(es).` : `\nTodo en orden: ${informe.length} historia(s).`);
      if (errores) process.exitCode = 1;
      break;
    }
    case 'revisar': {
      // Comprobación completa del taller.
      const fallos = [];
      if (!navegador()) fallos.push('No hay Chrome ni Chromium: el estudio 3D no puede renderizar.');
      if (!existsSync(join(TALLER, 'node_modules', 'three'))) fallos.push('Falta three.js: corra «npm install» dentro de chispas/herramientas.');
      // El arte está al día si es más nuevo que las fichas y que el motor.
      // Estos módulos no dibujan las láminas que arma «arte» (son el pintor, los guiones y el sitio): no cuentan.
      const noDibujan = ['ilustrar.mjs', 'plan.mjs', 'portadas.mjs', 'sitio.mjs', 'guion.mjs', 'almas.mjs'];
      const fuentes = [join(TALLER, 'elenco.mjs'), ...['lib', 'tres'].flatMap((d) => readdirSync(join(TALLER, d)).filter((f) => !noDibujan.includes(f)).map((f) => join(TALLER, d, f)))];
      const ultimaFuente = Math.max(...fuentes.map((f) => statSync(f).mtimeMs));
      for (const t of trabajosDeArte()) {
        const rel = relative(RAIZ, t.salida);
        if (!existsSync(t.salida)) fallos.push(`Falta ${rel}: corra «arte».`);
        else if (statSync(t.salida).mtimeMs < ultimaFuente) fallos.push(`${rel} es más viejo que las fichas o el motor: corra «arte».`);
      }
      for (const id of Object.keys(ELENCO)) {
        if (JSON.stringify(planTarjeta(id)) !== JSON.stringify(planTarjeta(id))) fallos.push(`${id}: la semilla no es estable (mismo nombre, plan distinto).`);
      }
      const biblia = readFileSync(join(RAIZ, 'personajes.md'), 'utf8');
      for (const id of Object.keys(ELENCO)) {
        if (!biblia.includes(`\`${id}\``)) fallos.push(`personajes.md no menciona el ID \`${id}\`.`);
        if (!biblia.includes(`arte/personajes/${id}.png`)) fallos.push(`personajes.md no muestra la tarjeta de ${id}.`);
      }
      for (const m of biblia.matchAll(/(?:src="|\]\()((?:arte|historias|herramientas)\/[^")\s]+)/g)) if (!existsSync(join(RAIZ, m[1]))) fallos.push(`personajes.md enlaza un archivo que no existe: ${m[1]}`);
      if (/arte\/[^")\s]+\.svg/.test(biblia)) fallos.push('personajes.md todavía enlaza arte en SVG.');
      const informe = validaTodo();
      for (const { guion: g, resultado } of informe) for (const x of resultado.filter((y) => y.nivel === 'error')) fallos.push(`${g.archivo}: ${x.msg}`);
      // El sitio: cada historia con plan debe tener un plan válido y, si está pintada, su página al día.
      let publicadas = 0;
      for (const { guion: g } of informe) {
        if (!existsSync(rutaPlan(g))) continue;
        let plan;
        try { plan = leePlan(g); } catch (e) { fallos.push(e.message); continue; }
        for (const x of validaPlan(g, plan).filter((y) => y.nivel === 'error')) fallos.push(`Plan del n.º ${g.numero}: ${x.msg}`);
        const e = estado(g);
        if (!e.publicada) { fallos.push(`El n.º ${g.numero} tiene plan pero no está publicado: ${e.falta}. Corra «publicar ${g.numero}».`); continue; }
        const pagina = join(SITIO, 'historias', g.archivo.replace(/\.md$/, ''), 'index.html');
        if (!existsSync(pagina)) fallos.push(`Falta la página del n.º ${g.numero} en docs/: corra «sitio».`);
        else if (statSync(pagina).mtimeMs < Math.max(statSync(g.ruta).mtimeMs, statSync(rutaPlan(g)).mtimeMs)) fallos.push(`La página del n.º ${g.numero} es más vieja que su guion o su plan: corra «sitio».`);
        else publicadas++;
      }
      // Las almas: una por personaje, completa, con citas que existen en los guiones, enlazada desde la biblia y publicada.
      fallos.push(...validaAlmas());
      for (const id of Object.keys(ELENCO)) {
        if (!existsSync(rutaAlma(id))) continue;
        const publicada = join(SITIO, 'elenco', slugDe(id), 'SOUL.md');
        if (!existsSync(publicada) || !existsSync(join(SITIO, 'elenco', slugDe(id), 'index.html'))) fallos.push(`Falta la página de ${id} en docs/elenco/: corra «sitio».`);
        else if (readFileSync(publicada, 'utf8') !== leeAlma(id)) fallos.push(`El alma de ${id} cambió y su página no: corra «sitio».`);
      }
      if (fallos.length) { fallos.forEach((f) => console.log(`✗ ${f}`)); console.log(`\n${fallos.length} problema(s).`); process.exitCode = 1; } else {
        console.log('✓ Estudio 3D listo (Chrome y three.js).');
        console.log(`✓ ${Object.keys(ELENCO).length} personajes: semillas estables y arte PNG al día.`);
        console.log('✓ personajes.md muestra a todo el elenco y sus enlaces existen.');
        console.log(`✓ ${informe.length} historias válidas y encadenadas.`);
        console.log(`✓ ${Object.keys(ELENCO).length} almas: completas, con citas de los guiones, enlazadas desde la biblia y publicadas.`);
        console.log(`✓ ${publicadas} historia(s) publicada(s) en docs/, al día.`);
      }
      break;
    }
    case 'guion': {
      const g = leeGuion(o._[0]);
      delete g.texto;
      console.log(JSON.stringify(g, null, 2));
      break;
    }
    case 'historias':
      listaHistorias().forEach((f) => console.log(f));
      break;
    default:
      console.log(AYUDA);
  }
}

principal().catch((err) => {
  console.error(`Error: ${err.message}`);
  process.exitCode = 1;
});
