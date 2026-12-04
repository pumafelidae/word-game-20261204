// VOWEL THIEF — boot and screens. The game moves between three screens: the
// how-to-play title, the round itself, and the round end. ?shot=howto|play|
// complete|end (with &seed=N) stages that scene instead of running the game,
// paints it twice and sets window.__shotReady for a screenshot.
// ?seed=N deals that round first (PLAY AGAIN re-deals at random); without it
// every round is dealt at random.
import { createRound, placeVowel, useHint, useScavenge, selectNextBlank, selectPrevBlank, advanceWord } from './board.js';
import { renderPlay, renderEnd, showScreen, SCREEN_HOWTO, SCREEN_PLAY, SCREEN_END } from './render.js';
import { createInput, wireButtons } from './input.js';
import { createSounds } from './audio.js';
import { stageShot } from './shots.js';

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);
const status = document.getElementById('status');

function announce(message) {
  status.textContent = message;
}

/** Paint the how-to-play screen's example skeleton (COMPUTER with its vowels out). */
function paintHowtoExample() {
  const box = document.getElementById('howto-skeleton');
  box.innerHTML = '';
  for (const ch of 'C_MPUT_R') {
    const tile = document.createElement('div');
    tile.className = 'slot' + (ch === '_' ? ' blank' : ' consonant');
    tile.textContent = ch === '_' ? '·' : ch;
    box.appendChild(tile);
  }
}

function runShot(name) {
  document.body.classList.add('shot');
  const { round, screen } = stageShot(name, seed);
  paintHowtoExample();
  let painted = 0;
  function paint() {
    if (screen === SCREEN_HOWTO) showScreen(SCREEN_HOWTO);
    else if (screen === SCREEN_END) {
      renderEnd(round);
      showScreen(SCREEN_END);
    } else {
      renderPlay(round);
      showScreen(SCREEN_PLAY);
    }
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  window.__vowelThief = { round, screen };
  requestAnimationFrame(paint);
}

function runGame() {
  const sounds = createSounds();
  let round = createRound(seed);
  let screen = SCREEN_HOWTO;
  let celebrateTimer = 0;
  let seedUsed = false;

  function repaint() {
    if (screen === SCREEN_PLAY) renderPlay(round);
    else if (screen === SCREEN_END) renderEnd(round);
    showScreen(screen);
  }

  function startRound() {
    // The first start honors ?seed=N when one was given (the dealt round is
    // the seeded one); PLAY AGAIN always re-deals at random.
    const roundSeed = !seedUsed && Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);
    seedUsed = true;
    round = createRound(roundSeed);
    screen = SCREEN_PLAY;
    announce('Playing. Restore the stolen vowels.');
    repaint();
  }

  function endRound() {
    screen = SCREEN_END;
    announce(`Round over. Score ${round.score}. ${round.solved.length} of 10 words restored.`);
    repaint();
  }

  window.__vowelThief = {
    get round() { return round; },
    get screen() { return screen; },
    place(vowel) {
      if (screen !== SCREEN_PLAY) return;
      const result = placeVowel(round, vowel);
      if (result === 'correct') sounds.lock();
      else if (result === 'wrong') sounds.jam();
      if (round.messageKind === 'win') {
        sounds.fanfare();
        clearTimeout(celebrateTimer);
        celebrateTimer = setTimeout(() => {
          if (round.justCompleted) {
            advanceWord(round);
            if (round.finished) endRound();
            else repaint();
          }
        }, 1600);
      }
      if (round.finished) endRound();
      else repaint();
    },
  };

  /** HINT and SCAVENGE, shared by keyboard and buttons so both paths behave
   *  the same: a hint that completes a word must arm the same 1600 ms
   *  celebrate timer the keyboard path arms, or the celebration never advances. */
  function doHint() {
    if (screen !== SCREEN_PLAY) return;
    if (useHint(round)) sounds.click();
    if (round.justCompleted) {
      clearTimeout(celebrateTimer);
      celebrateTimer = setTimeout(() => { advanceWord(round); if (round.finished) endRound(); else repaint(); }, 1600);
    }
    repaint();
  }

  function doScavenge() {
    if (screen !== SCREEN_PLAY) return;
    useScavenge(round);
    sounds.click();
    repaint();
  }

  const input = createInput({
    place: (vowel) => window.__vowelThief.place(vowel),
    nextBlank: () => { if (screen === SCREEN_PLAY) { selectNextBlank(round); repaint(); } },
    prevBlank: () => { if (screen === SCREEN_PLAY) { selectPrevBlank(round); repaint(); } },
    hint: doHint,
    scavenge: doScavenge,
    confirm: () => {
      if (screen === SCREEN_HOWTO || screen === SCREEN_END) startRound();
    },
  });
  wireButtons({
    confirm: () => { if (screen === SCREEN_HOWTO || screen === SCREEN_END) startRound(); },
    hint: doHint,
    scavenge: doScavenge,
  });

  paintHowtoExample();
  announce('Vowel Thief. Press Enter or click Start to play.');
  repaint();
}

if (shot) runShot(shot);
else runGame();
