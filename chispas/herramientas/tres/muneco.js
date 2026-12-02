// Arma a un personaje completo en 3D a partir de su ficha (la misma de elenco.mjs que usa todo el taller).
import { THREE, U, material, chapa, lienzo } from './formas.js';
import { azar } from '../lib/base.mjs';
import { proporciones, POSES } from '../lib/humano.mjs';
import { ELENCO } from '../elenco.mjs';
import { extra } from '../lib/extras.mjs';
import { cabeza3d } from './cabeza3d.js';
import { cuerpo3d, OBJETOS3D } from './cuerpo3d.js';
import { cerdo3d, perro3d } from './animales3d.js';

const rad = (g) => (g * Math.PI) / 180;

// La chispa en volumen: una estrella de ocho puntas que brilla sola, con su halo.
export function chispa3d(r = 0.28) {
  const g = new THREE.Group();
  const estrella = (q) => {
    const pts = [];
    for (let k = 0; k < 16; k++) {
      const a = -Math.PI / 2 + (k * Math.PI) / 8;
      const rr = k % 2 ? q * 0.2 : k % 4 === 0 ? (k % 8 === 0 ? q : q * 0.8) : q * 0.5;
      pts.push([Math.cos(a) * rr, -Math.sin(a) * rr]);
    }
    return pts;
  };
  const halo = new THREE.Sprite(new THREE.SpriteMaterial({
    map: lienzo(256, 256, (x) => { const gr = x.createRadialGradient(128, 128, 0, 128, 128, 128); gr.addColorStop(0, 'rgba(255,236,120,.95)'); gr.addColorStop(0.4, 'rgba(255,190,60,.45)'); gr.addColorStop(1, 'rgba(255,180,50,0)'); x.fillStyle = gr; x.fillRect(0, 0, 256, 256); }),
    depthWrite: false, toneMapped: false,
  }));
  halo.scale.setScalar(r * 4.2);
  g.add(halo);
  const oro = new THREE.MeshBasicMaterial({ color: '#ffc21f', toneMapped: false });
  const luz = new THREE.MeshBasicMaterial({ color: '#fffbe0', toneMapped: false });
  const a = chapa(estrella(r), 0.05, oro, { bisel: 0.012 });
  const b = chapa(estrella(r * 0.6), 0.05, luz, { bisel: 0.008, pos: [0, 0, 0.03] });
  a.castShadow = false; b.castShadow = false;
  g.add(a, b);
  return g;
}

export function fichaDe(quien) {
  if (typeof quien === 'string') {
    if (!ELENCO[quien]) throw new Error(`No existe el personaje ${quien}`);
    return { id: quien, semilla: quien, ...ELENCO[quien] };
  }
  if (quien.id && ELENCO[quien.id] && !quien.tipo) return { semilla: quien.id, ...ELENCO[quien.id], ...quien };
  if (quien.extra) return extra(quien.extra, quien);
  return quien;
}

// Devuelve { grupo, alto, ancho }: el grupo tiene los pies en el origen y mira hacia +z antes de girar.
export function humano3d(spec, o = {}) {
  const rnd = azar(spec.semilla || spec.id || spec.nombre || 'anónimo');
  const P = proporciones(spec);
  const pose = POSES[o.pose || spec.pose || 'neutral'] || POSES.neutral;
  const expr = o.expresion || spec.expresion || 'feliz';
  const objetos = { ...(spec.objetos || {}), ...(o.objetos || {}) };
  const giro = o.giro ?? spec.giro ?? -0.3;
  const inclina = o.inclinacion ?? spec.inclinacion ?? rnd.rama('gesto').entre(-2.5, 2.5);
  const mirada = typeof o.mirada === 'number' ? [o.mirada, 0] : o.mirada;

  const cuerpo = cuerpo3d(P, spec, pose, objetos, rnd);
  const giroCabeza = -giro * 0.4; // la cabeza vuelve un poco hacia la cámara
  const cab = cabeza3d(P.cab, { ...spec, ojoEscala: spec.ojoEscala ?? P.ojo }, expr, rnd, { mirada, compensa: -(giro + giroCabeza) * 0.85 });
  cab.grupo.position.set(0, -P.cabezaY * U, 0.02);
  cab.grupo.rotation.set(0.04, giroCabeza, -rad(inclina));
  if (spec.lapizEnOreja) {
    const l = OBJETOS3D.lapiz();
    l.position.set(cab.dim.a * 1.0, -cab.medidas.orejaY * U + 0.17, 0.12);
    l.rotation.set(0, -0.95, 0.32);
    l.scale.setScalar(1.25);
    cab.grupo.add(l);
  }
  const g = new THREE.Group();
  g.add(cuerpo.grupo, cab.grupo);
  g.rotation.y = giro;
  const escala = spec.escala ?? 1;
  g.scale.setScalar(escala);
  const raiz = new THREE.Group();
  raiz.add(g);
  const alto = (-(P.cabezaY - P.cab.ry) * U + 0.3) * escala;
  if (o.chispa) { const c = chispa3d(0.26 * escala); c.position.set(0, alto + 0.32, 0.1); raiz.add(c); }
  return { grupo: raiz, alto, ancho: (P.cab.rx * 2.6 * U) * escala, tipo: 'humano' };
}

// Punto de entrada: cualquier personaje del elenco, un extra o una ficha.
export function muneco(quien, o = {}) {
  const f = fichaDe(quien);
  if (f.tipo === 'cerdo') return cerdo3d(f, o);
  if (f.tipo === 'perro') return perro3d(f, o);
  return humano3d(f, o);
}
