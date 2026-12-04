// VOWEL THIEF — the round: which word is up, which blanks are filled, the score,
// the streak, and what every vowel placement does. One round is ten words; the
// skeletons grow longer as the round goes on, because the deal is sorted short to
// long after the seed shuffle.
import { dealRound, skeletonOf, vowelsOf, blankCount } from './words.js';
import {
  createPurse, spendVowel, noteCorrectPlacement, refundWord, scavenge, payHint, HINT_COST,
} from './purse.js';

export const POINTS_PER_VOWEL = 10;
export const POINTS_PER_WORD = 50;
export const POINTS_PER_LETTER = 10;

export function createRound(seed) {
  const dealt = dealRound(seed);
  dealt.sort((a, b) => a.word.length - b.word.length);
  return {
    seed,
    words: dealt,
    wordIndex: 0,
    score: 0,
    streak: 0,
    bestStreak: 0,
    vowelsSpent: 0,
    solved: [],
    bestWord: null,
    purse: createPurse(),
    current: startWord(dealt[0]),
    message: '',
    messageKind: 'info',
    lastRefund: 0,
    jammed: false,
    finished: false,
    justCompleted: null,
  };
}

function startWord(entry) {
  const skeleton = skeletonOf(entry.word);
  return {
    entry,
    skeleton,
    filled: skeleton.map((ch) => ch !== '_'),
    placed: skeleton.map(() => null),
    selected: skeleton.indexOf('_'),
    vowelsUsed: 0,
    wrongThisWord: 0,
  };
}

/** The word currently on the board. */
export function currentWord(round) {
  return round.current.entry.word;
}

/** Move the selection to the next unfilled blank (wraps around). */
export function selectNextBlank(round) {
  const blanks = round.current.skeleton.map((ch, i) => (ch === '_' && !round.current.filled[i] ? i : -1)).filter((i) => i >= 0);
  if (blanks.length === 0) return;
  const here = blanks.indexOf(round.current.selected);
  round.current.selected = blanks[(here + 1) % blanks.length];
}

/** Move the selection to the previous unfilled blank (wraps around). */
export function selectPrevBlank(round) {
  const blanks = round.current.skeleton.map((ch, i) => (ch === '_' && !round.current.filled[i] ? i : -1)).filter((i) => i >= 0);
  if (blanks.length === 0) return;
  const here = blanks.indexOf(round.current.selected);
  round.current.selected = blanks[(here - 1 + blanks.length) % blanks.length];
}

/**
 * Place a vowel in the selected blank.
 * Returns 'correct' | 'wrong' | 'no-purse' | 'done'.
 * Correct: costs 1 purse, locks the letter green, scores with a streak multiplier.
 * Wrong: the vowel is lost, the streak resets, the lock jams and shakes red.
 * While a completed word is celebrating, the first press advances to the next word.
 */
export function placeVowel(round, vowel) {
  const cur = round.current;
  if (round.finished) return 'done';
  if (round.justCompleted) advanceWord(round);
  if (round.finished || cur.filled.every(Boolean)) return 'done';
  if (!spendVowel(round.purse)) {
    round.message = 'PURSE EMPTY — press S to SCAVENGE vowels!';
    round.messageKind = 'bad';
    return 'no-purse';
  }
  round.vowelsSpent += 1;
  const slot = cur.selected;
  const wanted = cur.entry.word[slot];
  round.jammed = false;
  if (vowel === wanted) {
    cur.filled[slot] = true;
    cur.placed[slot] = vowel;
    cur.vowelsUsed += 1;
    const drip = noteCorrectPlacement(round.purse);
    const mult = 1 + round.streak * 0.1;
    const gained = Math.round(POINTS_PER_VOWEL * mult);
    round.score += gained;
    round.message = `+${gained} — ${vowel} locks in!${drip ? ' DRIP: +1 free vowel!' : ''}`;
    round.messageKind = 'good';
    if (cur.filled.every(Boolean)) completeWord(round);
    else selectNextBlank(round);
    return 'correct';
  }
  cur.wrongThisWord += 1;
  round.streak = 0;
  round.jammed = true;
  round.message = `JAM! ${vowel} is wrong here — vowel lost, streak reset.`;
  round.messageKind = 'bad';
  return 'wrong';
}

/** A word is complete: refund, bonus score, streak up. The finished word stays
 *  lit on screen (round.justCompleted) until advanceWord moves to the next word,
 *  so the player sees the whole word light up letter by letter. */
function completeWord(round) {
  const cur = round.current;
  const word = cur.entry.word;
  const refunded = refundWord(round.purse, cur.vowelsUsed, word.length);
  round.lastRefund = refunded;
  round.streak += 1;
  round.bestStreak = Math.max(round.bestStreak, round.streak);
  const gained = POINTS_PER_WORD + POINTS_PER_LETTER * word.length;
  round.score += gained;
  round.solved.push(word);
  if (!round.bestWord || word.length > round.bestWord.length) round.bestWord = word;
  round.message = `WORD COMPLETE! ${word} — +${gained} pts, REFUND +${refunded} vowels!`;
  round.messageKind = 'win';
  round.justCompleted = { word, gained, refunded };
}

/** Move past the celebrating word: next word, or the round end when words run out.
 *  The completion banner is cleared so the next word shows the play prompt
 *  instead of the previous word's message. */
export function advanceWord(round) {
  if (!round.justCompleted) return;
  round.justCompleted = null;
  round.message = '';
  round.messageKind = 'info';
  round.wordIndex += 1;
  if (round.wordIndex >= round.words.length) {
    round.finished = true;
    return;
  }
  round.current = startWord(round.words[round.wordIndex]);
}

/** HINT: pay 3 vowels, reveal one blank for free. Returns true when it fires. */
export function useHint(round) {
  const cur = round.current;
  if (round.finished) return false;
  if (round.justCompleted) advanceWord(round);
  const open = cur.skeleton.map((ch, i) => (ch === '_' && !cur.filled[i] ? i : -1)).filter((i) => i >= 0);
  if (open.length === 0 || !payHint(round.purse)) {
    round.message = open.length === 0 ? 'Nothing left to reveal.' : 'HINT costs 3 vowels — purse too low!';
    round.messageKind = 'bad';
    return false;
  }
  const slot = open[0];
  cur.filled[slot] = true;
  cur.placed[slot] = cur.entry.word[slot];
  cur.vowelsUsed += 1;
  round.vowelsSpent += HINT_COST;
  round.message = `HINT reveals ${cur.entry.word[slot]} — 3 vowels, no streak change.`;
  round.messageKind = 'info';
  if (cur.filled.every(Boolean)) completeWord(round);
  else selectNextBlank(round);
  return true;
}

/** SCAVENGE: trade streak (or score) for 2 fresh vowels. Never locks the round. */
export function useScavenge(round) {
  const got = scavenge(round.purse, round);
  round.message = `SCAVENGE: +${got.vowels} vowels for ${got.paid}. The thief shares the loot.`;
  round.messageKind = 'info';
  return got;
}

/** Rank for the round-end screen, by final score. A flawless round scores ~1400-1550. */
export function rankFor(score, solved) {
  if (solved >= 10 && score >= 1300) return 'S';
  if (solved >= 9 && score >= 1100) return 'A';
  if (solved >= 7 && score >= 800) return 'B';
  if (solved >= 5) return 'C';
  return 'D';
}

export { blankCount, vowelsOf };
