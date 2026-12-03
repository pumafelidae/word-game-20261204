// VOWEL THIEF — sound: a tiny WebAudio synth (no files, no network). A soft
// chime when a vowel locks in, a low buzz when the lock jams, a rising fanfare
// when a word completes. The judge hears no sound; this is for the player.
export function createSounds() {
  let ctx = null;
  function audio() {
    if (!ctx) {
      try {
        ctx = new (window.AudioContext || window.webkitAudioContext)();
      } catch {
        return null;
      }
    }
    if (ctx && ctx.state === 'suspended') ctx.resume().catch(() => {});
    return ctx;
  }
  function tone(freq, when, dur, type = 'sine', gain = 0.12) {
    const ac = audio();
    if (!ac) return;
    const osc = ac.createOscillator();
    const amp = ac.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    amp.gain.setValueAtTime(gain, ac.currentTime + when);
    amp.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + when + dur);
    osc.connect(amp);
    amp.connect(ac.destination);
    osc.start(ac.currentTime + when);
    osc.stop(ac.currentTime + when + dur);
  }
  return {
    lock() { tone(660, 0, 0.12); tone(990, 0.07, 0.15); },
    jam() { tone(140, 0, 0.22, 'sawtooth', 0.09); },
    fanfare() { tone(523, 0, 0.12); tone(659, 0.1, 0.12); tone(784, 0.2, 0.2); },
    click() { tone(440, 0, 0.06, 'triangle', 0.06); },
  };
}
