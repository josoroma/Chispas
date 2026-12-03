---
name: chispas-arte
description: Ilustra Chispas en acuarela de libro de cuentos con un modelo de imágenes (Seedream 5.0 Pro por OpenRouter; o FLUX.2 klein 4B local, sobre mflux) y el taller de chispas/herramientas - retrato canónico de cada personaje, poses nuevas del mismo personaje, el grupo, tarjetas y lámina del elenco; además el taller 3D para hojas de poses, viñetas compuestas y storyboards. Úsala siempre que pidan dibujar, ilustrar, pintar, generar o cambiar un personaje de Chispas, una pose, una escena, una portada, un storyboard, el logo o la chispa; agregar un personaje nuevo; probar otro estilo; o regenerar chispas/arte. Para escribir el guion usa la skill hermana chispas-historia; para ilustrar y publicar una historia entera, chispas-publicar.
---

# Ilustrar Chispas

El arte de Chispas son **ilustraciones de libro de cuentos**: acuarela, lápiz de color, papel con textura. Hay dos pintores y se escoge con la variable `CHISPAS_PINTOR`:

| Pintor | Qué es | Qué pide | Cuesta |
|---|---|---|---|
| `openrouter` | **Seedream 5.0 Pro**, en la nube, por la API de imágenes de OpenRouter. **Es el que pinta Chispas desde diciembre de 2026.** | `OPENROUTER_API_KEY` en el `.env` de la raíz (git no lo sube) e ImageMagick | US$ 0,045 por imagen, más US$ 0,003 por cada referencia a partir de la segunda |
| `local` (por defecto) | **FLUX.2 klein 4B** (Apache 2.0), en esta Mac con [mflux](https://github.com/mflux-community/mflux). Pintó el arte guardado en la etiqueta `arte-flux-klein`. | El entorno de mflux y los pesos (16 GB) | Nada |

Sin la variable se usa el local, para que nadie gaste por accidente. **Para pintar Chispas, anteponga `CHISPAS_PINTOR=openrouter` a `ilustrar` y a `publicar`.** No mezcle pintores dentro de una misma historia ni dentro del elenco: se nota.

La llave no se imprime, no se copia a otro archivo y no se sube. Si un comando la mostrara, deténgase y dígalo.

Por debajo sigue existiendo el **taller 3D** (three.js): ya no es el acabado final, pero arma storyboards, hojas de poses y láminas.

| Qué | Dónde |
|---|---|
| Descripción en inglés de cada personaje, estilos, retoques y variantes | `chispas/herramientas/estilos.mjs` |
| Fichas en español (la biblia) | `chispas/personajes.md`, sección «Fichas visuales fijas» |
| Fichas del modelo 3D | `chispas/herramientas/elenco.mjs` |
| El pintor de la nube (Node) | `chispas/herramientas/ia/pinta_openrouter.mjs` |
| El registro de lo pintado en la nube (modelo, prompt, referencias, costo, descartes) | `chispas/arte/registro-pintor.jsonl` |
| El pintor local (Python, mflux), su entorno y sus pesos | `chispas/herramientas/ia/pinta.py`, `chispas/herramientas/.venv`, `~/Models/FLUX.2-klein-4B` (o `CHISPAS_MODELO_IA`) |
| La línea de comandos | `chispas/herramientas/chispas.mjs` |
| El arte | `chispas/arte/ilustraciones` (retratos y grupo), `chispas/arte/ilustraciones/poses` (poses), `chispas/arte/personajes` (tarjetas) |
| Campos de fichas, escenas y estilos | [referencia.md](referencia.md) |

Las tres descripciones de un personaje (inglés, español y 3D) tienen que decir lo mismo. Si cambia una, cambie las otras.

## Cómo se mantiene igual un personaje

Esto es lo que hay que entender antes de pintar nada:

1. **El retrato canónico** de cada personaje se pinta solo con su descripción (y una semilla que sale de su ID). Vive en `chispas/arte/ilustraciones/ID.png` y es la identidad oficial. **Con el pintor de la nube, repetir el comando no repite la imagen**, aunque la semilla sea la misma: el retrato oficial es ese archivo, y repintarlo sin motivo cambia al personaje en todo lo que venga después.
2. **Una pose nueva** no se pinta desde cero: el modelo recibe el retrato canónico como **imagen de referencia** y vuelve a dibujar al mismo personaje haciendo otra cosa. Es lo que pasa cuando se usa `--accion`. Con `--lugar` además cambia el fondo por un escenario.
3. **El grupo** se pinta con los cinco retratos canónicos como referencia a la vez.
4. **La semilla no mantiene al personaje.** Lo que lo mantiene es la referencia. Por eso todos los retratos del elenco tienen que parecer de la misma mano: si uno sale con otro trazo, se repinta antes de usarlo.

## Comandos

```bash
chispas() { CHISPAS_PINTOR=openrouter node chispas/herramientas/chispas.mjs "$@"; }   # atajo para esta sesión, con el pintor de la nube

chispas ilustrar RUBY                         # su retrato canónico (si ya existe, no lo repinta)
chispas ilustrar RUBY --rehacer               # lo pinta de nuevo (tras cambiar su descripción)
chispas ilustrar RUBY --variante 1            # otra tirada, a RUBY-v1.png, para comparar
chispas ilustrar ISA --accion "running fast and laughing, ponytail flying"     # pose nueva del mismo personaje
chispas ilustrar ISA --accion "running fast and laughing" --lugar "a Caribbean beach at the mouth of a creek, late-afternoon light"   # con escenario
chispas ilustrar ISA NAMU LUCHO --rehacer     # varios, uno tras otro
chispas ilustrar grupo --rehacer              # Las Chispas juntas, con los cinco retratos de referencia
chispas ilustrar todos                        # los que falten de los dieciséis, y el grupo
chispas ilustrar ISA --estilo tinta --salida chispas/arte/ilustraciones/estilos/ISA-tinta.png   # otro estilo: tinta o retro
chispas arte                                  # arma tarjetas, lámina del elenco y láminas 3D con lo que haya
chispas revisar                               # comprueba que todo esté al día y enlazado
```

- `--accion` y `--lugar` van **en inglés**: son parte del prompt. Las poses salen en `chispas/arte/ilustraciones/poses/`.
- Una imagen tarda entre uno y dos minutos con cualquiera de los dos pintores. Más de diez minutos seguidos de pintura van en segundo plano.
- **En la nube nada es reproducible**: la misma orden pinta otra imagen. Si una imagen gusta, se queda; `--rehacer` la pierde. Antes de repintar un retrato canónico, guarde una copia fuera del repositorio. (Con el pintor local, la misma orden sí da el mismo PNG.)
- **Cada imagen de la nube se cobra**, también las que se descartan. Mire cada una antes de pedir la siguiente tirada y no pida tiradas «por si acaso».
- Lo pintado en la nube queda en `chispas/arte/registro-pintor.jsonl`. Si descarta una imagen, agréguele a su línea un campo `nota` que diga por qué.
- Después de pintar retratos, corra `arte` para que las tarjetas y la lámina del elenco los recojan.

## Cómo pedir una pose

El modelo tiende a copiar la postura y el fondo del retrato. Para que la pose cambie de verdad:

- **Describa el cuerpo, no la intención.** «sitting on his haunches on the ground, head tilted to one side, tongue out» funciona; «looking curious» casi no cambia nada. Diga dónde van los brazos, las piernas y la cabeza.
- **Una acción por imagen**, concreta: «pointing straight ahead with her yellow pencil held out in her outstretched arm, laughing».
- **Con `--lugar` la imagen deja de ser un retrato y pasa a ser una escena**: el personaje se mueve con mucha más libertad y el fondo es el lugar. Para una viñeta, úselo siempre. Sin `--lugar`, queda el fondo botánico del retrato.
- **Lo que no esté en la acción puede perderse si queda tapado** (la jícara de Namú cuando se agacha). Si importa, nómbrelo en la acción.
- Ejemplos ya pintados, para comparar: `chispas/arte/ilustraciones/poses/`.

## Escenas de una historia

Una viñeta con varios personajes en un lugar no se pinta con `ilustrar`: sale del **plan de ilustraciones** de su historia y del comando `publicar`, que usa los retratos canónicos de todos los que aparecen como referencias a la vez. Eso lo lleva la skill `chispas-publicar`. Lo que conviene saber desde aquí:

- Las descripciones cortas con que se nombra a cada personaje dentro de una escena están en `SENAS` y `MOTES` (`estilos.mjs`). Si cambia un retrato, cámbielas también.
- Los lugares que se repiten están en `LUGARES` (`estilos.mjs`).
- Con tres personajes o menos las escenas salen bien casi siempre; con cuatro o cinco, el modelo duplica a alguno.

## El grupo

Con cinco referencias a la vez un modelo se equivoca más: puede duplicar al perro, darle dos colas a Isa o quitarle el salveque. Seedream lo resolvió a la primera; FLUX.2 klein necesitaba varias tiradas. Por eso:

1. Pinte una y mírela. Si falla, otra tirada: `chispas ilustrar grupo --rehacer --variante 1`, `--variante 2`… (cada una va a `las-chispas-vN.png`).
2. Cuente: tres niños, un perro, un chancho. Revise la cola única de Isa, el lápiz de Ruby, el bolso de Namú, la mancha de Cinco y que la panga sea un bote pequeño sin vela.
3. Quédese con la mejor (la variante 0 es la oficial, en `las-chispas.png`) y borre las demás.

4. **Mire las caras de cerca** (recorte y amplíe): con cinco referencias el modelo tiende a aclarar la piel de Namú y de Ruby hasta igualarla con la de Isa. Eso no se deja pasar.

Con el pintor local, el grupo lleva por eso un retoque propio, `RETOQUES.GRUPO`, que `ilustrar grupo --rehacer` aplica solo después de pintar (con el de la nube los retoques no se aplican: no hicieron falta). Si cambia el prompt del grupo o un retrato, la pintura base cambia y ese retoque hay que revisarlo de nuevo. Al escribir un retoque de grupo, nombre solo a quien cambia y no mencione rasgos de los demás: lo que se nombra se contagia al vecino (decir «freckles» para proteger a Isa le puso pecas a Namú, y pedir piel oscura para Ruby sin más oscureció también a Isa).

En el grupo las caras salen más simples que en los retratos, porque son pequeñas. Para una portada, es mejor pintar una escena de uno o dos personajes con `--accion` y `--lugar`.

## Reglas

1. **Se mira cada imagen contra su ficha antes de darla por buena.** Abra el PNG con la herramienta de lectura. El modelo se desvía en detalles: un cuello en la camiseta, dos moños en vez de una cola, un remo de más.
2. **Lo que no se rompe:** `ISA` lleva una sola cola despeinada, camiseta marinera sin cuello, short amarillo y botas rojas. `CINCO`, una sola mancha, redonda como una moneda, en el costado **izquierdo** (se ve cuando mira hacia la izquierda del cuadro), la cara toda rosada y una oreja doblada. `PATACON`, una oreja parada y otra doblada, cola en gancho, sin collar. `RUBY`, dos moños afro, lápiz en la oreja y libreta. `NAMU`, pelo lacio a los hombros y bolso tejido.
3. **No se retoca un PNG a mano.** Se cambia la descripción y se repinta.
4. **Un pintor a la vez.** En la nube, un pedido por vez. Con el pintor local, además, nunca corra `ilustrar` al mismo tiempo que `arte` o `storyboard`: usan la GPU, y Metal descarta el trabajo del otro.
5. **Sin texto dentro de la imagen.** Los modelos de imagen escriben mal. Globos y rótulos se ponen después.
6. **Los rasgos culturales se tratan con cuidado.** Namú, Don Sabino y Doña Nati son bribris; Ruby, Miss Hazel y el tío Winston, afrolimonenses. Si una imagen cae en caricatura o cambia el tono de piel, se repinta.

## Cuando un rasgo no sale

En este orden, del más barato al más caro:

1. **Corregir la descripción** en `RETRATOS` (`estilos.mjs`). Decir lo que sí es: «ONE single messy high ponytail», «his head, face, ears and legs are all the same plain pink». Una negación a veces siembra lo que niega: «with no patch on his face» le dejó a Cinco un parche en el ojo. Luego `ilustrar ID --rehacer`.
2. **Decir la pose del retrato** en `POSES_CANONICAS` (`estilos.mjs`) cuando el rasgo depende de hacia dónde mira: la mancha de Cinco solo quedó en el costado izquierdo al pedir «his snout points toward the LEFT edge of the picture and his curly tail is at the RIGHT edge».
3. **Probar otra tirada** con `--variante 1`, `--variante 2` (cada una va a su propio archivo, `ID-vN.png`). En la nube, la que guste se copia sobre el canónico; con el pintor local, se anota en `VARIANTE_CANONICA` y se repinta.
4. **Un retoque** (solo con el pintor local). Las asimetrías (una oreja doblada y la otra no) casi nunca salen del texto con FLUX.2 klein, y en el grupo pasa lo mismo con el tono de piel. Se agrega una entrada en `RETOQUES`: una instrucción de edición que el modelo aplica sobre el retrato recién pintado («Keep this illustration exactly as it is… Change only one detail: …»). Así se arreglaron las orejas de Patacón y de Cinco. En la nube el retoque no sirve para eso: al pedirle a Seedream que cambiara de lado la oreja doblada de Cinco, devolvió la misma imagen.
5. **Voltear en espejo** (`magick entrada.png -flop salida.png`), que no cuesta nada. Sirve cuando la imagen está bien pero un rasgo con lado quedó del otro: Cinco estornudando salió mirando a la derecha con la mancha a la vista (o sea, en el costado derecho), y en espejo quedó correcto. Solo si en la imagen no hay letras ni otro personaje con un rasgo de lado. Anótelo en la nota del registro.

Al pedir una pose con un rasgo de lado, diga hacia dónde mira el personaje en la misma `--accion`. Pero no la describa tanto que el modelo calque el retrato: el segundo intento del estornudo, con la pose entera dictada, salió igual al retrato con los ojos cerrados.

## Personaje nuevo

1. Su frase en inglés en `RETRATOS` y, corta, en `RETRATOS_CORTOS`; su ficha 3D en `ELENCO` (`elenco.mjs`) y su ID en `APOYO`.
2. `chispas ilustrar ID`, y mirar. Ajustar hasta que coincida con lo que dice el guion.
3. En `chispas/personajes.md`: fila en la tabla del elenco, tarjeta en la galería (`arte/personajes/ID.png`) y línea en «Fichas visuales fijas».
4. Su **alma** en `chispas/almas/ID.md`, con las siete secciones de las demás (copie la forma de `chispas/almas/DON_CHEPE.md`) y su fila en la tabla «Almas» de la biblia. Solo lo que digan los guiones; las citas, tal cual.
5. `chispas arte`, `chispas sitio` (escribe su página en `docs/elenco/`) y `chispas revisar`.

Un extra que no va a volver no necesita nada de esto: se describe en la `--accion` de quien lo acompaña o se pinta aparte con un prompt suelto.

## El taller 3D

Sigue sirviendo para lo que no necesita acabado final:

```bash
chispas storyboard 13                 # las diez páginas del guion 13, bocetadas con globos (unos 10 s)
chispas escena ruta/escena.json       # una viñeta compuesta: fondo pintado, personajes 3D y globos
chispas personaje RUBY --hoja         # hoja de poses 3D
chispas catalogo                      # poses, expresiones, fondos y objetos del taller 3D
```

El storyboard es un **boceto de bloqueo**: sirve para ver si una página respira o está ahogada en globos, no como arte. Sus personajes son los muñecos 3D, no las ilustraciones. Los campos de una escena están en [referencia.md](referencia.md), con ejemplos en [ejemplos/](ejemplos).

## Si algo falla

Con el pintor de la nube:

- **«Falta OPENROUTER_API_KEY»**: no hay llave en el entorno ni en `.env`. La pone la persona; no la pida por el chat ni la escriba usted.
- **«OpenRouter no aceptó la llave» o «No hay crédito suficiente»**: el pintor se detiene sin seguir con los demás trabajos. Pare y avísele a la persona; no reintente.
- **`RECHAZADA`**: el servicio no aceptó ese pedido (un parámetro inválido o su filtro de contenido). No busque cómo esquivar un filtro: reescriba la acción con palabras llanas una vez y, si sigue rechazada, escoja otra viñeta y dígalo.
- **`REINTENTO`**: un error de red o del servicio. El pintor espera y reintenta solo, hasta tres veces.

Con el pintor local:

- **«Faltan los pesos…»**: el modelo no está en `~/Models/FLUX.2-klein-4B`. Se baja de `black-forest-labs/FLUX.2-klein-4B` en Hugging Face (carpetas `transformer`, `text_encoder`, `vae`, `tokenizer`, `scheduler` y `model_index.json`; 16 GB). Pedir permiso antes de descargar.
- **«Falta el entorno de mflux»**: en `chispas/herramientas`, `uv venv .venv --python 3.12` y `uv pip install --python .venv/bin/python mflux`.
- **`[METAL] Command buffer execution failed`**: la GPU descartó el trabajo. El pintor reintenta solo hasta tres veces. Si insiste, hay otro programa usando la GPU (un render 3D, otro modelo) o la referencia es demasiado grande: el pintor ya las reduce a 640 px, y a 384 px en el grupo.
- **La pose nueva no se parece al retrato**: revise que la `--accion` no contradiga la ficha (por ejemplo, pedir «hair down»). Si el retrato cambió, las poses viejas ya no coinciden: repíntelas.
- **La pose casi no cambió**: falta describir el cuerpo, o falta `--lugar`. Vea «Cómo pedir una pose».
- **Las orejas de Patacón o de Cinco salen parejas en una pose**: pasa; la asimetría es lo que más se pierde. Pruebe `--variante 1` o nómbrela en la acción («one ear up, the other ear folded»).
