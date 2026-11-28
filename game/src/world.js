// Feathered Fugitive: the game itself — state plus one fixed step. The live loop
// in main.js and the deterministic screenshot scenes in shots.js both step the
// same world, so a screenshot frame is a frame a real run can reach.

import { FIELD, TURKEY, FARMER, POINTS, LIVES, METRE_PX, ESCAPE_METRES } from './config.js';
import { mulberry32 } from './random.js';
import { createTurkey, updateTurkey, turkeyBox, stumbleTurkey } from './turkey.js';
import { createFarmer, updateFarmer, farmerGap, pushFarmerBack, pullFarmerCloser } from './farmer.js';
import { createField, updateField, metresFor, burstFeathers, addPopup } from './obstacles.js';
import { stageAt } from './stages.js';
import * as sound from './audio.js';

export function createGame(seed) {
  const rng = mulberry32(seed);
  return {
    rng,
    seed,
    turkey: createTurkey(),
    farmer: createFarmer(rng),
    field: createField(rng),
    score: 0,
    metres: 0,
    lives: LIVES,
    corn: 0,
    drumsticks: 0,
    nearMisses: 0,
    stageIndex: 0,
    scrollX: 0,
    status: 'playing',
    time: 0,
  };
}

/**
 * One fixed step of the run. `input` is { left, right, down, jumpPressed,
 * dashPressed, hidePressed }. `soundOn` silences every sound when false (the
 * screenshot scenes run silent). Returns nothing; the game object is updated.
 */
export function stepGame(game, dt, input, soundOn) {
  if (game.status !== 'playing') return;
  game.time += dt;
  const turkey = game.turkey;
  const farmer = game.farmer;
  const field = game.field;

  // Hiding: only beside a haystack, only for a short while.
  if (input.hidePressed && !turkey.hidden && turkey.hideTimer <= 0 && turkey.onGround) {
    const box = turkeyBox(turkey);
    for (const ob of field.obstacles) {
      if (ob.hideable && Math.abs(ob.x + ob.w / 2 - (box.x + box.width / 2)) < 110) {
        turkey.hidden = true;
        turkey.hideTimer = TURKEY.hideSeconds;
        break;
      }
    }
  }
  if (turkey.hidden) {
    turkey.hideTimer -= dt;
    if (turkey.hideTimer <= 0) turkey.hidden = false;
  }

  const hiding = turkey.hidden;
  updateTurkey(turkey, dt, {
    left: input.left,
    right: input.right,
    down: input.down,
    jumpPressed: input.jumpPressed,
    dashPressed: input.dashPressed,
  }, hiding);

  const box = turkeyBox(turkey);
  const events = updateField(field, dt, game.metres, box, turkey.ducking, hiding);
  game.scrollX += field.scrollSpeed * dt;
  const gained = metresFor(field, dt);
  game.metres += gained;
  game.score += Math.round(gained * 10);

  const farmerEvents = {};
  updateFarmer(farmer, dt, turkey, hiding, farmerEvents);
  if (farmerEvents.steps && soundOn) sound.playSteps();
  if (farmerEvents.tripped && soundOn) sound.playTrip();

  // Gus caught the turkey: a stumble, and Gus is shoved back to start.
  if (farmerGap(farmer, turkey.x) <= 8 && turkey.invulnerable <= 0 && !hiding) {
    loseLife(game, soundOn);
    farmer.x = FARMER.startX;
  }

  if (events.hit && turkey.invulnerable <= 0) {
    loseLife(game, soundOn);
    pullFarmerCloser(farmer, FARMER.stumbleGain);
  }
  if (events.pickup) {
    if (events.pickup === 'corn') {
      game.corn += 1;
      game.score += POINTS.corn;
    } else if (events.pickup === 'drumstick') {
      game.drumsticks += 1;
      game.score += POINTS.drumstick;
    } else if (events.pickup === 'pie') {
      game.lives = Math.min(3, game.lives + 1);
      addPopup(field, box.x + 30, box.y - 40, '+1 HEART', '#7dc383');
    }
    pushFarmerBack(farmer, FARMER.featherLoss);
    if (soundOn) sound.playPickup();
  }
  if (events.nearMiss) {
    game.nearMisses += 1;
    game.score += POINTS.nearMiss;
    pushFarmerBack(farmer, FARMER.nearMissLoss);
    if (soundOn) sound.playNearMiss();
  }

  const stage = stageAt(game.metres);
  if (stage !== game.stageIndex) {
    game.stageIndex = stage;
    addPopup(field, 640, 300, '— ' + ['FARMYARD', 'BARN', 'KITCHEN', 'FOREST'][stage] + ' —', '#f2c94c');
    if (soundOn) sound.playStage();
  }

  if (game.metres >= ESCAPE_METRES) {
    game.status = 'won';
    game.metres = ESCAPE_METRES;
    if (soundOn) sound.playEscape();
  }
}

function loseLife(game, soundOn) {
  const turkey = game.turkey;
  game.lives -= 1;
  stumbleTurkey(turkey);
  burstFeathers(game.field, turkey.x + 32, turkey.y - 30, 16);
  if (soundOn) sound.playHit();
  if (game.lives <= 0) {
    game.status = 'caught';
    if (soundOn) sound.playCaught();
  }
}
