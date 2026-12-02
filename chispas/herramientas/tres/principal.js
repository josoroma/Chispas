// Corre en la página: pide los trabajos al servidor local, los dibuja y devuelve cada PNG.
import { TALLERES } from './trabajos.js';
import { aPng } from './estudio.js';

const trabajos = await (await fetch('/trabajos')).json();
for (const [i, t] of trabajos.entries()) {
  const hacer = TALLERES[t.tipo];
  if (!hacer) throw new Error(`Trabajo desconocido: ${t.tipo}`);
  const lienzo = await hacer(t);
  await fetch(`/guardar/${i}`, { method: 'POST', body: await aPng(lienzo) });
}
await fetch('/fin', { method: 'POST' });
