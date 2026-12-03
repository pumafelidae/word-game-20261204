// VOWEL THIEF — input: keyboard and mouse. Vowel keys A E I O U place a vowel in
// the selected blank; Left/Right move the selection between blanks; H hints,
// S scavenges, Enter/Space starts the game or plays again.
import { VOWELS } from './words.js';

export function createInput(handlers) {
  function onKey(event) {
    const key = event.key.toUpperCase();
    if (VOWELS.includes(key) && key.length === 1) {
      handlers.place(key);
      event.preventDefault();
      return;
    }
    if (key === 'ARROWLEFT') { handlers.prevBlank(); event.preventDefault(); }
    else if (key === 'ARROWRIGHT') { handlers.nextBlank(); event.preventDefault(); }
    else if (key === 'H') handlers.hint();
    else if (key === 'S') handlers.scavenge();
    else if (key === 'ENTER' || key === ' ') handlers.confirm();
  }
  document.addEventListener('keydown', onKey);
  return { detach: () => document.removeEventListener('keydown', onKey) };
}

/** Wire the on-screen buttons to the same handlers the keyboard uses. */
export function wireButtons(handlers) {
  document.getElementById('btn-start').addEventListener('click', handlers.confirm);
  document.getElementById('btn-again').addEventListener('click', handlers.confirm);
  document.getElementById('btn-scavenge').addEventListener('click', handlers.scavenge);
  document.getElementById('btn-hint').addEventListener('click', handlers.hint);
}
