// Los trabajos que sabe hacer la página. Cada uno recibe su pedido y devuelve un <canvas> terminado.
import * as THREE from 'three';
import { Estudio } from './estudio.js';
import { muneco } from './muneco.js';
import { material, esfera, toro, caja, cilindro, chapa, lienzo, conTextura } from './formas.js';

// Ambientes de luz. El fondo pintado decide cuál se usa.
export const LUCES = {
  estudio: {},
  dia: { principal: 2.8, colorPrincipal: '#fff4e0', relleno: 0.7, contra: 2.6, ambiente: 0.55 },
  atardecer: { principal: 2.0, colorPrincipal: '#ffd7a6', relleno: 0.6, colorRelleno: '#b7a6ff', contra: 4.6, colorContra: '#ffae5e', direccionContra: [5, 4, -7], ambiente: 0.42, colorPiso: '#ffc98f', sombra: 0.26, direccion: [-3, 10, 6] },
  noche: { principal: 1.7, colorPrincipal: '#bfd2ff', relleno: 0.6, colorRelleno: '#7f9cff', contra: 2.6, colorContra: '#d9f25a', ambiente: 0.34, exposicion: 0.92, sombra: 0.32 },
  interior: { principal: 2.3, colorPrincipal: '#ffe9c4', relleno: 0.75, colorRelleno: '#ffe3c6', contra: 1.9, ambiente: 0.6 },
};
const LUZ_DE_FONDO = { playa: 'dia', feria: 'dia', selva: 'dia', atardecer: 'atardecer', noche: 'noche', panaderia: 'interior', cocina: 'interior', liso: 'estudio' };

async function imagenSvg(svg) {
  const img = new Image();
  img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  await img.decode();
  return img;
}

// La Panga en volumen: casco de madera pintada, franja roja y banderín.
function panga3d(ancho = 5.6) {
  const g = new THREE.Group();
  const tex = lienzo(512, 256, (x, w, h) => {
    x.fillStyle = '#5fb8b0'; x.fillRect(0, 0, w, h);
    x.fillStyle = '#e2563f'; x.fillRect(0, h * 0.56, w, h * 0.1);
    x.strokeStyle = 'rgba(20,40,50,.28)'; x.lineWidth = 3;
    for (const k of [0.68, 0.78, 0.88]) { x.beginPath(); x.moveTo(0, h * k); x.lineTo(w, h * k); x.stroke(); }
  });
  const madera = conTextura(material('madera', '#5fb8b0', { roughness: 0.75 }), tex);
  const L = ancho / 2;
  g.add(esfera(1, madera, { escala: [L, 0.95, 0.95], theta: [Math.PI / 2, Math.PI / 2], pos: [0, 0.9, 0], seg: 64 }));
  g.add(esfera(1, material('madera', '#27474c', { side: THREE.BackSide }), { escala: [L * 0.97, 0.9, 0.9], theta: [Math.PI / 2, Math.PI / 2], pos: [0, 0.9, 0], seg: 64 }));
  g.add(toro(1, 0.05, material('madera', '#3f8f88'), { pos: [0, 0.9, 0], rot: [Math.PI / 2, 0, 0], escala: [L, 0.95, 1] }));
  g.add(cilindro(0.03, 0.03, 1.0, material('madera', '#6b4a2a'), { pos: [L * 0.92, 1.4, 0] }));
  g.add(chapa([[0, 0], [0.5, -0.14], [0, -0.3]], 0.02, material('tela', '#e2563f'), { pos: [L * 0.92, 1.9, 0], bisel: 0.004 }));
  g.rotation.set(0, -0.2, -0.05);
  return g;
}

function renderFigura(t, ancho, alto) {
  const e = new Estudio(ancho, alto, { ...(LUCES[t.luz] || {}), ...(t.estudio || {}) });
  const m = muneco(t.quien || t.id, t);
  e.escena.add(m.grupo);
  const c3 = new THREE.Box3().setFromObject(m.grupo);
  if (t.encuadre === 'busto') { c3.min.y = c3.max.y - (m.tipo === 'humano' ? 1.9 : 1.3); c3.min.x = -0.95; c3.max.x = 0.95; c3.min.z = -0.6; c3.max.z = 0.6; }
  if (t.sinSombra) e.piso.visible = false;
  e.encuadra(c3, { margen: t.margen ?? 1.1 });
  const c = e.lienzo();
  e.cierra();
  return c;
}

// Varios personajes en un mismo set, colocados donde los puso el plan (en píxeles del lienzo).
function renderEscena(capa, W, H, dens) {
  const gente = capa.personajes;
  const kBase = Math.max(...gente.map((p) => p.k || 1), 0.01);
  const ppu = 100 * kBase;
  const e = new Estudio(Math.round(W * dens), Math.round(H * dens), { muestreo: dens >= 2 ? 1.5 : 2, ...(LUCES[capa.luz] || LUCES[LUZ_DE_FONDO[capa.fondo]] || {}) });
  for (const p of gente) {
    const centro = (W / 2 - p.x) / W; // > 0 si está a la izquierda
    const esCerdo = (p.quien.tipo || '') === 'cerdo';
    const o = { ...p.o };
    if (esCerdo) o.giro ??= o.mira === 'der' || (o.mira !== 'izq' && centro > 0.02) ? 0.95 : -0.95;
    else o.giro ??= typeof o.mirada === 'number' ? o.mirada * 0.55 : Math.max(-0.5, Math.min(0.5, centro * 1.5));
    const m = muneco(p.quien, o);
    m.grupo.scale.setScalar((p.k || 1) / kBase);
    m.grupo.position.set((p.x - W / 2) / ppu, 0, p.z ?? (m.tipo === 'humano' ? (p.fila === 'fondo' ? -1.7 : 0) : 0.55));
    e.escena.add(m.grupo);
  }
  for (const u of capa.utileria || []) {
    if (u.tipo === 'panga') { const b = panga3d((u.ancho || 560) / ppu); b.position.set((u.x - W / 2) / ppu, 0, u.z ?? -2.2); e.escena.add(b); }
  }
  e.plano({ ppu, pisoPx: capa.piso, anchoPx: W, altoPx: H, elevacion: capa.elevacion });
  const c = e.lienzo();
  e.cierra();
  return c;
}

export const TALLERES = {
  // Un personaje solo, con fondo transparente. encuadre: 'cuerpo' (por defecto) o 'busto'.
  async figura(t) {
    const c = renderFigura(t, t.ancho || 900, t.alto || 1100);
    if (!t.fondoColor) return c;
    // Con fondo liso: sirve de imagen de referencia para el modelo de ilustración.
    const f = document.createElement('canvas');
    f.width = c.width;
    f.height = c.height;
    const x = f.getContext('2d');
    x.fillStyle = t.fondoColor;
    x.fillRect(0, 0, f.width, f.height);
    x.drawImage(c, 0, 0);
    return f;
  },

  // Una lámina por capas, de abajo arriba: { svg } pintado, { figura } un personaje en una caja, { personajes } un set 3D.
  async composicion(t) {
    const dens = t.densidad || 1;
    const W = t.ancho;
    const H = t.alto;
    const c = document.createElement('canvas');
    c.width = Math.round(W * dens);
    c.height = Math.round(H * dens);
    const x = c.getContext('2d');
    x.imageSmoothingQuality = 'high';
    for (const capa of t.capas) {
      if (capa.svg) x.drawImage(await imagenSvg(capa.svg), 0, 0, c.width, c.height);
      else if (capa.imagen) {
        // Una imagen del proyecto (por ejemplo una ilustración), ajustada dentro de su caja sin recortarla.
        const img = new Image();
        img.src = '/archivo?ruta=' + encodeURIComponent(capa.imagen);
        await img.decode();
        const [bx, by, bw, bh] = capa.caja.map((v) => v * dens);
        const k = capa.cubrir ? Math.max(bw / img.width, bh / img.height) : Math.min(bw / img.width, bh / img.height);
        const w = img.width * k;
        const h = img.height * k;
        const r = (capa.radio || 0) * dens;
        x.save();
        x.beginPath();
        x.roundRect(bx, by, bw, bh, r);
        x.clip();
        if (capa.fondo) { x.fillStyle = capa.fondo; x.fillRect(bx, by, bw, bh); }
        x.drawImage(img, bx + (bw - w) / 2, by + (bh - h) / 2, w, h);
        x.restore();
      }
      else if (capa.figura) {
        const [cx, cy, cw, ch] = capa.caja;
        x.drawImage(renderFigura(capa.figura, Math.round(cw * dens), Math.round(ch * dens)), cx * dens, cy * dens);
      } else if (capa.personajes) {
        const [cx, cy, cw, ch] = capa.caja || [0, 0, W, H];
        x.drawImage(renderEscena(capa, cw, ch, dens), Math.round(cx * dens), Math.round(cy * dens));
      }
    }
    return c;
  },
};
