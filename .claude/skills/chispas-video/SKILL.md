---
name: chispas-video
description: Convierte una historia ya publicada de Chispas en un video (un MP4 con voces en español y subtítulos) - escribe el plan de tomas a partir de las ilustraciones de la historia, saca el presupuesto, arma la animática gratis, filma toma por toma con Seedance 2.5 (bytedance/seedance-2.5-20260807) por OpenRouter sin pasar del tope aprobado, revisa cada toma y monta el video con ffmpeg. También hace la promo de la serie (video promo), con ilustraciones de varias historias, tomas ya filmadas y los carteles «Chispas by Josoroma». Úsala siempre que pidan el video, la animación, el corto o el tráiler de una historia de Chispas, la promo de la serie, o «filmarla» ("hacé el video de la 1", "animá la historia 3", "¿cuánto cuesta el video de la 5?"), rehacer una toma, o volver a montar un video. Para ilustrar y publicar la historia usa chispas-publicar; para escribir el guion, chispas-historia.
---

# El video de una historia de Chispas

Una historia publicada ya tiene todo lo que el video necesita: doce ilustraciones y un guion. El video no inventa nada: **cada toma es una ilustración de la historia que cobra vida unos segundos**, y lo que se oye es **lo que el guion dice, copiado tal cual**. Así los personajes salen como son (el modelo arranca del dibujo ya aprobado) y nadie dice una frase que no escribió la serie.

Filmar cuesta de verdad: unos **US$ 0,23 por segundo** a 720p. Una historia entera, de dos minutos, anda por **US$ 25 a 30**, y cada toma que se repite se paga otra vez. Por eso el trabajo va en dos partes: primero todo lo que es gratis (plan, validación, animática, presupuesto) y después, **solo con un tope en dólares aprobado por la persona**, lo que se cobra.

| Qué | Dónde |
|---|---|
| El guion (entrada, no se edita aquí) | `chispas/historias/NN-titulo.md` |
| Las ilustraciones de las que parte cada toma | `chispas/arte/historias/NN-titulo/` (`plan.json` y los PNG) |
| El plan de tomas (lo escribe usted) | `chispas/arte/historias/NN-titulo/video.json` |
| Las tomas, las hojas de cuadros y los montajes | `docs/videos/NN-titulo/` (git no los sube: pesan; por eso tampoco salen en el sitio) |
| El registro de cada toma pedida y lo que costó | `chispas/arte/registro-video.jsonl` |
| La promo de la serie: su plan y sus carteles de marca | `chispas/arte/promo/` (`video.json`, `cartel-*.png`); el video, en `docs/videos/promo/` |
| El que habla con el modelo | `chispas/herramientas/ia/filma_openrouter.mjs` |
| El plan, los prompts y el montaje | `chispas/herramientas/lib/video.mjs` (ahí están las voces: `VOCES`) |
| Un plan terminado, de ejemplo | `chispas/arte/historias/01-un-cinco-y-trato-hecho/video.json` |

## El flujo

```bash
chispas() { node chispas/herramientas/chispas.mjs "$@"; }   # siempre desde la raíz del repositorio

# — Gratis —
chispas video 3 --plan         # crea el esqueleto: una toma por ilustración, con lo que se dice ya copiado del guion
# … escribir el «movimiento» y el «sonido» de cada toma (ver abajo) …
chispas video 3 --validar      # revisa el plan contra el guion y da duración y costo, toma por toma
chispas video 3 --prompt t05   # el prompt exacto que recibiría el modelo para esa toma
chispas video 3 --animatica    # un borrador con las ilustraciones quietas, los tiempos y los subtítulos

# — Se cobra: solo con un tope aprobado —
chispas video 3 --tope 5 --solo t02,t05     # el piloto: dos tomas, sin pasar de US$ 5
# … mirar la hoja de cada toma; la persona escucha las voces …
chispas video 3 --tope 25                   # filma lo que falte, sin pasar de US$ 25 en esta corrida
chispas video 3 --tope 3 --solo t07 --rehacer   # repite una toma (la que había queda como t07-anterior.mp4)

# — Gratis otra vez —
chispas video 3 --montar       # pega todo en docs/videos/03-titulo/03-titulo.mp4
chispas video 3 --montar --parcial   # monta con lo que haya
chispas video 3 --hojas        # rehace las hojas de cuadros
```

- La historia tiene que estar **publicada** (sus doce imágenes pintadas, con portada y final armadas). Si no, primero `chispas-publicar`.
- `video N` sin `--tope` no filma: enseña el presupuesto y se detiene. Es a propósito.
- Lo ya filmado no se vuelve a filmar ni a cobrar: una corrida se puede interrumpir y seguir.
- Una toma tarda **entre 3 y 15 minutos** en llegar (la ficha del modelo dice tres; en el piloto una tardó catorce). Corra la filmación en segundo plano y espere el aviso; no la sondee.
- **Una sola filmación a la vez.** Las tomas van de una en una y en el orden del plan.

## La plata

1. **Sin tope aprobado no se filma.** El tope es una cifra en dólares que dio la persona que paga, para esta historia y esta corrida. Un visto bueno viejo, o para otra historia, no cuenta. Si no lo tiene, entregue plan, animática y presupuesto, y pare.
2. **Primero el piloto.** Antes de filmar una historia entera, filme una o dos tomas (una con diálogo entre dos personajes y una con narradora o con un animal) y enséñeselas a la persona. Es la única manera de saber si las voces, el acento y el trazo sirven, y cuesta entre US$ 3 y US$ 5.
3. **El tope incluye las repeticiones.** Si para repetir una toma hace falta pasarse, se pregunta.
4. **Tres intentos por toma, no más.** Después se queda la mejor y el defecto se apunta. Las tomas que se rehacen no se pierden: quedan en `tomas/` como `tNN-anterior.mp4` y `tNN-anterior-2.mp4`, cada una con su hoja; para volver a una, cópiela sobre `tNN.mp4` y corra `--hojas` y `--montar`.
5. **El costo de verdad lo dice la API** y queda en `registro-video.jsonl` (`costo_usd`). El presupuesto es una estimación hecha con el precio por ficha del modelo; informe siempre lo que dice el registro.

Con qué se abarata, si la persona lo pide: `"resolucion": "480p"` cuesta menos de la mitad (unos US$ 0,10 por segundo) y sirve para probar; o menos segundos por toma. A 1080p cuesta más del doble (unos US$ 0,57 por segundo). El precio va por tamaño y duración de la imagen; si quitar el sonido (`"audio": false`) lo cambia, no se sabe todavía.

## La llave

`OPENROUTER_API_KEY` está en `.env`, en la raíz. La herramienta la lee sola y solo la tiene en memoria. Usted **no la imprime, no la copia a otro archivo, no la pone en un comando ni la sube**. A OpenRouter solo viajan el prompt y el cuadro de partida (como datos, no como enlace al sitio): ningún encabezado dice quién filma ni para qué proyecto. Antes de un commit, `git check-ignore .env` tiene que pasar.

## El plan de tomas

`video N --plan` deja un esqueleto así; a usted le toca el `movimiento` y el `sonido` de cada toma, y decidir si alguna se parte o se quita.

```json
{
  "historia": 1,
  "resolucion": "720p",
  "proporcion": "4:3",
  "audio": true,
  "tomas": [
    { "id": "t01", "tipo": "cartel", "imagen": "portada-armada", "segundos": 4 },
    {
      "id": "t08",
      "desde": "p6.v6",
      "segundos": 7,
      "movimiento": "{ISA} and {NAMU} stand face to face with their hands clasped; they talk, looking each other in the eye, and then they shake hands firmly, up and down, twice. Sitting on the sand between them, {CINCO} wags his curly tail, perfectly calm",
      "sonido": "jungle birds, a light breeze",
      "dice": [
        { "quien": "NAMU", "texto": "¿Y usted qué gana?" },
        { "quien": "ISA", "texto": "Un cinco." },
        { "quien": "NAMU", "texto": "Trato. Me dicen Namú." }
      ]
    },
    { "id": "t14", "tipo": "cartel", "imagen": "final-armada", "segundos": 5 }
  ]
}
```

| Campo | Qué es |
|---|---|
| `resolucion`, `proporcion`, `audio` | Para todo el video. Por defecto `720p`, `4:3` y con sonido. Las ilustraciones son 3:2: en 4:3 pierden solo un borde angosto a cada lado; en 16:9 pierden cielo y suelo. |
| `id` | `t01`, `t02`… en el orden en que se ven. |
| `tipo: "cartel"` + `imagen` | Una imagen quieta, gratis: `portada-armada` (con el logotipo y el título) abre y `final-armada` (con el «Continuará en…») cierra. De 1 a 20 segundos. |
| `desde` | El ancla de la ilustración de la que arranca la toma (`p3.v5`, `portada`, `final`), como en `plan.json`. Es el primer cuadro del video. |
| `sigue` | En vez de `desde`: el `id` de una toma anterior. Arranca del **último cuadro** de esa toma, para alargar una escena. |
| `hasta` | Opcional: un ancla donde la toma debe **terminar** (último cuadro). Solo entre dos ilustraciones del mismo lugar y con la misma gente. |
| `referencias` | En vez de `desde`: IDs del elenco; el modelo recibe sus retratos canónicos y compone la escena a su manera. Último recurso: se parece menos a la historia. |
| `segundos` | Entero de 4 a 15. |
| `movimiento` | **En inglés.** Qué se mueve y cómo. Los personajes, con su ID entre llaves: `{ISA}`. |
| `camara` | Opcional, en inglés. Si falta, la cámara se queda quieta como una página de libro. |
| `sonido` | En inglés: el ambiente (olas, pájaros, una moneda). Nunca música. |
| `dice` | Lo que se oye, en orden: `{ "quien": "ISA", "texto": "…" }`. `NARRADORA` lee las cartelas. |
| `encuadre` | Qué se conserva al recortar la ilustración: `centro` (por defecto), `arriba`, `abajo`, `izquierda`, `derecha`. |
| `semilla` | Opcional: un entero, si hace falta repetir una toma con el mismo azar. |

### Qué tomas van

- **Una por ilustración**, en el orden de la historia, entre los dos carteles. Doce imágenes dan un video de dos minutos.
- La `portada` (el dibujo sin letras) casi nunca hace falta como toma: ya está en el cartel.
- Si una viñeta tiene más texto del que cabe en 15 segundos, **parta la escena**: una toma `desde` la ilustración y otra que la `sigue`.
- Una toma sin diálogo también vale (4 a 6 segundos de ambiente): le da aire al video.
- Para un **tráiler**, escoja cuatro o cinco tomas y los dos carteles: 30 a 40 segundos, entre US$ 7 y US$ 10.

### El movimiento

El modelo ya ve el dibujo: no hay que describirlo, hay que decir **qué cambia**.

- **Empiece donde está el dibujo.** Si en la ilustración Isa ya está en el aire, la toma empieza ahí: «is in the air at the top of a jump… she lands». No pida lo que pasó antes.
- **Poco y claro**: uno o dos gestos por personaje, en el orden en que pasan (`first… then…`). Con tres personajes moviéndose a la vez, alguno se deforma.
- **Los que hablan, hablan en el movimiento también**: «they talk, looking each other in the eye». Al que no habla, dele algo que hacer que no sea hablar (mirar, asentir, mover la cola).
- **Algo del fondo se mueve siempre**: hojas, olas, luz. Si no, parece una foto con bocas.
- **Solo quien ya está en el dibujo.** Nadie entra ni sale: quien habla desde fuera se queda fuera («talking to someone just outside the picture»). El validador avisa si nombra a alguien que no está en la ilustración de partida.
- **Nada de letras**: ni rótulos que aparecen, ni subtítulos, ni onomatopeyas dibujadas. Los subtítulos los pone el montaje.
- **Las manos, quietas o con una sola tarea.** Contar monedas, amarrar o escribir son lo que peor sale; un apretón de manos o levantar un objeto sale bien.
- **Cámara**: quieta por defecto. Un acercamiento muy lento («a very slow, gentle push-in») sirve para la toma final. Nada de cortes, giros ni cambios de plano dentro de una toma.

El prompt completo (el estilo de acuarela, que nadie nuevo entra, que no hay música) lo arma la herramienta; mírelo con `--prompt tNN` antes de filmar.

### Lo que se dice

- **Solo lo que está en el guion, tal cual**, con sus signos y sus tildes. El validador rechaza cualquier línea que no encuentre en el guion. Puede copiar una frase entera de una línea más larga, pero no cambiarle una palabra.
- **Cinco y Patacón no hablan nunca.** Sus sonidos van en `sonido`.
- **Namú trata de usted**; así está en el guion y así se queda.
- Las cartelas las lee `NARRADORA`. La voz de cada quien está descrita en `VOCES`; un personaje que no es del elenco necesita su `voz` en la línea, en inglés.
- **Quien habla tiene que verse**, salvo la narradora. Si la ilustración escogida no muestra a quien dice la línea, el validador avisa: cambie de ilustración o deje esa línea para otra toma.
- **Cuánto cabe**: unas 2,4 palabras por segundo, más un respiro. El esqueleto ya sugiere los segundos; el validador avisa si el texto no cabe.
- No hace falta que el video diga todo el guion. Escoja las líneas que cuentan la historia con las imágenes que hay; lo que no se vea, no se dice.

## Mirar cada toma

Después de filmar, la herramienta deja `docs/videos/NN-titulo/tomas/tNN-hoja.jpg`: seis cuadros de la toma, del primero al último. **Ábrala y mírela** antes de dar la toma por buena:

1. ¿Son ellos de principio a fin? Cara, pelo, ropa y colores iguales en el primer cuadro y en el último (la cola de Isa, los dos moños de Ruby, la mancha de Cinco en el costado izquierdo, Patacón sin collar).
2. ¿Sigue siendo acuarela? Que no se vuelva 3D, ni foto, ni dibujo animado de otro estilo.
3. Manos y pies: cinco dedos, ninguna mano de más, nada que se derrita al moverse.
4. ¿Entró alguien que no estaba, o desapareció alguien?
5. ¿Apareció texto, un logotipo o una marca de agua?
6. ¿Pasa lo que pide el movimiento, y en ese orden?
7. ¿La toma mide y dura lo que se pidió? (La línea `OK` de la filmación lo dice, y el registro también.)

**Lo que usted no puede revisar: el sonido.** Usted no oye. Que las voces digan exactamente el texto, en español, con buen acento y con la voz que le toca a cada quien, **lo tiene que escuchar la persona**. Dígalo así en el informe y nunca dé por buenas las voces de una toma que nadie oyó. Lo que sí puede comprobar es que el archivo trae pista de sonido.

Si una toma falla, **corrija el plan** (el movimiento más simple, menos gente moviéndose, otra ilustración de partida, más segundos) y repítala con `--solo tNN --rehacer`. Repetir sin cambiar nada es pagar por la misma lotería.

## Si algo sale mal

| Qué dice la herramienta | Qué se hace |
|---|---|
| `RECHAZADA` con un error 400 que nombra un valor (duración, resolución, proporción) | El modelo no acepta ese valor: el mensaje dice cuáles sí. Corrija el plan. No se cobró. |
| `RECHAZADA` porque el cuadro «muestra a una persona real» o por contenido | **No se esquiva el filtro.** Reescriba el movimiento en limpio una vez; si lo vuelve a rechazar, deje esa toma, escoja otra ilustración y repórtelo. |
| El trabajo terminó `failed` | Se apunta y no se repite solo. Mire el error; si no dice nada útil, un solo intento más. |
| «Se detuvo en tNN: sin respuesta al enviar…» o «sigue pending después de 25 min» | **No repita.** Puede que el trabajo exista y se cobre. Pare y dígaselo a la persona, que puede verlo en la actividad de su cuenta de OpenRouter. |
| No aceptó la llave, o no hay crédito (401, 402, 403) | Pare y avise. No busque otro modelo ni otra llave. |
| «Tope alcanzado» | Pare. Informe lo filmado y lo que falta; el tope nuevo lo decide la persona. |
| El modelo `bytedance/seedance-2.5-20260807` no existe o no está disponible | Pare y pregunte. No cambie de modelo por su cuenta (`CHISPAS_MODELO_VIDEO` existe, pero lo decide la persona). |

## El montaje

`--montar` pega los carteles y las tomas en un solo MP4 (H.264 y AAC, 24 cuadros por segundo, a las medidas de las tomas filmadas):

- cada cartel entra entero, sobre su propia imagen desenfocada, con un fundido;
- las tomas van a corte directo, con su sonido (o con silencio, si no lo traen);
- los **subtítulos en español** salen del plan: la narradora en cursiva y cada personaje con su nombre. Van como pista de texto dentro del MP4 (se activan en el reproductor) y aparte en `.srt` y `.vtt`. Sus tiempos se reparten por palabras dentro de cada toma: son aproximados, no siguen la voz al milímetro.

Quedan `NN-titulo.mp4` (completo), `NN-titulo-parcial.mp4` (faltan tomas) o `NN-titulo-animatica.mp4` (el borrador). Los videos no se suben a git; subirlos al sitio o a otra parte lo decide la persona.

## La promo de la serie

Además del video de cada historia hay **una promo**: un minuto que presenta la serie entera. No es de ninguna historia, así que su plan se escribe a mano en `chispas/arte/promo/video.json` y el comando es `video promo` en vez de `video N` (con las mismas opciones: `--validar`, `--prompt`, `--animatica`, `--tope`, `--montar`, `--hojas`). Queda en `docs/videos/promo/promo.mp4`.

Lo que cambia respecto de una historia:

- **Las anclas llevan delante el número de la historia**: `"desde": "4/p7.v4"`, `"desde": "1/final"`. Así una promo recorre las doce historias.
- **Se reutilizan tomas ya filmadas, sin pagarlas otra vez**: `{ "id": "p04", "tipo": "clip", "clip": "1/t05", "dice": [...] }` usa `docs/videos/01-…/tomas/t05.mp4` tal cual. Con `"corte": [2, 6.5]` entra solo ese pedazo, en segundos; como usted no oye, no corte en medio de una frase sin que la persona lo confirme. El `dice` de un clip es solo para los subtítulos.
- **La narradora dice el texto de la promo**, que no sale de ningún guion: lo escribe usted para lo que la persona pidió. **Los personajes siguen diciendo solo lo que ya dijeron** en algún guion, tal cual.
- **Empieza y termina con la marca: «Chispas by Josoroma».** Los carteles se describen en el plan, en `carteles`, y los dibuja `video promo --carteles` (gratis) en `chispas/arte/promo/`:

```json
"carteles": [
  { "id": "cartel-inicio", "lema": "Historieta de una niñez llena de chispas y curiosidad" },
  { "id": "cartel-cierre", "lema": "…", "titular": ["12 historietas para aprender", "a cooperar en paz"],
    "enlace": ["Léalas gratis", "josoroma.github.io/Chispas"], "aviso": "Muy pronto: cada historieta, un video en YouTube" }
]
```

  Cada cartel lleva el logotipo de Chispas, «by» y el de josoroma sobre el fondo oscuro del tema Luma (la guía de diseño de josoroma: `docs/Design-Common.md` de `josoroma/OhMyOrch`). Después se usan como cualquier cartel: `{ "tipo": "cartel", "imagen": "cartel-inicio", "segundos": 3 }`. Mírelos antes de montar.
- **Cuando la persona la sube a YouTube**, anote en el plan dónde quedó y de qué ilustración sale el póster: `"youtube": "https://www.youtube.com/watch?v=…"` y `"poster": "2/p6.v5"`. Entonces `video promo --carteles` dibuja también `chispas/arte/promo/poster.png` (la ilustración a 4:3, con el logotipo y el botón de reproducir) y `sitio` pone el video en la portada: la sección «La serie en un minuto» y el enlace «Video» del encabezado. En el sitio el póster es un enlace a YouTube; el reproductor (`youtube-nocookie.com`) se pide solo cuando alguien lo toca, y la política de seguridad de esa página deja abrir ese marco y ningún otro. En el README el póster se enlaza a mano. Usted no sube nada a YouTube: eso lo hace la persona.
- **El lema no se escribe de memoria**: es `LEMA`, en `chispas/herramientas/lib/marca.mjs` (hoy, «Historieta de una niñez llena de chispas y curiosidad»); cópielo de ahí al cartel de inicio. En carteles y narración no diga «niños» ni «niñas y niños»: diga «niñez», «de 7 a 12 años», «en familia». Lo pidió la persona el 2026-12-03.
- **De qué habla**: de lo que las historias enseñan (ponerse de acuerdo, cumplir la palabra, trabajar juntos, ayudarse, competir sin pelear: cooperar en paz) con escenas donde eso se ve. Una frase corta de la narradora por toma; el titular va en el cartel de cierre.

La plata es igual: sin tope aprobado no se filma, y lo que se reutiliza no se cuenta.

## Límites de esta versión

- Los subtítulos no van quemados en la imagen (el ffmpeg instalado no trae esa pieza) y no hay música de fondo.
- El catálogo de OpenRouter todavía no declara qué duraciones, resoluciones y proporciones acepta Seedance 2.5: las de la herramienta son las de Seedance 2.0 y las de su lista de precios. Comprobado con tomas de verdad: 720p, 4:3 y 7 segundos. Si la API rechaza otro valor, lo dice en el error.
- Entre una toma y la siguiente la voz de un personaje puede cambiar un poco: cada toma se genera aparte. Si molesta, se oye en el piloto.

## Lecciones

Apunte aquí, con fecha y número de historia, lo que se aprenda: qué movimientos salen bien, cuáles se deforman, cómo suenan las voces, cuánto costó de verdad cada segundo.

**Piloto del n.º 1 (2026-12-03): tomas t05 y t08, 7 s cada una, 720p 4:3, con voces.**

- **El modelo aceptó el pedido tal cual**: primer cuadro, 720p, 4:3, 7 segundos y sonido. Devuelve 1112×834 a 24 cuadros por segundo, 7,07 s (169 cuadros), con sonido AAC estéreo y sin marca de agua.
- **Costo de verdad: US$ 1,6377 por toma de 7 s**, o sea US$ 0,234 por segundo pedido. La cuenta de la herramienta da lo mismo.
- **La espera varía mucho**: una toma llegó en 173 s y la otra en 852 s (14 minutos). No dé un trabajo por perdido antes de los 25 minutos que espera la herramienta.
- **El trazo aguanta**: las dos tomas siguen siendo acuarela del primer cuadro al último, y Namú, Isa, Cinco y Patacón son los mismos de la ilustración (ropa, pelo, botas, la jícara, Patacón sin collar).
- **Salieron bien**: el apretón de manos (dos manos quietas con una sola tarea), el brinco del perro, el chanchito metiéndose en el canasto, un giro lento de cabeza. Las bocas se mueven en el orden de las líneas de `dice`.
- **Defecto menor**: en t05 aparece una neblina clara en el fondo lejano a media toma. No se pidió; no molesta.
- **«Looks up toward someone outside the picture»** hace que el personaje mire a la cámara. Sirve cuando le habla a alguien que no se ve.
- **Los subtítulos van un poco tarde** respecto de la voz (medio segundo, más o menos): sus tiempos son repartidos, no escuchados.
- **Las voces no las ha oído nadie todavía.** El archivo trae sonido y hay voz en los tramos donde tocaba, pero si dicen el texto exacto, con buen acento y con la voz de cada quien, lo tiene que confirmar la persona. Apunte aquí su veredicto.

**Promo de la serie (2026-12-03): seis tomas nuevas (p02, p03, p06, p07, p08, p09) más t05 y t08 del n.º 1, 1 min 7 s.**

- **Costó US$ 10,059** con un tope de US$ 13: tomas de 5, 6, 7 y 11 s a 720p 4:3. Las seis salieron bien al primer intento; no hubo que repetir ninguna. Las dos tomas reutilizadas y los dos carteles no costaron nada.
- **Costo por duración** (igual a la cuenta de la herramienta): 5 s, US$ 1,1726; 6 s, US$ 1,4051; 7 s, US$ 1,6377; 11 s, US$ 2,5680.
- **Una narradora sola funciona**: con «nobody in the picture speaks» las bocas de los personajes se quedan quietas mientras ella habla (p02, p06, p07, p09). No se sabe si la voz de la narradora es la misma de una toma a otra: cada toma se genera aparte y nadie la ha oído.
- **Narradora y personaje en la misma toma** (p03: narradora + «¡¡CHISPA!!»; p08: narradora + Isa + Lucho): se ve la boca de cada quien moverse a su turno. Con tres líneas, 7 s alcanzan justo.
- **Una toma larga y lenta aguanta 11 s** (p09, el cierre en la panga, de espaldas): el modelo además hizo anochecer el cielo y encendió luciérnagas. Nadie se lo pidió así de marcado, pero queda bien para un cierre. Si en otra toma no se quiere, dígalo: «the light and the time of day do not change».
- **Trabajo de manos con objetos** (p06, la cocina: untar, rallar, doblar; p07, pasar una lámina de zinc en el río): las manos salieron enteras y cada personaje siguió siendo el suyo. En p07 Namú se da vuelta y por un momento no se le ve el bolso; no se nota.
- **Los carteles de marca** («Chispas by Josoroma» sobre el fondo oscuro de Luma) se leen bien a 1112×834. El de cierre aguanta lema, titular de dos renglones, enlace y aviso; más texto ya no cabe.
- **El sonido se midió, no se oyó**: hay voz en las ocho tomas y silencio solo en los carteles. Qué dicen, con qué acento y si la narradora suena igual en todas, lo tiene que confirmar la persona.
