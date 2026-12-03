// Estilos de ilustración para un generador de imágenes, y la descripción en inglés de cada personaje.
// Los modelos de imagen entienden mejor el inglés; por eso estas descripciones no van en español.
// El aspecto sigue mandándolo elenco.mjs: si cambia la ficha, se corrige aquí la frase correspondiente.

export const ESTILOS = {
  acuarela: {
    nombre: 'Acuarela lírica de libro ilustrado',
    prompt: 'Lyrical watercolor storybook illustration. Delicate transparent watercolor washes, expressive colored-pencil strokes over the paint, visible textured cold-press paper, luminous colors, soft uneven edges where the white paper shows through, loose confident linework, gentle rosy cheeks. A handcrafted aesthetic with the warmth and poetry of a beautifully illustrated children\'s book.',
    paleta: 'Palette: cobalt and turquoise blues, sunny yellows, coral orange, leafy greens, warm skin tones.',
    fondo: 'Background: soft watercolor wash with a few whimsical tropical botanical elements (heliconia leaves, sea-almond branches, yellow flowers), lots of breathing room.',
  },
  tinta: {
    nombre: 'Tinta suelta con color plano',
    prompt: 'Minimal ink-sketch storybook illustration. Loose, lively brush-pen linework with varying thickness, a few flat areas of color, the rest left as clean white paper, a soft grey wash for the ground shadow, simple charming faces with small dot eyes and a hint of blush. Quiet, poetic, lots of white space.',
    paleta: 'Palette: black ink, warm ochre, terracotta, one soft accent color taken from the character\'s outfit.',
    fondo: 'Background: plain white paper with two or three sketched plants and a thin ground line.',
  },
  retro: {
    nombre: 'Tinta retro de anime',
    prompt: 'Retro ink anime illustration. A fusion of classic Japanese animation and vintage graphic-novel aesthetics: expressive hand-inked linework, bold cel shading with hard shadow shapes, earthy colors, nostalgic analog print texture with slight grain and misregistration.',
    paleta: 'Palette: earthy oranges, olive and jungle greens, warm ochres, muted teal.',
    fondo: 'Background: simplified tropical foliage and sea in flat inked shapes.',
  },
};

// Señas: cómo se nombra a cada personaje DENTRO de la acción de una escena. En el plan se escribe «{ISA}»
// y el taller pone la seña la primera vez y el mote después. Hacen falta porque, con varias referencias,
// el modelo olvida lo que no se le repite: sin su seña, Namú sale con el pelo corto y la piel más clara.
export const SENAS = {
  ISA: 'the girl with ONE high wavy chestnut ponytail, fair freckled skin, a blue-and-white striped t-shirt, yellow shorts, red rubber boots and a cloth backpack',
  CINCO: 'the small pink piglet with one round brown coin spot on his side',
  RUBY: 'the girl with dark brown skin, two afro puffs, a yellow pencil behind her ear, a turquoise t-shirt, denim shorts and sandals',
  NAMU: 'the boy with cinnamon-brown skin, straight black hair down to his shoulders in a long bob, a green t-shirt, brown shorts, black rubber boots and a woven crossbody bag',
  PATACON: 'the small short-haired golden dog with a white chest, one ear up and one ear folded, and no collar',
  YANN: 'the baker with fair skin, tousled light-brown hair, a short beard, a white t-shirt and a cream apron dusted with flour',
  ELENA: 'the nature guide, a woman with a low dark ponytail, a khaki sun hat, a khaki shirt, olive shorts, green rubber boots and binoculars',
  MISS_HAZEL: 'the elderly grandmother with dark brown skin, a yellow head wrap with red dots, a green flowered dress and a long white apron',
  DON_SABINO: 'the elderly cacao farmer with cinnamon skin, white hair, an old straw hat, a cream shirt, brown trousers and black rubber boots',
  DON_CHEPE: 'the stout old farmer with a thick grey moustache, a pale canvas hat, a sky-blue shirt, brown trousers and black rubber boots',
  TIO_GASTON: 'the cheerful uncle with a chestnut handlebar moustache, a white Panama hat and a white linen suit with a red pocket handkerchief',
  DONA_NATI: 'the elderly grandmother with cinnamon skin, one long grey braid over her shoulder, a red blouse, a long blue skirt and a cream apron',
  TIO_WINSTON: 'the boatman with dark brown skin, short grey hair, a faded sky-blue cap, strong arms, a white sleeveless shirt and dark blue shorts',
  MARITZA: 'the guesthouse owner, a woman with a high dark bun, a pink t-shirt, blue trousers and a teal apron with a ring of keys',
  DON_TONO: 'the stout elderly shaved-ice vendor with a white moustache, a straw hat with a blue band, an orange shirt and a white apron',
  LUCHO: 'the boy with brown skin, short black hair, a red cap worn backwards, a blue t-shirt and black shorts',
};
export const MOTES = {
  ISA: 'the ponytail girl', CINCO: 'the piglet', RUBY: 'the girl with the afro puffs', NAMU: 'the long-haired boy', PATACON: 'the dog',
  YANN: 'the baker', ELENA: 'the guide', MISS_HAZEL: 'the grandmother with the head wrap', DON_SABINO: 'the cacao farmer', DON_CHEPE: 'the old farmer',
  TIO_GASTON: 'the uncle in white', DONA_NATI: 'the grandmother with the braid', TIO_WINSTON: 'the boatman', MARITZA: 'the guesthouse owner',
  DON_TONO: 'the shaved-ice vendor', LUCHO: 'the boy with the red cap',
};

// Lo que un personaje deja a un lado cuando está dentro de una casa (cocina, sala, cuarto): Isa su salveque,
// Ruby su cuaderno y Namú su bolso tejido con la jícara. En el plan de la viñeta se escribe «"sin": ["ISA", "RUBY", "NAMU"]».
// El taller quita el objeto de la seña y del retrato de esa escena y le dice al modelo en qué se aparta de la
// imagen de referencia, que sí lo trae.
export const SIN_ENSER = {
  ISA: {
    sena: [', red rubber boots and a cloth backpack', ' and red rubber boots'], retrato: [', a patched cloth backpack', ''],
    // «Her shoulders are free» la pintó en camiseta sin mangas (n.º 6, p2.v1): se dice qué lleva puesto, no qué le queda libre.
    nota: 'Unlike in her reference image, the ponytail girl wears no backpack in this picture: she has left it at home, and there are no straps over her short-sleeved striped t-shirt.',
  },
  RUBY: {
    sena: null, retrato: [', a spiral notebook in her hand', ''],
    nota: 'Unlike in her reference image, the girl with the afro puffs carries no notebook in this picture: both of her hands are free.',
  },
  NAMU: {
    sena: [', black rubber boots and a woven crossbody bag', ' and black rubber boots'],
    retrato: [', a woven crossbody bag with a small carved gourd bowl hanging from it', ''],
    nota: 'Unlike in his reference image, the long-haired boy wears no bag in this picture: he has left his woven bag and its gourd bowl at home, and nothing hangs across his chest or at his hip.',
  },
};
// La seña o el retrato de un personaje, sin su enser si la viñeta lo pide. Falla si el texto ya no trae lo que hay que quitar.
export function sinEnser(id, cual, texto) {
  const cambio = SIN_ENSER[id]?.[cual];
  if (!cambio) return texto;
  if (!texto.includes(cambio[0])) throw new Error(`SIN_ENSER.${id}.${cual}: «${cambio[0]}» ya no está en el texto de ${id}; póngalos de acuerdo en estilos.mjs.`);
  return texto.replace(cambio[0], cambio[1]);
}

// Los lugares que se repiten, descritos una sola vez para que salgan parecidos de una viñeta a otra.
// En el plan de una historia, «lugar» puede ser una de estas claves o un texto libre en inglés.
export const LUGARES = {
  CALLE: 'the one unpaved sand street of a tiny Caribbean fishing village in Costa Rica, between the sea and the rainforest: loose sand underfoot, no pavement and no sidewalks, small wooden houses on stilts painted in bright colors, coconut palms, a bicycle leaning on a fence',
  PANADERIA: 'inside a small village bakery: wooden shelves with baguettes and round loaves, a wooden counter with an old cash register, a window that looks out on green mountains, warm morning light',
  PANADERIA_AFUERA: 'in front of a small wooden village bakery painted yellow and blue, with a porch railing, a striped awning and a window showing loaves of bread, on an unpaved sand street with coconut palms',
  // La cocina de atrás, donde Isa hace las crepas (n.º 4). Sin objetos sueltos: los que hagan falta se nombran en la acción.
  COCINA_PANADERIA: 'the back kitchen of a small village bakery in a wooden house: whitewashed plank walls, a big brick bread oven with its iron door closed, one long wooden worktable dusted with flour, a tiled floor, a window with open wooden shutters that looks out on banana plants and green mountains',
  // Las Cabinas El Almendro, de Maritza (n.º 4). Sin rótulo: las letras pintadas salen con garabatos.
  CABINAS_EL_ALMENDRO: 'the garden of a small family guesthouse in a Caribbean village in Costa Rica: a low wooden gate standing open on a sand path, small wooden cabins on stilts painted in soft colors with little porches, red and orange heliconias, one enormous sea-almond tree shading the yard, the rainforest behind',
  FINCA_DON_CHEPE: 'a small tropical farm: a wooden gate, a pig pen with a rusty zinc roof and wooden boards, banana plants, red earth, green hills behind',
  PLAYA: 'a wild Caribbean beach in Costa Rica: pale sand, turquoise sea, leaning coconut palms and sea-almond trees, the rainforest right behind the sand',
  // El muelle del pueblo (final del n.º 4 y n.º 5). Sin lanchas ni rótulos: la lancha de cada viñeta se nombra en la acción.
  MUELLE: 'the beach of a tiny Caribbean fishing village in Costa Rica: pale sand, one short old wooden dock on thick posts reaching out over the calm turquoise sea, coconut palms and sea-almond trees, the rainforest behind',
  // La playa del arrecife, donde Ruby alquila caretas (n.º 5). Sin gente ni objetos: se nombran en la acción.
  PLAYA_ARRECIFE: 'a small quiet Caribbean beach in Costa Rica beside a coral reef: pale sand, very clear shallow turquoise water with the dark shapes of the reef showing under the surface, a thin line of white foam far out where the waves break on the reef, leaning coconut palms and sea-almond trees, the rainforest right behind the sand',
  PARADA: 'a rural bus stop where the rainforest meets the sand: one wooden bench under a little rusty zinc roof, a dirt road, blue mountains far away',
  SENDERO: 'a narrow path where the rainforest touches the beach: giant leaves, tree roots, heliconias, little crabs on the sand',
  LA_PANGA: 'the mouth of a small creek on a Caribbean beach at dusk: an old turquoise wooden rowboat with peeling paint, no mast and no sail, lying stranded on the sand under a big sea-almond tree; rainforest on one side, calm sea on the other',
  LA_PANGA_NOCHE: 'the mouth of a small creek on a Caribbean beach at nightfall: an old turquoise wooden rowboat stranded on the sand under a sea-almond tree; fireflies glowing at the edge of the rainforest on one side, the sea sparkling with the last light on the other',
  LA_PANGA_DIA: 'the mouth of a small creek on a Caribbean beach, by day: an old turquoise wooden rowboat with peeling paint, no mast and no sail, lying stranded on the pale sand under a big sea-almond tree; rainforest on one side, calm turquoise sea on the other',
  FERIA: 'a Saturday farmers\' market in a village square by the sea: colorful awnings, bunting, wooden stalls with tropical fruit, bread and cacao',
  // La plaza en un día cualquiera, sin feria (n.º 6). Sin gente ni carritos: el carrito de los copos se nombra en la acción.
  PLAZA: 'the small sandy square of a tiny Caribbean fishing village in Costa Rica, by the sea: loose pale sand underfoot, one enormous sea-almond tree in the middle of the square, small wooden houses on stilts painted in bright colors along one side, coconut palms, the turquoise sea behind',
  // El corredor de la casa de Miss Hazel, de día (n.º 6). De noche va en texto libre, como en la final del n.º 5.
  CORREDOR_MISS_HAZEL: 'the wooden front porch of a small Caribbean house on stilts painted yellow and green: a plank floor, a wooden porch railing, potted plants, the sand street and coconut palms beyond the railing',
  COCINA_MISS_HAZEL: 'a Caribbean wooden kitchen painted yellow and green: a high shelf with glass jars, a wood stove, a window with lace curtains, coconut bread on the table',
  RIO_ARRIBA: 'a Bribri home up in the mountains of Talamanca: a clearing in the rainforest, a thatched conical house, cacao trees with yellow and red pods growing from the trunks, a river below',
  SENDERO_RIO: 'a muddy footpath that climbs through the rainforest along the bank of a wide green river in the Talamanca mountains of Costa Rica: giant trees with buttress roots, hanging vines, ferns and heliconias, round river stones, the forest closing in on both sides of the path',
  RIO_ARRIBA_PATIO: 'the bare-earth yard of a small community in a rainforest clearing in the Talamanca mountains of Costa Rica: small wooden houses with palm-thatch and zinc roofs, a few loose hens, banana plants, cacao trees with yellow and red pods growing from their trunks, tall rainforest all around',
  RIO_ARRIBA_SECADERO: 'a cacao drying yard in a rainforest clearing in the Talamanca mountains of Costa Rica: long low wooden trays on legs, full of brown cacao seeds drying in the sun, bare earth underfoot, a wooden house with a palm-thatch roof behind, cacao trees with yellow and red pods growing from their trunks, tall rainforest all around',
  RIO_ARRIBA_COCINA: 'an open-sided kitchen under a palm-thatch roof held up by wooden posts, in a rainforest clearing in the Talamanca mountains of Costa Rica: a raised clay hearth with a wood fire and a round clay griddle, hanging baskets and gourd bowls, a bare earth floor, cacao trees and green forest visible all around',
  // La pulpería del pueblo, por dentro (n.º 10). Sin latas, sin rótulos y sin pulpero: lo que haga falta se nombra en la acción.
  PULPERIA: 'inside the small wooden general store of a tiny Caribbean village in Costa Rica: plank walls painted pale green, wooden shelves crowded with bottles, paper packets, bars of soap and candles, sacks of rice and beans on the plank floor, one long worn wooden counter with an old brass scale, coils of rope hanging from the rafters, an open doorway that looks out on the sand street',
  // El sendero del río después del temporal (n.º 10): el mismo de SENDERO_RIO, con barro y el río crecido y café.
  SENDERO_RIO_BARRO: 'a muddy footpath that climbs through the rainforest along the bank of a wide river in the Talamanca mountains of Costa Rica, after a week of heavy rain: the river runs high and coffee-brown, the path is slippery red-brown mud with puddles, giant trees with buttress roots, hanging vines, dripping ferns and heliconias, the forest closing in on both sides of the path',
};

// La pose del retrato canónico, cuando «de pie, mirando al lector» no basta para que se vea lo que lo distingue.
// Cinco lleva la mancha en el costado IZQUIERDO: para que se vea, tiene que estar de lado, mirando a la izquierda.
export const POSES_CANONICAS = {
  CINCO: 'Side view in left-facing profile: his snout points toward the LEFT edge of the picture and his curly tail is at the RIGHT edge of the picture. He stands on his four legs with a happy smile, and the round brown spot is clearly visible in the middle of the flank turned toward the viewer.',
};

// La variante de semilla que se escogió como retrato oficial de cada personaje (0 si no se indica).
// Para probar otra tirada: «ilustrar ID --variante 1»; si gusta más, se anota aquí.
export const VARIANTE_CANONICA = {};

// Retoques: detalles que el modelo no logra solo con la descripción (casi siempre, asimetrías).
// Después de pintar el retrato, se le pide al modelo que edite ESA imagen con esta instrucción.
// variante es la tirada de semilla con la que el retoque salió bien.
export const RETOQUES = {
  PATACON: {
    variante: 0,
    instruccion: 'Keep this watercolor illustration exactly as it is: same dog, same pose, same colors, same background, same paper texture. Change only one detail: the ear on the right side of the picture is folded over and flops forward and down, while the ear on the left side stays pointing straight up. And the tail curls upward into a tight hook shape like a question mark.',
  },
  CINCO: {
    variante: 11,
    instruccion: 'Keep this watercolor illustration: the same pink piglet, same pose, same round brown coin spot on his side, same curly tail, same colors, same background and paper texture. Change his ears: one ear is a floppy ear that bends in the middle and hangs down with its tip pointing to the ground, like a folded puppy ear; the other ear stands straight up. The two ears must look clearly different.',
  },  // El grupo (arte/ilustraciones/las-chispas.png): con cinco referencias, el modelo aclara la piel de Namú y de Ruby.
  // Ojo al escribir un retoque de grupo: lo que se nombra se contagia al vecino («freckles» le puso pecas a Namú).
  GRUPO: {
    variante: 2,
    ladoReferencia: 960,
    instruccion: 'Keep this watercolor illustration exactly as it is: the same five characters in the same places and poses, the same faces, hair, clothes and accessories, the same dog and piglet, the same boat, beach, jungle, sky and paper texture. Change only the skin tone of two children. The boy on the left with the straight black hair gets smooth, even, warm cinnamon-brown skin on his face, arms and legs. The girl standing on the right with two afro puffs and the turquoise t-shirt gets warm dark brown skin on her face, neck, arms and legs, a little darker than now. The girl in the middle with the ponytail and the striped shirt stays exactly as she is, with her light skin. Nothing else changes.',
  },
};

// Lo que nunca cambia en un personaje, dicho de corrido. Coincide con las «fichas visuales fijas» de personajes.md.
export const RETRATOS = {
  ISA: 'Isa, a 12-year-old French-Costa Rican girl: long wavy chestnut hair tied back in ONE single messy high ponytail (one ponytail, not buns), loose strands around her face, freckles across her nose, honey-colored eyes, a bright curious smile; a collarless blue-and-white striped Breton sailor t-shirt with no buttons, yellow shorts, red rubber boots, a patched cloth backpack',
  CINCO: 'Cinco, a small round pink piglet whose only marking is one perfectly round coffee-brown spot the size of a large coin in the middle of his left flank; his head, face, ears and legs are all the same plain pink; one ear standing up and the other ear folded forward and drooping, a springy curly tail; cheerful and a little greedy',
  RUBY: 'Ruby, a 12-year-old Afro-Caribbean girl from Limón, Costa Rica: dark brown skin, hair in two afro puffs tied with colorful elastic bands, a yellow pencil tucked behind her ear, a clever sideways smile; turquoise t-shirt, denim shorts, sandals, a small seashell necklace, a spiral notebook in her hand',
  NAMU: 'Namú, an 11-year-old Bribri indigenous boy from Talamanca, Costa Rica: cinnamon-brown skin, straight black hair down to his shoulders, a calm observant expression; jungle-green t-shirt, brown shorts, black rubber boots, a woven crossbody bag with a small carved gourd bowl hanging from it',
  PATACON: 'Patacón, a small-to-medium short-haired mixed-breed village dog with smooth golden-toasted fur, a white patch on his chest, one pointed ear standing straight up and the other ear folded over, a thin tail curled upward like a question mark, and no collar',
  YANN: 'Yann, a Breton baker in his early forties: fair skin, grey-blue eyes, short tousled light-brown hair, a short beard and moustache; white t-shirt, grey-blue trousers, a cream apron dusted with flour, holding a baguette',
  ELENA: 'Elena, a Costa Rican nature guide, a grown woman of about forty-two with fine smile lines by her eyes: warm light-brown olive skin, dark chestnut hair in a low ponytail, a khaki canvas sun hat, a khaki short-sleeved guide shirt with pockets, olive shorts, dark green rubber boots, binoculars around her neck',
  MISS_HAZEL: 'Miss Hazel, an elderly Afro-Caribbean grandmother from Limón, Costa Rica: dark brown skin, grey hair under a yellow head wrap with red dots tied in a bow, a warm round figure; green dress with small white flowers, a long white apron, sandals, a basket of sweet bread on her arm',
  DON_SABINO: 'Don Sabino, an elderly Bribri indigenous cacao farmer from Talamanca, Costa Rica: warm cinnamon-brown skin on his face, neck and hands, deeply weathered by the sun; white hair and eyebrows, an old wavy-brimmed straw hat, a cream long-sleeved shirt, brown trousers, black rubber boots, large hands holding a ripe yellow cacao pod',
  DON_CHEPE: 'Don Chepe, a stout older Costa Rican farmer: tanned skin, grey hair and a thick grey moustache, a pale canvas hat, a sky-blue long-sleeved shirt, brown trousers, black rubber boots, hands on his hips and a sly smile',
  TIO_GASTON: 'Tío Gastón, a cheerful French uncle in his mid-forties: fair skin, a chestnut handlebar moustache, a white Panama hat with a black band, a white linen suit, a pale blue shirt, a red pocket handkerchief, brown shoes, arms open wide',
  DONA_NATI: 'Doña Nati, an elderly Bribri indigenous grandmother from Talamanca, Costa Rica: warm cinnamon-brown skin on her face, neck, arms and hands; grey hair parted in the middle with one long braid over her shoulder, a red blouse, a long blue skirt, a cream apron, sandals, holding a carved gourd cup of hot chocolate',
  TIO_WINSTON: 'Tío Winston, an Afro-Caribbean boatman in his mid-fifties: dark brown skin, short grey hair, a faded sky-blue cap, broad shoulders and strong rower\'s arms, a white sleeveless shirt, dark blue shorts, sandals, holding one single wooden oar upright beside him',
  MARITZA: 'Maritza, a Costa Rican guesthouse owner, a grown woman of about forty with fine smile lines: warm light-brown skin, dark chestnut hair in a high bun, a pink t-shirt, blue trousers, a teal apron with a ring of keys, white sneakers, hands on her hips',
  DON_TONO: 'Don Toño, a stout elderly shaved-ice vendor: light-brown skin, white hair and a white moustache, a straw hat with a blue band, an orange short-sleeved shirt, long grey trousers, brown shoes, a damp white apron, holding a red shaved-ice cone',
  LUCHO: 'Lucho, a 12-year-old Costa Rican boy: brown skin, short black hair, a red cap worn backwards, a blue t-shirt, black shorts, black sneakers, a classic black-and-white soccer ball held under his arm and a cocky grin',
};

const SIN = 'No text, no lettering, no watermark, no border.';

// Prompt de un personaje solo. accion: frase en inglés ('waving hello', 'thinking, hand on chin'…).
export function promptPersonaje(id, estilo = 'acuarela', accion = '') {
  const e = ESTILOS[estilo];
  if (!e) throw new Error(`Estilo desconocido: ${estilo}. Hay: ${Object.keys(ESTILOS).join(', ')}`);
  if (!RETRATOS[id]) throw new Error(`No hay retrato para ${id}.`);
  const animal = id === 'CINCO' || id === 'PATACON';
  return [
    e.prompt,
    `Full-body illustration of ${RETRATOS[id]}.${accion ? ` ${accion[0].toUpperCase()}${accion.slice(1)}.` : ''}`,
    animal ? 'Natural animal anatomy, drawn with affection and personality.' : 'Natural storybook proportions (not chibi, not a 3D toy), an expressive face, a relaxed living pose.',
    e.paleta,
    e.fondo,
    SIN,
  ].join('\n');
}

// Prompt de Las Chispas juntas, en la boca de la quebrada.
export function promptGrupo(estilo = 'acuarela') {
  const e = ESTILOS[estilo];
  if (!e) throw new Error(`Estilo desconocido: ${estilo}.`);
  return [
    e.prompt,
    'Wide illustration of three friends and two animals on a small Caribbean beach in Costa Rica at sunset, at the mouth of a creek: jungle with glowing fireflies on the left, the sea sparkling with the last light on the right, an old turquoise fishing boat stranded on the sand under a sea-almond tree.',
    `From left to right: ${RETRATOS.NAMU}; ${RETRATOS.PATACON}; ${RETRATOS.ISA}, arms raised with a sudden idea; ${RETRATOS.CINCO}; ${RETRATOS.RUBY}.`,
    'Natural storybook proportions, each child clearly distinct, warm friendship.',
    e.paleta,
    SIN,
  ].join('\n');
}

// ---------- SDXL local con el LoRA StoryBookRedmond-V2 -------------------------
// artificialguybr/StoryBookRedmond-V2 es un LoRA de Stable Diffusion XL 1.0 (170 MB). Se activa con las
// palabras «KidsRedmAF, Kids Book» y admite las etiquetas detailed, minimalist, colorful, black and white.
// SDXL solo lee unas 77 palabras-pieza por prompt: por eso estos retratos son cortos, tipo lista.
export const LORA_STORYBOOK = {
  repo: 'artificialguybr/StoryBookRedmond-V2',
  archivo: 'StorybookRedmondV2-KidsBook-KidsRedmAF.safetensors',
  base: 'stabilityai/stable-diffusion-xl-base-1.0',
  disparador: 'KidsRedmAF, Kids Book',
  etiquetas: ['detailed', 'minimalist', 'colorful', 'black and white'],
};

export const RETRATOS_CORTOS = {
  ISA: '12 year old girl, wavy chestnut hair in a messy high ponytail, freckles, blue and white striped sailor shirt, yellow shorts, red rubber boots, cloth backpack',
  CINCO: 'small round pink piglet with one round brown spot on its side, one folded ear, curly tail',
  RUBY: '12 year old black girl, two afro puffs with colorful hair ties, pencil behind her ear, turquoise t-shirt, denim shorts, sandals, seashell necklace, holding a notebook',
  NAMU: '11 year old indigenous boy, brown skin, straight black shoulder-length hair, green t-shirt, brown shorts, black rubber boots, woven crossbody bag',
  PATACON: 'small golden-brown mixed-breed dog, white chest patch, one ear up and one ear folded, curled tail, no collar',
  YANN: 'baker man in his forties, short light-brown hair, short beard, white t-shirt, cream apron dusted with flour, holding a baguette',
  ELENA: 'woman nature guide in her forties, dark ponytail, khaki sun hat, khaki shirt, olive shorts, green rubber boots, binoculars',
  MISS_HAZEL: 'elderly black grandmother, yellow head wrap with red dots, green dress with white flowers, white apron, basket of bread',
  DON_SABINO: 'elderly indigenous farmer, white hair, old straw hat, cream shirt, brown trousers, black rubber boots, holding a yellow cacao pod',
  DON_CHEPE: 'stout old farmer, grey moustache, pale canvas hat, sky-blue shirt, brown trousers, black rubber boots, hands on hips',
  TIO_GASTON: 'cheerful man in his forties, handlebar moustache, white panama hat, white linen suit, red pocket handkerchief, arms open wide',
  DONA_NATI: 'elderly indigenous grandmother, grey hair in one long braid, red blouse, long blue skirt, cream apron, holding a gourd cup',
  TIO_WINSTON: 'black boatman in his fifties, grey hair, faded blue cap, strong arms, white sleeveless shirt, blue shorts, holding a wooden oar',
  MARITZA: 'woman in her forties, dark hair in a high bun, pink t-shirt, teal apron with keys, blue trousers, white sneakers',
  DON_TONO: 'stout elderly man, white moustache, straw hat with blue band, orange shirt, white apron, holding a red shaved-ice cone',
  LUCHO: '12 year old boy, brown skin, short black hair, red cap worn backwards, blue t-shirt, black shorts, holding a football',
};

export const NEGATIVO_SDXL = '3d render, cgi, plastic, photo, realistic, text, letters, watermark, signature, frame, extra limbs, extra fingers, deformed hands, blurry';

// Prompt corto para SDXL + LoRA. etiqueta: una de LORA_STORYBOOK.etiquetas.
export function promptSDXL(id, accion = '', etiqueta = 'colorful') {
  if (!RETRATOS_CORTOS[id]) throw new Error(`No hay retrato corto para ${id}.`);
  const partes = [LORA_STORYBOOK.disparador, etiqueta, RETRATOS_CORTOS[id], accion, 'full body', "watercolor children's book illustration, colored pencil texture, soft luminous colors, tropical leaves, white paper background"];
  return { prompt: partes.filter(Boolean).join(', '), negativo: NEGATIVO_SDXL };
}

// Cómo usar un render 3D del taller como referencia de identidad, sin que el modelo copie su acabado.
export const NOTA_REFERENCIA = 'Use the attached 3D render ONLY as a reference for the character\'s identity: outfit, colors, hairstyle, accessories and skin tone. Do NOT copy its rendering style, its chibi proportions or its plastic look: redraw the character from scratch in the illustration style described.';
