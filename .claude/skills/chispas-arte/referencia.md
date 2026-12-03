# Referencia del taller de arte

Dos partes: primero la **ilustración** (el modelo de imágenes, que da el arte final) y después el **taller 3D** (fichas, poses, fondos y escenas para storyboards y láminas).

## Ilustración: `estilos.mjs`

| Exporta | Qué es |
|---|---|
| `RETRATOS` | Una frase larga en inglés por ID: lo que nunca cambia del personaje. Es lo que lee el modelo. |
| `ESTILOS` | `acuarela` (el de la serie), `tinta`, `retro`. Cada uno: `prompt` (la técnica), `paleta`, `fondo` (el fondo del retrato). |
| `RETOQUES` | Por ID: `{ variante, instruccion }`. Una edición que se aplica al retrato canónico recién pintado. |
| `VARIANTE_CANONICA` | Por ID: qué tirada de semilla es la oficial (0 si no aparece). |
| `RETRATOS_CORTOS`, `promptSDXL`, `LORA_STORYBOOK` | Prompts cortos para otros generadores (SDXL con LoRA). No los usa `ilustrar`. |

## Ilustración: opciones de `ilustrar`

| Opción | Qué hace |
|---|---|
| `ID [ID…]`, `grupo`, `todos` | A quién. Varios ID se pintan uno tras otro, en un solo comando. |
| `--accion "…"` | En inglés. Pinta una **pose nueva** con el retrato canónico de referencia. Sale en `arte/ilustraciones/poses/`. |
| `--lugar "…"` | En inglés, solo con `--accion`. Dónde ocurre: reemplaza el fondo botánico por un escenario. |
| `--rehacer` | Repinta aunque el archivo exista. Sin esto, lo que ya está pintado se salta. |
| `--variante N` | Otra tirada de semilla. El archivo lleva `-vN`. |
| `--estilo` | `acuarela`, `tinta` o `retro`. El archivo lleva el nombre del estilo. |
| `--referencia` | `auto` (lo normal), `ninguna` (solo texto), `ilustracion` (el retrato canónico), `3d` (el render 3D; conserva proporciones de muñeco). |
| `--semilla N`, `--salida ruta.png` | Para fijar a mano la semilla o el destino (un solo ID). |

**Semillas.** El retrato usa la semilla del ID (`ISA` → siempre la misma). Una pose usa la semilla de ID + acción + lugar: la misma orden repite la imagen y otra acción da otra tirada. El grupo usa la de `LAS_CHISPAS`. Eso vale para el pintor local: al de la nube la semilla se le envía igual, pero el servicio no repite la imagen.

**Tamaños.** Personas, 896 × 1152; animales, 1024 × 1024; grupo, 1216 × 704. Las referencias se reducen a 640 px (384 en el grupo) antes de entrar al modelo.

**Desde código** (`lib/ilustrar.mjs`):

```js
import { pinta, trabajoPersonaje, trabajoGrupo } from './chispas/herramientas/lib/ilustrar.mjs';

await pinta([
  trabajoPersonaje('RUBY', { accion: 'jumping with joy', lugar: 'the Saturday market', salida: 'ruby-salta.png' }),
  trabajoGrupo({ salida: 'grupo.png' }),
]);
```

Un trabajo es `{ prompt, semilla, ancho, alto, pasos, referencias, salida, rehacer }`. `pinta` los escribe en un JSON y llama a `ia/pinta.py`, que carga el modelo una vez por modo (con referencias y sin ellas). Con `CHISPAS_PINTOR=openrouter` los pasa en cambio a `ia/pinta_openrouter.mjs`, que pide cada imagen a la API de imágenes de OpenRouter (la proporción aceptada más cercana a `ancho`:`alto`, a 1.5K), la ajusta a `ancho`×`alto` y la anota en `arte/registro-pintor.jsonl`. `pasos` y `ladoReferencia` solo los usa el pintor local.

## El taller 3D

La lista viva de valores sale de `node chispas/herramientas/chispas.mjs catalogo`. Lo que sigue explica qué significa cada campo. Las mismas fichas alimentan el modelo 3D (`tres/`) y el plano 2D que calcula dónde va cada cosa (`lib/`).

## Ficha de una persona (`elenco.mjs`)

| Campo | Valores | Notas |
|---|---|---|
| `nombre`, `completo`, `lema`, `color` | texto, color | Lo que imprime la tarjeta. `color` tiñe la tarjeta y la hoja de modelo. |
| `semilla` | texto | La pone el taller: el ID para el elenco, `extra/<nombre>` para los extras. |
| `grupo` | `principal`, `apoyo` | |
| `tipo` | `humano`, `cerdo`, `perro` | |
| `edad` | `nino`, `adulto`, `mayor` | Cambia las proporciones (cabeza, torso, brazos, tamaño de los ojos). |
| `complexion` | `delgado`, `medio`, `robusto` | |
| `hombros`, `caderas`, `panza`, `brazos`, `manos`, `escala` | número (1 = normal) | Ajustes finos. `escala` cambia la estatura entera. |
| `giro` | radianes | Hacia dónde mira el cuerpo por defecto: negativo a la izquierda de quien mira, positivo a la derecha. Por defecto -0.3. |
| `piel`, `ojos`, `cejas`, `rubor` | color | `cejas` solo si no deben salir del color del pelo (canas). |
| `pecas`, `pestanas`, `arrugas` | `true` | |
| `nariz`, `cejaGrosor` | número | Niños: nariz 7. Adultos: 7.5 a 10. |
| `pelo` | `{ estilo, color, ... }` | Estilos: `cola_ondulada`, `monos_afro`, `lacio_hombros`, `corto`, `mono`, `trenza`, `trenzas`, `cola_baja`, `ninguno`. Extras: `liga`, `ligas`, `despeinado`, `lado` (-1 pone la trenza del otro lado). |
| `vello` | `{ barba, bigote, color }` | `barba`: `true` o una opacidad (0.5 = barba corta). `bigote`: `true` o `'manubrio'`. |
| `sombrero` | `{ tipo, color, ... }` | Tipos: `lona`, `paja`, `viejo`, `panama`, `gorra` (`alreves`, `gastada`), `panuelo` (`motivo`). `banda` cambia el color de la cinta. |
| `arriba` | `{ tipo, color, ... }` | Tipos: `camiseta`, `marinera`, `camisa`, `saco`. Extras: `rayas` (color), `estampado` (`{ tipo: 'flores' \| 'lunares', color, cuantos }`), `manga` (`corta`, `larga`, `ninguna`), `bolsillos`, `camisa` y `panuelo` (para el saco). |
| `abajo` | `{ tipo, color, ... }` | Tipos: `short`, `pantalon`, `falda`. Extras: `largo`, `mezclilla`, `vuelo`, `estampado`. Un vestido es `camiseta` + `falda` del mismo color y estampado. |
| `calzado` | `{ tipo, color, alto }` | Tipos: `botas`, `sandalias`, `tenis`, `zapatos`, `descalzo`. |
| `delantal` | `{ color, largo, manchas }` | `manchas`: `harina` o `mojado`. |
| `accesorios` | lista | `salveque`, `bolso_tejido` (con la jícara), `collar_conchita`, `binoculares`, `llaves`. |
| `lapizEnOreja` | `true` | |
| `objetos` | `{ izq, der }` | Lo que lleva en cada mano: `libreta`, `cuaderno`, `bola`, `baguette`, `copo`, `cacao`, `jicara`, `canasto`, `remo`, `lapiz`. Como objeto: `{ tipo, giro, dx, dy, escala }` (`giro` en grados; `dx` y `dy` en centésimas de unidad). |
| `pose`, `expresion` | ver abajo | Las de la tarjeta. Cualquier dibujo puede pedir otras. |

Animales: `CINCO` usa `piel` y `mancha`; `PATACON`, `piel` y `pecho`.

## Poses

`neutral`, `saludo`, `libreta` (una mano en la cintura y la otra con la libreta), `chispa` (los dos brazos arriba), `cintura`, `pensar` (mano a la barbilla), `senalar`, `cruzados`, `sostener` (algo frente al pecho, mano derecha), `canasto` (lo mismo con la izquierda), `mostrar` (las dos manos al frente), `abierto` (brazos de bienvenida), `bajo_brazo`, `susto`.

## Expresiones

`feliz`, `alegre` (ojos cerrados de risa), `chispa` (ojos con destello), `sorpresa`, `pensativo`, `serio`, `calmo`, `picardia`, `socarron`, `tierno`, `triste`, `enojo`, `miedo`, `guino`.

Gestos de Cinco: `feliz`, `contento`, `estornudo`, `olfatea`, `susto`, `dormido`. De Patacón: `feliz`, `atento`, `contento`, `susto`, `culpa`.

Quién usa cuál por costumbre: Isa `chispa` o `alegre`; Ruby `picardia`; Namú `calmo` o `serio` (casi nunca `alegre`); Miss Hazel y Doña Nati `tierno`; Don Chepe `socarron`; Gastón `alegre`.

## Fondos

El fondo se pinta en 2D y decide la luz con que se renderizan los personajes.

| Nombre | Qué es | Para | Luz |
|---|---|---|---|
| `playa` | Día: cielo, mar, arena, palmera, selva a la izquierda | La playa, la calle, la parada del bus, el muelle | `dia` |
| `atardecer` | Sol en el horizonte, selva con candelillas a la izquierda, mar a la derecha | La Panga al final del día | `atardecer` (contraluz naranja) |
| `noche` | Luna, estrellas, candelillas, mar que chispea | La boca de la quebrada de noche | `noche` (luna azul) |
| `feria` | Toldos de colores, banderines, mar al fondo | La plaza los sábados | `dia` |
| `panaderia` | Estantes con pan, ventana, piso de madera | La panadería de Yann | `interior` |
| `cocina` | Pared amarilla y verde, el estante alto con los tarros | La casa de Miss Hazel | `interior` |
| `selva` | Troncos con mazorcas de cacao, suelo de tierra | El sendero y Río Arriba | `dia` |
| `liso` | Un color con luz al centro (`{ "nombre": "liso", "color": "#fde9c4" }`) | Fichas, viñetas de recuerdo | `estudio` |

## Escena (JSON para `escena`)

| Campo | Tipo | Notas |
|---|---|---|
| `semilla` | texto | Nombre de la viñeta: `n13-p4-v2`. También es el nombre del archivo de salida. |
| `ancho`, `alto` | px | Por defecto 900 × 600. El PNG sale al doble (`densidad`: 2). |
| `fondo` | nombre u objeto | `"feria"` o `{ "nombre": "liso", "color": "#..." }`. |
| `semillaFondo` | texto | Para que varias viñetas compartan exactamente el mismo fondo. |
| `luz` | `dia`, `atardecer`, `noche`, `interior`, `estudio` | Fuerza el ambiente de luz. Si falta, lo pone el fondo. |
| `piso` | 0 a 1 | Altura del piso como fracción del alto. Por defecto, la del fondo. |
| `escala` | número | Tope de tamaño de las figuras (1.25 por defecto). |
| `titulo` | texto | Dibuja el logotipo y el título de la historia arriba (viñeta de título). |
| `cartelas` | lista de textos | Cajas amarillas del narrador, arriba a la izquierda. |
| `personajes` | lista | Ver abajo. |
| `globos` | lista | `{ de, texto, tipo }`. `de` es el `id` (o el nombre del extra). `tipo`: `habla`, `piensa`, `susurro`, `grito`. `x` fija la posición horizontal. |
| `onomatopeyas` | lista | Texto o `{ texto, x, y, color, giro, size }`. |
| `elementos` | lista | `{ tipo: 'panga' \| 'palmera' \| 'chispa', x, y, ancho \| alto \| radio }`. La panga se modela en 3D, detrás de los personajes; la palmera y la chispa suelta se pintan. |
| `nota` | texto | Franja blanca al pie (la usa el storyboard para la descripción). |

Cada personaje de la escena:

| Campo | Notas |
|---|---|
| `id` | Un ID del elenco. |
| `extra` | En vez de `id`: nombre de un extra (su semilla). Admite `edad`, `genero` y `ficha` para fijar rasgos. |
| `x` | 0 a 1. Si falta, se reparten parejo. |
| `pose`, `expresion` | |
| `giro` | Radianes: hacia dónde mira el cuerpo. Negativo, a la izquierda de quien mira. Si falta, mira hacia el centro de la viñeta. |
| `mirada` | -1 a 1: hacia dónde miran los ojos (y, si no hay `giro`, el cuerpo los acompaña). |
| `mira` | Solo Cinco: `"izq"` o `"der"`. Si falta, mira hacia el centro. A la derecha no se le ve la mancha. |
| `chispa` | `true`: la chispa sobre su cabeza. |
| `objetos` | `{ izq, der }`: cambia lo que lleva en las manos en esta viñeta. `null` se lo quita. |
| `fila` | `"fondo"`: más lejos en el set 3D (más pequeño y tapado por los de adelante). |
| `escala`, `dy` | Ajustes finos. |

## Cómo se arma una imagen

Los comandos de `chispas.mjs` construyen un **trabajo** y se lo pasan al estudio (`renderiza` en `tres/render.mjs`), que abre Chrome sin ventana, dibuja y devuelve el PNG. Hay dos tipos:

- `figura`: un personaje solo, encuadrado automáticamente, con fondo transparente (`planFigura` en `lib/laminas.mjs`).
- `composicion`: una lámina por capas, de abajo arriba. `{ svg }` es una capa pintada; `{ personajes, piso, fondo, caja }` es un set 3D con cada personaje en su `x` (en píxeles) y a su escala `k`.

```js
import { renderiza } from './chispas/herramientas/tres/render.mjs';
import { planFigura, planTarjeta } from './chispas/herramientas/lib/laminas.mjs';
import { planEscena } from './chispas/herramientas/lib/escena.mjs';

await renderiza([
  { ...planFigura('ISA', { pose: 'chispa', expresion: 'chispa', chispa: true }), salida: 'isa.png' },
  { ...planTarjeta('RUBY'), salida: 'ruby-tarjeta.png' },
  { ...planEscena({ fondo: 'feria', personajes: [{ id: 'NAMU' }, { id: 'PATACON' }] }), salida: 'escena.png' },
]);
```

Todos los trabajos de una llamada comparten una sola sesión de Chrome: es mucho más rápido mandar veinte juntos que uno por uno.
