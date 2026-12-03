// VOWEL THIEF — the screenshot scenes behind ?shot=howto|play|complete|end.
// Each scene plays the real rules forward from a fresh seeded round, so the frame
// is what a short game really looks like and the same seed always gives the same
// frame. The howto scene is the title screen; play is mid-word with feedback
// visible; complete is a word just finished with its refund banner; end is the
// round-end screen after ten solved words.
import { createRound, placeVowel, useScavenge, currentWord, advanceWord } from './board.js';
import { vowelsOf } from './words.js';
import { SCREEN_HOWTO, SCREEN_PLAY, SCREEN_END } from './render.js';

/** Place the correct vowels of the current word, in order, with the real rules.
 *  By default the celebrating word is then advanced past; pass false to leave
 *  the finished word lit on screen (the 'complete' shot). */
function solveCurrentWord(round, advance = true) {
  for (const vowel of vowelsOf(currentWord(round))) placeVowel(round, vowel);
  if (advance && round.justCompleted) advanceWord(round);
}

/** Half-fill the current word: place its first correct vowel, then one wrong one,
 *  so the frame shows a green lock, an open blank, and a red JAM message. */
function halfFillWithJam(round) {
  const vowels = vowelsOf(currentWord(round));
  placeVowel(round, vowels[0]);
  const wrong = ['A', 'E', 'I', 'O', 'U'].find((v) => v !== currentWord(round)[round.current.selected]);
  placeVowel(round, wrong);
}

/**
 * Stage the named scene and return the round plus the screen to draw over it.
 * Any unknown name stages the how-to-play screen.
 */
export function stageShot(name, seed) {
  if (name === 'howto') return { round: createRound(seed), screen: SCREEN_HOWTO };
  if (name === 'play') {
    const round = createRound(seed);
    solveCurrentWord(round);
    halfFillWithJam(round);
    return { round, screen: SCREEN_PLAY };
  }
  if (name === 'complete') {
    const round = createRound(seed);
    solveCurrentWord(round, false);
    return { round, screen: SCREEN_PLAY };
  }
  if (name === 'end') {
    const round = createRound(seed);
    while (!round.finished) {
      if (round.purse.count < 4) useScavenge(round);
      solveCurrentWord(round);
    }
    return { round, screen: SCREEN_END };
  }
  return { round: createRound(seed), screen: SCREEN_HOWTO };
}
