import type { WordIcon } from "@/components/primer/icons";
import { HOLIDAY_WORDS } from "./holidayWords.ts";

export type WordItem = {
  text: string;
  parts: string[];
  meaning: string;
  icon?: WordIcon;
  /** A whole word we say, not sound out letter by letter. */
  sight?: boolean;
};

export type DayPlan = {
  day: number;
  week: 1 | 2 | 3 | 4;
  title: string;
  family: string;
  coach: string;
  words: WordItem[];
  /** Sentence the child copies. */
  copy: string;
  sight: string[];
  story: string[];
};

export const WEEKS = [
  {
    week: 1,
    title: "Little words and short words",
    blurb: "10 words a day. Start with two-letter words and build related short words.",
  },
  {
    week: 2,
    title: "Three-letter words",
    blurb: "12 words a day. Practise short-vowel word families.",
  },
  {
    week: 3,
    title: "Four-letter words",
    blurb: "14 words a day. Meet common blends and four-letter words.",
  },
  {
    week: 4,
    title: "Longer words and fluent reading",
    blurb: "16 words a day, including five-letter words and a few longer familiar words.",
  },
] as const;

const w = (
  text: string,
  parts: string[],
  meaning: string,
  icon?: WordIcon,
  sight?: boolean,
): WordItem => ({ text, parts, meaning, icon, sight });

export const DAYS: DayPlan[] = [
  {
    day: 1,
    week: 1,
    title: "Words with a",
    family: "am · at · an · as",
    coach: "Point under each letter. Say the word, then the child says it after you.",
    words: [
      w("am", ["a", "m"], "I am here.", "User"),
      w("at", ["a", "t"], "Look at the star.", "Star"),
      w("an", ["a", "n"], "An egg.", "Egg"),
      w("as", ["a", "s"], "As kind as a heart.", "Heart"),
    ],
    copy: "I am big",
    sight: ["I"],
    story: ["I am big.", "Look at the star.", "An egg is an egg."],
  },
  {
    day: 2,
    week: 1,
    title: "Words with i",
    family: "in · it · is · if",
    coach: "These short words show up all day. Say them until they feel easy.",
    words: [
      w("in", ["i", "n"], "In the cup."),
      w("it", ["i", "t"], "It is a bug.", "Bug"),
      w("is", ["i", "s"], "It is the sun.", "Sun"),
      w("if", ["i", "f"], "If it rains.", "CloudRain"),
    ],
    copy: "It is in",
    sight: [],
    story: ["It is the sun.", "A bug is in it.", "If it rains, we go in."],
  },
  {
    day: 3,
    week: 1,
    title: "On and up",
    family: "on · up · us · or",
    coach: "Use a finger to show on and up. The body helps the word stick.",
    words: [
      w("on", ["o", "n"], "On the book.", "BookOpen"),
      w("up", ["u", "p"], "Up we go.", "ArrowBigUp"),
      w("us", ["u", "s"], "Come with us.", "User"),
      w("or", ["o", "r"], "Cat or dog.", "Cat"),
    ],
    copy: "Go on up",
    sight: [],
    story: ["It is on the book.", "Come with us.", "Up we go."],
  },
  {
    day: 4,
    week: 1,
    title: "Go, me, we, be",
    family: "go · me · we · be",
    coach: "Say the word, then do it. Go. Point to me. Wave for we.",
    words: [
      w("go", ["g", "o"], "Go now.", "Footprints"),
      w("me", ["m", "e"], "See me.", "User"),
      w("we", ["w", "e"], "We can go.", "Baby"),
      w("be", ["b", "e"], "Be kind.", "Heart"),
    ],
    copy: "We can go",
    sight: [],
    story: ["We can go.", "See me.", "Be kind."],
  },
  {
    day: 5,
    week: 1,
    title: "Little words we need",
    family: "so · no · my · by",
    coach: "No is a strong word. Let the child say it with a clear stop of the hand.",
    words: [
      w("so", ["s", "o"], "I am so glad.", "Smile"),
      w("no", ["n", "o"], "No. Stop.", "Hand"),
      w("my", ["m", "y"], "My bag.", "Backpack"),
      w("by", ["b", "y"], "By the tree.", "TreeDeciduous"),
    ],
    copy: "It is my bag",
    sight: [],
    story: ["It is my bag.", "No, it is by the tree.", "I am so glad."],
  },
  {
    day: 6,
    week: 1,
    title: "To, do, he, of",
    family: "to · do · he · of",
    coach: "Of does not sound like its letters. We learn of as a whole word.",
    words: [
      w("to", ["t", "o"], "To school.", "School"),
      w("do", ["d", "o"], "Do the work.", "Pencil"),
      w("he", ["h", "e"], "He can go.", "User"),
      w("of", ["of"], "A cup of milk.", "Milk", true),
    ],
    copy: "He can do it",
    sight: [],
    story: ["He can do it.", "We go to school.", "A cup of milk."],
  },
  {
    day: 7,
    week: 1,
    title: "Remember the little words",
    family: "Review",
    coach: "No new words today. If one sticks, say it three times, then write the line.",
    words: [
      w("at", ["a", "t"], "Look at it.", "Star"),
      w("in", ["i", "n"], "In the cup."),
      w("on", ["o", "n"], "On the book.", "BookOpen"),
      w("go", ["g", "o"], "We go.", "Footprints"),
    ],
    copy: "We go up",
    sight: [],
    story: ["We go up.", "It is on the book.", "Look at it."],
  },
  {
    day: 8,
    week: 2,
    title: "The at family",
    family: "the · cat · hat · sat",
    coach: "The is a whole word. Then slide c-a-t. At the end you hear at.",
    words: [
      w("the", ["the"], "The cat.", "Cat", true),
      w("cat", ["c", "a", "t"], "A cat.", "Cat"),
      w("hat", ["h", "a", "t"], "A hat."),
      w("sat", ["s", "a", "t"], "Sat on a chair.", "Armchair"),
    ],
    copy: "The cat sat",
    sight: [],
    story: ["The cat sat.", "The hat is on the cat.", "I sat by the cat."],
  },
  {
    day: 9,
    week: 2,
    title: "The an family",
    family: "man · can · pan · fan",
    coach: "If you can read at, you can read an. Only the vowel changes.",
    words: [
      w("man", ["m", "a", "n"], "A man.", "User"),
      w("can", ["c", "a", "n"], "I can go."),
      w("pan", ["p", "a", "n"], "A pan."),
      w("fan", ["f", "a", "n"], "A fan.", "Fan"),
    ],
    copy: "The man can",
    sight: ["The"],
    story: ["The man can go.", "A pan and a fan.", "I can fan it."],
  },
  {
    day: 10,
    week: 2,
    title: "The ig family",
    family: "pig · big · dig · wig",
    coach: "Stretch the sounds: p… i… g. Then say them faster until pig pops out.",
    words: [
      w("pig", ["p", "i", "g"], "A pig."),
      w("big", ["b", "i", "g"], "A big bug.", "Bug"),
      w("dig", ["d", "i", "g"], "Dig in the mud."),
      w("wig", ["w", "i", "g"], "A wig on the man."),
    ],
    copy: "A big pig",
    sight: ["A"],
    story: ["A big pig.", "The pig can dig.", "The wig is big."],
  },
  {
    day: 11,
    week: 2,
    title: "The op family",
    family: "hop · top · mop · pot",
    coach: "Hop while you say hop. Moving and reading together helps it stay.",
    words: [
      w("hop", ["h", "o", "p"], "Hop up.", "Footprints"),
      w("top", ["t", "o", "p"], "The top.", "ArrowBigUp"),
      w("mop", ["m", "o", "p"], "A mop."),
      w("pot", ["p", "o", "t"], "A pot."),
    ],
    copy: "Hop to the top",
    sight: ["to", "the"],
    story: ["Hop to the top.", "The mop is by the pot.", "I can hop."],
  },
  {
    day: 12,
    week: 2,
    title: "The un family",
    family: "sun · run · fun · bun",
    coach: "Sun, run, fun. Same ending. Let the child find the pattern before you tell it.",
    words: [
      w("sun", ["s", "u", "n"], "The sun.", "Sun"),
      w("run", ["r", "u", "n"], "Run to me.", "Footprints"),
      w("fun", ["f", "u", "n"], "It is fun.", "Smile"),
      w("bun", ["b", "u", "n"], "A bun."),
    ],
    copy: "Run in the sun",
    sight: ["in", "the"],
    story: ["Run in the sun.", "It is fun.", "The bun is in the sun."],
  },
  {
    day: 13,
    week: 2,
    title: "Bed, red, pet, wet",
    family: "ed · et",
    coach: "E in the middle says its short sound, as in bed and pet.",
    words: [
      w("bed", ["b", "e", "d"], "A bed.", "Bed"),
      w("red", ["r", "e", "d"], "A red heart.", "Heart"),
      w("pet", ["p", "e", "t"], "A pet cat.", "Cat"),
      w("wet", ["w", "e", "t"], "Wet in the rain.", "CloudRain"),
    ],
    copy: "A red bed",
    sight: ["A"],
    story: ["The pet is on the bed.", "The bed is red.", "It is wet."],
  },
  {
    day: 14,
    week: 2,
    title: "Remember three letters",
    family: "Review",
    coach: "Blend without help if you can. Cover the word, then write it.",
    words: [
      w("cat", ["c", "a", "t"], "The cat.", "Cat"),
      w("sun", ["s", "u", "n"], "The sun.", "Sun"),
      w("hop", ["h", "o", "p"], "Hop.", "Footprints"),
      w("bed", ["b", "e", "d"], "The bed.", "Bed"),
    ],
    copy: "The cat can hop",
    sight: ["The", "can"],
    story: ["The cat can hop.", "The sun is up.", "The pet is on the bed."],
  },
  {
    day: 15,
    week: 3,
    title: "Animals with four letters",
    family: "fish · bird · worm · crab",
    coach: "Sh is one sound. Fish is f-i-sh, not f-i-s-h as four sounds.",
    words: [
      w("fish", ["f", "i", "sh"], "A fish.", "Fish"),
      w("bird", ["b", "ir", "d"], "A bird.", "Bird"),
      w("worm", ["w", "or", "m"], "A worm."),
      w("crab", ["c", "r", "ab"], "A crab."),
    ],
    copy: "A fish and a bird",
    sight: ["A", "and", "a"],
    story: ["A fish and a bird.", "The worm is in the mud.", "The crab is by the fish."],
  },
  {
    day: 16,
    week: 3,
    title: "In the house",
    family: "book · door · milk · lamp",
    coach: "Oo in book is the short sound. Say book, not boo-k with a long oo.",
    words: [
      w("book", ["b", "oo", "k"], "A book.", "BookOpen"),
      w("door", ["d", "oor"], "The door.", "DoorOpen"),
      w("milk", ["m", "i", "lk"], "A cup of milk.", "Milk"),
      w("lamp", ["l", "a", "mp"], "A lamp.", "Lamp"),
    ],
    copy: "The book is by the door",
    sight: ["The", "is", "by"],
    story: ["The book is by the door.", "Milk is in the cup.", "The lamp is on."],
  },
  {
    day: 17,
    week: 3,
    title: "Outside",
    family: "tree · star · moon · rain",
    coach: "Ee in tree is one sound. Ai in rain is one sound. Two letters, one sound.",
    words: [
      w("tree", ["t", "r", "ee"], "A tree.", "TreeDeciduous"),
      w("star", ["s", "t", "ar"], "A star.", "Star"),
      w("moon", ["m", "oo", "n"], "The moon.", "Moon"),
      w("rain", ["r", "ai", "n"], "The rain.", "CloudRain"),
    ],
    copy: "The moon and a star",
    sight: ["The", "and", "a"],
    story: ["The moon and a star.", "Rain is on the tree.", "We go in if it rains."],
  },
  {
    day: 18,
    week: 3,
    title: "Play",
    family: "ball · jump · play · drum",
    coach: "Ay in play says the name of a. Jump ends with the mp blend.",
    words: [
      w("ball", ["b", "a", "ll"], "A ball."),
      w("jump", ["j", "u", "mp"], "Jump up.", "Footprints"),
      w("play", ["p", "l", "ay"], "We play.", "Smile"),
      w("drum", ["d", "r", "um"], "A drum.", "Drum"),
    ],
    copy: "Play the drum",
    sight: ["the"],
    story: ["We play.", "Jump to the ball.", "Play the drum."],
  },
  {
    day: 19,
    week: 3,
    title: "Food on the table",
    family: "cake · soup · corn · roll",
    coach: "Silent e on cake makes the a say its name. Compare cat and cake.",
    words: [
      w("cake", ["c", "a", "ke"], "A cake.", "Cake"),
      w("soup", ["s", "ou", "p"], "Hot soup."),
      w("corn", ["c", "or", "n"], "Corn.", "Leaf"),
      w("roll", ["r", "o", "ll"], "A roll."),
    ],
    copy: "The cake is hot",
    sight: ["The", "is"],
    story: ["The cake is hot.", "Soup and corn and a roll.", "We sit at the table."],
  },
  {
    day: 20,
    week: 3,
    title: "Hand, ship, flag, nest",
    family: "blends",
    coach: "Sh, fl, and st are stuck together. Say the blend as one push of air.",
    words: [
      w("hand", ["h", "a", "nd"], "My hand.", "Hand"),
      w("ship", ["sh", "i", "p"], "A ship.", "Ship"),
      w("flag", ["f", "l", "ag"], "A flag.", "Flag"),
      w("nest", ["n", "e", "st"], "A nest.", "Egg"),
    ],
    copy: "A flag on a ship",
    sight: ["A", "on", "a"],
    story: ["A flag on a ship.", "The nest is in the tree.", "My hand is up."],
  },
  {
    day: 21,
    week: 3,
    title: "Remember four letters",
    family: "Review",
    coach: "Read the story first with your ears (Hear it), then with your eyes.",
    words: [
      w("fish", ["f", "i", "sh"], "A fish.", "Fish"),
      w("book", ["b", "oo", "k"], "A book.", "BookOpen"),
      w("tree", ["t", "r", "ee"], "A tree.", "TreeDeciduous"),
      w("cake", ["c", "a", "ke"], "A cake.", "Cake"),
    ],
    copy: "A bird in the tree",
    sight: ["A", "in", "the"],
    story: ["A bird in the tree.", "The fish is by the ship.", "The cake is in the book."],
  },
  {
    day: 22,
    week: 4,
    title: "Home words",
    family: "apple · house · table · chair",
    coach: "Break the long word into chunks. Apple is ap-ple. Do not rush the middle.",
    words: [
      w("apple", ["ap", "ple"], "An apple.", "Apple"),
      w("house", ["h", "ou", "se"], "A house.", "House"),
      w("table", ["t", "a", "ble"], "A table.", "Table"),
      w("chair", ["ch", "air"], "A chair.", "Armchair"),
    ],
    copy: "A chair and a table",
    sight: ["A", "and", "a"],
    story: ["A chair and a table.", "The apple is on the table.", "We go in the house."],
  },
  {
    day: 23,
    week: 4,
    title: "People words",
    family: "happy · smile · friend · child",
    coach: "Happy has a doubled p. We say one p. Friend has the ie that says the short e sound.",
    words: [
      w("happy", ["h", "ap", "py"], "I am happy.", "Smile"),
      w("smile", ["sm", "ile"], "A smile.", "Smile"),
      w("friend", ["fr", "ie", "nd"], "A friend.", "Heart"),
      w("child", ["ch", "il", "d"], "A child.", "Baby"),
    ],
    copy: "I am happy",
    sight: ["I", "am"],
    story: ["I am happy.", "The child can smile.", "My friend is at the house."],
  },
  {
    day: 24,
    week: 4,
    title: "Outside again",
    family: "water · plant · cloud · stone",
    coach: "Water starts with w, not a letter name. Plant begins with the pl blend.",
    words: [
      w("water", ["w", "a", "ter"], "Water.", "Droplets"),
      w("plant", ["pl", "ant"], "A plant.", "Flower2"),
      w("cloud", ["cl", "oud"], "A cloud.", "Cloud"),
      w("stone", ["st", "one"], "A stone.", "Mountain"),
    ],
    copy: "A plant and water",
    sight: ["A", "and"],
    story: ["A plant and water.", "The cloud is by the moon.", "A stone is by the tree."],
  },
  {
    day: 25,
    week: 4,
    title: "School words",
    family: "pencil · paper · learn · class",
    coach: "These are the tools of writing. Say the word, then hold the real thing if you have it.",
    words: [
      w("pencil", ["pen", "cil"], "A pencil.", "Pencil"),
      w("paper", ["pa", "per"], "Paper.", "Notebook"),
      w("learn", ["l", "ear", "n"], "We learn.", "School"),
      w("class", ["cl", "ass"], "The class.", "Backpack"),
    ],
    copy: "I can learn",
    sight: ["I", "can"],
    story: ["I can learn.", "The pencil is on the paper.", "The class can read."],
  },
  {
    day: 26,
    week: 4,
    title: "Green, bread, grape, candy",
    family: "food and colour",
    coach: "Ea in bread says short e, not the long e of read. Grape has the long a from the silent e.",
    words: [
      w("green", ["gr", "een"], "Green leaf.", "Leaf"),
      w("bread", ["br", "ead"], "Bread."),
      w("grape", ["gr", "ape"], "A grape.", "Grape"),
      w("candy", ["c", "an", "dy"], "Candy.", "Candy"),
    ],
    copy: "Bread and grape",
    sight: ["and"],
    story: ["Bread and a grape.", "The leaf is green.", "The candy is by the bread."],
  },
  {
    day: 27,
    week: 4,
    title: "More animals",
    family: "puppy · bunny · whale · snail",
    coach: "Y at the end of puppy and bunny says the long e sound.",
    words: [
      w("puppy", ["p", "u", "ppy"], "A puppy.", "Dog"),
      w("bunny", ["b", "u", "nny"], "A bunny.", "Rabbit"),
      w("whale", ["wh", "ale"], "A whale."),
      w("snail", ["sn", "ail"], "A snail.", "Snail"),
    ],
    copy: "A bunny and a puppy",
    sight: ["A", "and", "a"],
    story: ["A bunny and a puppy.", "The snail is on the stone.", "The whale is in the water."],
  },
  {
    day: 28,
    week: 4,
    title: "Do the word",
    family: "stand · drink · sleep · plant",
    coach: "Act the word after you read it. Stand. Pretend to drink. Close eyes for sleep.",
    words: [
      w("stand", ["st", "and"], "Stand up.", "PersonStanding"),
      w("drink", ["dr", "ink"], "Drink water.", "GlassWater"),
      w("sleep", ["sl", "eep"], "Sleep in the bed.", "Bed"),
      w("plant", ["pl", "ant"], "Plant a seed.", "Leaf"),
    ],
    copy: "Stand and drink",
    sight: ["and"],
    story: ["Stand and drink.", "The child can sleep.", "We plant by the house."],
  },
  {
    day: 29,
    week: 4,
    title: "Read a little",
    family: "house · water · happy · bread",
    coach: "Yesterday’s words come back. Reading is remembering, not only meeting new words.",
    words: [
      w("house", ["h", "ou", "se"], "The house.", "House"),
      w("water", ["w", "a", "ter"], "Water.", "Droplets"),
      w("happy", ["h", "ap", "py"], "Happy.", "Smile"),
      w("bread", ["br", "ead"], "Bread."),
    ],
    copy: "I am happy",
    sight: ["I", "am"],
    story: ["I am happy.", "Bread is on the table.", "Water is in the house."],
  },
  {
    day: 30,
    week: 4,
    title: "I can read and write",
    family: "The last day",
    coach: "Read the story aloud. Then write the line without peeking if you can.",
    words: [
      w("write", ["wr", "ite"], "I can write.", "Pencil"),
      w("apple", ["ap", "ple"], "An apple.", "Apple"),
      w("house", ["h", "ou", "se"], "The house.", "House"),
      w("smile", ["sm", "ile"], "A smile.", "Smile"),
    ],
    copy: "I can write",
    sight: ["I", "can"],
    story: [
      "I can write.",
      "The cat sat.",
      "We go to the house.",
      "I am happy.",
    ],
  },
];

// Preserve every original word and its illustration. Reuse familiar icons where available.
const originalIcons = new Map(DAYS.flatMap(day => day.words).filter(word => word.icon).map(word => [word.text, word.icon!]));
const extraIcons: Partial<Record<string, WordIcon>> = {
  bag: "Backpack", cup: "GlassWater", bee: "Bug", pen: "Pencil", dog: "Dog",
  cat: "Cat", bed: "Bed", sun: "Sun", moon: "Moon", desk: "Table",
  seat: "Armchair", sofa: "Armchair", leaf: "Leaf", hill: "Mountain",
  clap: "Hand", foot: "Footprints", shop: "House", heart: "Heart",
  cloud: "Cloud", storm: "CloudRain", books: "BookOpen", board: "School",
  chalk: "Pencil", story: "BookOpen", candy: "Candy", chick: "Bird",
  eagle: "Bird", school: "School"
};
// Group common written sound patterns; irregular words are practised whole.
function partsFor(text: string): string[] {
  return text.match(/sh|ch|th|ph|wh|ck|ng|ee|oo|ai|ay|ea|oa|oi|oy|ou|ow|ar|or|er|ir|ur|./g) ?? [text];
}
for (const day of DAYS) {
  const extras = HOLIDAY_WORDS[day.day - 1].split("|").map(entry => {
    const [raw, meaning] = entry.split(":");
    const sight = raw.endsWith("*");
    const text = sight ? raw.slice(0, -1) : raw;
    return w(text, sight ? [text] : partsFor(text), meaning, originalIcons.get(text) ?? extraIcons[text], sight);
  });
  day.words.push(...extras);
  const expected = [10, 12, 14, 16][day.week - 1];
  if (day.words.length !== expected || new Set(day.words.map(word => word.text)).size !== expected) {
    throw new Error(`Holiday word count or duplicate on day ${day.day}`);
  }
}

/** A short warm-up on Day 1, then spaced revision of completed earlier days. */
export function revisionWords(day: number): WordItem[] {
  if (day === 1) return DAYS[0].words.slice(0, 4);
  const yesterday = getDay(day - 1).words;
  const earlier = getDay(Math.max(1, day - 3)).words;
  const candidates = [...yesterday.slice(0, 3), ...earlier.slice(4, 7), ...yesterday];
  return [...new Map(candidates.map(word => [word.text, word])).values()].slice(0, 6);
}

export function getDay(day: number) {
  const plan = DAYS.find((item) => item.day === day);
  if (!plan) throw new Error(`Missing day ${day}`);
  return plan;
}

export function weekOf(day: number) {
  return WEEKS[getDay(day).week - 1];
}

for (const day of DAYS) {
  for (const word of day.words) {
    if (word.parts.join("") !== word.text) {
      throw new Error(`Sound parts for “${word.text}” on day ${day.day} do not join.`);
    }
  }
}

if (DAYS.length !== 30 || new Set(DAYS.map((day) => day.day)).size !== 30) {
  throw new Error("Star Primer needs exactly 30 days.");
}
