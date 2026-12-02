// Cinco y Patacón en 3D. Los dos se modelan mirando hacia +z y luego se giran.
import { THREE, material, conTextura, esfera, miembro, torno, tubo, cono, cilindro, lienzo, mezcla } from './formas.js';
import { ojoSuelto } from './cabeza3d.js';
import { GESTOS_CERDO, GESTOS_PERRO } from '../lib/animales.mjs';

const TAU = Math.PI * 2;
const V = (x, y, z) => new THREE.Vector3(x, y, z);

function ojosAnimal(g, centros, radio, modo, piel, compensa) {
  const e = modo === 'cerrado' || modo === 'apretado' ? { ojos: 'arco' } : { ojos: modo === 'grande' ? 1.22 : 1.1, mira: [0, 0] };
  for (const [lado, p, n] of centros) g.add(ojoSuelto(p, n.clone().normalize(), radio, radio * 1.14, lado, e, { piel, ojos: '#2a1710' }, '#2a1710', compensa));
}

// Cinco: la mancha de moneda va en su costado izquierdo (+x) y la oreja derecha (-x), doblada.
// Al girar el modelo, la mancha se ve o no se ve sola: no hay que esconderla.
export function cerdo3d(spec, o = {}) {
  const gesto = GESTOS_CERDO[o.expresion || spec.expresion] || GESTOS_CERDO.feliz;
  const c = spec.piel || '#f7a8b4';
  const piel = material('piel', c, { emissiveIntensity: 0.08 });
  const oscuro = material('piel', mezcla(c, '#a0344f', 0.42));
  const giro = o.giro ?? (o.mira === 'der' ? 0.95 : -0.95);
  const g = new THREE.Group();

  // Cuerpo con la mancha pintada.
  const mancha = spec.mancha || '#8a5230';
  const tex = lienzo(1024, 512, (x, w, h) => {
    x.fillStyle = c; x.fillRect(0, 0, w, h);
    const cx = 0.5 * w + 28;
    const cy = 0.46 * h;
    x.fillStyle = mancha; x.beginPath(); x.ellipse(cx, cy, 43, 60, 0, 0, TAU); x.fill();
    x.strokeStyle = mezcla(mancha, '#ffe0a8', 0.5); x.lineWidth = 4; x.beginPath(); x.ellipse(cx, cy, 33, 46, 0, 0, TAU); x.stroke();
    x.strokeStyle = mezcla(mancha, '#1b0f33', 0.4); x.lineWidth = 4; x.beginPath(); x.ellipse(cx, cy, 43, 60, 0, 0, TAU); x.stroke();
  });
  g.add(esfera(1, conTextura(piel, tex), { escala: [0.5, 0.48, 0.68], pos: [0, 0.62, -0.12], seg: 64 }));

  // Patas y pezuñas.
  for (const [x, z] of [[-0.25, 0.22], [0.25, 0.22], [-0.25, -0.48], [0.25, -0.48]]) {
    g.add(miembro([x, 0.38, z], [x, 0.13, z], 0.115, 0.105, piel));
    g.add(cilindro(0.108, 0.1, 0.11, oscuro, { pos: [x, 0.055, z] }));
  }
  // Colita de resorte.
  const cola = [];
  for (let i = 0; i <= 40; i++) { const t = i / 40; const a = t * TAU * 2.3; cola.push([Math.cos(a) * 0.1, 0.8 + Math.sin(a) * 0.1 + t * 0.05, -0.76 - t * 0.26]); }
  g.add(tubo(cola, (t) => 0.04 * (1 - t * 0.45), piel, { seg: 90, radial: 10 }));

  // Cabeza.
  const hc = V(0, 0.88, 0.5);
  const hr = [0.47, 0.44, 0.44];
  const olfatea = gesto.efecto === 'olfatea';
  const cabeza = new THREE.Group();
  cabeza.position.copy(hc);
  const texCara = lienzo(1024, 512, (x, w, h) => {
    x.fillStyle = c; x.fillRect(0, 0, w, h);
    for (const lado of [-1, 1]) {
      const cx = (0.25 + lado * 0.085) * w;
      const cy = 0.6 * h;
      const gr = x.createRadialGradient(cx, cy, 0, cx, cy, 52);
      gr.addColorStop(0, 'rgba(255,95,122,.55)'); gr.addColorStop(1, 'rgba(255,95,122,0)');
      x.fillStyle = gr; x.fillRect(cx - 60, cy - 60, 120, 120);
    }
    x.strokeStyle = '#8a2f4a'; x.lineWidth = 9; x.lineCap = 'round'; x.beginPath();
    if (gesto.boca === 'o') { x.fillStyle = '#7a1f3a'; x.ellipse(0.25 * w, 0.735 * h, 15, 18, 0, 0, TAU); x.fill(); } else if (gesto.boca === 'linea') { x.moveTo(0.235 * w, 0.73 * h); x.lineTo(0.265 * w, 0.73 * h); x.stroke(); } else { x.moveTo(0.222 * w, 0.705 * h); x.quadraticCurveTo(0.25 * w, 0.765 * h, 0.278 * w, 0.705 * h); x.stroke(); }
  });
  cabeza.add(esfera(1, conTextura(piel, texCara), { escala: hr, seg: 64 }));
  // Hocico.
  const hocico = new THREE.Group();
  const rosa = material('piel', mezcla(c, '#ff6f8f', 0.4));
  hocico.add(cilindro(0.2, 0.2, 0.16, rosa, { rot: [Math.PI / 2, 0, 0], escala: [1, 1, 0.8], pos: [0, 0, 0.36] }));
  hocico.add(esfera(1, rosa, { escala: [0.2, 0.16, 0.06], pos: [0, 0, 0.44] }));
  for (const lado of [-1, 1]) hocico.add(esfera(1, material('tela', '#8a2f4a'), { escala: [0.038, 0.055, 0.025], pos: [lado * 0.075, 0, 0.49], seg: 16 }));
  hocico.position.y = -0.1;
  hocico.rotation.x = olfatea ? -0.35 : 0;
  cabeza.add(hocico);
  // Ojos.
  const centros = [-1, 1].map((lado) => {
    const n = V(lado * 0.46, 0.2, 0.87).normalize();
    return [lado, V(n.x * hr[0], n.y * hr[1], n.z * hr[2]), n];
  });
  ojosAnimal(cabeza, centros, 0.115, gesto.ojos, c, -giro * 0.5);
  // Orejas: la izquierda (+x) parada; la derecha (-x) doblada hacia el frente.
  const oreja = (lado, doblada) => {
    const og = new THREE.Group();
    og.add(cono(0.17, doblada ? 0.2 : 0.36, piel, { escala: [1, 1, 0.34], pos: [0, doblada ? 0.1 : 0.18, 0] }));
    if (doblada) og.add(cono(0.15, 0.26, piel, { escala: [1, 1, 0.34], pos: [0, 0.14, 0.13], rot: [2.25, 0, 0] }));
    else og.add(cono(0.1, 0.24, material('piel', mezcla(c, '#ff5f8a', 0.45)), { escala: [1, 1, 0.2], pos: [0, 0.14, 0.03] }));
    og.position.set(lado * 0.3, 0.3, 0.02);
    og.rotation.set(-0.15, 0, -lado * (doblada ? 0.3 : 0.42));
    return og;
  };
  cabeza.add(oreja(1, false), oreja(-1, true));
  if (gesto.efecto === 'estornudo') {
    const gota = new THREE.MeshPhysicalMaterial({ color: '#bfe8ff', roughness: 0.05, transmission: 0.6, clearcoat: 1 });
    for (const [x, y, z, r] of [[0.1, -0.1, 0.72, 0.04], [-0.14, -0.02, 0.8, 0.03], [0.02, -0.22, 0.86, 0.035], [-0.05, 0.04, 0.95, 0.025], [0.16, -0.16, 0.98, 0.022]]) cabeza.add(esfera(r, gota, { pos: [x, y, z], seg: 14 }));
    cabeza.rotation.x = 0.2;
  }
  g.add(cabeza);
  g.rotation.y = giro;
  const raiz = new THREE.Group();
  raiz.add(g);
  return { grupo: raiz, alto: 1.5, ancho: 1.7, tipo: 'cerdo' };
}

// Patacón: sentado, pecho blanco, una oreja parada y la otra doblada, cola en signo de pregunta. Sin collar.
export function perro3d(spec, o = {}) {
  const gesto = GESTOS_PERRO[o.expresion || spec.expresion] || GESTOS_PERRO.feliz;
  const c = spec.piel || '#d99a3a';
  const pelo = material('pelo', c, { roughness: 0.62, clearcoat: 0.05 });
  const tostado = material('pelo', mezcla(c, '#8a4a16', 0.42), { roughness: 0.62, clearcoat: 0.05 });
  const claro = material('pelo', mezcla(c, '#fff6e6', 0.3), { roughness: 0.62, clearcoat: 0.05 });
  const crema = material('pelo', mezcla(c, '#fff6e6', 0.68), { roughness: 0.62, clearcoat: 0.05 });
  const giro = o.giro ?? -0.32;
  const g = new THREE.Group();

  // Cuerpo con el pecho blanco pintado (la costura de la textura queda justo al frente).
  const tex = lienzo(1024, 512, (x, w, h) => {
    x.fillStyle = c; x.fillRect(0, 0, w, h);
    x.fillStyle = spec.pecho || '#fff6e6';
    for (const cx of [0, w]) { x.beginPath(); x.ellipse(cx, h * 0.36, w * 0.085, h * 0.26, 0, 0, TAU); x.fill(); }
  });
  g.add(torno([[0.02, 0.05], [0.34, 0.07], [0.42, 0.28], [0.37, 0.62], [0.28, 0.94], [0.2, 1.06]], conTextura(pelo, tex), { escalaZ: 0.9 }));
  // Cola en signo de pregunta.
  g.add(tubo([[0.26, 0.14, -0.3], [0.7, 0.2, -0.36], [0.94, 0.62, -0.32], [0.76, 1.0, -0.28], [0.5, 0.92, -0.26], [0.5, 0.72, -0.26]], (t) => 0.078 - t * 0.03, pelo, { seg: 60, radial: 14 }));
  // Ancas y patas.
  for (const lado of [-1, 1]) {
    g.add(esfera(1, pelo, { escala: [0.22, 0.25, 0.27], pos: [lado * 0.33, 0.27, -0.04] }));
    g.add(esfera(1, claro, { escala: [0.13, 0.08, 0.2], pos: [lado * 0.4, 0.08, 0.2] }));
    g.add(miembro([lado * 0.16, 0.62, 0.28], [lado * 0.17, 0.12, 0.36], 0.098, 0.088, pelo));
    g.add(esfera(1, claro, { escala: [0.135, 0.085, 0.17], pos: [lado * 0.17, 0.08, 0.43] }));
  }

  // Cabeza.
  const cabeza = new THREE.Group();
  cabeza.position.set(0, 1.36, 0.14);
  const hr = [0.47, 0.42, 0.43];
  cabeza.add(esfera(1, pelo, { escala: hr, seg: 64 }));
  cabeza.add(esfera(1, crema, { escala: [0.25, 0.19, 0.24], pos: [0, -0.13, 0.36] }));
  cabeza.add(esfera(1, material('brillante', '#221618'), { escala: [0.085, 0.06, 0.055], pos: [0, -0.06, 0.6], seg: 24 }));
  const boca = material('tela', '#3a2018');
  for (const lado of [-1, 1]) cabeza.add(tubo([[0, -0.11, 0.6], [lado * 0.06, -0.19, 0.57], [lado * 0.14, -0.15, 0.5]], 0.011, boca, { seg: 14, radial: 6 }));
  if (gesto.lengua) cabeza.add(esfera(1, material('piel', '#f27a8d', { emissiveIntensity: 0.05 }), { escala: [0.07, 0.12, 0.03], pos: [0, -0.27, 0.54], seg: 20 }));
  const centros = [-1, 1].map((lado) => {
    const n = V(lado * 0.42, 0.14, 0.9).normalize();
    return [lado, V(n.x * hr[0], n.y * hr[1], n.z * hr[2]), n];
  });
  ojosAnimal(cabeza, centros, 0.105, gesto.ojos, c, -giro * 0.6);
  for (const lado of [-1, 1]) {
    const ceja = esfera(1, claro, { escala: [0.07, 0.035, 0.03], pos: [lado * 0.2, 0.25, 0.36], seg: 16 });
    ceja.rotation.z = gesto.cejas === 'pena' ? lado * 0.45 : -lado * 0.1;
    cabeza.add(ceja);
  }
  // Orejas: parada la de la izquierda de quien mira (-x); doblada la otra.
  const atras = gesto.orejas === 'atras';
  const parada = new THREE.Group();
  parada.add(cono(0.15, 0.36, tostado, { escala: [1, 1, 0.4], pos: [0, 0.16, 0] }), cono(0.085, 0.24, material('piel', '#f2a0a8'), { escala: [1, 1, 0.25], pos: [0, 0.13, 0.04] }));
  parada.position.set(-0.3, 0.3, 0.02);
  parada.rotation.set(atras ? -0.9 : -0.1, 0, atras ? 0.9 : 0.3);
  const doblada = new THREE.Group();
  doblada.add(cono(0.15, 0.2, tostado, { escala: [1, 1, 0.4], pos: [0, 0.08, 0] }));
  doblada.add(cono(0.14, 0.26, tostado, { escala: [1, 1, 0.4], pos: [0, 0.1, 0.13], rot: [2.3, 0, 0] }));
  doblada.position.set(0.31, 0.3, 0.04);
  doblada.rotation.set(atras ? -0.9 : 0, 0, atras ? -0.9 : -0.35);
  cabeza.add(parada, doblada);
  g.add(cabeza);
  g.rotation.y = giro;
  const raiz = new THREE.Group();
  raiz.add(g);
  return { grupo: raiz, alto: 2.0, ancho: 1.6, tipo: 'perro' };
}
