// Grade 1 versions of the missions' second challenges (and the first challenge of
// the map, planting and sorting missions, which had none). After a wrong answer
// the mission page shows one of these with new numbers and Átomo's hint; "new
// numbers" uses them too. Each one re-creates its mission question AND the picture
// the child works on, so the picture always shows the marked answer.
// Story and rules: .agents/skills/grade-1-lesson-authoring/SKILL.md.
// Plugged into generators.ts (MAKERS, GRADE_ONE_MISSION_SKILLS).

import type { LocalizedText } from '../core/types';
import type { Draft, PracticeSceneRow } from './generators';

interface Rng { nextInt(min: number, max: number): number; pick<T>(items: readonly T[]): T }

const both = (es: string, en: string): LocalizedText => ({ 'es-AR': es, 'en-US': en });
const same = (value: string | number): LocalizedText => both(String(value), String(value));
const repeat = (count: number, item: string) => Array.from({ length: count }, () => item);
const row = (es: string, en: string, items: (string | LocalizedText)[]): PracticeSceneRow => ({ label: both(es, en), items });
const cap = (text: LocalizedText) => both(text['es-AR'][0].toUpperCase() + text['es-AR'].slice(1), text['en-US'][0].toUpperCase() + text['en-US'].slice(1));
const plural = (n: number, es: [string, string], en: [string, string]) => both(`${n} ${n === 1 ? es[0] : es[1]}`, `${n} ${n === 1 ? en[0] : en[1]}`);

function shuffled<T>(rng: Rng, items: readonly T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = rng.nextInt(0, i);
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

const TOYS = [
  { emoji: '🚗', es: 'el autito', en: 'the toy car' },
  { emoji: '🧸', es: 'el osito', en: 'the teddy bear' },
  { emoji: '⚽', es: 'la pelota', en: 'the ball' },
  { emoji: '🤖', es: 'el robot', en: 'the robot' },
  { emoji: '⛵', es: 'el barquito', en: 'the little boat' },
];
const FRIENDS = ['Ana', 'Leo', 'Sol', 'Paz', 'Teo'];
const ORDINAL = [both('primer', 'first'), both('segundo', 'second'), both('tercer', 'third'), both('cuarto', 'fourth'), both('quinto', 'fifth')];
const PICNIC = [
  { emoji: '📖', es: 'el libro', en: 'the book' },
  { emoji: '🥤', es: 'el vaso', en: 'the cup' },
  { emoji: '⚽', es: 'la pelota', en: 'the ball' },
  { emoji: '🍎', es: 'la manzana', en: 'the apple' },
  { emoji: '🧢', es: 'el gorro', en: 'the hat' },
];
const WEEK = [
  { long: both('lunes', 'Monday'), short: both('Lun', 'Mon') },
  { long: both('martes', 'Tuesday'), short: both('Mar', 'Tue') },
  { long: both('miércoles', 'Wednesday'), short: both('Mié', 'Wed') },
  { long: both('jueves', 'Thursday'), short: both('Jue', 'Thu') },
  { long: both('viernes', 'Friday'), short: both('Vie', 'Fri') },
  { long: both('sábado', 'Saturday'), short: both('Sáb', 'Sat') },
  { long: both('domingo', 'Sunday'), short: both('Dom', 'Sun') },
];
/** Three-step routines whose order matters (planting card, and others for practice). */
const ROUTINES = [
  { name: both('plantar', 'planting'), steps: [both('Hacer el hueco', 'Make the hole'), both('Poner la semilla', 'Put in the seed'), both('Tapar', 'Cover')] },
  { name: both('lavarse las manos', 'washing hands'), steps: [both('Mojar las manos', 'Wet your hands'), both('Poner jabón', 'Put on soap'), both('Secar', 'Dry')] },
  { name: both('regar la planta', 'watering the plant'), steps: [both('Llenar la regadera', 'Fill the watering can'), both('Regar', 'Water'), both('Guardar la regadera', 'Put the can away')] },
  { name: both('preparar la merienda', 'making a snack'), steps: [both('Lavar la fruta', 'Wash the fruit'), both('Cortar la fruta', 'Cut the fruit'), both('Comer', 'Eat')] },
];
const ORDER_WORDS = [both('Primero', 'First'), both('Después', 'Next'), both('Al final', 'Finally')];
const DIE = ['⚀', '⚁', '⚂', '⚃', '⚄', '⚅'];
/** Clock faces for 1 o'clock … 12 o'clock. */
const CLOCK = ['🕐', '🕑', '🕒', '🕓', '🕔', '🕕', '🕖', '🕗', '🕘', '🕙', '🕚', '🕛'];
const PAIRS_BY_WEIGHT = [
  { heavy: { es: 'la sandía', en: 'the watermelon', emoji: '🍉' }, light: { es: 'la manzana', en: 'the apple', emoji: '🍎' } },
  { heavy: { es: 'el libro', en: 'the book', emoji: '📖' }, light: { es: 'el lápiz', en: 'the pencil', emoji: '✏️' } },
  { heavy: { es: 'la pelota', en: 'the ball', emoji: '⚽' }, light: { es: 'el globo', en: 'the balloon', emoji: '🎈' } },
  { heavy: { es: 'la mochila', en: 'the backpack', emoji: '🎒' }, light: { es: 'la hoja', en: 'the leaf', emoji: '🍃' } },
];
const DAY_EVENTS = [
  { hour: 8, es: 'Desayunar', en: 'Have breakfast' },
  { hour: 12, es: 'Almorzar', en: 'Have lunch' },
  { hour: 5, es: 'Merendar', en: 'Have a snack' },
  { hour: 9, es: 'Ir a dormir', en: 'Go to bed' },
];
const WORDS_ES = ['cero', 'uno', 'dos', 'tres', 'cuatro', 'cinco', 'seis', 'siete', 'ocho', 'nueve', 'diez', 'once', 'doce', 'trece', 'catorce', 'quince', 'dieciséis', 'diecisiete', 'dieciocho', 'diecinueve', 'veinte'];
const WORDS_EN = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen', 'twenty'];
/** Coins of the toy kiosk, biggest first, as written on them. */
const coinList = (fives: number, twos: number, ones: number) => [...repeat(fives, '$5'), ...repeat(twos, '$2'), ...repeat(ones, '$1')];
const coinWords = (coins: string[]) => {
  const last = coins[coins.length - 1];
  const head = coins.slice(0, -1).join(', ');
  return both(coins.length > 1 ? `${head} y ${last}` : last, coins.length > 1 ? `${head}, and ${last}` : last);
};

/** 3 × 3 map, top row first. The house is always bottom left (cell 6). */
function mapCells(goal: number, goalEmoji: string): string[] {
  return Array.from({ length: 9 }, (_, cell) => (cell === 6 ? '🏠' : cell === goal ? goalEmoji : '□'));
}
const route = (right: number, up: number) => both(`${right} a la derecha y ${up} arriba`, `${right} right and ${up} up`);
const routeUpFirst = (right: number, up: number) => both(`${up} arriba y ${right} a la derecha`, `${up} up and ${right} right`);

export type GradeOneSkillId =
  | 'g1-recount' | 'g1-fill-pocket' | 'g1-spread-same'
  | 'g1-numeral-means' | 'g1-sheets-and-loose' | 'g1-full-tens'
  | 'g1-enough-hats' | 'g1-page-before' | 'g1-middle-card'
  | 'g1-line-change' | 'g1-ordinal-means'
  | 'g1-which-sign' | 'g1-count-from-other' | 'g1-count-hops'
  | 'g1-minus-parts' | 'g1-unpaired' | 'g1-check-difference'
  | 'g1-other-basket' | 'g1-swap-ten' | 'g1-left-outside'
  | 'g1-repeating-group' | 'g1-name-rule' | 'g1-follow-rule'
  | 'g1-left-of' | 'g1-route' | 'g1-route-other'
  | 'g1-turned-shape' | 'g1-solid-not-flat' | 'g1-moved-ribbon' | 'g1-gaps'
  | 'g1-step-before' | 'g1-order-word' | 'g1-day-changes'
  | 'g1-sort-box' | 'g1-sort-size' | 'g1-votes-count'
  | 'g1-answer-means' | 'g1-who-is-right'
  // Missions added for skills the first edition missed.
  | 'g1-die-glance' | 'g1-two-dice' | 'g1-dictation' | 'g1-teen-written'
  | 'g1-double' | 'g1-near-double' | 'g1-coins-total' | 'g1-exact-coins'
  | 'g1-five-frame' | 'g1-show-on-frame'
  // Missions added after the CABA check (docs/grade-1-caba-alignment.md).
  | 'g1-equal-groups' | 'g1-share' | 'g1-heavier' | 'g1-balance-bricks' | 'g1-clock-hour' | 'g1-hour-order';

export const G1_MAKERS_MORE: Record<GradeOneSkillId, (rng: Rng) => Draft> = {
  // ---------- Place 1: getting ready ----------

  // "{name} counted the ball twice and said six. How many toys are there really?"
  'g1-recount': (rng) => {
    const count = rng.nextInt(3, 5);
    const toys = TOYS.slice(0, count);
    const twice = rng.pick(toys);
    return {
      prompt: both(`{name} contó ${twice.es} dos veces y dijo «${count + 1}». ¿Cuántos juguetes hay de verdad?`, `{name} counted ${twice.en} twice and said “${count + 1}.” How many toys are there really?`),
      correct: same(count), wrong: [], typed: true,
      hint: both('Tocá cada juguete una sola vez. Mirá que todos tengan su ✓.', 'Tap each toy only once. Check that every toy has its ✓.'),
      explanation: both(`Un número por juguete: son ${count}. Contar uno dos veces suma uno de más.`, `One number per toy: there are ${count}. Counting one twice adds one too many.`),
      scene: {
        kind: 'groups', rows: [row('En el estante', 'On the shelf', toys.map((toy) => toy.emoji))],
        intro: both('Volvé a contar y marcá cada juguete una vez.', 'Count again and mark each toy once.'),
        reward: both(`Cada juguete tiene su ✓. La lista dice ${count}.`, `Every toy has its ✓. The list says ${count}.`),
      },
    };
  },

  // "{name} puts the sand toys in, counting 1, 2, 3. How many are in the pocket?"
  'g1-fill-pocket': (rng) => {
    const count = rng.nextInt(2, 6);
    const sand = ['🐚', '⭐', '🦀'];
    const pile = Array.from({ length: count + rng.nextInt(2, 3) }, (_, i) => sand[i % sand.length]);
    return {
      prompt: both(`En el bolsillo entran ${count} juguetes. Guardá ${count}.`, `The pocket holds ${count} toys. Put in ${count}.`),
      correct: same(count), wrong: [], typed: true,
      build: { pile, from: both('Juguetes de arena', 'Sand toys'), to: both('Bolsillo', 'Pocket') },
      hint: both(`Tocá un juguete por vez y contá en voz alta. Pará cuando digas ${count}.`, `Tap one toy at a time and count aloud. Stop when you say ${count}.`),
      explanation: both(`El último número que decimos es el total: ${count}.`, `The last number we say is the total: ${count}.`),
      scene: {
        // The pile and the pocket are the picture ("build N").
        kind: 'groups', rows: [],
        intro: both(`Otro bolsillo: entran ${count}. Tocá un juguete por vez para guardarlo.`, `Another pocket: it holds ${count}. Tap one toy at a time to put it in.`),
        reward: both(`La etiqueta del bolsillo dice ${count}.`, `The pocket label says ${count}.`),
      },
    };
  },

  // "We spread the molds out. What happened to how many there are?"
  'g1-spread-same': (rng) => {
    const count = rng.nextInt(3, 8);
    return {
      prompt: both(`Separamos los ${count} moldes. ¿Qué pasó con la cantidad?`, `We spread out the ${count} molds. What happened to the number of molds?`),
      correct: both(`Sigue igual: ${count}`, `It stays the same: ${count}`),
      wrong: [both('Hay más: la fila es más larga', 'There are more: the row is longer'), both('Hay menos: quedaron huecos', 'There are fewer: there are gaps')],
      hint: both('¿Llegó algún molde nuevo? ¿Se fue alguno?', 'Did a new mold arrive? Did one leave?'),
      explanation: both('La cantidad cambia al agregar o quitar, no al separar.', 'The number changes when we add or take away, not when we spread out.'),
      scene: {
        kind: 'groups', rows: [row('Moldes juntos', 'Molds together', repeat(count, '⭐'))],
        after: [row('Moldes separados', 'Molds spread out', repeat(count, '⭐'))], spread: true,
        intro: both('Tocá «Separar» y contá los moldes otra vez.', 'Tap “Spread out” and count the molds again.'),
        reward: both(`Los ${count} moldes van a la bolsa.`, `The ${count} molds go in the bag.`),
      },
    };
  },

  // "The box says 6. What does that 6 tell us?"
  'g1-numeral-means': (rng) => {
    const count = rng.nextInt(3, 9);
    return {
      prompt: both(`La caja dice ${count}. ¿Qué nos dice ese ${count}?`, `The box says ${count}. What does that ${count} tell us?`),
      correct: both('Cuántos crayones hay en la caja', 'How many crayons are in the box'),
      wrong: [both(`Que hay que agregar ${count} crayones`, `That we must add ${count} crayons`), both('Qué lugar tiene el último crayón', 'Which place the last crayon is in')],
      hint: both(`Contá los crayones de la caja. ¿Coinciden con el ${count}?`, `Count the crayons in the box. Do they match the ${count}?`),
      explanation: both('La cifra dice el total; no es un crayón más.', 'The numeral tells the total; it is not one more crayon.'),
      scene: {
        kind: 'groups', rows: [row('Caja', 'Box', repeat(count, '🖍️')), row('Etiqueta', 'Label', [String(count)])],
        intro: both('Otra caja ya tiene su etiqueta.', 'Another box already has its label.'),
        reward: both('Las cajas tienen etiqueta. ¡Nada se pierde!', 'The boxes are labeled. Nothing gets lost!'),
      },
    };
  },

  // "Ana's gift needs 14 stickers. There is a sheet of ten. How many loose ones are missing?"
  'g1-sheets-and-loose': (rng) => {
    const friend = rng.pick(FRIENDS);
    if (rng.nextInt(0, 2) === 0) {
      return {
        prompt: both(`Para ${friend} hay dos hojas completas de diez. ¿Cuántas figuritas son?`, `For ${friend} there are two full sheets of ten. How many stickers is that?`),
        correct: same(20), wrong: [], typed: true,
        hint: both('Contá las hojas de diez en diez: diez, veinte.', 'Count the sheets by tens: ten, twenty.'),
        explanation: both('10 + 10 = 20: cada hoja tiene diez figuritas.', '10 + 10 = 20: each sheet has ten stickers.'),
        scene: {
          kind: 'tens', rows: [row('Hojas', 'Sheets', ['10', '10']), row('Sueltas: ninguna', 'Loose: none', [])],
          intro: both(`El regalo de ${friend}: dos hojas completas.`, `${friend}’s gift: two full sheets.`),
          reward: both(`El regalo de ${friend} dice 20.`, `${friend}’s gift says 20.`),
        },
      };
    }
    const loose = rng.nextInt(1, 9);
    return {
      prompt: both(`El regalo de ${friend} necesita ${10 + loose} figuritas. Ya está la hoja de diez. ¿Cuántas sueltas faltan?`, `${friend}’s gift needs ${10 + loose} stickers. The sheet of ten is there. How many loose ones are missing?`),
      correct: same(loose), wrong: [], typed: true,
      hint: both(`Decí «diez» por la hoja y seguí contando hasta ${10 + loose}.`, `Say “ten” for the sheet and count on to ${10 + loose}.`),
      explanation: both(`${10 + loose} = 10 + ${loose}: diez y ${loose}.`, `${10 + loose} = 10 + ${loose}: ten and ${loose}.`),
      scene: {
        kind: 'tens', rows: [row('Hoja', 'Sheet', ['10']), row('Sueltas', 'Loose', repeat(loose, '□'))],
        after: [row('Hoja', 'Sheet', ['10']), row('Sueltas', 'Loose', repeat(loose, '★'))],
        intro: both(`Armamos el regalo de ${friend}.`, `We put together ${friend}’s gift.`),
        reward: both(`Con ${loose} sueltas, el regalo de ${friend} dice ${10 + loose}.`, `With ${loose} loose ones, ${friend}’s gift says ${10 + loose}.`),
      },
    };
  },

  // "The box has 4 sheets and no loose ones. Which number goes on the label?"
  'g1-full-tens': (rng) => {
    const tens = rng.nextInt(2, 9);
    return {
      prompt: both(`Otra caja tiene ${tens} hojas de diez y ninguna suelta. ¿Qué número va en la etiqueta?`, `Another box has ${tens} sheets of ten and no loose ones. Which number goes on the label?`),
      correct: same(tens * 10), wrong: [], typed: true,
      hint: both('Contá las hojas de diez en diez. ¿Hay figuritas sueltas?', 'Count the sheets by tens. Are there any loose stickers?'),
      explanation: both(`De diez en diez: ${Array.from({ length: tens }, (_, i) => (i + 1) * 10).join(', ')}. Sin sueltas, termina en 0.`, `By tens: ${Array.from({ length: tens }, (_, i) => (i + 1) * 10).join(', ')}. With none loose, it ends in 0.`),
      scene: {
        kind: 'tens', rows: [row('Hojas', 'Sheets', repeat(tens, '10')), row('Sueltas: ninguna', 'Loose: none', [])],
        intro: both('La otra caja tiene solo hojas completas.', 'The other box has only full sheets.'),
        reward: both(`{name} cierra la caja de ${tens * 10} figuritas.`, `{name} closes the box of ${tens * 10} stickers.`),
      },
    };
  },

  // "There are 5 hats and 6 friends. Are there enough hats?"
  'g1-enough-hats': (rng) => {
    const friends = rng.nextInt(3, 7);
    const hats = friends + rng.pick([-2, -1, 0, 0, 1, 2]);
    const diff = Math.abs(hats - friends);
    const exact = both('Sí, y no sobra ninguno', 'Yes, with none left over');
    const over = (n: number) => both(`Sí, y ${n === 1 ? 'sobra 1' : `sobran ${n}`}`, `Yes, with ${n} left over`);
    const short = (n: number) => both(`No, ${n === 1 ? 'falta 1' : `faltan ${n}`}`, `No, ${n} ${n === 1 ? 'is' : 'are'} missing`);
    const correct = hats === friends ? exact : hats > friends ? over(diff) : short(diff);
    const wrong = hats === friends ? [over(1), short(1)] : hats > friends ? [exact, short(diff)] : [exact, over(diff)];
    return {
      prompt: both(`Hay ${hats} gorros y ${friends} amigos. ¿Alcanzan los gorros?`, `There are ${hats} hats and ${friends} friends. Are there enough hats?`),
      correct, wrong,
      hint: both('Tocá un gorro y un amigo a la vez. ¿Sobra alguno?', 'Tap one hat and one friend at a time. Is any left over?'),
      explanation: hats === friends
        ? both('Cada amigo tiene un gorro y no sobra ninguno: hay la misma cantidad.', 'Each friend has a hat and none are left: the amounts are equal.')
        : hats > friends
          ? both(`Al emparejar sobran ${diff} gorros.`, `Pairing leaves ${diff} hats over.`)
          : both(`Al emparejar quedan ${diff} amigos sin gorro.`, `Pairing leaves ${diff} friends without a hat.`),
      scene: {
        kind: 'groups', rows: [row('Gorros', 'Hats', repeat(hats, '🧢')), row('Amigos', 'Friends', repeat(friends, '🙂'))],
        intro: both('Para el sol, un gorro para cada amigo.', 'For the sun, one hat for each friend.'),
        reward: hats >= friends
          ? both('Todos tienen gorro. ¡Listos para la plaza!', 'Everyone has a hat. Ready for the park!')
          : both(`{name} busca ${diff} ${diff === 1 ? 'gorro' : 'gorros'} más.`, `{name} fetches ${diff} more ${diff === 1 ? 'hat' : 'hats'}.`),
      },
    };
  },

  // "Ana's number is on the page before 7. Which page?"
  'g1-page-before': (rng) => {
    const page = rng.nextInt(3, 19);
    const friend = rng.pick(FRIENDS);
    return {
      prompt: both(`El teléfono de ${friend} está en la página anterior a la ${page}. ¿Qué página es?`, `${friend}’s number is on the page before ${page}. Which page is it?`),
      correct: same(page - 1), wrong: [], typed: true,
      hint: both(`Empezá en la ${page}. Tocá «Volver una página».`, `Start on ${page}. Tap “Turn back one page.”`),
      explanation: both(`${page - 1} + 1 = ${page}: la ${page - 1} va justo antes.`, `${page - 1} + 1 = ${page}: page ${page - 1} comes right before.`),
      scene: {
        kind: 'track', rows: [row('Páginas', 'Pages', [page - 2, page - 1, page, page + 1].map(String))],
        track: { start: 2, target: 1, direction: -1, unit: 'page' },
        intro: both(`Ahora buscá a ${friend}: una página antes de la ${page}.`, `Now find ${friend}: one page before ${page}.`),
        reward: both(`{name} pone una marca en la página ${page - 1}.`, `{name} puts a tab on page ${page - 1}.`),
      },
    };
  },

  // "Cards 9, 4, 7 arrive. In order, which number is in the middle?"
  'g1-middle-card': (rng) => {
    const pool = shuffled(rng, Array.from({ length: 19 }, (_, i) => i + 1)).slice(0, 3);
    const sorted = [...pool].sort((a, b) => a - b);
    const mixed = sorted[1] === pool[1] ? [pool[1], pool[0], pool[2]] : pool;
    return {
      prompt: both(`Llegan las tarjetas ${mixed.join(', ')}. Ordenadas de menor a mayor, ¿qué número queda en el medio?`, `Cards ${mixed.join(', ')} arrive. In order from smallest to largest, which number is in the middle?`),
      correct: same(sorted[1]), wrong: [], typed: true,
      hint: both('Buscá primero el más chico y después el más grande.', 'First find the smallest, then the largest.'),
      explanation: both(`En orden: ${sorted.join(', ')}. En el medio está el ${sorted[1]}.`, `In order: ${sorted.join(', ')}. ${sorted[1]} is in the middle.`),
      scene: {
        kind: 'cards', rows: [row('Tarjetas', 'Cards', mixed.map(String))], after: [row('En orden', 'In order', sorted.map(String))],
        intro: both('Llegan tres tarjetas más para llamar.', 'Three more cards arrive for calling.'),
        reward: both(`{name} llama en orden: ${sorted.join(', ')}.`, `{name} calls in order: ${sorted.join(', ')}.`),
      },
    };
  },

  // ---------- Place 2: with the friends ----------

  // "Sol and Leo swap places / Teo arrives / Paz leaves. How many friends now?"
  'g1-line-change': (rng) => {
    const count = rng.nextInt(3, 5);
    const line = FRIENDS.slice(0, count);
    const kind = rng.nextInt(0, 2);
    const [a, b] = [line[0], line[1]];
    const after = kind === 0 ? [b, a, ...line.slice(2)] : kind === 1 ? [...line, count < 5 ? FRIENDS[count] : 'Mía'] : line.slice(0, -1);
    const story = kind === 0
      ? both(`${a} y ${b} cambian de lugar.`, `${a} and ${b} swap places.`)
      : kind === 1
        ? both(`Llega ${after[after.length - 1]} y se pone al final.`, `${after[after.length - 1]} arrives and joins the end.`)
        : both(`${line[count - 1]} se va a su casa.`, `${line[count - 1]} goes home.`);
    return {
      prompt: both(`${story['es-AR']} ¿Cuántos amigos hay ahora en la fila?`, `${story['en-US']} How many friends are in the line now?`),
      correct: same(after.length), wrong: [], typed: true,
      hint: both('Tocá «Ver el cambio». ¿Llegó alguien? ¿Se fue alguien?', 'Tap “See the change.” Did anyone arrive? Did anyone leave?'),
      explanation: kind === 0
        ? both(`Cambiar de lugar no agrega ni saca amigos: siguen siendo ${count}.`, `Swapping places adds or removes no one: still ${count}.`)
        : both(`Antes eran ${count}; ${kind === 1 ? 'llegó uno' : 'se fue uno'}: ahora son ${after.length}.`, `There were ${count}; one ${kind === 1 ? 'arrived' : 'left'}: now there are ${after.length}.`),
      scene: {
        kind: 'groups', rows: [row('Antes', 'Before', line)], after: [row('Después', 'After', after)],
        intro: story,
        reward: both(`La abuela compra ${after.length} jugos, uno para cada amigo.`, `Grandma buys ${after.length} juices, one for each friend.`),
      },
    };
  },

  // "What does 'the third friend' mean?"
  'g1-ordinal-means': (rng) => {
    const line = shuffled(rng, FRIENDS);
    // Not the third place: counted from either end it is the same friend.
    const place = rng.pick([2, 4, 5]);
    return {
      prompt: both(`La fila empieza en ${line[0]}. ¿Qué dice «el ${ORDINAL[place - 1]['es-AR']} amigo»?`, `The line starts with ${line[0]}. What does “the ${ORDINAL[place - 1]['en-US']} friend” mean?`),
      correct: both(`Señala solo a ${line[place - 1]}`, `It points only to ${line[place - 1]}`),
      wrong: [both(`Que hay ${place} amigos`, `That there are ${place} friends`), both(`Señala a ${line[5 - place]}`, `It points to ${line[5 - place]}`)],
      hint: both(`Empezá por ${line[0]} y decí los lugares: primero, segundo…`, `Start with ${line[0]} and say the places: first, second…`),
      explanation: both(`${line.slice(0, place).join(', ')}: el ${ORDINAL[place - 1]['es-AR']} lugar es uno solo, ${line[place - 1]}.`, `${line.slice(0, place).join(', ')}: ${ORDINAL[place - 1]['en-US']} place is just one friend, ${line[place - 1]}.`),
      scene: {
        kind: 'groups', rows: [row(`Fila: empieza en ${line[0]} →`, `Line: starts with ${line[0]} →`, line)],
        intro: both(`Contá los lugares desde ${line[0]}, a la izquierda.`, `Count the places from ${line[0]}, on the left.`),
        reward: both(`${line[place - 1]} lleva la bandera del paseo.`, `${line[place - 1]} carries the walk flag.`),
      },
    };
  },

  // ---------- Place 3: playing in the park ----------

  // "There were 5 birds and 2 arrive (or fly away). Which calculation does {name} write?"
  'g1-which-sign': (rng) => {
    const here = rng.nextInt(4, 8);
    const change = rng.nextInt(1, 3);
    const arrive = rng.nextInt(0, 1) === 0;
    const plus = same(`${here} + ${change} = ${here + change}`);
    const minus = same(`${here} − ${change} = ${here - change}`);
    return {
      prompt: arrive
        ? both(`Había ${here} pájaros y ${change === 1 ? 'llega 1' : `llegan ${change}`}. ¿Qué cuenta anota {name}?`, `There were ${here} birds and ${change} ${change === 1 ? 'arrives' : 'arrive'}. Which calculation does {name} write?`)
        : both(`Había ${here} pájaros y ${change === 1 ? 'se va 1' : `se van ${change}`}. ¿Qué cuenta anota {name}?`, `There were ${here} birds and ${change} ${change === 1 ? 'flies' : 'fly'} away. Which calculation does {name} write?`),
      correct: arrive ? plus : minus,
      wrong: [arrive ? minus : plus, same(`${change} + ${change} = ${2 * change}`)],
      hint: both('Mirá los pájaros nuevos. ¿Se suman al grupo o se van?', 'Look at the birds that changed. Do they join the group or fly away?'),
      explanation: arrive
        ? both('Cuando llegan más, la cantidad crece: usamos +.', 'When more arrive, the number grows: we use +.')
        : both('Cuando se van, la cantidad baja: usamos −.', 'When some leave, the number goes down: we use −.'),
      scene: {
        kind: 'groups',
        rows: [row('Antes', 'Before', repeat(here, '🐦')), row(arrive ? 'Llegan' : 'Se van', arrive ? 'Arriving' : 'Flying away', repeat(change, arrive ? '🐦' : '×'))],
        intro: both('{name} anota en la libreta lo que pasa con los pájaros.', '{name} writes down what happens with the birds.'),
        reward: both(`{name} anota ${arrive ? plus['es-AR'] : minus['es-AR']} en la libreta del día.`, `{name} writes ${arrive ? plus['en-US'] : minus['en-US']} in the day’s notebook.`),
      },
    };
  },

  // "Now they count Leo's signs first: 5 and 2 more. How many signs?"
  'g1-count-from-other': (rng) => {
    let first = rng.nextInt(1, 6);
    const second = rng.nextInt(2, 6);
    if (first === second) first = second - 1;
    return {
      prompt: both(`{name} trae ${first} y Leo trae ${second}. Ahora cuentan primero las de Leo: ${second} y ${first} más. ¿Cuántas señales son?`, `{name} brings ${first} and Leo brings ${second}. Now they count Leo’s first: ${second} and ${first} more. How many signs is that?`),
      correct: same(first + second), wrong: [], typed: true,
      hint: both(`Empezá en ${second} y seguí contando ${first} más.`, `Start at ${second} and count on ${first} more.`),
      explanation: both(`${second} + ${first} = ${first} + ${second} = ${first + second}: son las mismas señales en otro orden.`, `${second} + ${first} = ${first} + ${second} = ${first + second}: the same signs in another order.`),
      scene: {
        kind: 'groups', rows: [row('Del bolso', 'From the bag', repeat(first, '🚩')), row('De Leo', 'Leo’s', repeat(second, '🚩'))],
        after: [row('De Leo', 'Leo’s', repeat(second, '🚩')), row('Del bolso', 'From the bag', repeat(first, '🚩'))],
        intro: both('Tocá «Ver el cambio»: las señales cambian de orden.', 'Tap “See the change”: the signs change order.'),
        reward: both(`Siguen siendo ${first + second} señales para la ciudad.`, `Still ${first + second} signs for the town.`),
      },
    };
  },

  // "{name} is on 3. How many hops to reach 7?" — the start is not a hop.
  'g1-count-hops': (rng) => {
    const start = rng.nextInt(1, 90);
    const hops = rng.nextInt(2, 5);
    const end = start + hops;
    return {
      prompt: both(`{name} está en el ${start} de la rayuela. ¿Cuántos saltos tiene que dar para llegar al ${end}?`, `{name} is on ${start} on the hopscotch. How many hops does it take to reach ${end}?`),
      correct: same(hops), wrong: [], typed: true,
      hint: both('Tocá «Avanzar» hasta llegar y contá los toques, no la casilla de salida.', 'Tap “Move forward” until you get there and count the taps, not the starting square.'),
      explanation: both(`Los saltos caen en ${Array.from({ length: hops }, (_, i) => start + i + 1).join(', ')}: son ${hops}. La salida no es un salto.`, `The hops land on ${Array.from({ length: hops }, (_, i) => start + i + 1).join(', ')}: that is ${hops}. The start is not a hop.`),
      scene: {
        kind: 'track', rows: [row('Rayuela', 'Hopscotch', Array.from({ length: hops + 1 }, (_, i) => String(start + i)))],
        track: { start: 0, target: hops, direction: 1, unit: 'step' },
        intro: both(`La piedrita cayó en el ${end}.`, `The pebble landed on ${end}.`),
        reward: both(`Con ${hops} saltos {name} junta la piedrita.`, `With ${hops} hops {name} picks up the pebble.`),
      },
    };
  },

  // "In 7 − 2, what does the 2 (or the 7, or the 5) mean?"
  'g1-minus-parts': (rng) => {
    const all = rng.nextInt(5, 10);
    const away = rng.nextInt(1, all - 2);
    const left = all - away;
    const meaning = { had: both('Cuántas vallas había', 'How many barriers there were'), took: both('Cuántas vallas sacamos', 'How many barriers we took away'), left: both('Cuántas vallas quedan', 'How many barriers are left') };
    const ask = rng.pick(['had', 'took', 'left'] as const);
    const number = ask === 'had' ? all : ask === 'took' ? away : left;
    return {
      prompt: both(`En ${all} − ${away} = ${left}, ¿qué dice el ${number}?`, `In ${all} − ${away} = ${left}, what does the ${number} mean?`),
      correct: meaning[ask],
      wrong: (['took', 'left', 'had'] as const).filter((key) => key !== ask).map((key) => meaning[key]),
      hint: both('Tocá «Ver el cambio». Contá las vallas de cada fila.', 'Tap “See the change.” Count the barriers in each row.'),
      explanation: both(`${all} es lo que había, ${away} lo que sacamos y ${left} lo que queda.`, `${all} is what was there, ${away} is what we took away, and ${left} is what is left.`),
      scene: {
        kind: 'groups', rows: [row('En la calle', 'On the road', repeat(all, '🚧'))],
        after: [row('Quedan', 'Left', repeat(left, '🚧')), row('Guardadas', 'Put away', repeat(away, '×'))],
        intro: both(`En otra calle había ${all} vallas y guardamos ${away}.`, `On another road there were ${all} barriers and we put ${away} away.`),
        reward: both(`{name} guarda justo ${away} vallas en la caja.`, `{name} puts exactly ${away} barriers in the box.`),
      },
    };
  },

  // "Sol has 9 stickers and Paz has 6. We pair them. How many have no partner?"
  'g1-unpaired': (rng) => {
    const more = rng.nextInt(4, 10);
    const fewer = rng.nextInt(2, more - 1);
    return {
      prompt: both(`Sol tiene ${more} figuritas y Paz tiene ${fewer}. Las emparejamos. ¿Cuántas quedan sin pareja?`, `Sol has ${more} stickers and Paz has ${fewer}. We pair them up. How many are left without a partner?`),
      correct: same(more - fewer), wrong: [], typed: true,
      hint: both('Tocá una figurita de Sol y una de Paz a la vez. Contá las que quedan solas.', 'Tap one of Sol’s stickers and one of Paz’s at a time. Count the ones left alone.'),
      explanation: both(`${more} − ${fewer} = ${more - fewer}: ${fewer} parejas y ${more - fewer} sin pareja.`, `${more} − ${fewer} = ${more - fewer}: ${fewer} pairs and ${more - fewer} without a partner.`),
      scene: {
        kind: 'groups', rows: [row('Sol', 'Sol', repeat(more, '★')), row('Paz', 'Paz', repeat(fewer, '★'))],
        intro: both('Emparejá las figuritas una con una.', 'Pair the stickers one to one.'),
        reward: both(`Las ${more - fewer} sin pareja son para cambiar con los amigos.`, `The ${more - fewer} without a partner are for swapping with friends.`),
      },
    };
  },

  // "How do we check that 8 − 2 = 6?"
  'g1-check-difference': (rng) => {
    const from = rng.nextInt(5, 95);
    const back = rng.nextInt(1, 3);
    const ball = from - back;
    return {
      prompt: both(`¿Cómo comprobamos que ${from} − ${back} = ${ball}?`, `How do we check that ${from} − ${back} = ${ball}?`),
      correct: same(`${ball} + ${back} = ${from}`),
      wrong: [same(`${from} + ${back} = ${from + back}`), same(`${ball} + ${back + 1} = ${from + 1}`)],
      hint: both(`Desde el ${ball}, avanzá ${back}. ¿Volvés a la ${from}?`, `From ${ball}, move forward ${back}. Are you back on ${from}?`),
      explanation: both('Si volvemos a sumar lo que sacamos, llegamos al principio.', 'Adding back what we took away brings us to the start.'),
      scene: {
        kind: 'track', rows: [row('Baldosas', 'Tiles', Array.from({ length: back + 1 }, (_, i) => String(ball + i)))],
        track: { start: 0, target: back, direction: 1, unit: 'step' },
        intro: both('{name} vuelve desde la pelota para comprobar.', '{name} walks back from the ball to check.'),
        reward: both(`{name} vuelve a la ${from}: ¡la cuenta está bien!`, `{name} is back on ${from}: the calculation is right!`),
      },
    };
  },

  // "Basket A has 2. How many go in basket B to make 6?"
  'g1-other-basket': (rng) => {
    const total = rng.nextInt(4, 10);
    const inA = rng.nextInt(1, total - 1);
    return {
      prompt: both(`Hay ${total} pelotitas. En la canasta A pusimos ${inA}. ¿Cuántas van en la canasta B? ${total} = ${inA} + ?`, `There are ${total} balls. We put ${inA} in basket A. How many go in basket B? ${total} = ${inA} + ?`),
      correct: same(total - inA), wrong: [], typed: true,
      hint: both(`Contá desde ${inA} hasta ${total}.`, `Count on from ${inA} to ${total}.`),
      explanation: both(`${inA} + ${total - inA} = ${total}: entran todas.`, `${inA} + ${total - inA} = ${total}: they all fit.`),
      scene: {
        kind: 'groups', rows: [row('Canasta A', 'Basket A', repeat(inA, '🎾')), row('Para la B', 'For B', repeat(total - inA, '🎾'))],
        intro: both(`Otro juego: ${total} pelotitas en dos canastas.`, `Another game: ${total} balls in two baskets.`),
        reward: both(`Canasta A: ${inA}, canasta B: ${total - inA}. ¡No se pierde ninguna!`, `Basket A: ${inA}, basket B: ${total - inA}. Not one is lost!`),
      },
    };
  },

  // "8 + 2 = 2 + ?" — "=" means "is worth the same as"; 10 (the result) is the usual slip.
  'g1-swap-ten': (rng) => {
    const a = rng.nextInt(1, 9);
    const b = rng.nextInt(1, 10 - a);
    const friend = rng.pick(FRIENDS);
    return {
      prompt: both(`Ponen ${a} y ${b} fichas. ${friend} pone las mismas al revés. ¿Qué número falta? ${a} + ${b} = ${b} + ?`, `They put ${a} and ${b} counters. ${friend} puts the same ones the other way round. Which number is missing? ${a} + ${b} = ${b} + ?`),
      correct: same(a), wrong: [], typed: true,
      hint: both(`Los dos lados tienen que valer lo mismo. ${a} y ${b} son ${a + b}; ¿${b} y cuánto son ${a + b}?`, `Both sides must be worth the same. ${a} and ${b} make ${a + b}; ${b} and how many make ${a + b}?`),
      explanation: both(`${a} + ${b} = ${b} + ${a}: los dos lados valen ${a + b}.`, `${a} + ${b} = ${b} + ${a}: both sides are worth ${a + b}.`),
      scene: {
        kind: 'cards', rows: [row('Dos partes', 'Two parts', [String(a), '+', String(b), '=', String(b), '+', '?'])],
        after: [row(`Los dos lados valen ${a + b}`, `Both sides are worth ${a + b}`, [String(a), '+', String(b), '=', String(b), '+', String(a)])],
        intro: both('Otro turno en el tablero. Tocá «Ordenar» para ver los dos lados.', 'Another turn on the board. Tap “Put in order” to see both sides.'),
        reward: both(`${a} + ${b} = ${b} + ${a}. ¡Los dos lados valen lo mismo!`, `${a} + ${b} = ${b} + ${a}. Both sides are worth the same!`),
      },
    };
  },

  // "For 7 + 5, we use 3 to reach 10. How many of the 5 are left outside?"
  'g1-left-outside': (rng) => {
    const inBox = rng.nextInt(6, 9);
    const adding = rng.nextInt(11 - inBox, 9);
    const fill = 10 - inBox;
    return {
      prompt: both(`Para ${inBox} + ${adding}, usamos ${fill} para llegar a 10. ¿Cuántas de las ${adding} quedan afuera?`, `For ${inBox} + ${adding}, we use ${fill} to reach 10. How many of the ${adding} are left outside?`),
      correct: same(adding - fill), wrong: [], typed: true,
      hint: both(`Pasá ${fill} a la caja. Contá las que no entraron.`, `Move ${fill} into the box. Count the ones that did not fit.`),
      explanation: both(`${adding} = ${fill} + ${adding - fill}: ${fill} llenaron la caja.`, `${adding} = ${fill} + ${adding - fill}: ${fill} filled the box.`),
      scene: {
        kind: 'groups', rows: [row('Caja', 'Box', [...repeat(inBox, '●'), ...repeat(fill, '□')]), row('Para sumar', 'To add', repeat(adding, '●'))],
        after: [row('Caja llena', 'Full box', repeat(10, '●')), row('Quedan afuera', 'Left outside', repeat(adding - fill, '●'))],
        intro: both(`Otro turno: ${inBox} + ${adding}. Primero llenamos la caja.`, `Another turn: ${inBox} + ${adding}. First we fill the box.`),
        reward: both(`10 en la caja y ${adding - fill} afuera: ${inBox + adding}.`, `10 in the box and ${adding - fill} outside: ${inBox + adding}.`),
      },
    };
  },

  // "Garland: △ △ ○ △ △ ○. Which group repeats?"
  'g1-repeating-group': (rng) => {
    const unit = rng.pick([['△', '△', '○'], ['○', '□', '□'], ['□', '○', '○'], ['○', '△', '□'], ['△', '○', '○']]);
    const shown = [...unit, ...unit];
    const show = (items: string[]) => same(items.join(' '));
    return {
      prompt: both(`La guirnalda va ${shown.join(' ')}. ¿Qué grupo se repite?`, `The garland goes ${shown.join(' ')}. Which group repeats?`),
      correct: show(unit),
      wrong: [show(unit.slice(0, 2)), show([unit[1], unit[2], unit[0]]), show([unit[0], unit[2]])],
      hint: both('Buscá dónde vuelve a empezar la guirnalda.', 'Find where the garland starts again.'),
      explanation: both(`El grupo ${unit.join(' ')} aparece una y otra vez.`, `The group ${unit.join(' ')} appears again and again.`),
      scene: {
        kind: 'cards', rows: [row('Guirnalda', 'Garland', shown)],
        intro: both('Otra guirnalda para la ciudad de arena.', 'Another garland for the sand town.'),
        reward: both(`{name} repite ${unit.join(' ')} hasta terminar la guirnalda.`, `{name} repeats ${unit.join(' ')} to finish the garland.`),
      },
    };
  },

  // "The frog went 3, 5, 7, 9. Which rule do we tell Teo?"
  'g1-name-rule': (rng) => {
    // Up to 100: the last stone is first + 3 × step.
    const step = rng.pick([2, 3, 5, 10]);
    const first = rng.nextInt(0, 100 - 3 * step);
    const stones = Array.from({ length: 4 }, (_, i) => first + i * step);
    return {
      prompt: both(`La rana saltó ${stones.join(', ')}. ¿Qué regla le decimos a Teo?`, `The frog hopped ${stones.join(', ')}. Which rule do we tell Teo?`),
      correct: same(`+${step}`),
      wrong: [same('+1'), same(`+${step + 1}`), same(`+${2 * step}`)],
      hint: both('Mirá de una piedra a la siguiente. ¿Cuánto sube?', 'Look from one stone to the next. How much does it go up?'),
      explanation: both(`Cada salto suma ${step}: ${stones[0]} + ${step} = ${stones[1]}.`, `Each hop adds ${step}: ${stones[0]} + ${step} = ${stones[1]}.`),
      scene: {
        kind: 'cards', rows: [row('Piedras', 'Stones', stones.map(String))],
        intro: both('Llega Teo y quiere jugar. {name} le muestra la regla.', 'Teo arrives and wants to play. {name} shows the rule.'),
        reward: both(`Teo conoce la regla +${step} y sigue jugando.`, `Teo knows the rule +${step} and keeps playing.`),
      },
    };
  },

  // "We see 2, 3, 4. With Sol's rule «add one», what comes next? / with Teo's «repeat»?"
  'g1-follow-rule': (rng) => {
    const start = rng.nextInt(1, 5);
    const shown = [start, start + 1, start + 2];
    const repeatRule = rng.nextInt(0, 1) === 0;
    const next = repeatRule ? start : start + 3;
    return {
      prompt: repeatRule
        ? both(`Vemos ${shown.join(', ')}. Teo sigue la regla «repetir ${shown.join(', ')}». ¿Qué número sigue?`, `We see ${shown.join(', ')}. Teo follows the rule “repeat ${shown.join(', ')}.” Which number comes next?`)
        : both(`Vemos ${shown.join(', ')}. Sol sigue la regla «sumar uno». ¿Qué número sigue?`, `We see ${shown.join(', ')}. Sol follows the rule “add one.” Which number comes next?`),
      correct: same(next), wrong: [], typed: true,
      hint: repeatRule
        ? both('Cuando termina el grupo, volvé al primero.', 'When the group ends, go back to the first one.')
        : both(`Sumá uno al último número, el ${start + 2}.`, `Add one to the last number, ${start + 2}.`),
      explanation: repeatRule
        ? both(`Con «repetir», vuelve el ${start}.`, `With “repeat,” ${start} comes again.`)
        : both(`Con «sumar uno», ${start + 2} + 1 = ${start + 3}.`, `With “add one,” ${start + 2} + 1 = ${start + 3}.`),
      scene: {
        kind: 'cards', rows: [row(repeatRule ? 'Regla: repetir' : 'Regla: sumar uno', repeatRule ? 'Rule: repeat' : 'Rule: add one', [...shown.map(String), '?'])],
        after: [row('Sigue', 'Next', [...shown, next].map(String))],
        intro: both('Cada amigo dice su regla y la sigue.', 'Each friend says their rule and follows it.'),
        reward: both(`Con la regla dicha, todos saben que sigue el ${next}.`, `With the rule said aloud, everyone knows ${next} comes next.`),
      },
    };
  },

  // ---------- Place 4: the garden ----------

  // "Looking from the same side, what is to the left of the cup?"
  'g1-left-of': (rng) => {
    const things = shuffled(rng, PICNIC).slice(0, 3);
    const askRight = rng.nextInt(0, 1) === 0;
    const name = (i: number) => both(things[i].es, things[i].en);
    return {
      prompt: askRight
        ? both(`Miramos desde el mismo lado. ¿Qué hay a la derecha de ${things[1].es}?`, `We look from the same side. What is to the right of ${things[1].en}?`)
        : both(`Miramos desde el mismo lado. ¿Qué hay a la izquierda de ${things[1].es}?`, `We look from the same side. What is to the left of ${things[1].en}?`),
      correct: cap(name(askRight ? 2 : 0)),
      wrong: [cap(name(askRight ? 0 : 2)), cap(name(1))],
      hint: both('Levantá la mano izquierda. Mirá qué cosa queda de ese lado.', 'Raise your left hand. See which thing is on that side.'),
      explanation: both(`De izquierda a derecha: ${things.map((t) => t.es).join(', ')}.`, `From left to right: ${things.map((t) => t.en).join(', ')}.`),
      scene: {
        kind: 'cards', rows: [row('Miramos desde acá →', 'We look from here →', things.map((t) => t.emoji))],
        intro: both('{name} y Sol se paran del mismo lado de la mesa.', '{name} and Sol stand on the same side of the table.'),
        reward: both(`{name} encuentra ${name(askRight ? 2 : 0)['es-AR']}.`, `{name} finds ${name(askRight ? 2 : 0)['en-US']}.`),
      },
    };
  },

  // "From the house (bottom left), which route reaches the goal?"
  'g1-route': (rng) => {
    const right = rng.nextInt(1, 2);
    const up = rng.nextInt(1, 2);
    const goal = 6 - 3 * up + right;
    const goalEmoji = rng.pick(['🌳', '⛲', '🌻']);
    const wrong = [route(right, up === 1 ? 2 : 1), route(right === 1 ? 2 : 1, up), route(up === right ? (up === 1 ? 2 : 1) : up, up === right ? up : right)];
    return {
      prompt: both(`Desde la casa, abajo a la izquierda, ¿qué camino llega a ${goalEmoji}?`, `From the house at the bottom left, which route reaches ${goalEmoji}?`),
      correct: route(right, up), wrong,
      hint: both('Probá el camino en el mapa con las flechas. Contá los pasos de cada lado.', 'Try the route on the map with the arrows. Count the steps each way.'),
      explanation: both(`Hay que pasar ${right} ${right === 1 ? 'columna' : 'columnas'} a la derecha y ${up} ${up === 1 ? 'fila' : 'filas'} arriba.`, `We must move ${right} ${right === 1 ? 'column' : 'columns'} right and ${up} ${up === 1 ? 'row' : 'rows'} up.`),
      scene: {
        kind: 'route', rows: [row('Mapa', 'Map', mapCells(goal, goalEmoji))], route: { start: 6, goal },
        intro: both(`{name} y la abuela salen de la casa. Buscan ${goalEmoji}.`, `{name} and Grandma leave the house. They are looking for ${goalEmoji}.`),
        reward: both(`{name} llega a ${goalEmoji}.`, `{name} reaches ${goalEmoji}.`),
      },
    };
  },

  // "Sol arrives by another route. Which one can it be?" — change the order of moves.
  'g1-route-other': (rng) => {
    const right = 2;
    const up = rng.nextInt(1, 2);
    const goal = 6 - 3 * up + right;
    return {
      prompt: both(`{name} fue ${right} a la derecha y ${up} arriba. Sol llega al mismo lugar por otro camino. ¿Cuál puede ser?`, `{name} went ${right} right and ${up} up. Sol reaches the same place by another route. Which one can it be?`),
      correct: routeUpFirst(right, up),
      wrong: [routeUpFirst(right - 1, up), routeUpFirst(right, up === 1 ? 2 : 1)],
      hint: both('Volvé a la casa y probá subir primero.', 'Go back to the house and try going up first.'),
      explanation: both('Sin obstáculos, podemos cambiar el orden y llegar al mismo lugar.', 'With no obstacles, we can change the order and reach the same place.'),
      scene: {
        kind: 'route', rows: [row('El mismo mapa', 'The same map', mapCells(goal, '🌳'))], route: { start: 6, goal },
        intro: both('Volvé a la casa y probá otro camino. No hay obstáculos.', 'Go back to the house and try another route. There are no obstacles.'),
        reward: both('Sol llega por el otro camino. ¡Se encuentran!', 'Sol arrives by the other route. They meet!'),
      },
    };
  },

  // "{name} turns the triangle. Which shape is it now?"
  'g1-turned-shape': (rng) => {
    const shape = rng.pick([
      { es: 'el triángulo', en: 'the triangle', what: both('un triángulo', 'a triangle'), sides: 3, before: '△', after: '▷' },
      { es: 'el cuadrado', en: 'the square', what: both('un cuadrado', 'a square'), sides: 4, before: '□', after: '◇' },
      { es: 'el rectángulo', en: 'the rectangle', what: both('un rectángulo', 'a rectangle'), sides: 4, before: '▭', after: '▯' },
    ]);
    return {
      prompt: both(`{name} gira ${shape.es} para decorar el cartel. ¿Qué figura es ahora?`, `{name} turns ${shape.en} to decorate the sign. Which shape is it now?`),
      correct: both(`Sigue siendo ${shape.what['es-AR']}`, `It is still ${shape.what['en-US']}`),
      wrong: [both('Es otra figura: cambió al girarla', 'It is another shape: turning changed it'), both(`Tiene ${shape.sides + 1} lados ahora`, `It has ${shape.sides + 1} sides now`)],
      hint: both('Contá los lados antes y después de girar.', 'Count the sides before and after turning.'),
      explanation: both(`Girada, conserva sus ${shape.sides} lados y sus esquinas.`, `Turned, it keeps its ${shape.sides} sides and its corners.`),
      scene: {
        kind: 'groups', rows: [row('Antes', 'Before', [shape.before])], after: [row('Girada', 'Turned', [shape.after])],
        intro: both('Tocá «Ver el cambio»: la pieza gira.', 'Tap “See the change”: the piece turns.'),
        reward: both('La pieza girada decora el cartel.', 'The turned piece decorates the sign.'),
      },
    };
  },

  // "One face of the die is a square. Why is the die not a square?"
  'g1-solid-not-flat': (rng) => {
    const thing = rng.pick([
      { emoji: '🎲', es: 'el dado', en: 'the die', face: both('cuadrada', 'square'), flat: both('un cuadrado', 'a square') },
      { emoji: '📦', es: 'la caja', en: 'the box', face: both('rectangular', 'rectangular'), flat: both('un rectángulo', 'a rectangle') },
      { emoji: '🥫', es: 'la lata', en: 'the can', face: both('redonda', 'round'), flat: both('un círculo', 'a circle') },
    ]);
    return {
      prompt: both(`Una cara de ${thing.es} es ${thing.face['es-AR']}. ¿Por qué ${thing.es} no es ${thing.flat['es-AR']}?`, `One face of ${thing.en} is ${thing.face['en-US']}. Why is ${thing.en} not ${thing.flat['en-US']}?`),
      correct: both('Tiene varias caras y ocupa lugar', 'It has several faces and takes up space'),
      wrong: [both('Porque es más grande', 'Because it is bigger'), both('Porque no tiene caras planas', 'Because it has no flat faces')],
      hint: both('¿Lo podés agarrar con la mano? ¿Y a un dibujo en el papel?', 'Can you pick it up? Can you pick up a drawing on paper?'),
      explanation: both(`${cap(both(thing.es, thing.en))['es-AR']} es un cuerpo: una de sus caras es ${thing.flat['es-AR']}, plana.`, `${cap(both(thing.es, thing.en))['en-US']} is a solid: one of its faces is ${thing.flat['en-US']}, which is flat.`),
      scene: {
        kind: 'groups', rows: [row('Objeto', 'Object', [thing.emoji])],
        intro: both('Armamos la ciudad con cosas que ocupan lugar.', 'We build the town with things that take up space.'),
        reward: both(`${cap(both(thing.es, thing.en))['es-AR']} entra en la ciudad del jardín.`, `${cap(both(thing.es, thing.en))['en-US']} joins the garden town.`),
      },
    };
  },

  // "Ribbon B was moved and its end reaches farther. Which ribbon is longer?"
  'g1-moved-ribbon': (rng) => {
    const a = rng.nextInt(4, 7);
    const b = rng.nextInt(2, a - 1);
    const shift = a - b + rng.nextInt(1, 2);
    return {
      prompt: both('La cinta B está corrida y su final llega más lejos. ¿Cuál es más larga?', 'Ribbon B has been moved and its end reaches farther. Which is longer?'),
      correct: both('La cinta A', 'Ribbon A'),
      wrong: [both('La cinta B', 'Ribbon B'), both('Miden lo mismo', 'They are the same')],
      hint: both('Tocá «Ver el cambio» para alinear los comienzos.', 'Tap “See the change” to line up the starts.'),
      explanation: both('Con los comienzos alineados, la A llega más lejos: es más larga.', 'With the starts lined up, A reaches farther: it is longer.'),
      scene: {
        kind: 'bars', rows: [row('A', 'A', repeat(a, '━')), row('B corrida', 'B moved', [...repeat(shift, '·'), ...repeat(b, '━')])],
        after: [row('A', 'A', repeat(a, '━')), row('B alineada', 'B lined up', repeat(b, '━'))],
        intro: both('Una cinta se corrió. Antes de comparar, alineá.', 'One ribbon moved. Line them up before comparing.'),
        reward: both('{name} usa la cinta A para el regalo grande.', '{name} uses ribbon A for the big gift.'),
      },
    };
  },

  // "Paz put 4 blocks with gaps. Does the strip measure 4 blocks?"
  'g1-gaps': (rng) => {
    const blocks = rng.nextInt(3, 6);
    const items = Array.from({ length: blocks }, (_, i) => (i === 0 ? ['▢'] : ['·', '▢'])).flat();
    return {
      prompt: both(`Paz cubrió la tira con ${blocks} bloques, pero dejó huecos. ¿La tira mide ${blocks} bloques?`, `Paz covered the strip with ${blocks} blocks but left gaps. Is the strip ${blocks} blocks long?`),
      correct: both('No: mide más, los huecos también tienen largo', 'No: it is longer, the gaps have length too'),
      wrong: [both(`Sí: mide ${blocks} bloques`, `Yes: it is ${blocks} blocks long`), both(`No: mide menos de ${blocks}`, `No: it is less than ${blocks}`)],
      hint: both('Mirá los espacios entre los bloques. ¿Están cubiertos?', 'Look at the spaces between the blocks. Are they covered?'),
      explanation: both('Para medir, los bloques van juntos, sin huecos ni encimados.', 'To measure, the blocks go side by side, with no gaps or overlaps.'),
      scene: {
        kind: 'bars', rows: [row('Con huecos', 'With gaps', items)],
        intro: both('Medimos otra tira del puente.', 'We measure another bridge strip.'),
        reward: both('Juntan los bloques sin huecos y miden otra vez.', 'They push the blocks together and measure again.'),
      },
    };
  },

  // "What happens right before covering?"
  'g1-step-before': (rng) => {
    const routine = rng.pick(ROUTINES);
    const [first, second, third] = routine.steps;
    const mixed = rng.nextInt(0, 1) === 0 ? [third, first, second] : [second, third, first];
    return {
      prompt: both(`Para ${routine.name['es-AR']}: ${first['es-AR'].toLowerCase()}, ${second['es-AR'].toLowerCase()}, ${third['es-AR'].toLowerCase()}. ¿Qué pasa justo antes de «${third['es-AR']}»?`, `For ${routine.name['en-US']}: ${first['en-US'].toLowerCase()}, ${second['en-US'].toLowerCase()}, ${third['en-US'].toLowerCase()}. What happens right before “${third['en-US']}”?`),
      correct: second,
      wrong: [first, both('Nada: va primero', 'Nothing: it comes first')],
      hint: both('Tocá «Ordenar». Mirá el paso que está al lado.', 'Tap “Put in order.” Look at the step right next to it.'),
      explanation: both(`Primero «${first['es-AR']}», después «${second['es-AR']}» y al final «${third['es-AR']}».`, `First “${first['en-US']}”, next “${second['en-US']}”, and finally “${third['en-US']}”.`),
      scene: {
        kind: 'cards', rows: [row('Pasos mezclados', 'Mixed-up steps', mixed)], after: [row('En orden', 'In order', [first, second, third])],
        intro: both(`Ordenamos los pasos para ${routine.name['es-AR']}.`, `We put the steps for ${routine.name['en-US']} in order.`),
        reward: both(`{name} sigue los pasos en orden: «${second['es-AR']}» y después «${third['es-AR']}».`, `{name} follows the steps in order: “${second['en-US']}” and then “${third['en-US']}”.`),
      },
    };
  },

  // "On the card, which word goes with «Put in the seed»?"
  'g1-order-word': (rng) => {
    const routine = rng.pick(ROUTINES);
    const index = rng.nextInt(0, 2);
    return {
      prompt: both(`En la tarjeta de ${routine.name['es-AR']}, ¿qué palabra va con «${routine.steps[index]['es-AR']}»?`, `On the card for ${routine.name['en-US']}, which word goes with “${routine.steps[index]['en-US']}”?`),
      correct: ORDER_WORDS[index],
      wrong: ORDER_WORDS.filter((_, i) => i !== index),
      hint: both('Leé los pasos en orden. ¿Es el que empieza, el del medio o el último?', 'Read the steps in order. Is it the one that starts, the middle one, or the last one?'),
      explanation: both(`«${routine.steps[index]['es-AR']}» es el paso ${['del comienzo', 'del medio', 'del final'][index]}: «${ORDER_WORDS[index]['es-AR']}».`, `“${routine.steps[index]['en-US']}” is the ${['first', 'middle', 'last'][index]} step: “${ORDER_WORDS[index]['en-US']}.”`),
      scene: {
        kind: 'cards', rows: [row('La tarjeta', 'The card', routine.steps)],
        intro: both('Dejamos una tarjeta con los pasos.', 'We leave a card with the steps.'),
        reward: both('La tarjeta queda lista con sus palabras.', 'The card is ready with its words.'),
      },
    };
  },

  // "Today is Monday the 1st. The visit is Thursday the 4th. How many day changes?"
  'g1-day-changes': (rng) => {
    const from = rng.nextInt(0, 4);
    const to = rng.nextInt(from + 1, 6);
    return {
      prompt: both(`Hoy es ${WEEK[from].long['es-AR']} ${from + 1}. La visita es el ${WEEK[to].long['es-AR']} ${to + 1}. ¿Cuántos cambios de día hay?`, `Today is ${WEEK[from].long['en-US']} the ${from + 1}${['st', 'nd', 'rd'][from] ?? 'th'}. The visit is ${WEEK[to].long['en-US']} the ${to + 1}${['st', 'nd', 'rd'][to] ?? 'th'}. How many day changes are there?`),
      correct: same(to - from), wrong: [], typed: true,
      hint: both('Tocá «Día siguiente» hasta llegar y contá los toques.', 'Tap “Next day” until you get there and count the taps.'),
      explanation: both(`Del ${from + 1} al ${to + 1}: ${to + 1} − ${from + 1} = ${to - from} cambios.`, `From the ${from + 1} to the ${to + 1}: ${to + 1} − ${from + 1} = ${to - from} changes.`),
      scene: {
        kind: 'track', rows: [row('Semana de ejemplo', 'Example week', WEEK.slice(from, to + 1).map((day, i) => both(`${day.short['es-AR']} ${from + i + 1}`, `${day.short['en-US']} ${from + i + 1}`)))],
        track: { start: 0, target: to - from, direction: 1, unit: 'day' },
        intro: both('Contamos los días hasta la visita.', 'We count the days until the visit.'),
        reward: both(`En ${to - from} ${to - from === 1 ? 'día' : 'días'} volvemos al jardín.`, `In ${to - from} ${to - from === 1 ? 'day' : 'days'} we come back to the garden.`),
      },
    };
  },

  // ---------- Place 5: back home ----------

  // "We put the pieces away by shape. Which box does the small triangle go in?"
  'g1-sort-box': (rng) => {
    const shapes = rng.nextInt(0, 1) === 0
      ? { big: '○', small: '◦', other: '△', otherSmall: '▵', name: both('círculo', 'circle'), names: both('círculos', 'circles'), otherNames: both('triángulos', 'triangles') }
      : { big: '△', small: '▵', other: '○', otherSmall: '◦', name: both('triángulo', 'triangle'), names: both('triángulos', 'triangles'), otherNames: both('círculos', 'circles') };
    const mixed = shuffled(rng, [shapes.big, shapes.small, shapes.other, shapes.other, shapes.otherSmall]);
    return {
      prompt: both(`Guardamos las piezas por forma. ¿En qué caja va el ${shapes.name['es-AR']} chiquito?`, `We put the pieces away by shape. Which box does the little ${shapes.name['en-US']} go in?`),
      correct: both(`Con los otros ${shapes.names['es-AR']}`, `With the other ${shapes.names['en-US']}`),
      wrong: [both(`Con los ${shapes.otherNames['es-AR']} chicos`, `With the small ${shapes.otherNames['en-US']}`), both('En una caja sola para él', 'In a box of its own')],
      hint: both('La regla es la forma. Mirá los lados, no el tamaño.', 'The rule is shape. Look at the sides, not the size.'),
      explanation: both(`Un ${shapes.name['es-AR']} chico sigue siendo un ${shapes.name['es-AR']}.`, `A small ${shapes.name['en-US']} is still a ${shapes.name['en-US']}.`),
      scene: {
        kind: 'groups', rows: [row('Piezas mezcladas', 'Mixed pieces', mixed)],
        after: [row(cap(shapes.names)['es-AR'], cap(shapes.names)['en-US'], [shapes.big, shapes.small]), row(cap(shapes.otherNames)['es-AR'], cap(shapes.otherNames)['en-US'], [shapes.other, shapes.other, shapes.otherSmall])],
        intro: both('Guardamos las piezas del jardín por forma.', 'We put the garden pieces away by shape.'),
        reward: both(`El ${shapes.name['es-AR']} chico va con los otros ${shapes.names['es-AR']}.`, `The small ${shapes.name['en-US']} goes with the other ${shapes.names['en-US']}.`),
      },
    };
  },

  // "Now we sort by size. How many pieces go in the small box?"
  'g1-sort-size': (rng) => {
    const small = rng.nextInt(1, 4);
    const big = rng.nextInt(2, 5);
    const smallPieces = Array.from({ length: small }, (_, i) => (i % 2 ? '▵' : '◦'));
    const bigPieces = Array.from({ length: big }, (_, i) => (i % 2 ? '△' : '○'));
    return {
      prompt: both('Ahora ordenamos por tamaño. ¿Cuántas piezas van en la caja de las chicas?', 'Now we sort by size. How many pieces go in the box for small ones?'),
      correct: same(small), wrong: [], typed: true,
      hint: both('Tocá «Ver el cambio». Contá solo las piezas chicas, sean de la forma que sean.', 'Tap “See the change.” Count only the small pieces, whatever their shape.'),
      explanation: both(`Con la regla «tamaño» miramos si es chica o grande: hay ${small} chicas.`, `With the rule “size” we look at small or big: there are ${small} small ones.`),
      scene: {
        kind: 'groups', rows: [row('Por forma', 'By shape', shuffled(rng, [...smallPieces, ...bigPieces]))],
        after: [row('Chicas', 'Small', smallPieces), row('Grandes', 'Big', bigPieces)],
        intro: both('Podemos cambiar la regla, si decimos cuál usamos. Probá por tamaño.', 'We can change the rule, if we say which one we use. Try size.'),
        reward: both(`La caja de las chicas tiene ${small}. ¡Todo guardado!`, `The small box has ${small}. Everything is put away!`),
      },
    };
  },

  // "How many friends voted in all? / How many more votes does the triangle have?"
  'g1-votes-count': (rng) => {
    const circles = rng.nextInt(1, 7);
    let triangles = rng.nextInt(1, 7);
    if (triangles === circles) triangles = circles === 7 ? 6 : circles + 1;
    const total = rng.nextInt(0, 1) === 0;
    const winner = triangles > circles ? both('el triángulo', 'the triangle') : both('el círculo', 'the circle');
    const diff = Math.abs(triangles - circles);
    return {
      prompt: total
        ? both('Cada símbolo es un voto. ¿Cuántos amigos votaron en total?', 'Each symbol is one vote. How many friends voted in all?')
        : both(`Cada símbolo es un voto. ¿Cuántos votos más tiene ${winner['es-AR']}?`, `Each symbol is one vote. How many more votes does ${winner['en-US']} have?`),
      correct: same(total ? circles + triangles : diff), wrong: [], typed: true,
      hint: total
        ? both('Contá los votos de las dos filas, sin saltear ninguno.', 'Count the votes in both rows, skipping none.')
        : both('Emparejá un voto de cada fila. Contá los que quedan sin pareja.', 'Pair one vote from each row. Count the ones without a partner.'),
      explanation: total
        ? both(`${circles} + ${triangles} = ${circles + triangles} votos.`, `${circles} + ${triangles} = ${circles + triangles} votes.`)
        : both(`${Math.max(circles, triangles)} − ${Math.min(circles, triangles)} = ${diff}.`, `${Math.max(circles, triangles)} − ${Math.min(circles, triangles)} = ${diff}.`),
      scene: {
        kind: 'groups', rows: [row('Círculo', 'Circle', repeat(circles, '○')), row('Triángulo', 'Triangle', repeat(triangles, '△'))],
        intro: both('Otro grupo vota el adorno de su foto.', 'Another group votes for their photo decoration.'),
        reward: both(`${cap(winner)['es-AR']} decora la foto.`, `${cap(winner)['en-US']} decorates the photo.`),
      },
    };
  },

  // "Sol had 8 and received 5. What does the answer 13 say?"
  'g1-answer-means': (rng) => {
    const friend = rng.pick(FRIENDS);
    const had = rng.nextInt(4, 9);
    const change = rng.nextInt(2, Math.min(5, had - 1));
    const receives = rng.nextInt(0, 1) === 0;
    const result = receives ? had + change : had - change;
    return {
      prompt: receives
        ? both(`${friend} tenía ${had} figuritas y recibió ${change}. ¿Qué dice la respuesta ${result}?`, `${friend} had ${had} stickers and received ${change}. What does the answer ${result} say?`)
        : both(`${friend} tenía ${had} figuritas y regaló ${change}. ¿Qué dice la respuesta ${result}?`, `${friend} had ${had} stickers and gave away ${change}. What does the answer ${result} say?`),
      correct: both(`Que ${friend} tiene ${result} al final`, `That ${friend} has ${result} at the end`),
      wrong: [
        receives ? both(`Que ${friend} recibió ${result}`, `That ${friend} received ${result}`) : both(`Que ${friend} regaló ${result}`, `That ${friend} gave away ${result}`),
        both(`Que ${friend} tenía ${result} al principio`, `That ${friend} had ${result} at the start`),
      ],
      hint: both('Mirá las filas: lo que había, lo que cambió y lo que queda.', 'Look at the rows: what there was, what changed, and what is left.'),
      explanation: receives
        ? both(`Recibió ${change}; ${result} es el total después.`, `${friend} received ${change}; ${result} is the total afterward.`)
        : both(`Regaló ${change}; ${result} es lo que le queda.`, `${friend} gave away ${change}; ${result} is what is left.`),
      scene: {
        kind: 'groups', rows: [row('Tenía', 'Had', repeat(had, '★')), row(receives ? 'Recibió' : 'Regaló', receives ? 'Received' : 'Gave away', repeat(change, receives ? '☆' : '×'))],
        intro: both('Otra historia del álbum.', 'Another album story.'),
        reward: both(`{name} escribe: ${friend} tiene ${result} al final.`, `{name} writes: ${friend} has ${result} at the end.`),
      },
    };
  },

  // "Sol counted on and Ana made ten for 8 + 5. Sol says 13, Ana says 12. Who is right?"
  'g1-who-is-right': (rng) => {
    const a = rng.nextInt(6, 9);
    const b = rng.nextInt(11 - a, 8);
    const sum = a + b;
    const who = rng.pick(['both', 'sol', 'ana'] as const);
    const sol = who === 'ana' ? sum + 1 : sum;
    const ana = who === 'sol' ? sum - 1 : sum;
    const answers = { both: both('Sol y Ana', 'Both Sol and Ana'), sol: both('Solo Sol', 'Only Sol'), ana: both('Solo Ana', 'Only Ana') };
    return {
      prompt: both(`Para ${a} + ${b}, Sol cuenta desde ${a} y dice ${sol}. Ana arma diez y dice ${ana}. ¿Quién tiene razón?`, `For ${a} + ${b}, Sol counts on from ${a} and says ${sol}. Ana makes ten and says ${ana}. Who is right?`),
      correct: answers[who],
      wrong: (['both', 'sol', 'ana'] as const).filter((key) => key !== who).map((key) => answers[key]),
      hint: both(`Comprobá: sacá ${b} al resultado. ¿Volvés a ${a}?`, `Check: take ${b} away from the answer. Are you back at ${a}?`),
      explanation: both(`${a} + ${10 - a} + ${b - (10 - a)} = ${sum}, y ${sum} − ${b} = ${a}.`, `${a} + ${10 - a} + ${b - (10 - a)} = ${sum}, and ${sum} − ${b} = ${a}.`),
      scene: {
        kind: 'groups', rows: [row('Al principio', 'At the start', repeat(a, '★')), row('Llegaron', 'Arrived', repeat(b, '☆'))],
        after: [row('Diez', 'Ten', repeat(10, '★')), row('Al lado', 'Beside it', repeat(sum - 10, '★'))],
        intro: both('{name} revisa las cuentas del álbum en casa.', '{name} checks the album sums at home.'),
        reward: both(`El álbum dice ${sum}: ¡todo volvió a casa!`, `The album says ${sum}: everything came back home!`),
      },
    };
  },
  // ---------- Missions added for skills the first edition missed ----------

  // "Grandma rolls the die. How many dots did you see?" — the die shows only for a moment.
  'g1-die-glance': (rng) => {
    const dots = rng.nextInt(1, 6);
    return {
      prompt: both('Ana tira el dado. ¿Cuántos puntos viste?', 'Ana rolls the die. How many dots did you see?'),
      correct: same(dots), wrong: [], typed: true,
      hint: both('Mirá la forma de los puntos. Tocá «Mirar otra vez» si hace falta.', 'Look at the dot pattern. Tap “Look again” if you need to.'),
      explanation: both(`Esa forma de puntos es el ${dots}.`, `That dot pattern is ${dots}.`),
      scene: {
        kind: 'groups', rows: [row('Dado', 'Die', [DIE[dots - 1]])], peek: true,
        intro: both('Otra tirada: mirá rápido.', 'Another roll: look fast.'),
        reward: both(`¡${dots}! {name} se anota el turno.`, `${dots}! {name} scores the turn.`),
      },
    };
  },

  // "Now two dice. How many dots in all?"
  'g1-two-dice': (rng) => {
    const a = rng.nextInt(2, 6);
    const b = rng.nextInt(1, a);
    return {
      prompt: both('Ana tira dos dados. ¿Cuántos puntos hay en total?', 'Ana rolls two dice. How many dots are there in all?'),
      correct: same(a + b), wrong: [], typed: true,
      hint: both('Reconocé el dado más grande y seguí contando con el otro.', 'Recognize the bigger die and count on with the other.'),
      explanation: both(`${a} y ${b} son ${a + b}.`, `${a} and ${b} make ${a + b}.`),
      scene: {
        kind: 'groups', rows: [row('Dos dados', 'Two dice', [DIE[a - 1], DIE[b - 1]])], peek: true,
        intro: both('Dos dados otra vez. Mirá rápido.', 'Two dice again. Look fast.'),
        reward: both(`${a + b} puntos: ¡{name} gana la vuelta!`, `${a + b} dots: {name} wins the round!`),
      },
    };
  },

  // "Grandma says: «twelve stickers». Write the number." — the word is heard (or read), the numeral is typed.
  'g1-dictation': (rng) => {
    const n = rng.nextInt(3, 20);
    const thing = rng.pick([
      { es: 'figuritas', en: 'stickers', emoji: '★' },
      { es: 'crayones', en: 'crayons', emoji: '🖍️' },
      { es: 'galletitas', en: 'cookies', emoji: '🍪' },
      { es: 'globos', en: 'balloons', emoji: '🎈' },
    ]);
    return {
      prompt: both(`La abuela dice: «${WORDS_ES[n]} ${thing.es}». Escribí el número en la lista.`, `Grandma says: “${WORDS_EN[n]} ${thing.en}.” Write the number on the list.`),
      correct: same(n), wrong: [], typed: true,
      hint: n > 10
        ? both(`Escuchá otra vez con el botón. ${WORDS_ES[n][0].toUpperCase()}${WORDS_ES[n].slice(1)} es diez y ${WORDS_ES[n - 10]}.`, `Listen again with the button. ${WORDS_EN[n][0].toUpperCase()}${WORDS_EN[n].slice(1)} is ten and ${WORDS_EN[n - 10]}.`)
        : both('Escuchá otra vez con el botón y escribí la cifra.', 'Listen again with the button and write the digit.'),
      explanation: both(`«${WORDS_ES[n]}» se escribe ${n}.`, `“${WORDS_EN[n]}” is written ${n}.`),
      scene: {
        kind: 'cards', rows: [row('La lista', 'The list', ['🎒 5', `${thing.emoji} ?`])],
        intro: both('La abuela dicta otra línea de la lista.', 'Grandma reads out another line of the list.'),
        reward: both(`La lista dice: ${n} ${thing.es}.`, `The list says: ${n} ${thing.en}.`),
      },
    };
  },

  // "Grandma says «fifteen». How is it written?" — 15, not 51 or 105.
  'g1-teen-written': (rng) => {
    const ones = rng.nextInt(2, 9);
    const n = 10 + ones;
    return {
      prompt: both(`La abuela dice: «${WORDS_ES[n]}». ¿Cómo se escribe?`, `Grandma says: “${WORDS_EN[n]}.” How is it written?`),
      correct: same(n),
      // Writing the digits backwards, or "ten" then "five" as 10 and 5.
      wrong: [same(ones * 10 + 1), same(100 + ones), same(ones)],
      hint: both(`${WORDS_ES[n][0].toUpperCase()}${WORDS_ES[n].slice(1)} es diez y ${WORDS_ES[ones]}. ¿Qué cifra va primero?`, `${WORDS_EN[n][0].toUpperCase()}${WORDS_EN[n].slice(1)} is ten and ${WORDS_EN[ones]}. Which digit comes first?`),
      explanation: both(`Diez y ${WORDS_ES[ones]}: primero el 1, después el ${ones}: ${n}.`, `Ten and ${WORDS_EN[ones]}: first the 1, then the ${ones}: ${n}.`),
      scene: {
        kind: 'cards', rows: [row('La lista', 'The list', ['★ 12', '🖍️ ?'])],
        intro: both('Falta otra línea de la lista. Escuchá bien.', 'Another line of the list is missing. Listen carefully.'),
        reward: both(`La lista dice ${n}. ¡Lista completa!`, `The list says ${n}. The list is done!`),
      },
    };
  },

  // "Ana has 6 balls and Leo also has 6. How many?"
  'g1-double': (rng) => {
    const n = rng.nextInt(2, 10);
    const thing = rng.pick([{ es: 'pelotas', en: 'balls', emoji: '⚽', many: 'Cuántas' }, { es: 'bloques', en: 'blocks', emoji: '🧱', many: 'Cuántos' }, { es: 'autitos', en: 'toy cars', emoji: '🚗', many: 'Cuántos' }]);
    const [a, b] = shuffled(rng, FRIENDS).slice(0, 2);
    return {
      prompt: both(`${a} tiene ${n} ${thing.es} y ${b} también tiene ${n}. ¿${thing.many} hay en total?`, `${a} has ${n} ${thing.en} and ${b} also has ${n}. How many are there in all?`),
      correct: same(2 * n), wrong: [], typed: true,
      hint: both(`Las dos filas son iguales. ¿Cuánto es ${n} + ${n}?`, `Both rows are equal. What is ${n} + ${n}?`),
      explanation: both(`${n} + ${n} = ${2 * n}: un doble.`, `${n} + ${n} = ${2 * n}: a double.`),
      scene: {
        kind: 'groups', rows: [row(a, a, repeat(n, thing.emoji)), row(b, b, repeat(n, thing.emoji))],
        intro: both('Otros dos amigos traen lo mismo.', 'Two other friends bring the same amount.'),
        reward: both(`Son ${2 * n}: dos grupos iguales.`, `That is ${2 * n}: two equal groups.`),
      },
    };
  },

  // "For 6 + 7, which double helps?"
  'g1-near-double': (rng) => {
    const n = rng.nextInt(2, 9);
    return {
      prompt: both(`Para ${n} + ${n + 1}, Sol piensa en un doble. ¿Cuál sirve?`, `For ${n} + ${n + 1}, Sol thinks of a double. Which one works?`),
      correct: both(`${n} + ${n} = ${2 * n}, y uno más`, `${n} + ${n} = ${2 * n}, and one more`),
      wrong: [both(`${n} + ${n} = ${2 * n}, y uno menos`, `${n} + ${n} = ${2 * n}, and one less`), both(`${n + 1} + ${n + 1} = ${2 * n + 2}, y uno más`, `${n + 1} + ${n + 1} = ${2 * n + 2}, and one more`)],
      hint: both(`Tapá un bloque de la fila de ${n + 1}. ¿Qué doble queda?`, `Cover one block in the row of ${n + 1}. Which double is left?`),
      explanation: both(`${n + 1} es uno más que ${n}: ${n} + ${n + 1} = ${n} + ${n} + 1 = ${2 * n + 1}.`, `${n + 1} is one more than ${n}: ${n} + ${n + 1} = ${n} + ${n} + 1 = ${2 * n + 1}.`),
      scene: {
        kind: 'groups', rows: [row('Sol', 'Sol', repeat(n, '🧱')), row('Paz', 'Paz', repeat(n + 1, '🧱'))],
        intro: both('Sol y Paz arman otra torre. Casi un doble.', 'Sol and Paz build another tower. Almost a double.'),
        reward: both(`${n} + ${n} + 1 = ${2 * n + 1} bloques en la torre.`, `${n} + ${n} + 1 = ${2 * n + 1} blocks in the tower.`),
      },
    };
  },

  // "{name} has one $5 coin and two $1 coins. How many pesos?"
  'g1-coins-total': (rng) => {
    let fives = rng.nextInt(0, 2);
    const twos = rng.nextInt(0, 3);
    let ones = rng.nextInt(0, 4);
    if (fives === 0 && twos === 0) fives = 1;
    if (fives + twos + ones < 2) ones += 2;
    const coins = coinList(fives, twos, ones);
    const total = 5 * fives + 2 * twos + ones;
    return {
      prompt: both(`En el monedero hay ${coinWords(coins)['es-AR']}. ¿Cuántos pesos hay?`, `The purse holds ${coinWords(coins)['en-US']}. How many pesos is that?`),
      correct: same(total), wrong: [], typed: true,
      hint: both('Empezá por la moneda más grande y seguí contando lo que vale cada una.', 'Start with the biggest coin and count on what each one is worth.'),
      explanation: both(`${coins.join(' + ')} = $${total}.`, `${coins.join(' + ')} = $${total}.`),
      scene: {
        kind: 'groups', rows: [row('Monedero', 'Purse', coins)],
        intro: both('Otro amigo abre su monedero.', 'Another friend opens their purse.'),
        reward: both(`Hay $${total} para el kiosco.`, `There is $${total} for the kiosk.`),
      },
    };
  },

  // "The juice costs $8. Which coins pay exactly $8?"
  'g1-exact-coins': (rng) => {
    const fives = rng.nextInt(1, 2);
    const twos = rng.nextInt(0, 2);
    const ones = rng.nextInt(1, 2);
    const price = 5 * fives + 2 * twos + ones;
    const right = coinList(fives, twos, ones);
    // One coin short, and the $5 traded for a $2 (counting coins, not value).
    const short = coinList(fives, twos, ones - 1);
    const swapped = coinList(fives - 1, twos + 1, ones);
    const item = rng.pick([{ es: 'El jugo', en: 'The juice', emoji: '🥤' }, { es: 'El helado', en: 'The ice cream', emoji: '🍦' }, { es: 'La galletita', en: 'The cookie', emoji: '🍪' }]);
    return {
      prompt: both(`${item.es} cuesta $${price}. ¿Qué monedas pagan justo $${price}?`, `${item.en} costs $${price}. Which coins pay exactly $${price}?`),
      correct: coinWords(right),
      wrong: [coinWords(short.length ? short : ['$1']), coinWords(swapped.length ? swapped : ['$2'])],
      hint: both('Sumá cada grupo de monedas, empezando por la más grande.', 'Add up each set of coins, starting with the biggest.'),
      explanation: both(`${right.join(' + ')} = $${price}.`, `${right.join(' + ')} = $${price}.`),
      scene: {
        kind: 'cards', rows: [row('Precio', 'Price', [`${item.emoji} $${price}`])],
        intro: both('Otra compra en el kiosco: hay que pagar justo.', 'Another purchase at the kiosk: pay exactly.'),
        reward: both(`{name} paga justo $${price}.`, `{name} pays exactly $${price}.`),
      },
    };
  },

  // "Look at the board for a moment. How many counters?" — five and some more.
  'g1-five-frame': (rng) => {
    const n = rng.nextInt(5, 10);
    return {
      prompt: both('Mirá el tablero un momento. ¿Cuántas fichas hay?', 'Look at the board for a moment. How many counters are there?'),
      correct: same(n), wrong: [], typed: true,
      hint: both('La fila de arriba llena son 5. Contá solo las de abajo.', 'A full top row is 5. Count only the ones below.'),
      explanation: both(`Fila llena: 5, y ${n - 5} más: ${n}.`, `A full row: 5, and ${n - 5} more: ${n}.`),
      scene: {
        kind: 'groups', rows: [row('Arriba', 'Top', repeat(5, '●')), row('Abajo', 'Bottom', [...repeat(n - 5, '●'), ...repeat(10 - n, '□')])], peek: true,
        intro: both('Otra vuelta del juego rápido.', 'Another round of the quick game.'),
        reward: both(`¡${n}! Sigue el turno.`, `${n}! Next turn.`),
      },
    };
  },

  // "Show 7 on the ten-board." — build it.
  'g1-show-on-frame': (rng) => {
    const n = rng.nextInt(3, 10);
    return {
      prompt: both(`Mostrá ${n} en el tablero de diez.`, `Show ${n} on the ten-board.`),
      correct: same(n), wrong: [], typed: true,
      build: { pile: repeat(Math.min(10, n + rng.nextInt(1, 3)), '●'), slots: 10, from: both('Fichas', 'Counters'), to: both('Tablero de diez', 'Ten-board') },
      hint: n > 5
        ? both(`Llená primero la fila de arriba: 5. ¿Cuántas faltan para ${n}?`, `Fill the top row first: 5. How many more for ${n}?`)
        : both(`Poné una ficha por vez y contá hasta ${n}.`, `Put one counter at a time and count to ${n}.`),
      explanation: n > 5
        ? both(`5 en la fila de arriba y ${n - 5} más: ${n}.`, `5 in the top row and ${n - 5} more: ${n}.`)
        : both(`${n} fichas en la fila de arriba.`, `${n} counters in the top row.`),
      scene: {
        kind: 'groups', rows: [],
        intro: both(`Ahora {name} arma el número ${n}.`, `Now {name} builds the number ${n}.`),
        reward: both(`¡${n} en el tablero!`, `${n} on the board!`),
      },
    };
  },
  // ---------- Missions added after the CABA check ----------

  // "3 plates with 4 cookies each. How many?" — equal groups (exploration, CABA first grade).
  'g1-equal-groups': (rng) => {
    const plates = rng.nextInt(2, 4);
    const each = rng.nextInt(2, 5);
    const total = plates * each;
    return {
      prompt: both(`Hay ${plates} platos con ${each} galletitas cada uno. ¿Cuántas galletitas hay?`, `There are ${plates} plates with ${each} cookies each. How many cookies are there?`),
      correct: same(total), wrong: [], typed: true,
      hint: both(`Contá de ${each} en ${each}: un plato, otro plato…`, `Count by ${each}s: one plate, another plate…`),
      explanation: both(`${Array.from({ length: plates }, () => each).join(' + ')} = ${total}.`, `${Array.from({ length: plates }, () => each).join(' + ')} = ${total}.`),
      scene: {
        kind: 'groups', rows: Array.from({ length: plates }, (_, i) => row(`Plato ${i + 1}`, `Plate ${i + 1}`, repeat(each, '🍪'))),
        intro: both('Otra mesa de merienda, con platos iguales.', 'Another snack table, with equal plates.'),
        reward: both(`${total} galletitas: alcanzan para todos.`, `${total} cookies: enough for everyone.`),
      },
    };
  },

  // "Share 10 cookies between Ana and Leo, the same for both. Put Ana's share on her plate." — build it.
  'g1-share': (rng) => {
    const people = rng.nextInt(2, 3);
    const each = rng.nextInt(2, people === 2 ? 8 : 5);
    const total = people * each;
    const names = shuffled(rng, FRIENDS).slice(0, people);
    const list = (words: string[], and: string) => words.length === 2 ? `${words[0]} ${and} ${words[1]}` : `${words[0]}, ${words[1]} ${and} ${words[2]}`;
    return {
      prompt: both(`Hay ${total} galletitas para ${list(names, 'y')}, igual para todos. Poné en el plato de ${names[0]} su parte.`, `There are ${total} cookies for ${list(names, 'and')}, the same for everyone. Put ${names[0]}’s share on their plate.`),
      correct: same(each), wrong: [], typed: true,
      build: { pile: repeat(total, '🍪'), from: both('Galletitas para repartir', 'Cookies to share'), to: both(`Plato de ${names[0]}`, `${names[0]}’s plate`) },
      hint: both(`Una galletita para cada uno, por turnos: ${names.join(', ')}… Contá las de ${names[0]}.`, `One cookie each, taking turns: ${names.join(', ')}… Count ${names[0]}’s.`),
      explanation: both(`${Array.from({ length: people }, () => each).join(' + ')} = ${total}: cada uno recibe ${each}.`, `${Array.from({ length: people }, () => each).join(' + ')} = ${total}: each gets ${each}.`),
      scene: {
        kind: 'groups', rows: [],
        intro: both('Repartimos otra vez, en partes iguales.', 'We share again, in equal parts.'),
        reward: both(`Cada uno recibe ${each}. ¡Partes iguales!`, `Each gets ${each}. Equal shares!`),
      },
    };
  },

  // "The balance goes down on the watermelon's side. Which is heavier?"
  'g1-heavier': (rng) => {
    const pair = rng.pick(PAIRS_BY_WEIGHT);
    const level = rng.nextInt(0, 3) === 0;
    const heavyLeft = rng.nextInt(0, 1) === 0;
    const [left, right] = heavyLeft ? [pair.heavy, pair.light] : [pair.light, pair.heavy];
    const name = (thing: { es: string; en: string }) => cap(both(thing.es, thing.en));
    if (level) {
      return {
        prompt: both(`Ponemos ${left.es} y ${right.es} en la balanza y los platillos quedan parejos. ¿Qué pesa más?`, `We put ${left.en} and ${right.en} on the balance and the pans stay level. Which is heavier?`),
        correct: both('Pesan lo mismo', 'They weigh the same'),
        wrong: [name(left), name(right)],
        hint: both('Si ningún platillo baja, ¿alguno pesa más?', 'If neither pan goes down, is one heavier?'),
        explanation: both('Los platillos parejos dicen que pesan lo mismo.', 'Level pans say they weigh the same.'),
        scene: {
          kind: 'groups', rows: [row('Un platillo', 'One pan', [left.emoji]), row('El otro platillo', 'The other pan', [right.emoji])],
          intro: both('Mirá los platillos: ¿alguno baja?', 'Look at the pans: does one go down?'),
          reward: both('¡Pesan lo mismo! La balanza quedó pareja.', 'They weigh the same! The balance stayed level.'),
        },
      };
    }
    return {
      prompt: both(`La balanza baja del lado de ${pair.heavy.es} y sube del lado de ${pair.light.es}. ¿Qué pesa más?`, `The balance goes down on the side of ${pair.heavy.en} and up on the side of ${pair.light.en}. Which is heavier?`),
      correct: name(pair.heavy),
      wrong: [name(pair.light), both('Pesan lo mismo', 'They weigh the same')],
      hint: both('El platillo que baja tiene lo más pesado.', 'The pan that goes down holds the heavier thing.'),
      explanation: both(`Baja el platillo de ${pair.heavy.es}: pesa más.`, `The pan with ${pair.heavy.en} goes down: it is heavier.`),
      scene: {
        kind: 'groups', rows: [row('⬇ Baja', '⬇ Goes down', [pair.heavy.emoji]), row('⬆ Sube', '⬆ Goes up', [pair.light.emoji])],
        intro: both('Otra pesada en la balanza del jardín.', 'Another weighing on the garden balance.'),
        reward: both(`${name(pair.heavy)['es-AR']} pesa más.`, `${name(pair.heavy)['en-US']} is heavier.`),
      },
    };
  },

  // "The ball balances with 4 equal toy bricks. How many bricks does it weigh?"
  'g1-balance-bricks': (rng) => {
    const thing = rng.pick([{ es: 'La pelota', en: 'The ball', emoji: '⚽' }, { es: 'El osito', en: 'The teddy bear', emoji: '🧸' }, { es: 'El autito', en: 'The toy car', emoji: '🚗' }, { es: 'La manzana', en: 'The apple', emoji: '🍎' }]);
    const bricks = rng.nextInt(2, 9);
    return {
      prompt: both(`${thing.es} queda pareja con ${bricks} ladrillitos iguales. ¿Cuántos ladrillitos pesa?`, `${thing.en} balances with ${bricks} equal toy bricks. How many toy bricks does it weigh?`),
      correct: same(bricks), wrong: [], typed: true, unit: both('ladrillitos', 'toy bricks'),
      hint: both('Parejos quiere decir que pesan lo mismo. Contá los ladrillitos.', 'Level means they weigh the same. Count the toy bricks.'),
      explanation: both(`Pesa lo mismo que ${bricks} ladrillitos.`, `It weighs the same as ${bricks} toy bricks.`),
      scene: {
        kind: 'groups', rows: [row('Un platillo', 'One pan', [thing.emoji]), row('El otro platillo', 'The other pan', repeat(bricks, '🧱'))],
        intro: both('Los platillos quedan parejos.', 'The pans stay level.'),
        reward: both(`Pesa ${bricks} ladrillitos. ¡Medimos con la balanza!`, `It weighs ${bricks} toy bricks. We measured with the balance!`),
      },
    };
  },

  // "What time does the clock show?" — whole hours only.
  'g1-clock-hour': (rng) => {
    const hour = rng.nextInt(1, 12);
    return {
      prompt: both('Mirá el reloj del jardín. ¿Qué hora es?', 'Look at the garden clock. What time is it?'),
      correct: same(hour), wrong: [], typed: true,
      hint: both('Mirá la aguja corta: ¿a qué número señala?', 'Look at the short hand: which number does it point to?'),
      explanation: both(`La aguja corta señala el ${hour} y la larga el 12: son las ${hour}.`, `The short hand points to ${hour} and the long one to 12: it is ${hour} o’clock.`),
      scene: {
        kind: 'groups', rows: [row('Reloj', 'Clock', [CLOCK[hour - 1]])],
        intro: both('Otra hora en el reloj del jardín.', 'Another time on the garden clock.'),
        reward: both(`Son las ${hour} en punto.`, `It is ${hour} o’clock.`),
      },
    };
  },

  // "We have lunch at 12 and a snack at 5. What do we do first?"
  'g1-hour-order': (rng) => {
    const [first, later] = shuffled(rng, DAY_EVENTS.slice(0, 3)).slice(0, 2).sort((a, b) => DAY_EVENTS.indexOf(a) - DAY_EVENTS.indexOf(b));
    const clock = (hour: number) => CLOCK[hour - 1];
    return {
      prompt: both(`A las ${first.hour} y a las ${later.hour} pasan dos cosas: ${first.es.toLowerCase()} y ${later.es.toLowerCase()}. ¿Qué hacemos primero en el día?`, `At ${first.hour} and at ${later.hour} two things happen: ${first.en.toLowerCase()} and ${later.en.toLowerCase()}. What do we do first in the day?`),
      correct: both(first.es, first.en),
      wrong: [both(later.es, later.en), both('Las dos cosas a la vez', 'Both at the same time')],
      hint: both('Pensá en tu día: ¿qué hacés a la mañana y qué a la tarde?', 'Think about your day: what do you do in the morning and what in the afternoon?'),
      explanation: both(`${first.es} va antes en el día que ${later.es.toLowerCase()}.`, `${first.en} comes earlier in the day than ${later.en.toLowerCase()}.`),
      scene: {
        kind: 'cards', rows: [row('Horas del día', 'Hours of the day', [both(`${clock(later.hour)} ${later.es}`, `${clock(later.hour)} ${later.en}`), both(`${clock(first.hour)} ${first.es}`, `${clock(first.hour)} ${first.en}`)])],
        after: [row('En orden', 'In order', [both(`${clock(first.hour)} ${first.es}`, `${clock(first.hour)} ${first.en}`), both(`${clock(later.hour)} ${later.es}`, `${clock(later.hour)} ${later.en}`)])],
        intro: both('Ordenamos dos momentos del día.', 'We order two moments of the day.'),
        reward: both(`Primero: ${first.es.toLowerCase()}.`, `First: ${first.en.toLowerCase()}.`),
      },
    };
  },
};
