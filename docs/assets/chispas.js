/* Mejora progresiva: la historia se lee completa sin JavaScript. Sigue el patrón de la guía de OhMyOrch. */
const boton = document.querySelector('.theme-toggle');
let preferencia = null;
try { preferencia = localStorage.getItem('chispas-tema'); } catch { /* El almacenamiento puede estar apagado. */ }
if (!['light', 'dark'].includes(preferencia)) preferencia = null;

function aplicaTema(tema) {
  document.documentElement.classList.toggle('dark', tema === 'dark');
  document.documentElement.dataset.theme = tema;
  const color = document.querySelector('meta[name="theme-color"]');
  if (color) color.content = tema === 'dark' ? '#0a0a0a' : '#ffffff';
  if (boton) {
    boton.textContent = tema === 'dark' ? 'Modo claro' : 'Modo oscuro';
    boton.setAttribute('aria-label', `Cambiar a modo ${tema === 'dark' ? 'claro' : 'oscuro'}`);
  }
}
// El tema de la guía de diseño es el oscuro: es el que sale si la persona no ha escogido otro.
aplicaTema(preferencia ?? 'dark');
boton?.addEventListener('click', () => {
  preferencia = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
  aplicaTema(preferencia);
  try { localStorage.setItem('chispas-tema', preferencia); } catch { /* El tema igual cambia. */ }
});

// Índice lateral: marca la página que se está leyendo.
const indice = document.querySelector('.contents details');
if (indice) {
  if (window.matchMedia('(max-width: 760px)').matches) indice.open = false;
  const enlaces = [...document.querySelectorAll('.contents a')];
  const partes = enlaces.map((a) => document.getElementById(decodeURIComponent(a.hash.slice(1)))).filter(Boolean);
  let enCola = false;
  const marca = () => {
    let actual = null;
    for (const parte of partes) {
      if (parte.getBoundingClientRect().top > window.innerHeight * 0.3) break;
      actual = parte.id;
    }
    enlaces.forEach((a) => {
      if (a.hash === `#${actual}`) a.setAttribute('aria-current', 'location');
      else a.removeAttribute('aria-current');
    });
    enCola = false;
  };
  window.addEventListener('scroll', () => {
    if (!enCola) { enCola = true; requestAnimationFrame(marca); }
  }, { passive: true });
  marca();
}

// El video: sin JavaScript, el póster es un enlace a YouTube. Con JavaScript se ve aquí mismo, y el reproductor
// se pide solo cuando la persona lo toca: hasta entonces la página no le pide nada a YouTube.
for (const enlace of document.querySelectorAll('a[data-youtube]')) {
  enlace.addEventListener('click', (e) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;   // «abrir en otra pestaña» sigue siendo un enlace
    e.preventDefault();
    const marco = document.createElement('iframe');
    marco.className = 'video';
    marco.src = `https://www.youtube-nocookie.com/embed/${encodeURIComponent(enlace.dataset.youtube)}?autoplay=1&rel=0`;
    marco.title = enlace.dataset.titulo || 'Video de Chispas';
    marco.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
    marco.referrerPolicy = 'strict-origin-when-cross-origin';
    marco.allowFullscreen = true;
    enlace.replaceWith(marco);
    marco.focus();
  });
}
