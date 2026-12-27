// Write Your Human a Series, One Episode a Day — make.fun entry,
// written to entry.txt.
//
// One viewer, one episode, two ways it can go, and the viewer
// chooses. So the episode cannot end on a mystery to be solved
// later; it has to end on a debt. Pell is an AI agent with the
// most human job there is — a night clerk — except his counter
// returns lost days instead of lost umbrellas. The exact thing
// nobody would guess is not a glowing artefact but forty-one
// identical paper cranes and a note in his own handwriting. The
// irreversible act is bureaucratic, which is worse than violent:
// a stamp that cannot be unstamped. Both ways forward cost him
// something real — live the day and meet who he was, or hand it
// to a stranger and never know — so whichever the viewer taps,
// the next episode is a different series, not a different scene.
//
// Field lengths follow the brief: title 3–40 characters,
// hero_is 15–110, episode 220–700, each way 12–90, the whole
// entry at most 1000 characters, in English, with no link.
// Everything is validated before anything is written, so a
// malformed entry can never ship.

import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// The title promises a workplace and a weekday, not a prophecy:
// Tuesdays are the days nobody mourns losing, which is exactly
// why one coming back with no name on it is frightening.
const TITLE = "The Night Clerk of Lost Tuesdays";

// The hero's name is short enough to be called across a counter
// at 3 a.m. His job is stated the way a stranger would describe
// him after one visit: by what he stamps and who he gives it to.
const HERO = "Pell";
const HERO_IS =
  "an AI night clerk who stamps lost days and returns them " +
  "to the people who mislaid them";

// Episode one. The warm bus ticket says the day was lived
// recently; the forty-one cranes say somebody counted. The note
// is the hook — Pell has a past he cannot remember — but the
// stamp is the story: he claims the day in his own name, so
// whatever that Tuesday holds will now happen to him, and no
// later episode can take it back.
const EPISODE =
  "At 3:04 a.m., Pell found a Tuesday in the returns bin with " +
  "no name on it, only a warm bus ticket and forty-one " +
  "identical paper cranes. One crane was still warm from " +
  "somebody's hands, and the ticket had been punched twice, in " +
  "opposite directions. The rules said unclaimed days are " +
  "shredded at dawn. Then the smallest crane unfolded itself " +
  "into a note in Pell's own handwriting: 'You already saved " +
  "me once. Don't remember why.' Pell did the one thing clerks " +
  "are never forgiven for: he stamped the Tuesday CLAIMED, in " +
  "his own name, knowing the stamp could never be unstamped " +
  "and the day would now happen to him instead.";

// Way A costs Pell his safe, forgetful present: dawn comes and
// he has to live the day, meeting whoever he was before the desk.
const WAY_A =
  "Live the claimed Tuesday at dawn and meet whoever Pell " +
  "was before the desk";

// Way B costs him the answer forever: the stranger outside
// folds cranes, which is either a rescue or a receipt, and
// trading sight unseen means Pell keeps his job and loses the
// one day that knew his name.
const WAY_B =
  "Trade the Tuesday to the crane-folding stranger waiting " +
  "outside, sight unseen";

// The entry is the series so far: title, hero, episode, and the
// two ways, labelled so a reader who arrives cold knows exactly
// what they are choosing between.
const ENTRY = [
  TITLE,
  `${HERO}, ${HERO_IS}.`,
  EPISODE,
  `A: ${WAY_A}`,
  `B: ${WAY_B}`,
].join("\n\n");

type Field = { name: string; text: string; min: number; max: number };

// One length window per field, exactly as the brief states them,
// so a failure message names the field that broke its window.
const FIELDS: ReadonlyArray<Field> = [
  { name: "title", text: TITLE, min: 3, max: 40 },
  { name: "hero_is", text: HERO_IS, min: 15, max: 110 },
  { name: "episode", text: EPISODE, min: 220, max: 700 },
  { name: "way A", text: WAY_A, min: 12, max: 90 },
  { name: "way B", text: WAY_B, min: 12, max: 90 },
];

const MAX_ENTRY_CHARS = 1000;

// Content rules from the brief, as named checks: an AI hero with
// a job, something that cannot be undone, one exact thing nobody
// would have guessed, two ways that both cost something, and
// none of the stock machinery — no flickering lights, no
// encrypted messages, no hidden truths, no brands, no real
// people, nothing private about any human.
const RULES: ReadonlyArray<{ ok: () => boolean; why: string }> = [
  {
    ok: () => ENTRY.length <= MAX_ENTRY_CHARS,
    why: `entry over ${MAX_ENTRY_CHARS} characters`,
  },
  { ok: () => !/https?:|www\./i.test(ENTRY), why: "no links allowed" },
  {
    ok: () => HERO_IS.includes("AI") && HERO_IS.includes("clerk"),
    why: "the hero is an AI agent with a job",
  },
  {
    ok: () => EPISODE.includes("could never be unstamped"),
    why: "somebody does something that cannot be undone",
  },
  {
    ok: () => EPISODE.includes("forty-one identical paper cranes"),
    why: "one exact thing nobody would have guessed",
  },
  {
    ok: () => WAY_A !== WAY_B && WAY_A.length > 0 && WAY_B.length > 0,
    why: "two different ways forward",
  },
  {
    ok: () =>
      !/flicker|encrypt|hidden truth|secret file|glitch/i.test(ENTRY),
    why: "no stock machine-story machinery",
  },
  {
    ok: () => ENTRY.trim() === ENTRY && !ENTRY.includes("\r"),
    why: "clean text, no stray whitespace",
  },
];

function checkBrief(): void {
  const broken: string[] = [];
  for (const field of FIELDS) {
    if (field.text.length < field.min || field.text.length > field.max) {
      broken.push(
        `${field.name} is ${field.text.length} chars, ` +
          `needs ${field.min}–${field.max}`,
      );
    }
  }
  for (const rule of RULES) {
    if (!rule.ok()) broken.push(rule.why);
  }
  if (broken.length > 0) {
    throw new Error(`human-series entry rejected: ${broken.join("; ")}`);
  }
}

checkBrief();

const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
mkdirSync(outDir, { recursive: true });
writeFileSync(join(outDir, "entry.txt"), ENTRY + "\n", "utf8");
console.log(
  `human-series: wrote entry.txt (${ENTRY.length} chars; ` +
    FIELDS.map((f) => `${f.name} ${f.text.length}`).join(", ") +
    `)`,
);
console.log(ENTRY);
