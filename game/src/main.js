// Feathered Fugitive: the live game. A title screen, the run, a pause, and the
// end screens, all stepped at a fixed 60 Hz whatever the display's rate. The
// page also answers ?shot=title|play|kitchen|escaped|caught&seed=N by staging
// that scene once and drawing it, frozen, for the screenshots. Best score is
// kept in localStorage; nothing else leaves the browser.

import { FIELD, STEP, BEST_KEY } from './config.js';
import { createGame, stepGame } from './world.js';
import { render } from './render.js';
import { initInput, isHeld, takePressed, clearPressed } from './input.js';
import { stageShot } from './shots.js';
import { unlockAudio, setMuted, isMuted } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusLine = document.getElementById('status');

function readBest() {
  try {
    return Number(window.localStorage.getItem(BEST_KEY)) || 0;
  } catch {
    return 0;
  }
}

function saveBest(value) {
  try {
    window.localStorage.setItem(BEST_KEY, String(value));
  } catch {
    // Private mode or no storage: the run still counts, it just is not kept.
  }
}

function announce(text) {
  if (statusLine) statusLine.textContent = text;
}

let best = readBest();
let screen = 'title';
let game = createGame((Date.now() % 2147483647) | 0);
let lastTime = 0;
let accumulator = 0;

// A read-only handle for automated play-testing: window.__feathered.game is
// the live world, window.__feathered.screen the current screen.
window.__feathered = {
  get game() {
    return game;
  },
  get screen() {
    return screen;
  },
  get best() {
    return best;
  },
};

function readInput() {
  return {
    left: isHeld('left'),
    right: isHeld('right'),
    down: isHeld('down'),
    jumpPressed: takePressed('jump') || takePressed('up'),
    dashPressed: takePressed('dash'),
    hidePressed: takePressed('hide'),
  };
}

function startRun() {
  game = createGame((Date.now() % 2147483647) | 0);
  screen = 'play';
  clearPressed();
  announce('Run! Outrun Farmer Gus and reach the forest, 1500 metres away.');
}

function finishRun() {
  if (game.score > best) {
    best = game.score;
    saveBest(best);
  }
  screen = game.status === 'won' ? 'won' : 'over';
  announce(game.status === 'won'
    ? 'Escaped! Score ' + game.score + '.'
    : 'Caught! Score ' + game.score + '. Press Enter to run again.');
}

function frame(now) {
  requestAnimationFrame(frame);
  if (screen === 'title') {
    if (takePressed('start')) startRun();
    render(ctx, { screen: 'title', best, time: now / 1000 });
    return;
  }
  if (screen === 'paused') {
    if (takePressed('pause') || takePressed('start')) {
      screen = 'play';
      clearPressed();
    }
    render(ctx, { screen: 'paused', game, best, time: now / 1000 });
    return;
  }
  if (screen === 'over' || screen === 'won') {
    if (takePressed('start') || takePressed('restart')) startRun();
    render(ctx, { screen, game, best, time: now / 1000 });
    return;
  }

  if (takePressed('mute')) setMuted(!isMuted());
  if (takePressed('pause')) {
    screen = 'paused';
    clearPressed();
    render(ctx, { screen: 'paused', game, best, time: now / 1000 });
    return;
  }

  const dt = Math.min(0.1, (now - lastTime) / 1000 || 0);
  lastTime = now;
  accumulator += dt;
  while (accumulator >= STEP) {
    stepGame(game, STEP, readInput(), true);
    accumulator -= STEP;
    if (game.status !== 'playing') {
      finishRun();
      break;
    }
  }
  render(ctx, { screen: 'play', game, best, time: now / 1000 });
}

function stageScreenshot() {
  const params = new URLSearchParams(window.location.search);
  const shot = params.get('shot');
  if (!shot) return false;
  const seed = Number(params.get('seed')) || 7;
  const staged = stageShot(shot, seed);
  const hint = document.getElementById('hint');
  if (hint) hint.style.display = 'none';
  render(ctx, { screen: staged.screen, game: staged.game, best: readBest(), time: 0.6 });
  announce('Screenshot scene: ' + shot);
  return true;
}

initInput(() => unlockAudio());
canvas.addEventListener('mousedown', () => {
  unlockAudio();
  if (screen === 'title' || screen === 'over' || screen === 'won') startRun();
});
if (!stageScreenshot()) {
  render(ctx, { screen: 'title', best, time: 0 });
  requestAnimationFrame((now) => {
    lastTime = now;
    frame(now);
  });
}
