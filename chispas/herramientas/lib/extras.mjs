// Extras: gente del pueblo que no está en el elenco. Su aspecto sale de la semilla de su nombre,
// así que «el pajarero del bigote» es el mismo señor cada vez que aparece.
import { azar, luma } from './base.mjs';

const PIELES = ['#f2c6a0', '#e6b188', '#dfa97c', '#c98d60', '#b97d4f', '#a56a3f', '#8a5530', '#6f4428', '#5e3a22'];
const PELOS = ['#17141c', '#1f1613', '#3a241a', '#5a3520', '#8a5230', '#9a6a3c'];
const CANAS = ['#cfcbc6', '#b9b5b0', '#e4e0da', '#8f8b88'];
const TELAS = ['#e8443a', '#f5892a', '#f7c531', '#3fa56b', '#22b8b0', '#2f6fd1', '#d94f8a', '#8e5bb5', '#fbfaf5', '#7fa6c9'];
const SOBRIOS = ['#5a6577', '#6b5a45', '#4a5a7a', '#3d4f6a', '#7d6f4f', '#2c2a33'];

// Extras que ya salieron en las historias: se fijan los rasgos que el guion menciona.
export const EXTRAS_FIJOS = {
  'pajarero del bigote': { edad: 'adulto', genero: 'm', ficha: { vello: { bigote: 'manubrio' }, sombrero: { tipo: 'lona', color: '#b7a878' }, accesorios: ['binoculares'], arriba: { tipo: 'camisa', color: '#cdbd8c', manga: 'corta', bolsillos: true } } },
  'niña de las trenzas': { edad: 'nino', genero: 'f', ficha: { pelo: { estilo: 'trenzas', color: '#1f1613' } } },
  mateo: { edad: 'nino', genero: 'm', ficha: { escala: 0.86, sombrero: { tipo: 'lona', color: '#f2e2b0' }, piel: '#e6b188' } },
  comprador: { edad: 'adulto', genero: 'm', ficha: { arriba: { tipo: 'camisa', color: '#fbfaf5', manga: 'corta' }, abajo: { tipo: 'pantalon', color: '#4a5a7a' }, calzado: { tipo: 'zapatos', color: '#3b3540' } } },
  vecina: { edad: 'adulto', genero: 'f', ficha: { pelo: { estilo: 'trenza', color: '#17141c' }, piel: '#c48a56' } },
  pulpero: { edad: 'mayor', genero: 'm', ficha: { pelo: { estilo: 'corto', color: '#cfcbc6' }, delantal: { color: '#7fa6c9' }, vello: { bigote: true, color: '#cfcbc6' } } },
  veterinaria: { edad: 'adulto', genero: 'f', ficha: { arriba: { tipo: 'camisa', color: '#fbfaf5' }, pelo: { estilo: 'cola_baja', color: '#3a241a' } } },
};

function mezclaFicha(base, cambios = {}) {
  const r = { ...base };
  for (const [k, v] of Object.entries(cambios)) {
    r[k] = v && typeof v === 'object' && !Array.isArray(v) && base[k] && typeof base[k] === 'object' ? { ...base[k], ...v } : v;
  }
  return r;
}

function pistas(nombre) {
  const t = nombre.toLowerCase();
  const o = {};
  if (/niñ|chiquill|mateo|lucho/.test(t)) o.edad = 'nino';
  else if (/abuel|don |doña |viej|señor mayor/.test(t)) o.edad = 'mayor';
  else if (/mamá|papá|señor|turista|vendedor|muchach|vecin|comprador|pajarero|veterinari/.test(t)) o.edad = 'adulto';
  if (/niña|mamá|señora|vecina|veterinaria|doña|abuela|muchacha|turista$/.test(t)) o.genero = 'f';
  else if (/niño|papá|señor|vendedor|muchacho|don |pajarero|comprador|pulpero|abuelo/.test(t)) o.genero = 'm';
  return o;
}

// extra('Pajarero del bigote') o extra('Doña Chela', { edad: 'mayor', genero: 'f', ficha: { ... } })
export function extra(nombre, o = {}) {
  const clave = String(nombre).toLowerCase().trim();
  const fijo = EXTRAS_FIJOS[clave] || {};
  const dados = Object.fromEntries(Object.entries(o).filter(([, v]) => v !== undefined));
  const op = { ...pistas(clave), ...fijo, ...dados, ficha: { ...(fijo.ficha || {}), ...(o.ficha || {}) } };
  const r = azar(`extra/${clave}`);
  const edad = op.edad || r.elige(['nino', 'adulto', 'adulto', 'mayor']);
  const genero = op.genero || r.elige(['f', 'm']);
  const piel = r.elige(PIELES);
  const estilos = genero === 'f'
    ? (edad === 'nino' ? ['trenzas', 'monos_afro', 'cola_ondulada', 'lacio_hombros', 'mono'] : ['mono', 'cola_baja', 'trenza', 'lacio_hombros', 'corto'])
    : ['corto', 'corto', 'corto', 'lacio_hombros'];
  let estilo = r.elige(estilos);
  if (estilo === 'monos_afro' && luma(piel) > 0.42) estilo = 'trenzas';
  const camisa = r() < 0.4;
  const falda = genero === 'f' && edad !== 'nino' && r() < 0.5;
  const colorArriba = r.elige(TELAS);
  const f = {
    id: nombre, nombre, completo: nombre, lema: '', grupo: 'extra', color: colorArriba, tipo: 'humano', semilla: `extra/${clave}`,
    edad, piel, ojos: r.elige(['#2e1a10', '#3a2114', '#6a4a22', '#4a3020']), pestanas: genero === 'f', arrugas: edad === 'mayor',
    complexion: r.elige(['delgado', 'medio', 'medio', 'robusto']), hombros: genero === 'f' ? 0.9 : 1,
    nariz: edad === 'nino' ? 7 : r.entre(7.5, 10), cejaGrosor: genero === 'f' ? 4 : 5.5,
    pelo: { estilo, color: edad === 'mayor' ? r.elige(CANAS) : r.elige(PELOS), despeinado: r() < 0.3 },
    arriba: camisa ? { tipo: 'camisa', color: colorArriba, manga: r.elige(['corta', 'larga']) } : { tipo: 'camiseta', color: colorArriba },
    abajo: falda ? { tipo: 'falda', color: r.elige(TELAS), largo: r.entero(80, 108) }
      : edad === 'nino' ? { tipo: 'short', color: r.elige([...SOBRIOS, '#f5c52e', '#4f78b8']) }
        : { tipo: r.elige(['pantalon', 'pantalon', 'short']), color: r.elige(SOBRIOS), largo: 62 },
    calzado: { tipo: r.elige(['sandalias', 'sandalias', 'tenis', 'zapatos', 'botas', 'descalzo']), color: r.elige(['#8a5a36', '#2c2a33', '#e9e4da', '#3b4a34']) },
    pose: 'neutral', expresion: r.elige(['feliz', 'alegre', 'calmo', 'tierno', 'socarron']),
  };
  if (genero === 'm' && edad !== 'nino' && r() < 0.4) f.vello = { bigote: true };
  if (r() < 0.3) f.sombrero = { tipo: r.elige(['lona', 'paja', 'gorra']), color: r.elige(['#b7a878', '#e6bf62', '#7fa8c2', '#e2563f']) };
  return mezclaFicha(f, op.ficha);
}
