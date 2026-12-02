// Láminas terminadas: figura suelta, tarjeta, hoja de modelo, arte de grupo, elenco completo y marca.
// Cada función devuelve un TRABAJO para el estudio 3D (tres/render.mjs), que lo convierte en PNG:
// el fondo y los rótulos se pintan en 2D y los personajes se renderizan en 3D encima.
import { Lienzo, azar, n, mezcla } from './base.mjs';
import { dibuja } from './personaje.mjs';
import { ELENCO, PRINCIPALES, APOYO, ficha } from '../elenco.mjs';
import { logo, chispa, texto, PALETA } from './marca.mjs';
import { fondo } from './fondos.mjs';
import { GESTOS_CERDO, GESTOS_PERRO } from './animales.mjs';

const MONO = "'SF Mono','Menlo','Consolas',monospace";
const mide = (f, o = {}) => dibuja(new Lienzo('m'), f, o);

// Figura sola, de cuerpo entero (o busto), con fondo transparente: la que se reutiliza en otros documentos.
export function planFigura(quien, o = {}) {
  const f = typeof quien === 'string' ? ficha(quien) : quien;
  const animal = f.tipo !== 'humano';
  const busto = o.encuadre === 'busto';
  return { tipo: 'figura', quien: f, ...o, ancho: o.ancho || (busto ? 900 : animal ? 1000 : 900), alto: o.alto || (busto ? 900 : animal ? 900 : 1200) };
}

// Imagen de referencia para el modelo de ilustración: el personaje en 3D, pose neutra, fondo blanco.
export function planReferencia(id) {
  const f = ficha(id);
  return planFigura(id, { fondoColor: '#ffffff', ancho: 768, alto: f.tipo === 'humano' ? 1024 : 768 });
}

// Referencia del grupo: los cinco en fila sobre blanco, en el mismo orden del arte de grupo.
export function planReferenciaGrupo() {
  const W = 1408;
  const H = 880;
  return {
    tipo: 'composicion', ancho: W, alto: H, densidad: 1,
    capas: [
      { svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}"><rect width="${W}" height="${H}" fill="#ffffff"/></svg>` },
      {
        personajes: [
          { quien: ficha('NAMU'), x: 270, k: 1.55, o: { pose: 'neutral', expresion: 'calmo' } },
          { quien: ficha('PATACON'), x: 500, k: 1.45, o: { expresion: 'feliz' } },
          { quien: ficha('ISA'), x: 710, k: 1.55, o: { pose: 'chispa', expresion: 'chispa', giro: 0 } },
          { quien: ficha('CINCO'), x: 930, k: 1.4, o: { expresion: 'feliz', mira: 'izq' } },
          { quien: ficha('RUBY'), x: 1150, k: 1.55, o: { pose: 'libreta', expresion: 'picardia' } },
        ],
        piso: 800, luz: 'estudio',
      },
    ],
  };
}

// Tarjeta con la ilustración de libro de cuentos del personaje (arte/ilustraciones/ID.png) en vez del render 3D.
export function planTarjetaIlustrada(id, rutaIlustracion) {
  const f = ficha(id);
  const L = new Lienzo(`${id}i`);
  const W = 480;
  const H = 756;
  const rnd = azar(`${id}/tarjeta`);
  const c = f.color || PALETA.amarillo;
  const borde = mezcla(c, '#1b0f33', 0.38);
  const g = L.lineal([[0, mezcla(c, '#ffffff', 0.78)], [1, mezcla(c, '#ffffff', 0.42)]]);
  const marco = `M40,6H440A34,34 0 0,1 474,40V${H - 40}A34,34 0 0,1 440,${H - 6}H40A34,34 0 0,1 6,${H - 40}V40A34,34 0 0,1 40,6Z`;
  const atras = `<path d="${marco}" fill="url(#${g})"/>`;
  const anchoId = 26 + id.length * 11.5;
  let frente = `<rect x="26" y="70" width="428" height="550" rx="22" fill="none" stroke="${borde}" stroke-width="3"/>`;
  frente += chispa(L, 426, 42, 17);
  frente += `<rect x="26" y="26" width="${n(anchoId)}" height="32" rx="16" fill="${borde}"/>` + texto(26 + anchoId / 2, 48, id, { size: 17, fill: '#ffffff', font: MONO, weight: 700 });
  frente += `<rect x="26" y="634" width="428" height="96" rx="24" fill="${PALETA.crema}" stroke="${borde}" stroke-width="3"/>`;
  frente += texto(240, 677, f.nombre, { size: 40, fill: PALETA.tinta });
  frente += texto(240, 704, f.lema, { size: f.lema.length > 34 ? 14 : 16.5, fill: mezcla(PALETA.tinta, '#ffffff', 0.25), weight: 400 });
  frente += texto(240, 721, `semilla ${id} · ${rnd.semilla.toString(16).padStart(8, '0')}`, { size: 9.5, fill: mezcla(PALETA.tinta, '#ffffff', 0.5), font: MONO, weight: 400 });
  frente += `<path d="${marco}" fill="none" stroke="${borde}" stroke-width="4"/>`;
  return {
    tipo: 'composicion', ancho: W, alto: H, densidad: 1.5,
    capas: [{ svg: L.svg(W, H, atras) }, { imagen: rutaIlustracion, caja: [26, 70, 428, 550], radio: 22, fondo: '#fffdf6' }, { svg: L.svg(W, H, frente) }],
  };
}

// Tarjeta de personaje: la que va en la biblia.
export function planTarjeta(id, o = {}) {
  const f = ficha(id);
  const L = new Lienzo(id);
  const W = 480;
  const H = 640;
  const rnd = azar(`${id}/tarjeta`);
  const c = f.color || PALETA.amarillo;
  const borde = mezcla(c, '#1b0f33', 0.38);
  const g = L.lineal([[0, mezcla(c, '#ffffff', 0.8)], [1, mezcla(c, '#ffffff', 0.4)]]);
  const marco = 'M40,6H440A34,34 0 0,1 474,40V600A34,34 0 0,1 440,634H40A34,34 0 0,1 6,600V40A34,34 0 0,1 40,6Z';
  let atras = `<path d="${marco}" fill="url(#${g})"/>`;
  // Confeti que sale de la semilla: cada personaje tiene el suyo y siempre es el mismo.
  let confeti = '';
  for (let i = 0; i < 26; i++) {
    const x = rnd.entre(20, W - 20);
    const y = rnd.entre(20, 500);
    const q = rnd.entre(4, 11);
    confeti += i % 3 === 0
      ? `<path d="M${n(x)},${n(y - q)}Q${n(x)},${n(y)} ${n(x + q)},${n(y)}Q${n(x)},${n(y)} ${n(x)},${n(y + q)}Q${n(x)},${n(y)} ${n(x - q)},${n(y)}Q${n(x)},${n(y)} ${n(x)},${n(y - q)}Z" fill="#ffffff" opacity=".7"/>`
      : `<circle cx="${n(x)}" cy="${n(y)}" r="${n(q * 0.5)}" fill="#ffffff" opacity=".45"/>`;
  }
  atras += `<g clip-path="url(#${L.recorte(marco)})">${confeti}</g>`;
  const gDisco = L.radial([[0, '#ffffff', 0.85], [0.7, '#ffffff', 0.35], [1, '#ffffff', 0]]);
  atras += `<circle cx="240" cy="290" r="215" fill="url(#${gDisco})"/>`;
  atras += `<ellipse cx="240" cy="496" rx="172" ry="26" fill="${mezcla(PALETA.arena, c, 0.12)}" opacity=".95"/>`;

  const m = mide(f, o);
  const k = Math.min(f.tipo === 'humano' ? 1.08 : 1.8, 438 / m.alto, 430 / m.ancho);

  const anchoId = 26 + id.length * 11.5;
  let frente = chispa(L, 418, 66, 24);
  frente += `<rect x="26" y="26" width="${n(anchoId)}" height="32" rx="16" fill="${borde}"/>` + texto(26 + anchoId / 2, 48, id, { size: 17, fill: '#ffffff', font: MONO, weight: 700 });
  frente += `<rect x="26" y="520" width="428" height="96" rx="24" fill="${PALETA.crema}" stroke="${borde}" stroke-width="3"/>`;
  frente += texto(240, 563, f.nombre, { size: 40, fill: PALETA.tinta });
  frente += texto(240, 590, f.lema, { size: f.lema.length > 34 ? 14 : 16.5, fill: mezcla(PALETA.tinta, '#ffffff', 0.25), weight: 400 });
  frente += texto(240, 607, `semilla ${id} · ${rnd.semilla.toString(16).padStart(8, '0')}`, { size: 9.5, fill: mezcla(PALETA.tinta, '#ffffff', 0.5), font: MONO, weight: 400 });
  frente += `<path d="${marco}" fill="none" stroke="${borde}" stroke-width="4"/>`;
  return {
    tipo: 'composicion', ancho: W, alto: H, densidad: 1.5,
    capas: [
      { svg: L.svg(W, H, atras) },
      { personajes: [{ quien: f, x: 240, k, o: { giro: f.tipo === 'cerdo' ? undefined : -0.28, mira: 'izq', ...o } }], piso: 500, luz: 'estudio' },
      { svg: L.svg(W, H, frente) },
    ],
  };
}

const VARIANTES_HUMANO = [
  ['neutral', 'feliz'], ['saludo', 'alegre'], ['chispa', 'chispa'], ['pensar', 'pensativo'],
  ['cintura', 'enojo'], ['cruzados', 'serio'], ['senalar', 'sorpresa'], ['neutral', 'triste'],
];

// Hoja de modelo: el mismo personaje en sus poses y gestos, para comprobar que sigue siendo él.
export function planHoja(id) {
  const f = ficha(id);
  const L = new Lienzo(`${id}h`);
  let variantes;
  if (f.tipo === 'cerdo') {
    variantes = [...Object.keys(GESTOS_CERDO).map((g) => [{ expresion: g, mira: 'izq' }, g]), [{ expresion: 'feliz', mira: 'der' }, 'mira a la derecha (sin mancha)']];
  } else if (f.tipo === 'perro') {
    variantes = Object.keys(GESTOS_PERRO).map((g) => [{ expresion: g, giro: -0.3 }, g]);
  } else {
    variantes = VARIANTES_HUMANO.map(([pose, expresion]) => [{ pose, expresion, giro: -0.25, chispa: expresion === 'chispa' }, `${pose} · ${expresion}`]);
  }
  const m = mide(f);
  const k = f.tipo === 'humano' ? Math.min(0.78, 400 / m.alto) : 1.1;
  const paso = f.tipo === 'humano' ? 262 : 270;
  const W = variantes.length * paso + 40;
  const H = f.tipo === 'humano' ? 600 : 430;
  const c = f.color || PALETA.amarillo;
  let s = `<rect width="${W}" height="${H}" rx="26" fill="${mezcla(c, '#ffffff', 0.86)}"/>`;
  s += `<rect x="0" y="0" width="${W}" height="74" rx="26" fill="${mezcla(c, '#1b0f33', 0.3)}"/><rect x="0" y="40" width="${W}" height="34" fill="${mezcla(c, '#1b0f33', 0.3)}"/>`;
  s += texto(30, 48, `${f.completo} — hoja de modelo`, { size: 28, fill: '#ffffff', anchor: 'start' });
  s += texto(W - 30, 48, `ID ${id}`, { size: 20, fill: '#ffffff', anchor: 'end', font: MONO });
  const piso = H - 66;
  const personajes = [];
  variantes.forEach(([o, rotulo], i) => {
    const x = 20 + paso * (i + 0.5);
    s += `<ellipse cx="${n(x)}" cy="${n(piso + 4)}" rx="${n(paso * 0.4)}" ry="14" fill="#ffffff" opacity=".7"/>`;
    s += texto(x, H - 22, rotulo, { size: 15, fill: mezcla(PALETA.tinta, '#ffffff', 0.15), font: MONO, weight: 400 });
    personajes.push({ quien: f, x, k, o });
  });
  return { tipo: 'composicion', ancho: W, alto: H, densidad: 1.25, capas: [{ svg: L.svg(W, H, s) }, { personajes, piso, luz: 'estudio' }] };
}

// Arte de grupo: Las Chispas bajo la marca. Namú del lado de la selva, Ruby del lado del mar, Isa en el medio.
export function planGrupo(o = {}) {
  const nombreFondo = o.fondo || 'atardecer';
  const W = 1600;
  const H = 1000;
  const piso = 902;
  const L = new Lienzo('grupo');
  const f = fondo(L, nombreFondo, W, H, 'LAS_CHISPAS');
  const L2 = new Lienzo('logo');
  const lg = logo(L2, { lema: true, colorLema: '#fff6dc' });
  const escLogo = 1.42;
  const q = (id) => ficha(id);
  return {
    tipo: 'composicion', ancho: W, alto: H, densidad: 1.5,
    capas: [
      { svg: L.svg(W, H, f.svg) },
      {
        personajes: [
          { quien: q('NAMU'), x: 470, k: 1.22, o: { pose: 'neutral', expresion: 'calmo' } },
          { quien: q('PATACON'), x: 650, k: 1.15, o: { expresion: 'feliz' } },
          { quien: q('ISA'), x: 810, k: 1.22, o: { pose: 'chispa', expresion: 'chispa', chispa: true, giro: 0 } },
          { quien: q('CINCO'), x: 985, k: 1.1, o: { expresion: 'feliz', mira: 'izq' } },
          { quien: q('RUBY'), x: 1150, k: 1.22, o: { pose: 'libreta', expresion: 'picardia' } },
        ],
        utileria: [{ tipo: 'panga', x: 1190, ancho: 640, z: -2.4 }], piso, fondo: nombreFondo,
      },
      { svg: L2.svg(W, H, `<g transform="translate(${n((W - lg.ancho * escLogo) / 2)},64) scale(${escLogo})">${lg.svg}</g>`) },
    ],
  };
}

// Elenco completo, con nombres: la referencia rápida de quién es quién.
export function planElenco() {
  const L = new Lienzo('elenco');
  const W = 2100;
  const H = 1500;
  const f = fondo(L, 'liso', W, H, 'elenco', { color: '#fde9c4' });
  let atras = f.svg;
  const lg = logo(L, {});
  atras += `<g transform="translate(70,58) scale(0.92)">${lg.svg}</g>`;
  atras += texto(W - 70, 106, 'El elenco', { size: 54, fill: PALETA.tinta, anchor: 'end' });
  atras += texto(W - 70, 146, 'Punta Candelilla, Caribe de Costa Rica', { size: 24, fill: mezcla(PALETA.tinta, '#ffffff', 0.3), anchor: 'end', weight: 400 });
  atras += `<rect x="70" y="838" width="${W - 140}" height="3" rx="1.5" fill="${PALETA.tinta}" opacity=".15"/>`;
  let frente = '';
  const fila = (ids, y, esc, x0, x1, y0, alto) => {
    const paso = (x1 - x0) / ids.length;
    const personajes = ids.map((id, i) => {
      const fi = ELENCO[id];
      const x = x0 + paso * (i + 0.5);
      atras += `<ellipse cx="${n(x)}" cy="${n(y + 4)}" rx="${n(paso * 0.42)}" ry="18" fill="#ffffff" opacity=".75"/>`;
      frente += texto(x, y + 54, fi.nombre, { size: 30, fill: PALETA.tinta }) + texto(x, y + 80, id, { size: 16, fill: mezcla(PALETA.tinta, '#ffffff', 0.35), font: MONO, weight: 400 });
      // En la fila, las poses de brazos abiertos chocarían con el vecino.
      const o = { giro: fi.tipo === 'humano' ? -0.22 : undefined, mira: 'izq', ...({ ELENA: { pose: 'saludo' }, TIO_GASTON: { pose: 'saludo' } }[id] || {}) };
      return { quien: ficha(id), x, k: fi.tipo === 'humano' ? esc : esc * 1.15, o };
    });
    return { personajes, piso: y - y0, luz: 'estudio', caja: [0, y0, W, alto] };
  };
  const arriba = fila(PRINCIPALES, 720, 1.08, 240, W - 240, 170, 620);
  const abajo = fila(APOYO, 1380, 0.78, 40, W - 40, 880, 560);
  return { tipo: 'composicion', ancho: W, alto: H, densidad: 1, capas: [{ svg: L.svg(W, H, atras) }, arriba, abajo, { svg: L.svg(W, H, frente) }] };
}

// Elenco ilustrado: las dieciséis ilustraciones de libro de cuentos en una sola lámina, con nombre e ID.
// rutas: { ID: '/ruta/a/arte/ilustraciones/ID.png' }
export function planElencoIlustrado(rutas) {
  const L = new Lienzo('elencoi');
  const cols = 8;
  const ids = [...PRINCIPALES, ...APOYO].filter((id) => rutas[id]);
  const filas = Math.ceil(ids.length / cols);
  const cw = 250;
  const ch = 322;
  const W = cols * cw + 100;
  const H = 190 + filas * (ch + 86) + 30;
  const f = fondo(L, 'liso', W, H, 'elencoi', { color: '#fde9c4' });
  let atras = f.svg;
  const lg = logo(L, {});
  atras += `<g transform="translate(60,48) scale(0.8)">${lg.svg}</g>`;
  atras += texto(W - 60, 96, 'El elenco', { size: 50, fill: PALETA.tinta, anchor: 'end' });
  atras += texto(W - 60, 134, 'Punta Candelilla, Caribe de Costa Rica', { size: 22, fill: mezcla(PALETA.tinta, '#ffffff', 0.3), anchor: 'end', weight: 400 });
  let frente = '';
  const capas = [];
  ids.forEach((id, i) => {
    const x = 50 + (i % cols) * cw + 10;
    const y = 180 + Math.floor(i / cols) * (ch + 86);
    const w = cw - 20;
    capas.push({ imagen: rutas[id], caja: [x, y, w, ch], radio: 18, fondo: '#fffdf6', cubrir: ELENCO[id].tipo === 'humano' });
    frente += `<rect x="${x}" y="${y}" width="${w}" height="${ch}" rx="18" fill="none" stroke="${mezcla(ELENCO[id].color || PALETA.amarillo, '#1b0f33', 0.38)}" stroke-width="3"/>`;
    frente += texto(x + w / 2, y + ch + 36, ELENCO[id].nombre, { size: 27, fill: PALETA.tinta });
    frente += texto(x + w / 2, y + ch + 60, id, { size: 15, fill: mezcla(PALETA.tinta, '#ffffff', 0.35), font: MONO, weight: 400 });
  });
  return { tipo: 'composicion', ancho: W, alto: H, densidad: 1, capas: [{ svg: L.svg(W, H, atras) }, ...capas, { svg: L.svg(W, H, frente) }] };
}

// El logotipo y la chispa, como PNG con fondo transparente.
export function planLogo(conLema = true) {
  const L = new Lienzo('logo');
  const lg = logo(L, { lema: conLema });
  const W = Math.ceil(lg.ancho + 60);
  const H = lg.alto + 70;
  return { tipo: 'composicion', ancho: W, alto: H, densidad: 3, capas: [{ svg: L.svg(W, H, `<g transform="translate(30,46)">${lg.svg}</g>`) }] };
}

export function planChispa() {
  const L = new Lienzo('chispa');
  return { tipo: 'composicion', ancho: 200, alto: 200, densidad: 3, capas: [{ svg: L.svg(200, 200, chispa(L, 100, 100, 54)) }] };
}

export { ELENCO, PRINCIPALES, APOYO };
