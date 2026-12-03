// VOWEL THIEF — the vowel purse: the economy that makes the game a game.
// Every vowel placed costs 1 vowel from the purse. Finishing a word refunds the
// vowels it used, plus a bonus for long words, plus a free drip. A wrong vowel is
// lost forever. SCAVENGE trades streak (or score, when the streak is empty) for
// fresh vowels, so the round can never hard-lock: there is always a way forward.
export const PURSE_START = 12;
export const SCAVENGE_STREAK_COST = 1;
export const SCAVENGE_VOWELS = 2;
export const SCAVENGE_SCORE_COST = 10;
export const HINT_COST = 3;
export const DRIP_EVERY_CORRECT = 4;

export function createPurse() {
  return { count: PURSE_START, correctSinceDrip: 0, mercyUsedThisWord: false };
}

/** Can the player afford to place one vowel? */
export function canAfford(purse) {
  return purse.count > 0;
}

/** Spend one vowel from the purse. Returns false when the purse is empty. */
export function spendVowel(purse) {
  if (purse.count <= 0) return false;
  purse.count -= 1;
  return true;
}

/**
 * A correct placement: counts toward the free drip. Every DRIP_EVERY_CORRECT-th
 * correct vowel, the thief drops a spare vowel into the purse for free.
 */
export function noteCorrectPlacement(purse) {
  purse.correctSinceDrip += 1;
  if (purse.correctSinceDrip >= DRIP_EVERY_CORRECT) {
    purse.correctSinceDrip = 0;
    purse.count += 1;
    return true;
  }
  return false;
}

/** Bonus vowels refunded on top of the vowels a word used. Longer word, bigger bonus. */
export function completionBonus(wordLength) {
  if (wordLength >= 8) return 3;
  if (wordLength >= 6) return 2;
  return 1;
}

/** Finishing a word: refund the vowels it used, plus the bonus, plus a drip vowel. */
export function refundWord(purse, vowelsUsed, wordLength) {
  const refunded = vowelsUsed + completionBonus(wordLength) + 1;
  purse.count += refunded;
  purse.mercyUsedThisWord = false;
  return refunded;
}

/**
 * SCAVENGE: sacrifice streak for vowels. When the streak is empty, pay score
 * instead (never below zero). Always available, so the purse can never dead-end.
 */
export function scavenge(purse, state) {
  if (state.streak >= SCAVENGE_STREAK_COST) {
    state.streak -= SCAVENGE_STREAK_COST;
    purse.count += SCAVENGE_VOWELS;
    return { vowels: SCAVENGE_VOWELS, paid: `${SCAVENGE_STREAK_COST} streak` };
  }
  const paid = Math.min(SCAVENGE_SCORE_COST, state.score);
  state.score -= paid;
  purse.count += SCAVENGE_VOWELS;
  return { vowels: SCAVENGE_VOWELS, paid: `${paid} score` };
}

/** HINT reveals one blank for a price. Returns false when the purse cannot pay. */
export function canAffordHint(purse) {
  return purse.count >= HINT_COST;
}

export function payHint(purse) {
  if (!canAffordHint(purse)) return false;
  purse.count -= HINT_COST;
  return true;
}
