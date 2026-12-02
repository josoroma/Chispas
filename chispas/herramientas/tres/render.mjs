// Render 3D a PNG. Levanta un servidor local, abre Chrome sin ventana sobre tres/pagina.html
// (que dibuja con three.js en WebGL) y recibe de vuelta cada imagen ya terminada.
import http from 'node:http';
import { readFileSync, writeFileSync, mkdirSync, existsSync, mkdtempSync, rmSync } from 'node:fs';
import { join, dirname, extname, resolve, normalize } from 'node:path';
import { tmpdir } from 'node:os';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const AQUI = dirname(fileURLToPath(import.meta.url));
const TALLER = join(AQUI, '..');
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8', '.json': 'application/json', '.png': 'image/png', '.svg': 'image/svg+xml' };

export function navegador() {
  const candidatos = ['/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/Applications/Chromium.app/Contents/MacOS/Chromium', '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge', '/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser'];
  return candidatos.find((c) => existsSync(c));
}

function sirve(res, ruta, raiz) {
  const abs = normalize(join(raiz, ruta));
  if (!abs.startsWith(raiz) || !existsSync(abs)) { res.writeHead(404); res.end('no existe'); return; }
  res.writeHead(200, { 'content-type': MIME[extname(abs)] || 'application/octet-stream', 'cache-control': 'no-store' });
  res.end(readFileSync(abs));
}

// trabajos: lista de { tipo, salida, ... }. Devuelve las rutas escritas. Lanza si la página informa un error.
export function renderiza(trabajos, o = {}) {
  const { espera = 240000, silencioso = false } = o;
  const nav = navegador();
  if (!nav) return Promise.reject(new Error('No encontré Chrome ni Chromium: el render 3D los necesita.'));
  if (!existsSync(join(TALLER, 'node_modules', 'three'))) return Promise.reject(new Error('Falta three.js. Corra «npm install» dentro de chispas/herramientas.'));
  return new Promise((ok, falla) => {
    const escritos = [];
    const errores = [];
    let chrome = null;
    let perfil = null;
    let reloj = null;
    const cierra = (err) => {
      clearTimeout(reloj);
      try { chrome?.kill('SIGKILL'); } catch { /* ya murió */ }
      servidor.close();
      try { if (perfil) rmSync(perfil, { recursive: true, force: true }); } catch { /* da igual */ }
      if (err) falla(err); else if (errores.length) falla(new Error(errores.join('\n'))); else ok(escritos);
    };
    const servidor = http.createServer((req, res) => {
      const url = new URL(req.url, 'http://x');
      const cuerpo = [];
      req.on('data', (d) => cuerpo.push(d));
      req.on('end', () => {
        const datos = Buffer.concat(cuerpo);
        if (req.method === 'POST' && url.pathname.startsWith('/guardar/')) {
          const t = trabajos[+url.pathname.split('/')[2]];
          const ruta = resolve(t.salida);
          mkdirSync(dirname(ruta), { recursive: true });
          writeFileSync(ruta, datos);
          escritos.push(ruta);
          if (!silencioso) console.log(`  ${ruta.replace(process.cwd() + '/', '')}  (${Math.round(datos.length / 1024)} KB)`);
          res.writeHead(200); res.end('ok');
        } else if (req.method === 'POST' && url.pathname === '/log') {
          const msg = datos.toString();
          if (url.searchParams.get('nivel') === 'error') errores.push(msg); else if (!silencioso) console.log(`  [página] ${msg}`);
          res.writeHead(200); res.end('ok');
        } else if (req.method === 'POST' && url.pathname === '/fin') {
          res.writeHead(200); res.end('ok');
          setTimeout(() => cierra(), 50);
        } else if (url.pathname === '/trabajos') {
          res.writeHead(200, { 'content-type': MIME['.json'] }); res.end(JSON.stringify(trabajos));
        } else if (url.pathname === '/' || url.pathname === '/pagina.html') sirve(res, 'tres/pagina.html', TALLER);
        else if (url.pathname.startsWith('/three/')) sirve(res, url.pathname.slice(7), join(TALLER, 'node_modules', 'three'));
        else if (url.pathname.startsWith('/taller/')) sirve(res, url.pathname.slice(8), TALLER);
        else if (url.pathname === '/archivo') {
          // Solo archivos dentro de chispas/ (la carpeta que contiene al taller).
          const raiz = join(TALLER, '..');
          const abs = normalize(resolve(url.searchParams.get('ruta') || ''));
          if (!abs.startsWith(normalize(raiz)) || !existsSync(abs)) { res.writeHead(404); res.end('no existe'); } else { res.writeHead(200, { 'content-type': MIME[extname(abs)] || 'application/octet-stream', 'cache-control': 'no-store' }); res.end(readFileSync(abs)); }
        }
        else { res.writeHead(404); res.end(); }
      });
    });
    servidor.listen(0, '127.0.0.1', () => {
      const puerto = servidor.address().port;
      perfil = mkdtempSync(join(tmpdir(), 'chispas-chrome-'));
      chrome = spawn(nav, ['--headless=new', '--hide-scrollbars', '--no-first-run', '--no-default-browser-check', '--mute-audio', '--ignore-gpu-blocklist',
        `--user-data-dir=${perfil}`, '--window-size=1400,1000', `http://127.0.0.1:${puerto}/`], { stdio: 'ignore' });
      chrome.on('error', (e) => cierra(e));
      reloj = setTimeout(() => cierra(new Error(`El render no terminó en ${espera / 1000} s.${errores.length ? '\n' + errores.join('\n') : ''}`)), espera);
    });
  });
}
