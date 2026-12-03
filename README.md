<p align="center">
  <img src="chispas/arte/marca/chispas-logo-sin-lema.png" alt="Chispas" width="520">
</p>

<p align="center"><i>Historieta de una niñez llena de chispas y curiosidad</i></p>

<p align="center">
  <b>The comic that teaches kids how money, promises and freedom actually work.</b><br>
  Written, illustrated and published from one git repo.
</p>

<p align="center">
  <a href="https://josoroma.github.io/Chispas/"><b>Read it</b></a> ·
  <a href="https://www.youtube.com/watch?v=PSr5P58LAvY">Watch the trailer</a> ·
  <a href="https://josoroma.github.io/Chispas/historias/01-un-cinco-y-trato-hecho/">Episode 1</a> ·
  <a href="https://josoroma.github.io/Chispas/#elenco">Meet the cast</a> ·
  <a href="chispas/personajes.md">Series bible</a>
</p>

<p align="center">
  <img src="chispas/arte/ilustraciones/las-chispas.png" alt="Namú, Patacón, Isa, Cinco and Ruby on the beach at sunset, next to an old turquoise rowboat" width="860">
</p>

<p align="center">
  <a href="https://www.youtube.com/watch?v=PSr5P58LAvY"><img src="chispas/arte/promo/poster.png" alt="Watch the Chispas trailer on YouTube: Ruby, Isa and Namú share a cup of shaved ice on a driftwood log" width="560"></a><br>
  <a href="https://www.youtube.com/watch?v=PSr5P58LAvY"><b>▶ Watch the one-minute trailer</b></a> (in Spanish)<br>
  <sub>Twelve stories about learning to cooperate in peace. Soon, every episode becomes a video on YouTube.</sub>
</p>

## TL;DR

**Chispas** is a Spanish-language comic for readers aged 7 to 12. Three friends, a piglet and a dog in a village on Costa Rica's Caribbean coast learn saving, pricing, credit, competition and keeping your word by making deals, not by being lectured.

Behind the comic is **a studio that fits in a git repo**: scripts in Markdown, an image model that redraws each character from one canonical portrait, a `SOUL.md` for every cast member, and Claude Code skills that take a script to a published, illustrated page in about half an hour.

## The problem

- **Kids learn about money from stories or not at all.** Most financial education for children is a worksheet with a mascot on it.
- **Very little of it is written in Spanish, for Latin American kids, set where they live.**
- **Comics are expensive to make.** An episode needs a writer, an illustrator and a designer. Image models made drawing cheap, but not *consistent*: the same girl has to wear the same red boots on page 9 that she wore on page 1.

## The solution

### 1. The series

Each of the three kids brings one question, and almost every story is built by walking through all three:

| | Who | Their question |
|---|---|---|
| <img src="docs/images/elenco/ISA.webp" width="56" alt=""> | **Isa**, 12, French-Costa Rican | *«¿Y si…?»* The idea. |
| <img src="docs/images/elenco/RUBY.webp" width="56" alt=""> | **Ruby**, 12, Afro-Caribbean, from Limón | *«¿Salen las cuentas?»* Cost, price, savings. |
| <img src="docs/images/elenco/NAMU.webp" width="56" alt=""> | **Namú**, 11, Bribri | *«¿Es un trato libre y justo?»* Nobody forced, word kept. |
| <img src="docs/images/elenco/CINCO.webp" width="56" alt=""> | **Cinco**, the piglet | Never speaks. Sneezes when a deal smells wrong. |
| <img src="docs/images/elenco/PATACON.webp" width="56" alt=""> | **Patacón**, the dog | No collar, no leash. Stays because he wants to. |

There is no villain and no moral at the end. The obstacles are impatience, the temptation to spend it all today, the storm that ruins the plan, competition, and "just give it to me for free."

Season one is twelve episodes, one idea each:

| # | Title | The idea |
|---|---|---|
| 1 | Un cinco y trato hecho | Free exchange: noticing what someone needs |
| 2 | Los tres tarros | A budget: three jars |
| 3 | Cuando la plata crecía en los árboles | What money is, and why barter gets tangled |
| 4 | Palabra es palabra | Promises, deposits, cost and profit |
| 5 | La lancha de Ruby | A goal with a price and a date; saving is not investing |
| 6 | El estante de Miss Hazel | Keeping is not lending; interest and trust |
| 7 | El que se queda porque quiere | Freedom with responsibility; what is not for sale |
| 8 | La gran idea del tío Gastón | Pyramid schemes: where does the money come from? |
| 9 | El otro puesto | Competition: be different instead of banning the rival |
| 10 | Mañana llegó temprano | An emergency fund; your word as credit; cooperating |
| 11 | Con nombre y etiqueta | Brand, guarantee and the cost of choosing for yourself |
| 12 | El faro de mamie | All of it: risking the dream and owing openly |

### 2. The studio

```mermaid
flowchart LR
  A["Script<br>historias/NN.md"] --> B["Illustration plan<br>plan.json"]
  B --> C["Image model<br>Seedream 5.0 Pro"]
  P["Canonical portraits<br>one per character"] --> C
  C --> D{"Look at<br>every image"}
  D -- "wrong count,<br>wrong face" --> B
  D -- ok --> E["Cover + final image<br>with both logos"]
  E --> F["Static page<br>docs/historias/NN/"]
  S["Souls<br>almas/ID.md"] --> G["Cast pages<br>docs/elenco/"]
  F --> H(("GitHub<br>Pages"))
  G --> H
```

- **The portrait is the character.** Every cast member has one canonical portrait, painted from a fixed description. The image service does not repeat a picture even when it gets the same seed, so the saved file is the canon, and it is not repainted without a reason.
- **The portrait is the reference.** A new pose or scene hands the model the canonical portraits and asks for the same people doing something else.
- **A plan, not a prompt.** Each episode has a `plan.json`: which panels get painted, who is in them, what their bodies are doing, where. The plan is validated against the script before a single image is painted.
- **Every character has a soul.** A [`SOUL.md`](chispas/almas) in the style of [Hermes Agent](https://hermes-agent.nousresearch.com/docs/user-guide/features/personality): who they are, how they sound, what they would never do. It keeps their dialogue in character, and it can be handed to an agent that plays them. Every quote in a soul is checked against the script it claims to come from.
- **Skills, not vibes.** Four Claude Code [skills](.claude/skills) and two [agents](.claude/agents) hold the editorial process: write the next story, illustrate a character, publish an episode, turn a published episode into a video. One command, `revisar`, checks canon, links, quotes and freshness across the whole repo.
- **Two painters, one interface.** Seedream 5.0 Pro, through OpenRouter, paints the series now: about five cents an image, and every request is [logged](chispas/arte/registro-pintor.jsonl) with its prompt, its references and what it cost. The first painter, the open FLUX.2 klein 4B running on an Apple-silicon Mac, is one environment variable away, and what it painted is kept under the `arte-flux-klein` tag.

## What is real today

| | |
|---|---|
| Episodes scripted | **12** (120 pages, 674 panels, 828 lines of dialogue) |
| Episodes illustrated and published | **12** |
| Cast members with a canonical portrait, a visual sheet and a soul | **16** |
| Time per illustration | one to two minutes |
| Script to published episode | about 35 minutes, repaints included |
| Cost per illustration | about US$0.05, logged image by image |
| Readers | Not measured yet. This is day one. |

## What is not done

- **Cultural review.** The Bribri words and customs and the Limonese Creole phrases have to be reviewed with people from those communities before anything is printed. The open items are listed at the end of the [series bible](chispas/personajes.md#pendiente-de-validar).
- **The art is painted by a model.** Small traits drift between panels (a backpack that jumps to the wrong kid, a skin tone half a shade off). Every image is checked by eye and the leftovers are written down, not hidden. For a print edition, an illustrator may take it from these portraits.
- **Prices and history need a source check.** The colón amounts are round on purpose so a ten-year-old can follow the math.

## Run it

```bash
node chispas/herramientas/chispas.mjs revisar
```

```bash
CHISPAS_PINTOR=openrouter node chispas/herramientas/chispas.mjs publicar 3
```

```bash
node chispas/herramientas/chispas.mjs sitio
```

Rebuilding the site needs Node and ImageMagick (run `npm install` once inside `chispas/herramientas`). Painting with `CHISPAS_PINTOR=openrouter` needs an OpenRouter key in a `.env` file at the repo root (`OPENROUTER_API_KEY=...`; git ignores it), and every image is billed. Without that variable the local painter runs instead: it needs an Apple-silicon Mac, the Python environment in [`ia/requirements.txt`](chispas/herramientas/ia/requirements.txt) and the FLUX.2 klein 4B weights (16 GB) in `~/Models/FLUX.2-klein-4B`.

| Where | What |
|---|---|
| [`chispas/historias/`](chispas/historias) | The twelve scripts |
| [`chispas/personajes.md`](chispas/personajes.md) | The series bible: world, cast, canon, open questions |
| [`chispas/almas/`](chispas/almas) | One `SOUL.md` per cast member |
| [`chispas/arte/`](chispas/arte) | Portraits, poses, brand, and each episode's plan and originals |
| [`chispas/herramientas/`](chispas/herramientas) | The workshop: one CLI, the painter, the site generator |
| [`docs/`](docs) | The published site, one folder per episode and per cast member |
| [`.claude/`](.claude) | The skills and the agents that run the process |

## The ask

- **Readers aged 7 to 12, and the adults who read with them:** read [episode 1](https://josoroma.github.io/Chispas/historias/01-un-cinco-y-trato-hecho/) and tell us where you got bored.
- **People from Bribri and Afro-Limonese communities:** tell us what we got wrong before we print it.
- **Illustrators:** the portraits are a starting point, not a finish line.

## En español

Chispas es una historieta de una niñez llena de chispas y curiosidad, para leer de los 7 a los 12 años. Isa, Ruby y Namú, con Cinco el chanchito y Patacón el perro, viven en Punta Candelilla, en el Caribe de Costa Rica, y en cada historia se les ocurre algo: un trato, un ahorro, un negocio. Todo lo de este repositorio (guiones, biblia, almas y herramientas) está en español. Empiece por [la historia 1](https://josoroma.github.io/Chispas/historias/01-un-cinco-y-trato-hecho/) o por [la biblia de personajes](chispas/personajes.md).

---

<p align="center">
  <a href="https://github.com/josoroma"><img src="docs/images/josoroma.svg" alt="Josoroma" width="180"></a>
</p>
