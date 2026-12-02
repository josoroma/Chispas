// El estudio: un set de fotografía con luz principal cálida, relleno frío, contraluz y un piso que solo recoge la sombra.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

export class Estudio {
  constructor(ancho, alto, o = {}) {
    this.ancho = ancho;
    this.alto = alto;
    this.muestreo = o.muestreo ?? 2;
    const r = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
    r.setPixelRatio(this.muestreo);
    r.setSize(ancho, alto, false);
    r.setClearColor(0x000000, 0);
    r.outputColorSpace = THREE.SRGBColorSpace;
    r.toneMapping = THREE.NeutralToneMapping;
    r.toneMappingExposure = o.exposicion ?? 1.0;
    r.shadowMap.enabled = true;
    r.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer = r;

    const escena = new THREE.Scene();
    const pmrem = new THREE.PMREMGenerator(r);
    escena.environment = pmrem.fromScene(new RoomEnvironment(), 0.035).texture;
    escena.environmentIntensity = o.ambiente ?? 0.5;
    this.escena = escena;

    this.camara = new THREE.PerspectiveCamera(o.fov ?? 20, ancho / alto, 0.1, 400);

    // Principal: arriba a la izquierda, cálida. Es la única que proyecta sombra.
    const principal = new THREE.DirectionalLight(o.colorPrincipal ?? '#fff1dc', o.principal ?? 2.7);
    this.direccionLuz = new THREE.Vector3(...(o.direccion ?? [-2.6, 12, 4.6]));
    principal.position.copy(this.direccionLuz);
    principal.castShadow = true;
    principal.shadow.mapSize.set(4096, 4096);
    principal.shadow.bias = -0.0004;
    principal.shadow.normalBias = 0.03;
    principal.shadow.radius = 6;
    this.principal = principal;
    const relleno = new THREE.DirectionalLight(o.colorRelleno ?? '#cfe0ff', o.relleno ?? 0.6);
    relleno.position.set(6, 3, 5);
    const contra = new THREE.DirectionalLight(o.colorContra ?? '#ffe6c2', o.contra ?? 3.0);
    contra.position.set(...(o.direccionContra ?? [4, 6, -7]));
    const cielo = new THREE.HemisphereLight('#ffffff', o.colorPiso ?? '#f1dcc0', o.cielo ?? 0.55);
    escena.add(principal, principal.target, relleno, contra, cielo);
    this.luces = { principal, relleno, contra, cielo };

    // Piso invisible: solo se ve la sombra que cae en él.
    const piso = new THREE.Mesh(new THREE.PlaneGeometry(200, 200), new THREE.ShadowMaterial({ opacity: o.sombra ?? 0.2, color: '#1d0f3a' }));
    piso.rotation.x = -Math.PI / 2;
    piso.receiveShadow = true;
    escena.add(piso);
    this.piso = piso;
  }

  // Coloca la cámara para que la caja (THREE.Box3) quepa completa, con un margen.
  encuadra(caja, o = {}) {
    const { margen = 1.12, elevacion = 0.1, giro = 0, subir = 0 } = o;
    const centro = caja.getCenter(new THREE.Vector3());
    const tam = caja.getSize(new THREE.Vector3());
    centro.y += subir;
    const fov = THREE.MathUtils.degToRad(this.camara.fov);
    const distAlto = (tam.y * margen) / 2 / Math.tan(fov / 2);
    const distAncho = (Math.max(tam.x, tam.z * 0.8) * margen) / 2 / Math.tan(fov / 2) / this.camara.aspect;
    const d = Math.max(distAlto, distAncho) + tam.z / 2;
    this.camara.position.set(centro.x + Math.sin(giro) * Math.cos(elevacion) * d, centro.y + Math.sin(elevacion) * d, centro.z + Math.cos(giro) * Math.cos(elevacion) * d);
    this.camara.lookAt(centro);
    this.camara.near = Math.max(0.1, d - 40);
    this.camara.far = d + 120;
    this.camara.updateProjectionMatrix();
    // La sombra de la luz principal cubre la caja completa.
    const radio = Math.max(tam.x, tam.y, tam.z) * 0.75 + 1;
    const s = this.principal.shadow.camera;
    s.left = -radio; s.right = radio; s.top = radio; s.bottom = -radio; s.near = 0.5; s.far = 60;
    this.principal.target.position.copy(centro);
    this.principal.position.copy(centro).add(this.direccionLuz.clone().setLength(24));
    s.updateProjectionMatrix();
    return d;
  }

  // Cámara para componer sobre un fondo plano: el piso cae en la fila de píxeles `pisoPx`
  // y una unidad de mundo mide `ppu` píxeles. Así cada personaje queda donde lo puso el plan.
  plano(o) {
    const { ppu, pisoPx, anchoPx, altoPx, elevacion = 0.1, fov = 13 } = o;
    this.camara.fov = fov;
    this.camara.aspect = anchoPx / altoPx;
    const d = altoPx / 2 / (ppu * Math.tan(THREE.MathUtils.degToRad(fov) / 2));
    const yc = (pisoPx - altoPx / 2) / ppu;
    const T = new THREE.Vector3(0, yc, 0);
    this.camara.position.set(0, yc + Math.sin(elevacion) * d, Math.cos(elevacion) * d);
    this.camara.lookAt(T);
    this.camara.near = Math.max(0.5, d - 60);
    this.camara.far = d + 200;
    this.camara.updateProjectionMatrix();
    const radio = Math.max(anchoPx, altoPx) / ppu / 2 + 3;
    const s = this.principal.shadow.camera;
    s.left = -radio; s.right = radio; s.top = radio; s.bottom = -radio; s.near = 0.5; s.far = 120;
    this.principal.target.position.set(0, 0, 0);
    this.principal.position.copy(this.direccionLuz.clone().setLength(50));
    s.updateProjectionMatrix();
  }

  // Dibuja y devuelve un <canvas> del tamaño final (el render se hace más grande y se reduce para suavizar bordes).
  lienzo() {
    this.renderer.render(this.escena, this.camara);
    const c = document.createElement('canvas');
    c.width = this.ancho;
    c.height = this.alto;
    const x = c.getContext('2d');
    x.imageSmoothingEnabled = true;
    x.imageSmoothingQuality = 'high';
    x.drawImage(this.renderer.domElement, 0, 0, this.ancho, this.alto);
    return c;
  }

  cierra() {
    this.renderer.dispose();
    this.renderer.forceContextLoss();
  }
}

export const aPng = (canvas) => new Promise((ok) => canvas.toBlob(ok, 'image/png'));
