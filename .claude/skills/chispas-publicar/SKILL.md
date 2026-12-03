---
name: chispas-publicar
description: Convierte un guion ya escrito de Chispas (chispas/historias/NN-titulo.md) en una historia publicada del sitio de GitHub Pages (docs/historias/NN-titulo/) - escoge qué viñetas se pintan, escribe el plan de ilustraciones, pinta con el modelo de imágenes, arma la portada y la imagen final con los logotipos de Chispas y de josoroma, y genera la página con el estilo Luma. Úsala siempre que pidan crear, publicar, ilustrar, montar o subir a la web una historia de Chispas a partir de su .md ("publicá la 3", "hacé la historia 5", "el n.º 2 para el sitio"), regenerar docs/, o cambiar una ilustración de una historia ya publicada. Para escribir un guion nuevo usa chispas-historia; para retratos y poses sueltas, chispas-arte.
---

# Publicar una historia de Chispas

Un guion (`chispas/historias/NN-titulo.md`) ya dice todo lo que pasa. Publicarlo es decidir **qué se pinta**, pintarlo bien y dejar la página lista. El guion no se toca.

| Qué | Dónde |
|---|---|
| El guion (entrada, no se edita aquí) | `chispas/historias/NN-titulo.md` |
| El plan de ilustraciones (lo escribe usted) | `chispas/arte/historias/NN-titulo/plan.json` |
| Los originales pintados (PNG) | `chispas/arte/historias/NN-titulo/` |
| La historia publicada | `docs/historias/NN-titulo/index.html` y su carpeta `img/` |
| La portada del sitio y los estilos | `docs/index.html`, `docs/assets/` |
| La página de cada personaje, con su alma (`SOUL.md`) | `docs/elenco/<nombre>/`; sale de `chispas/almas/ID.md` |
| De dónde sale el estilo | `chispas/herramientas/sitio/` (`luma.css`, `chispas.css`, `chispas.js`, `josoroma.svg`) |
| Lugares y señas de personajes, en inglés | `chispas/herramientas/estilos.mjs` (`LUGARES`, `SENAS`) |
| Un plan terminado, de ejemplo | `chispas/arte/historias/01-un-cinco-y-trato-hecho/plan.json` |

## El flujo

```bash
chispas() { CHISPAS_PINTOR=openrouter node chispas/herramientas/chispas.mjs "$@"; }   # con el pintor de la nube

chispas validar 3            # el guion tiene que estar válido antes de empezar
chispas guion 3              # el guion como JSON, para leerlo viñeta por viñeta
chispas plan 3               # crea el esqueleto del plan
# … llenar el plan (ver abajo) …
chispas plan 3 --validar     # revisa el plan contra el guion; no pinta
chispas publicar 3           # pinta lo que falte, arma portada y final, escribe docs/
# … mirar cada imagen; corregir el plan donde haga falta …
chispas publicar 3 --solo p6.v6,final --rehacer    # repinta solo esas
chispas sitio                # reescribe docs/ sin pintar (tras cambiar estilos, textos o un alma)
```

- **Chispas se pinta con Seedream 5.0 Pro, por OpenRouter**: `CHISPAS_PINTOR=openrouter` delante de `publicar` (el atajo de arriba ya lo pone). Sin esa variable pinta el modelo local, FLUX.2 klein, y la historia saldría con otro trazo. La skill `chispas-arte` explica los dos pintores y qué hacer si la llave o el crédito fallan.
- **Cada imagen se cobra**: unos US$ 0,05 (US$ 0,045 con una referencia o sin ninguna, más US$ 0,003 por cada referencia a partir de la segunda), también las que se descartan. Una historia de doce imágenes cuesta entre US$ 0,60 y US$ 1,20 según cuánto se repinte.
- **En la nube, repintar da otra imagen** aunque el plan no cambie. No hay vuelta atrás: antes de un `--rehacer`, copie fuera del repositorio la imagen que va a perder, por si la nueva sale peor.
- `publicar` no repinta lo que ya existe: se puede interrumpir y volver a correr.
- Una ilustración tarda entre 1 y 2 minutos. Una historia entera (12 imágenes más repintados), de 20 a 40 minutos.
- **Un solo pintor a la vez.** Nunca corra dos `publicar` o `ilustrar` juntos; con el pintor local, tampoco con `arte` o `storyboard`, que comparten la GPU.
- Corra los comandos largos en segundo plano y espere el aviso; no los sondee.

## Qué se pinta

Por ahora, **una ilustración por página, más la portada y la final**: doce imágenes. El resto de cada página se lee como texto: cartelas, globos con la cara de quien habla y acotaciones.

Para escoger la viñeta de cada página:

1. **La más visual**, no la más importante para la trama: un gesto, un susto, un abrazo. Si la página tiene la viñeta de «¡¡CHISPA!!» o el estornudo de Cinco, es esa.
2. **Tres personajes del elenco o menos.** Con cuatro o cinco el modelo duplica a alguien. Si la viñeta tiene más gente, pinte a los tres que importan y deje al resto en el texto.
3. **Que varíen**: no doce veces a Isa de frente. Alterne quién sale y dónde.
4. **Portada**: formato alto, uno o dos personajes de cuerpo entero, y **el cuarto de arriba solo cielo** (ahí va el logotipo de Chispas). El número, el título, el lema y el logotipo de josoroma van en una banda de papel **debajo** del dibujo: no tapan nada.
5. **Final**: la última viñeta de la historia. Debajo del dibujo va una banda con los dos logotipos y el «Continuará en…», que sale solo del guion.

## Cómo se escribe una entrada del plan

```json
{
  "en": "p2.v6",
  "personajes": ["DON_CHEPE", "ISA", "CINCO"],
  "accion": "{DON_CHEPE} stands by the pig pen raising one finger, with a sly smile, making a deal. {ISA} looks up at him with her hands clasped together, pleading. {CINCO} pokes his head out between the wooden boards of the pen",
  "lugar": "FINCA_DON_CHEPE",
  "luz": "sunset, warm orange light and long shadows",
  "alt": "Don Chepe levanta un dedo: el trato es un cinco. Isa junta las manos y el chanchito se asoma."
}
```

| Campo | Qué es |
|---|---|
| `en` | `portada`, `final` o `pN.vN` (página y viñeta del guion). De ahí salen el nombre del archivo y la semilla. |
| `personajes` | ID del elenco que aparecen, hasta cinco. Sus retratos canónicos son las referencias. Vacío: un paisaje. |
| `accion` | **En inglés.** Qué hace cada uno, con el cuerpo. Los personajes van entre llaves: `{ISA}`. El taller pone su seña completa la primera vez («the girl with ONE high wavy chestnut ponytail…») y un mote después. |
| `lugar` | Una clave de `LUGARES` (`CALLE`, `PANADERIA`, `FINCA_DON_CHEPE`, `PLAYA`, `PARADA`, `SENDERO`, `LA_PANGA`, `LA_PANGA_NOCHE`, `FERIA`, `COCINA_MISS_HAZEL`, `RIO_ARRIBA`…) o un texto libre en inglés. Si un lugar nuevo va a repetirse, agréguelo a `LUGARES`. |
| `luz` | Opcional. La hora o el ambiente: `"early morning, soft golden light"`. |
| `alt` | **En español.** Lo que se ve, para quien no ve la imagen. Una o dos frases, sin «imagen de». |
| `formato` | Opcional: `ancho` (por defecto), `alto` (por defecto en la portada), `cuadro`, `pano`. |
| `extras` | `true` si la escena pide gente o animales que no son del elenco (una turista, la camada de chanchos). Descríbalos en la acción. |
| `sin` | Opcional: quién deja su enser en esta viñeta, como `["ISA", "RUBY", "NAMU"]`. Isa deja el salveque, Ruby el cuaderno y Namú el bolso tejido con la jícara (`SIN_ENSER` en `estilos.mjs`). **Úselo en las historias nuevas cuando estén dentro de una casa** (cocina, sala, cuarto), sobre todo si ayudan en algo: nadie cocina ni clava un estante con el salveque puesto, el cuaderno en la mano o el bolso cruzado. Y no les ponga el objeto en la acción. Afuera, corredor incluido, o adentro cuando la escena trata de ese objeto, lo llevan como siempre. De las ya publicadas se repintaron así el n.º 4 (Isa y Ruby) y el n.º 6 (los tres): las demás se quedan como están, salvo que lo pidan. |
| `variante` | Otra tirada de semilla (0 si falta). Es lo que se cambia cuando una imagen sale mal. |
| `rotulo` | Solo en `final`: el texto de la banda, si no debe ser el «Continuará en…» del guion. |

Para que la acción funcione:

- **Diga el cuerpo, no la intención**: «kneels on the ground hugging…», «raises one finger», «sits on the bench». «Está contenta» no cambia nada.
- **Diga dónde está cada uno** respecto de los demás: «behind the counter», «on the ground between them», «on one side… on the other side».
- **Repita el lugar dentro de la acción** si importa: «walk along the sandy village street». Con solo la clave, a veces el fondo se va a una calle cualquiera.
- **Sin texto dentro de la imagen.** Si la viñeta muestra un rótulo o las cuentas de Ruby, eso va en la cartela o en la acotación.
- Lo que no se nombra puede perderse (la jícara de Namú, el lápiz de Ruby). Si la viñeta depende de un objeto, nómbrelo.
- **Un animal cargado suele salir doble.** Si Cinco va en brazos o metido en algo, el modelo a veces pinta además otro Cinco de pie, igual al de su retrato. Lo seguro es dejarlo en el suelo, al lado o a los pies de alguien («At her feet stands {CINCO}»). Cuando la viñeta exige que vaya cargado (el estornudo), cuente con un repintado.
- **Nombre a cada personaje una vez por lo que hace**, y no vuelva a él tres oraciones después: cada mención nueva es una oportunidad de que aparezca repetido.
- **No reparta objetos entre dos**: «she points at him with her pencil» terminó con el lápiz en la mano de la otra niña. Un gesto por personaje, con sus propias manos.
- **Isa al lado de otro niño le pega la mochila y las botas rojas.** Dele a cada uno una pose distinta, con las manos ocupadas; si no alcanza, diga lo que el otro *no* lleva («she carries no backpack and wears flat open sandals»). No es infalible: con los tres sentados en fila lo empeoró.
- **Un objeto suelto termina en la mano de alguien** (la cuerda de un papalote, un lápiz) si esa mano no tiene otra cosa que hacer. Ocúpele las manos: «hands clasped under her chin».
- **Una cosa por mano, y cada mano con su oficio.** «Holds up a cone, and her coin purse hangs from her wrist» pintó un puño doble con otra mano colgando (n.º 1, p1.v5). Con «holds up one giant cone in one raised hand… her other hand hangs down at her side and holds her one little coin purse» salieron dos manos naturales. Quien carga a un animal: «his rump sits on one of her forearms, and her other hand is pressed flat on his chest».
- **La mano abierta se pinta ahuecada, y la bolsa se carga con el antebrazo.** «Holds out one open hand, palm up» le dio dedos de más a Ruby (n.º 3, p10.v3); salió natural con «one cupped hand, palm up: a small, natural child's hand, with its four fingers pressed together and its thumb at the side, and a small heap of seeds resting in the hollow of her palm». «Hugging a paper bag against her chest with both arms» encimó las manos de Isa (p1.v4); sirvió «one of her forearms passes under the bottom of the bag and holds it up, and her other hand lies flat on the front of the bag». Y a Ruby no se la pone «seen from the side», que le deja un solo moño: «turned three-quarters toward the viewer, so that both of her two hair buns show».
- **A quien no es del elenco, dígale qué calza y dónde pisa.** Un extra descrito solo hasta el pantalón («in a white polo shirt and khaki shorts») salió sin pies, con las canillas hundidas en la arena (n.º 7, p1.v5 y p2.v4). Sirvió «…khaki shorts and brown leather sandals, seen full figure from his head down to his sandals: his two feet, in their sandals, stand flat on top of the firm sand, in plain view». Y el calzado se describe pieza por pieza, igual en todas las viñetas donde sale: «sandals» a secas dio sandalias de faja en una y chancletas en la siguiente; con «brown leather strap sandals, each sandal with two wide leather straps across the foot and one strap behind the heel» quedaron iguales.
- **La lengua afuera, solo de frente.** «The tip of her tongue poking out in concentration», con Isa de perfil, salió como un labio deformado (n.º 6, p2.v1); de frente sí se entiende (n.º 4, p7.v4). De perfil, la concentración va en los ojos: «her eyes fixed on the plank and her mouth closed in a small, determined smile».
- **Una fila se dice en orden, y nadie «mira hacia atrás».** «A few steps ahead of her walks Elena… looking back over her shoulder» la pintó caminando de frente hacia Isa (n.º 3, p1.v4). Salieron en fila con «three walkers go in single file, one behind the other, all three walking in the same direction, toward the LEFT edge of the picture, all three seen from the side, in profile», y luego cada uno por su puesto: «First in the line… Second in the line… Third and last in the line…».
- **Sentados y de espaldas, diga dónde van las piernas.** «Sit on the edge of the rowboat», vistos de espaldas, les dobló las piernas hacia quien mira, por fuera del bote. Sirve decir desde dónde se mira y qué tapa: «sit inside the rowboat, on its wooden bench… the picture is taken from the sand right behind the boat, at the height of the children's shoulders, so the near side of the boat covers them from the waist down».
- **Un objeto chico no se alarga hacia otro personaje.** «Holding one little spoon… and reaching to dip it into the cup» pintó una cuchara de dos cabezas, un cuenco a cada lado del puño (n.º 2, p6.v5). Salió bien con la cuchara quieta y descrita pieza por pieza: «holds one little white plastic spoon upright in front of his own chest, in one closed fist, a short spoon with one handle and one single round bowl at its top end».
- **Lo que se sostiene solo, diga con qué.** Una bicicleta «parked» sale parada en el aire. Con «stands parked upright by itself, propped on its kickstand: one thin metal leg that slants… down to the sand, in plain view» salió la patilla. Y si el pie de la imagen queda en papel blanco: «the sandy street is painted all the way down to the bottom edge of the picture and into both bottom corners».
- **En una bicicleta detenida, un pie en el suelo y el otro en el pedal: diga cuál pierna hace qué.** «Stands astride it with his two brown shoes on the ground» dio tres zapatos entre los pedales y la arena (n.º 11, final). Sirvió repartir las piernas por cercanía, no por izquierda y derecha: «sits on its saddle, stopped… His leg nearer to the viewer is stretched straight down beside the bicycle, and its brown leather shoe stands flat on the sand…; his other leg, on the far side of the bicycle, is bent at the knee, and its brown leather shoe rests on top of the far pedal, seen through the bicycle frame. He has only these two shoes… and the pedal on the near side of the bicycle is bare, with no foot on it».
- **Un mueble se dice cómo está parado.** «Sits at a small table» dio una mesa atravesada, en diagonal, que se comía media viñeta (n.º 8, p8.v5). Sirvió decir de dónde se ve y con qué se alinea: «one small square wooden table that stands squarely in front of her, in line with the porch railing and the floor planks: the table is seen from the side too, its top flat and level, its four legs standing straight, and her knees are tucked under it».
- **Un aparato de una sola pieza: que lo tape lo que lleva encima.** «A single-burner stove… with one single round burner disc on its top» y, aparte, «the frying pan sits on that burner» dio una cocinita de dos discos: uno a la vista y otro debajo de la sartén (n.º 9, p4.v2). Sirvió no nombrar el disco y darle el tamaño por la sartén: «one tiny modern portable electric stove with one burner only: one low, flat, perfectly square slab of shiny black glass… exactly as wide as the frying pan and no wider, with one small round knob on its front edge. One small black frying pan sits right on the middle of that little square slab and covers its whole top… The rest of the tabletop, on both sides of the tiny stove, is bare wood».
- **Las cantidades exactas se describen por lo que falta.** «One single coin» da varias; «the jar is empty except for one single golden coin lying alone at the bottom» da una. «Holding up one jar with her two hands» da un tarro en cada mano; «hugging one jar against her chest with both arms» da uno.
- **Algo que une a tres personajes (una cuerda, una red) les cruza los rasgos.** Con dos sale limpio: deje al tercero en el texto.

## Acotaciones

En una viñeta **sin** ilustración, la página muestra la descripción del guion como una línea gris, con los ID cambiados por nombres. Casi siempre sirve tal cual. Cuando no (trae jerga de dibujante: «Panorámica», «Primer plano», «Viñeta grande»), `plan --validar` avisa y usted escribe la acotación en el plan:

```json
"acotaciones": {
  "4.2": "Al chanchito le tiembla el hocico.",
  "9.3": "La mano de Isa deja la moneda en la palma callosa de Don Chepe.",
  "6.4": ""
}
```

- Presente, corta, sin moraleja, con la voz del guion. No agregue nada que el guion no diga.
- `""` la quita: úsela cuando el diálogo ya cuenta lo que pasa.
- Una viñeta pintada no lleva acotación (la imagen la cuenta), salvo que usted escriba una.

## Mirar cada imagen

**Nada se da por bueno sin verlo.** Abra cada PNG de `chispas/arte/historias/NN-titulo/` con la herramienta de lectura y compárelo con su ficha («Fichas visuales fijas» de `chispas/personajes.md`):

1. **Cuente**: tantos niños, tantos adultos, un chancho, un perro. Nadie repetido, nadie de más.
2. **Cada personaje es el suyo**: Isa con una sola cola, camiseta de rayas, short amarillo y botas rojas; Ruby con dos moños y lápiz; Namú con pelo lacio a los hombros y bolso tejido; Cinco con su mancha de moneda; Patacón sin collar.
3. **Tono de piel**: Ruby morena oscura, Namú canela, Isa clara con pecas. Si el modelo los igualó, se repinta.
4. **El lugar es el del guion**: una calle de arena con casas de madera, no una calle de ciudad.
5. **La acción es la de la viñeta** y no hay letras ni rótulos pintados.
6. **Nadie lleva lo de otro.** Los rasgos se pegan al vecino: la mancha de Cinco en el lomo de Patacón, la mochila o las pecas de Isa en Namú o en Ruby, las botas rojas en otros pies. Mire a cada uno por separado.

Dos arreglos no cuestan nada; pruébelos antes de repintar, y deje la `nota` en el registro:

- **Cinco mira a la derecha con la mancha a la vista** (o sea, en el costado derecho): voltee la imagen en espejo, `magick f.png -flop f.png`. Solo si no hay letras ni otro rasgo con lado.
- **Borde de papel blanco**, que se nota en modo oscuro: recórtelo al centro y devuelva la imagen a su tamaño, `magick f.png -gravity center -crop 90.5%x90.5%+0+0 +repage -resize ANCHOxALTO^ -gravity center -extent ANCHOxALTO f.png` (con las medidas que ya tenía). Mire que no se haya cortado una cabeza o una mano.

Después de cualquiera de los dos, `chispas publicar N --sin-pintar` rehace portada, final y página.

Cuando una falla de otra manera, en este orden:

1. Reescriba la `accion` o el `lugar` (más cuerpo, más posición, el lugar repetido) y repinte con `--solo … --rehacer`.
2. Repinte sin cambiar nada (en la nube cada tirada es distinta) o suba `variante` (1, 2, 3…) en el plan. La variante que quede buena se deja anotada.
3. Quite un personaje de la escena o escoja otra viñeta de la página.

Un defecto chico (unas pecas de más, un tono de piel apenas distinto entre dos viñetas) no vale un intento: anótelo y siga. Uno que cambia quién es quién o cuántos son (dos chanchos, la mancha en el perro, un personaje que falta), sí.

Después de tres intentos sin lograrlo, deje la mejor, y **dígalo** en su informe: qué viñeta, qué falla.

Cada imagen pedida a la nube queda en `chispas/arte/registro-pintor.jsonl`. A la línea de una imagen descartada agréguele un campo `nota` que diga por qué; el informe da además cuánto costó la historia (la suma de `costo_usd` de sus líneas).

Si el servicio **rechaza** un pedido (`RECHAZADA`), no busque cómo esquivar su filtro: reescriba la acción con palabras llanas una vez y, si sigue rechazada, pinte otra viñeta de esa página y dígalo.

## La página

`publicar` escribe todo: no se edita HTML a mano. Para verla, abra `docs/historias/NN-titulo/index.html` en el navegador (con el panel de vista previa si lo tiene) y revise:

- que la portada y la final lleven los dos logotipos, se lean el número y el título, y el logotipo de Chispas no le tape la cabeza a nadie;
- una página con ilustración, cartela, globos y onomatopeya;
- el modo claro (botón «Modo claro») y el ancho de teléfono;
- que «Siguiente» y «Anterior» apunten bien.

El estilo es el tema **Luma** de la guía de diseño, en modo oscuro por defecto. Para cambiarlo se edita `chispas/herramientas/sitio/chispas.css` y se corre `chispas sitio`; `luma.css` es copia de la guía y no se toca.

## Reglas

1. **El guion manda y no se edita.** Si el guion tiene un error, se corrige con la skill `chispas-historia`, aparte.
2. **Los retratos canónicos no se repintan aquí.** Si un personaje del reparto no tiene retrato, se pinta con `chispas-arte` antes de empezar.
3. **No se hace commit ni push** si no se pidió. Publicar en GitHub es decisión de la persona.
4. **Los rasgos culturales se tratan con cuidado**, igual que en `chispas-arte`: sin caricatura y sin aclarar pieles.
5. **Informe con franqueza**: cuántas imágenes se pintaron, cuántas se repitieron, cuáles quedaron con un defecto y cuál.

## Si algo falla

- **«no tiene plan de ilustraciones»**: `chispas plan N`.
- **«Faltan los retratos canónicos de…»**: `chispas ilustrar ID` (skill `chispas-arte`), mirar el retrato, y volver.
- **«OpenRouter no aceptó la llave» o «No hay crédito suficiente»**: pare y avísele a la persona. No reintente ni cambie de pintor a mitad de la historia.
- **`[METAL] Command buffer execution failed`** (pintor local): el pintor reintenta solo. Si insiste, hay otro proceso en la GPU.
- **«todavía no se publica: faltan por pintar…»**: alguna ilustración del plan no existe; corra `publicar N` otra vez.
- **La página no cambia**: `chispas sitio` la reescribe; las imágenes web solo se rehacen si el original es más nuevo.
