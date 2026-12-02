---
name: chispas-historia
description: Escribe la historia siguiente de Chispas (la historieta de Isa, Ruby, Namú, Cinco y Patacón en Punta Candelilla) como guion de 10 páginas en chispas/historias, con el formato, el canon y la continuidad de la serie, y la valida con el arnés. Úsala siempre que pidan una nueva historia, chispa, número, capítulo o guion de Chispas, continuar la serie o la segunda temporada, desarrollar una de las semillas de personajes.md, o corregir un guion existente. Para dibujar personajes, viñetas o storyboards usa la skill hermana chispas-arte.
---

# Escribir una historia de Chispas

Chispas es una historieta para lectores de 7 a 12 años. En cada número, tres amigos y dos animales aprenden **haciendo** una idea de libertad, ahorro o empresa. La idea nunca se explica: pasa.

Todo vive en `chispas/`:

| Qué | Dónde |
|---|---|
| La biblia: personajes, mundo, hilos, semillas | `chispas/personajes.md` |
| Los guiones, uno por número | `chispas/historias/NN-titulo.md` |
| El arnés (validar, andamio, contexto, storyboard) | `chispas/herramientas/chispas.mjs` |
| El arte: renders 3D en PNG del elenco y storyboards | `chispas/arte/` |

## Flujo

1. **Cargar el contexto.** Corra `node chispas/herramientas/chispas.mjs contexto`: da el número siguiente, cómo cerró el anterior, lo que «queda establecido» y las semillas disponibles.
2. **Leer.** Lea `chispas/personajes.md` entera, el último guion completo y el **alma** de quien manda en la historia (`chispas/almas/ID.md`: cómo suena, qué no haría nunca, qué hace cuando duda). Si la historia toca un hilo viejo (los tarros, la lancha, el estante, Río Arriba), lea también el guion donde nació. No escriba de memoria: los números y las frases tienen que coincidir.
3. **Escoger la idea.** Una semilla de la biblia o una idea nueva. Tiene que caber en una oración: *qué quiere alguien, qué se lo impide y qué idea económica o de libertad aparece al resolverlo*. Si el anterior cerró con «CONTINUARÁ en «X»», el título ya está decidido: es X.
4. **Pasarla por las tres preguntas** (abajo). Si alguna no tiene respuesta, la historia todavía no está.
5. **Crear el archivo.** `node chispas/herramientas/chispas.mjs nueva "Título"` crea `chispas/historias/NN-titulo.md` con el formato y marcas `PENDIENTE`.
6. **Escribir** las diez páginas y las tres secciones de cierre. Haga las cuentas de verdad antes de escribirlas (`node -e "console.log(60*200+20*120)"`): Ruby no se equivoca.
7. **Validar.** `node chispas/herramientas/chispas.mjs validar NN` hasta que no quede ningún error. Lea también los avisos.
8. **Actualizar la biblia** (lista de abajo) y correr `node chispas/herramientas/chispas.mjs revisar`.
9. **Mirarla.** `node chispas/herramientas/chispas.mjs storyboard NN` renderiza las diez páginas en PNG (personajes en 3D sobre fondos pintados; ver la skill `chispas-arte`). Abra dos o tres. Una página donde los personajes quedan diminutos bajo los globos es una página con demasiado diálogo.
10. **Publicarla es otro paso.** El guion válido es la entrada de la skill `chispas-publicar` (o del agente `chispas-editor`), que lo ilustra y lo deja en `docs/historias/` para el sitio. No lo haga a mano desde aquí.

## Las tres preguntas

Casi cualquier historia se arma pasando por las tres, en este orden:

1. `ISA` pregunta **«¿Y si…?»** — la idea: algo que alguien necesita y nadie ofrece.
2. `RUBY` pregunta **«¿Salen las cuentas?»** — costo, precio, ahorro, riesgo. Con números a la vista, en la libreta.
3. `NAMU` pregunta **«¿Es un trato libre y justo?»** — nadie obligado, palabra cumplida.

Isa sin Ruby se queda sin plata; Ruby sin Isa no arranca; las dos sin Namú prometen lo que no deben. No siempre manda Isa: reparta las historias (la biblia lleva la cuenta de quién manda en cada número).

## Formato del guion

El validador exige exactamente esto. Copie la forma de cualquier guion existente.

```markdown
# Chispas n.º 13 — «Título»

**Extensión:** 10 páginas, 56 viñetas.
**Reparto:** `ISA`, `CINCO`, `RUBY`, `NAMU`, `PATACON`, `MISS_HAZEL`.
**Lugares:** `PUNTA_CANDELILLA` (la panadería, la plaza) y `LA_PANGA`.
**De qué trata:** dos o tres oraciones. El conflicto, no la lección.

Los personajes se citan por su ID de [personajes.md](../personajes.md). Cuándo pasa respecto al número anterior.

---

## PÁGINA 1

**Viñeta 1** — Descripción de lo que se ve. `ISA` hace tal cosa. Aquí va el título.

- TÍTULO: CHISPAS — Título
- CARTELA: Texto del narrador.
- ISA: Diálogo.
- RUBY (piensa): Pensamiento.
- NAMU (sin volverse): Diálogo con acotación.
- ONOMATOPEYA: ¡¡ACHÍS!!
```

- **Diez páginas**, entre **55 y 57 viñetas**, de cuatro a siete por página. La extensión declarada tiene que coincidir con la real.
- Cada viñeta se numera desde 1 en su página. Una viñeta puede ser muda (sin líneas debajo).
- En las descripciones, los personajes del elenco y los lugares van con su **ID entre comillas invertidas**. Los extras (la vecina, un turista, el pulpero) van en minúscula y **sin** comillas invertidas.
- Quien habla va en mayúsculas y sin comillas invertidas: `- ISA:`. Las acotaciones, entre paréntesis.
- Una sola línea `- TÍTULO:` en la página 1 o 2, con el título exacto.
- La última viñeta cierra con `- CARTELA: CONTINUARÁ en «Título siguiente».` o `- CARTELA: FIN de …`.
- Plata en colones, con espacio para los miles: `₡1 500`.
- Al final, tres secciones obligatorias, en este orden:
  - `## Ideas que quedan sembradas` — empieza con «Ninguna se dice como moraleja; todas pasan en la acción.» y lista cada idea con la escena que la muestra.
  - `## Queda establecido para historias futuras` — hechos, precios, saldos de los tarros, deudas, quién conoció a quién, cuenta de estornudos y el gancho al número siguiente. Es lo que leerá quien escriba el próximo.
  - `## Notas de tono y dibujo` — indicaciones para el dibujante: qué viñeta es la más grande, qué imagen rima con otra, qué no se subraya.

## Canon que no se rompe

**Voces**
- `ISA` y `RUBY` se tratan de **vos**. `NAMU` trata de **usted** a todo el mundo, incluidos sus amigos y el perro. `DON_CHEPE`, `DON_SABINO` y `DONA_NATI` también hablan de usted. Los adultos del pueblo vosean a los niños.
- A Isa se le escapa el francés (*Oh là là!*, *Voilà!*, *Allez!*). A Ruby y a su familia, el inglés criollo limonense (*Wha'appen!*, *All right!*). `YANN` y `TIO_GASTON` mezclan francés. Las palabras en otro idioma van en *cursiva*.
- Namú habla poco y seco. Si una línea suya pasa de doce palabras, sobra algo.
- `CINCO` y `PATACON` **no hablan**: «oinc», «guau», onomatopeyas, gestos.

**Firmas de la serie**
- **La chispa.** En cada historia alguien tiene la idea y grita «¡¡CHISPA!!» en una viñeta grande. Casi siempre es Isa; Ruby y Namú ya tuvieron las suyas (Namú la dice sin gritar: «Chispa.»). No se dibuja un bombillo: se dibuja la chispa.
- **El estornudo.** Cinco estornuda (`¡¡ACHÍS!!`) cuando un negocio huele mal: una trampa, una mentira, tocar lo ajeno. Desde el n.º 8 toda la pandilla lo sabe y, cuando estornuda, se vuelven a ver a quien estaba hablando. Lleve la cuenta («Diez de diez») y anótela en «Queda establecido». Ojo: no todo trato que se rechaza es una trampa; si el trato es limpio y simplemente no conviene, Cinco **no** estornuda (n.º 11).
- **Los tres tarros.** De cada cuatro monedas: dos para hoy, una para mañana y una para un sueño. Lo que el tarro del sueño pone a trabajar, vuelve al tarro del sueño. Lo de mañana no se presta.
- **Los remates.** «¡Cuentas claras!» (Ruby) «…y chocolate espeso» (Namú). «Palabra es palabra.» (Namú). «¿Y si…?» (Isa).

**Tono**
- **Sin moraleja.** Ningún personaje explica la lección. Si un adulto sabe algo, cuenta lo que le pasó y sigue trabajando.
- **Sin villano.** Los obstáculos son la impaciencia, la tentación de gastarlo todo, el temporal, la competencia y el «que me lo den gratis». Quien se equivoca (Gastón, la familia de Mateo, el comprador) es gente decente.
- **A Cinco no se le regaña** ni se le castiga. Tiene «hambre de hoy»; la solución es poner la lata alta, no el sermón.
- Cada personaje tiene su tropiezo y recae: Isa promete de más, Ruby no se anima, Namú quiere hacerlo todo solo. Aprender una vez no alcanza.
- Los tratos son libres: nadie obligado, los dos salen mejor, y el que debe, paga. Lo ajeno no se toca aunque sea para algo bueno.
- Humor físico y de repetición (el cangrejo de Patacón, los congos, la pelusa en el bolsillo, el conteo de Ruby). Las imágenes que riman entre historias se anotan en «Notas de tono y dibujo».

**Mundo**
- Nada pasa «porque sí»: precios, saldos y deudas vienen de «Queda establecido». Si un número cambia, la historia dice por qué.
- Lo bribri (Río Arriba, el cacao, la junta) y lo afrolimonense se tratan con respeto y sin exotismo. Todo detalle cultural nuevo se añade a «Pendiente de validar» en la biblia.
- Personajes nuevos: un extra sin ID basta casi siempre. Si alguien va a volver, se le da ID en mayúsculas, fila en «Elenco de apoyo», ficha visual y ficha de dibujo (skill `chispas-arte`).

## Estructura que funciona

No es una plantilla, pero las doce primeras la siguen:

- **Página 1:** panorámica, título, cartela que ubica el día. El problema ya está a la vista.
- **Páginas 2–4:** el deseo choca con la realidad. Primeros intentos, casi siempre cómicos. Ruby hace una cuenta que duele.
- **Páginas 4–6:** la tentación (el atajo). Aquí estornuda Cinco.
- **Páginas 5–7:** la chispa. Viñeta grande.
- **Páginas 7–9:** se hace. Algo sale mal de la manera que ya estaba apuntada. Un reloj o un conteo sostiene la tensión.
- **Página 10:** cierre en La Panga o en la mesa de Miss Hazel, la libreta con el resultado real (a veces menor de lo esperado) y el gancho.

## Antes de dar por terminada la historia

- [ ] `validar NN` sin errores; avisos leídos.
- [ ] Todas las cuentas del guion fueron calculadas, no estimadas, y coinciden entre páginas y con «Queda establecido».
- [ ] La idea aparece en la acción y en ninguna línea de diálogo como consejo.
- [ ] Hay chispa, y está claro de quién es.
- [ ] Si hay estornudo, la cuenta sigue a la anterior.
- [ ] Ruby y Namú hacen algo que solo ellos podían hacer; no son ayudantes de Isa.
- [ ] El número anterior anunciaba este título (o se corrigió su cartela final).
- [ ] La biblia quedó al día.

## Actualizar la biblia

En `chispas/personajes.md`, después de cada historia:

1. **Historias escritas:** una fila con el número, el título y el enlace.
2. **De quién es cada historia y qué idea trae:** una fila.
3. **Hilos que cruzan la temporada:** estornudos, quién gritó «¡Chispa!», metas con número, frases que volvieron.
4. **Semillas de historias:** quitar la que se usó; sembrar las que esta historia dejó abiertas.
5. **Elenco de apoyo / extras:** quién es nuevo.
6. **Pendiente de validar:** todo lo cultural, histórico o de precios que se haya inventado.
7. **Almas:** si la historia le cambió algo a un personaje (una frase nueva que va a volver, un tropiezo superado, una relación), actualice su `chispas/almas/ID.md`. Las citas de «Así suena» se copian tal cual del guion, con su número; `chispas almas` lo comprueba. A un personaje nuevo con ID se le escribe su alma.

Luego `node chispas/herramientas/chispas.mjs revisar` tiene que salir limpio.
