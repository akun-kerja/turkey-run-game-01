// Feathered Fugitive: every sound is synthesized with WebAudio, so the game ships no
// audio files. A tiny helper builds short tones and slides; each game event
// calls one named sound. The AudioContext is created lazily on the first user
// gesture, since browsers block sound before one.

let ctx = null;
let muted = false;

export function setMuted(value) {
  muted = value;
}

export function isMuted() {
  return muted;
}

function audio() {
  if (ctx === null) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

/** Unlock audio on a gesture: call from any keydown or click handler. */
export function unlockAudio() {
  audio();
}

function tone(freq, seconds, type, volume, slideTo) {
  if (muted) return;
  const ac = audio();
  if (!ac) return;
  const osc = ac.createOscillator();
  const gain = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, ac.currentTime);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, ac.currentTime + seconds);
  gain.gain.setValueAtTime(volume, ac.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + seconds);
  osc.connect(gain).connect(ac.destination);
  osc.start();
  osc.stop(ac.currentTime + seconds + 0.02);
}

/** A feather pickup: two bright rising notes. */
export function playPickup() {
  tone(880, 0.09, 'sine', 0.16);
  setTimeout(() => tone(1318, 0.12, 'sine', 0.14), 70);
}

/** A stumble: a low thud with a falling pitch. */
export function playHit() {
  tone(180, 0.22, 'triangle', 0.3, 60);
  tone(90, 0.18, 'sine', 0.28, 45);
}

/** A near-miss: a quick whoosh up. */
export function playNearMiss() {
  tone(500, 0.14, 'sine', 0.12, 1100);
}

/** The turkey jumps: a short chirp. */
export function playJump() {
  tone(620, 0.08, 'square', 0.06, 900);
}

/** Farmer footsteps while he closes in: two soft thumps. */
export function playSteps() {
  tone(120, 0.07, 'sine', 0.1, 80);
  setTimeout(() => tone(110, 0.07, 'sine', 0.1, 75), 140);
}

/** The farmer trips: a wobbling slide down. */
export function playTrip() {
  tone(300, 0.5, 'sawtooth', 0.1, 70);
}

/** The great escape: a gobble arpeggio, high and happy. */
export function playEscape() {
  const notes = [523, 659, 784, 1046, 784, 1046];
  notes.forEach((freq, i) => setTimeout(() => tone(freq, 0.16, 'triangle', 0.18), i * 110));
}

/** Caught: a sad little slide down, like a trombone giving up. */
export function playCaught() {
  const notes = [392, 370, 349, 311];
  notes.forEach((freq, i) => setTimeout(() => tone(freq, 0.28, 'sawtooth', 0.09), i * 200));
}

/** A stage change: a warm two-note chime. */
export function playStage() {
  tone(660, 0.14, 'sine', 0.14);
  setTimeout(() => tone(880, 0.2, 'sine', 0.14), 130);
}
