// Punto de entrada único para dibujar a cualquiera del elenco (o a un extra).
import { humano } from './humano.mjs';
import { cerdo, perro } from './animales.mjs';
import { ficha } from '../elenco.mjs';

// quien: un ID del elenco ('ISA') o una ficha completa. o: { pose, expresion, objetos, inclinacion }
export function dibuja(L, quien, o = {}) {
  const f = typeof quien === 'string' ? ficha(quien) : quien;
  if (f.tipo === 'cerdo') return cerdo(L, f, o);
  if (f.tipo === 'perro') return perro(L, f, o);
  return humano(L, f, o);
}
