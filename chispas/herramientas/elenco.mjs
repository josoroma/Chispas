// Fichas de dibujo del elenco de Chispas. Fuente única del aspecto de cada personaje.
// La biblia (chispas/personajes.md) manda en el texto; este archivo manda en el dibujo.
// Para cambiar a un personaje se edita aquí y se regenera: nunca se toca el SVG a mano.

export const ELENCO = {
  // ---------- Reparto principal ----------
  ISA: {
    nombre: 'Isa', completo: 'Isabelle «Isa» Marchand Solano', lema: '«¿Y si…?»', grupo: 'principal', color: '#2f5fa8',
    tipo: 'humano', edad: 'nino', piel: '#f2c6a0', ojos: '#b9772e', pecas: true, pestanas: true,
    pelo: { estilo: 'cola_ondulada', color: '#8a5230', liga: '#f2c230' },
    arriba: { tipo: 'marinera', color: '#fbfaf5', rayas: '#2f5fa8' },
    abajo: { tipo: 'short', color: '#f5c52e' },
    calzado: { tipo: 'botas', color: '#d93a32' },
    accesorios: ['salveque'],
    pose: 'saludo', expresion: 'chispa',
  },
  CINCO: {
    nombre: 'Cinco', completo: 'Cinco, el chanchito', lema: 'Olfatea tesoros… y malos negocios', grupo: 'principal', color: '#f08fa0',
    tipo: 'cerdo', piel: '#f7a8b4', mancha: '#8a5230', expresion: 'feliz',
  },
  RUBY: {
    nombre: 'Ruby', completo: 'Ruby Palmer Reid', lema: '«¡Cuentas claras!»', grupo: 'principal', color: '#22b8b0',
    tipo: 'humano', edad: 'nino', piel: '#6f4428', ojos: '#3a2114', pestanas: true, escala: 1.02,
    pelo: { estilo: 'monos_afro', color: '#1f1613', ligas: ['#ff4f6d', '#ffd23f', '#35c9a5'] },
    arriba: { tipo: 'camiseta', color: '#22b8b0' },
    abajo: { tipo: 'short', color: '#4f78b8', mezclilla: true },
    calzado: { tipo: 'sandalias', color: '#8a5a36' },
    accesorios: ['collar_conchita'], lapizEnOreja: true,
    objetos: { der: { tipo: 'libreta', giro: 8, dy: 2 } },
    pose: 'libreta', expresion: 'picardia',
  },
  NAMU: {
    nombre: 'Namú', completo: 'Emanuel «Namú» Morales', lema: '«Palabra es palabra.»', grupo: 'principal', color: '#2f7d4f',
    tipo: 'humano', edad: 'nino', piel: '#c48a56', ojos: '#2e1a10', escala: 0.96,
    pelo: { estilo: 'lacio_hombros', color: '#17141c' },
    arriba: { tipo: 'camiseta', color: '#2f7d4f' },
    abajo: { tipo: 'short', color: '#7a5233', largo: 50 },
    calzado: { tipo: 'botas', color: '#2c2a33' },
    accesorios: ['bolso_tejido'],
    pose: 'neutral', expresion: 'calmo',
  },
  PATACON: {
    nombre: 'Patacón', completo: 'Patacón, el zaguate', lema: 'Se queda porque quiere', grupo: 'principal', color: '#d99a3a',
    tipo: 'perro', piel: '#d99a3a', pecho: '#fff6e6', expresion: 'feliz',
  },

  // ---------- Elenco de apoyo ----------
  YANN: {
    nombre: 'Yann', completo: 'Yann Marchand', lema: 'Papá de Isa, panadero bretón', grupo: 'apoyo', color: '#c9a36a',
    tipo: 'humano', edad: 'adulto', piel: '#f0c2a0', ojos: '#5b7fa6', cejaGrosor: 6, nariz: 9,
    pelo: { estilo: 'corto', color: '#9a6a3c', despeinado: true }, vello: { barba: 0.5, bigote: true },
    arriba: { tipo: 'camiseta', color: '#f7f4ee' },
    abajo: { tipo: 'pantalon', color: '#5a6577' },
    calzado: { tipo: 'zapatos', color: '#3b3540' },
    delantal: { color: '#e6d6b8', manchas: 'harina' },
    objetos: { der: { tipo: 'baguette', giro: 24 } },
    pose: 'sostener', expresion: 'feliz',
  },
  ELENA: {
    nombre: 'Elena', completo: 'Elena Solano', lema: 'Mamá de Isa, guía naturalista', grupo: 'apoyo', color: '#8a9a5b',
    tipo: 'humano', edad: 'adulto', piel: '#dfa97c', ojos: '#6a4a22', pestanas: true, hombros: 0.88, cejaGrosor: 4, nariz: 7.5,
    pelo: { estilo: 'cola_baja', color: '#5a3520' }, sombrero: { tipo: 'lona', color: '#b7a878' },
    arriba: { tipo: 'camisa', color: '#cdbd8c', manga: 'corta', bolsillos: true },
    abajo: { tipo: 'short', color: '#7d6f4f', largo: 62 },
    calzado: { tipo: 'botas', color: '#3b4a34', alto: 72 },
    accesorios: ['binoculares'],
    pose: 'senalar', expresion: 'feliz',
  },
  MISS_HAZEL: {
    nombre: 'Miss Hazel', completo: 'Miss Hazel', lema: '«Every mickle mek a muckle»', grupo: 'apoyo', color: '#f2b632',
    tipo: 'humano', edad: 'mayor', piel: '#5e3a22', ojos: '#2e1a10', arrugas: true, pestanas: true, complexion: 'robusto', nariz: 9,
    pelo: { estilo: 'corto', color: '#cfcbc6' }, sombrero: { tipo: 'panuelo', color: '#f2b632', motivo: '#e2563f' },
    arriba: { tipo: 'camiseta', color: '#3fa56b', estampado: { tipo: 'flores', color: '#fff8ea', cuantos: 16 } },
    abajo: { tipo: 'falda', color: '#3fa56b', largo: 112, estampado: { tipo: 'flores', color: '#fff8ea', cuantos: 30 } },
    calzado: { tipo: 'sandalias', color: '#6b4a2e' },
    delantal: { color: '#fff8ea', largo: 70 },
    objetos: { izq: 'canasto' },
    pose: 'canasto', expresion: 'tierno',
  },
  DON_SABINO: {
    nombre: 'Don Sabino', completo: 'Don Sabino Morales', lema: 'Abuelo de Namú, cacaotero', grupo: 'apoyo', color: '#b9925a',
    tipo: 'humano', edad: 'mayor', piel: '#b0774a', ojos: '#2e1a10', arrugas: true, manos: 1.2, cejas: '#d8d4cc', nariz: 10,
    pelo: { estilo: 'corto', color: '#d8d4cc' }, sombrero: { tipo: 'viejo', color: '#b9925a' },
    arriba: { tipo: 'camisa', color: '#ece5d2' },
    abajo: { tipo: 'pantalon', color: '#6b5a45' },
    calzado: { tipo: 'botas', color: '#2c2a33', alto: 64 },
    objetos: { der: 'cacao' },
    pose: 'sostener', expresion: 'calmo',
  },
  DON_CHEPE: {
    nombre: 'Don Chepe', completo: 'Don Chepe', lema: '«Lo regalado no se cuida»', grupo: 'apoyo', color: '#7fa6c9',
    tipo: 'humano', edad: 'adulto', piel: '#cf9668', ojos: '#3a2114', arrugas: true, complexion: 'robusto', cejas: '#77726c', cejaGrosor: 6, nariz: 10,
    pelo: { estilo: 'corto', color: '#8a8580' }, vello: { bigote: true, color: '#8a8580' }, sombrero: { tipo: 'lona', color: '#c9b382' },
    arriba: { tipo: 'camisa', color: '#7fa6c9' },
    abajo: { tipo: 'pantalon', color: '#6b5a45' },
    calzado: { tipo: 'botas', color: '#2c2a33', alto: 70 },
    pose: 'cintura', expresion: 'socarron',
  },
  TIO_GASTON: {
    nombre: 'Tío Gastón', completo: 'Tío Gastón', lema: 'Siempre trae la idea del siglo', grupo: 'apoyo', color: '#e9dfc6',
    tipo: 'humano', edad: 'adulto', piel: '#f2c8a8', ojos: '#5b7fa6', panza: 1.1, cejaGrosor: 5.5, nariz: 9,
    pelo: { estilo: 'corto', color: '#5a3a22' }, vello: { bigote: 'manubrio' }, sombrero: { tipo: 'panama', color: '#f7f1de' },
    arriba: { tipo: 'saco', color: '#f9f6ee', camisa: '#bfe0f5', panuelo: '#e2563f' },
    abajo: { tipo: 'pantalon', color: '#f4f0e6' },
    calzado: { tipo: 'zapatos', color: '#8a5a36' },
    pose: 'abierto', expresion: 'alegre',
  },
  DONA_NATI: {
    nombre: 'Doña Nati', completo: 'Doña Nati', lema: 'Abuela de Namú; hace el chocolate', grupo: 'apoyo', color: '#b8472f',
    tipo: 'humano', edad: 'mayor', piel: '#bd8250', ojos: '#2e1a10', arrugas: true, pestanas: true, hombros: 0.92, cejas: '#a39e98', cejaGrosor: 4, nariz: 8.5,
    pelo: { estilo: 'trenza', color: '#b9b5b0', lado: -1 },
    arriba: { tipo: 'camiseta', color: '#b8472f' },
    abajo: { tipo: 'falda', color: '#3d4f8a', largo: 108 },
    calzado: { tipo: 'sandalias', color: '#6b4a2e' },
    delantal: { color: '#f2e6cf', largo: 60 },
    objetos: { der: 'jicara' },
    pose: 'sostener', expresion: 'tierno',
  },
  TIO_WINSTON: {
    nombre: 'Tío Winston', completo: 'Winston Palmer', lema: 'Lanchero de la «Every Mickle»', grupo: 'apoyo', color: '#7fa8c2',
    tipo: 'humano', edad: 'adulto', piel: '#593722', ojos: '#2e1a10', hombros: 1.12, brazos: 1.28, cejaGrosor: 6, nariz: 10,
    pelo: { estilo: 'corto', color: '#8f8b88' }, cejas: '#3a3432', sombrero: { tipo: 'gorra', color: '#7fa8c2', gastada: true },
    arriba: { tipo: 'camiseta', color: '#f2efe6', manga: 'ninguna' },
    abajo: { tipo: 'short', color: '#3d4f6a', largo: 66 },
    calzado: { tipo: 'sandalias', color: '#3b3540' },
    objetos: { der: { tipo: 'remo', dy: 20 } },
    pose: 'neutral', expresion: 'feliz',
  },
  MARITZA: {
    nombre: 'Maritza', completo: 'Maritza', lema: 'Dueña de las Cabinas El Almendro', grupo: 'apoyo', color: '#3d8f8a',
    tipo: 'humano', edad: 'adulto', piel: '#c98d60', ojos: '#3a2114', pestanas: true, hombros: 0.9, cejaGrosor: 4, nariz: 7.5,
    pelo: { estilo: 'mono', color: '#3a241a' },
    arriba: { tipo: 'camiseta', color: '#e86f8a' },
    abajo: { tipo: 'pantalon', color: '#4a5a7a' },
    calzado: { tipo: 'tenis', color: '#e9e4da' },
    delantal: { color: '#3d8f8a', largo: 44 },
    accesorios: ['llaves'],
    pose: 'cintura', expresion: 'feliz',
  },
  DON_TONO: {
    nombre: 'Don Toño', completo: 'Don Toño Brenes', lema: 'El señor de los copos', grupo: 'apoyo', color: '#f08a4b',
    tipo: 'humano', edad: 'mayor', piel: '#c58a5c', ojos: '#3a2114', arrugas: true, complexion: 'robusto', cejas: '#e4e0da', cejaGrosor: 6, nariz: 10,
    pelo: { estilo: 'corto', color: '#e4e0da' }, vello: { bigote: true, color: '#e4e0da' }, sombrero: { tipo: 'paja', color: '#e6bf62', banda: '#2f7fbf' },
    arriba: { tipo: 'camisa', color: '#f08a4b', manga: 'corta' },
    abajo: { tipo: 'pantalon', color: '#5a6577' },
    calzado: { tipo: 'zapatos', color: '#4a3a34' },
    delantal: { color: '#fbfaf5', manchas: 'mojado' },
    objetos: { der: 'copo' },
    pose: 'sostener', expresion: 'alegre',
  },
  LUCHO: {
    nombre: 'Lucho', completo: 'Lucho Brenes', lema: 'Crepas «dos leches», al otro lado de la plaza', grupo: 'apoyo', color: '#e2563f',
    tipo: 'humano', edad: 'nino', piel: '#b97d4f', ojos: '#3a2114',
    pelo: { estilo: 'corto', color: '#1f1613' }, sombrero: { tipo: 'gorra', color: '#e2563f', alreves: true, pelo: '#1f1613' },
    arriba: { tipo: 'camiseta', color: '#3d8fd1' },
    abajo: { tipo: 'short', color: '#2c2a33', largo: 46 },
    calzado: { tipo: 'tenis', color: '#2c2a33' },
    objetos: { izq: { tipo: 'bola', dx: -10, dy: -6 } },
    pose: 'bajo_brazo', expresion: 'picardia',
  },
};

export const PRINCIPALES = ['ISA', 'CINCO', 'RUBY', 'NAMU', 'PATACON'];
export const APOYO = ['YANN', 'ELENA', 'MISS_HAZEL', 'DON_SABINO', 'DON_CHEPE', 'TIO_GASTON', 'DONA_NATI', 'TIO_WINSTON', 'MARITZA', 'DON_TONO', 'LUCHO'];

export function ficha(id) {
  const f = ELENCO[id];
  if (!f) throw new Error(`No existe el personaje ${id}. IDs válidos: ${Object.keys(ELENCO).join(', ')}`);
  return { id, semilla: id, ...f };
}
