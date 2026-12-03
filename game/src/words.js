// VOWEL THIEF — the word list and skeleton builder.
// Every word is an original clue + common English word authored for this game.
// A skeleton hides every vowel behind a blank: COMPUTER becomes C_MPUT_R.
// The clue disambiguates skeletons that could fill more than one way.
export const VOWELS = ['A', 'E', 'I', 'O', 'U'];

export const WORDS = [
  { word: 'COMPUTER', clue: 'a machine that runs programs' },
  { word: 'BUTTERFLY', clue: 'a flying insect with painted wings' },
  { word: 'LANTERN', clue: 'a lamp you carry in the dark' },
  { word: 'MYSTERY', clue: 'a puzzle nobody can explain yet' },
  { word: 'JOURNEY', clue: 'a long trip from one place to another' },
  { word: 'CAPTAIN', clue: 'the person who commands a ship' },
  { word: 'DRAGON', clue: 'a fire-breathing beast of legend' },
  { word: 'CASTLE', clue: 'a stone fortress with towers' },
  { word: 'TREASURE', clue: 'gold and jewels buried or hidden' },
  { word: 'RAINBOW', clue: 'colours arched across the sky after rain' },
  { word: 'THUNDER', clue: 'the loud rumble that follows lightning' },
  { word: 'MOUNTAIN', clue: 'a giant of rock that touches the clouds' },
  { word: 'RIVER', clue: 'water that flows down to the sea' },
  { word: 'OCEAN', clue: 'the vast salty water covering most of Earth' },
  { word: 'FOREST', clue: 'a wide land thick with trees' },
  { word: 'GARDEN', clue: 'a plot where flowers and vegetables grow' },
  { word: 'MARKET', clue: 'a place where traders sell their goods' },
  { word: 'BRIDGE', clue: 'a span that carries you over water' },
  { word: 'WIZARD', clue: 'a keeper of spells and old magic' },
  { word: 'PIRATE', clue: 'a sea robber hunting buried gold' },
  { word: 'SAILOR', clue: 'one who works the ropes and sails' },
  { word: 'ANCHOR', clue: 'heavy iron that holds a ship still' },
  { word: 'CANDLE', clue: 'wax and wick that burns to give light' },
  { word: 'WINDOW', clue: 'glass that lets you see outside' },
  { word: 'MIRROR', clue: 'polished glass that shows your face' },
  { word: 'SILVER', clue: 'a pale precious metal, second to gold' },
  { word: 'GOLDEN', clue: 'shining like the metal of kings' },
  { word: 'BANANA', clue: 'a curved yellow fruit' },
  { word: 'TOMATO', clue: 'a red fruit often mistaken for a vegetable' },
  { word: 'CARROT', clue: 'an orange root rabbits love' },
  { word: 'RABBIT', clue: 'a long-eared hopper of the fields' },
  { word: 'TURTLE', clue: 'a slow walker carrying its own house' },
  { word: 'MONKEY', clue: 'a tree-swinging chatterer with a tail' },
  { word: 'ELEPHANT', clue: 'the largest land animal, with a trunk' },
  { word: 'GIRAFFE', clue: 'the tallest animal, with a very long neck' },
  { word: 'PENGUIN', clue: 'a flightless bird that waddles on ice' },
  { word: 'DOLPHIN', clue: 'a clever swimmer that leaps from waves' },
  { word: 'VOLCANO', clue: 'a mountain that erupts with fire' },
  { word: 'ISLAND', clue: 'land surrounded on every side by water' },
  { word: 'ROCKET', clue: 'a craft that blasts up into space' },
  { word: 'GUITAR', clue: 'six strings you strum to make music' },
  { word: 'PIANO', clue: 'eighty-eight keys of black and white' },
  { word: 'VIOLIN', clue: 'a small stringed instrument played with a bow' },
  { word: 'TRUMPET', clue: 'a brass horn that blares a fanfare' },
  { word: 'HAMMER', clue: 'a tool for driving nails' },
  { word: 'LADDER', clue: 'two rails and rungs for climbing up' },
  { word: 'POCKET', clue: 'a small pouch sewn into your clothes' },
  { word: 'BASKET', clue: 'a woven container for carrying things' },
  { word: 'LETTER', clue: 'a written message sent to someone' },
  { word: 'NUMBER', clue: 'a figure you count with' },
];

export const ROUND_WORDS = 10;

/** A tiny deterministic PRNG so a seed always deals the same round. */
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Deal `count` words for a round, shuffled by seed, never repeating a word. */
export function dealRound(seed, count = ROUND_WORDS) {
  const rand = mulberry32(seed);
  const pool = [...WORDS];
  for (let i = pool.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rand() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return pool.slice(0, count);
}

/** The consonant skeleton of a word: vowels become blanks, consonants stay. */
export function skeletonOf(word) {
  return [...word].map((ch) => (VOWELS.includes(ch) ? '_' : ch));
}

/** The vowels a word needs, in order, one per blank. */
export function vowelsOf(word) {
  return [...word].filter((ch) => VOWELS.includes(ch));
}

/** How many blanks a skeleton has. */
export function blankCount(word) {
  return vowelsOf(word).length;
}
