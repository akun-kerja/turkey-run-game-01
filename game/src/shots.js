// Feathered Fugitive: the screenshot scenes behind ?shot=title|play|kitchen|
// escaped|caught. Each scene plays the real rules forward from a fresh world
// for a fixed number of steps, steered by a simple autopilot (look ahead for
// the next danger, jump it or duck under it, dash when Gus gets close), so the
// frame is what a real run looks like and the same seed always gives the same
// frame. The escaped scene retries a few seeds until a run genuinely reaches
// the forest's end — no staged win, the turkey has to earn it.

import { STEP } from './config.js';
import { createGame, stepGame } from './world.js';
import { turkeyBox } from './turkey.js';
import { farmerGap } from './farmer.js';

const SAMPLE = STEP;
const PLAY_SECONDS = 20;
const KITCHEN_SECONDS = 14;
const MAX_SECONDS = 320;

/** The autopilot's read of the world: where to move, when to jump or duck. */
function autopilot(game, campRight) {
  const turkey = game.turkey;
  const box = turkeyBox(turkey);
  const input = { left: false, right: false, down: false, jumpPressed: false, dashPressed: false, hidePressed: false };

  // Dodge a falling pot: step away from where it will land.
  for (const pot of game.field.pots) {
    if (pot.landed) continue;
    if (Math.abs(pot.x + pot.w / 2 - (box.x + box.width / 2)) < 90 && pot.y < box.y - 60) {
      if (pot.x < box.x) input.right = true;
      else input.left = true;
      return input;
    }
  }

  // The nearest solid danger ahead of the turkey.
  let threat = null;
  for (const ob of game.field.obstacles) {
    if (!ob.solid || ob.x + ob.w < box.x) continue;
    if (ob.x > box.x + 340) continue;
    if (!threat || ob.x < threat.x) threat = ob;
  }
  if (threat) {
    const dist = threat.x - (box.x + box.width);
    // Wide obstacles need an earlier jump: the turkey must still be high when
    // their far edge passes under him. Sliding knives close faster, so they
    // need one too.
    const jumpDist = 140 + threat.w * 0.5 + (threat.slides ? 70 : 0);
    // A high knife crossing the jump arc punishes jumping: if one is close
    // enough to arrive during the jump (its closing speed covers ~500 px in
    // the jump's airtime), wait for it to pass before jumping, unless the
    // ground danger is already on the turkey.
    let knifeNear = false;
    for (const ob of game.field.obstacles) {
      if (!ob.flies) continue;
      const kd = ob.x - (box.x + box.width);
      if (kd > -20 && kd < 500) knifeNear = true;
    }
    if (threat.flies) {
      // High knives and branches pass at head height: duck under them.
      if (dist < 150 && turkey.onGround) input.down = true;
    } else if (dist < jumpDist && turkey.onGround) {
      if (!knifeNear || dist < 80) input.jumpPressed = true;
    } else if (!turkey.onGround && turkey.jumpsUsed < 2 && dist < 60 && turkey.y > threat.y - 70) {
      // Descending onto a wide obstacle's far edge: spend the double jump.
      input.jumpPressed = true;
    } else if (!turkey.onGround && turkey.jumpsUsed < 2 && dist < 40) {
      input.jumpPressed = true;
    }
  }

  // Hold the right side of the field, away from Gus: the further right the
  // turkey runs, the longer Gus takes to close in. In camp mode the turkey
  // pins himself to the far right edge, where Gus can never reach him.
  const holdLine = campRight ? 1100 : 700;
  if (turkey.x < holdLine && !input.left) input.right = true;
  if (turkey.x > 980 && !campRight) input.left = true;

  // Dash early, before Gus is close enough to lunge — and always run right
  // while he is mid-lunge.
  if (game.farmer.state === 'LUNGE') input.right = true;
  if ((farmerGap(game.farmer, turkey.x) < 280 || game.farmer.state === 'LUNGE') && turkey.dashCooldown <= 0) {
    input.dashPressed = true;
    input.right = true;
  }
  return input;
}

/** Step the world forward `seconds` with the autopilot; stop early on a win or a catch. */
function runWithPilot(game, seconds, campRight) {
  const steps = Math.round(seconds / SAMPLE);
  for (let i = 0; i < steps; i += 1) {
    stepGame(game, SAMPLE, autopilot(game, campRight), false);
    if (game.status !== 'playing') break;
  }
  return game;
}

/**
 * Set up the named scene and return the screen to draw over it. `seed` makes
 * the scene deterministic. Names: title, play, kitchen, escaped, caught. The
 * play and kitchen scenes stop the moment the run ends, so a caught run shows
 * its end screen instead of a frozen mid-run frame. The screen is a render
 * screen name: 'over' for a caught run, 'won' for an escape, 'play' while
 * the run is still going.
 */
function endScreen(status) {
  if (status === 'won') return 'won';
  if (status === 'caught') return 'over';
  return 'play';
}

export function stageShot(name, seed) {
  if (name === 'title') {
    return { game: createGame(seed), screen: 'title' };
  }
  if (name === 'kitchen') {
    const game = createGame(seed);
    game.metres = 830;
    game.stageIndex = 2;
    game.score = Math.round(830 * 10);
    runWithPilot(game, KITCHEN_SECONDS);
    return { game, screen: endScreen(game.status) };
  }
  if (name === 'escaped') {
    let best = null;
    for (let attempt = 0; attempt < 40; attempt += 1) {
      const game = createGame(seed + attempt * 101);
      runWithPilot(game, MAX_SECONDS, true);
      if (game.status === 'won') return { game, screen: 'won' };
      if (!best || game.metres > best.metres) best = game;
    }
    return { game: best, screen: endScreen(best.status) };
  }
  if (name === 'caught') {
    // A real run played well until the farmer finally wins: the end screen
    // shows a respectable distance and score, with the restart prompt.
    const game = createGame(seed);
    runWithPilot(game, 180);
    return { game, screen: endScreen(game.status) };
  }
  // Default: the play scene, twenty seconds into a farmyard run.
  const game = createGame(seed);
  runWithPilot(game, PLAY_SECONDS);
  return { game, screen: endScreen(game.status) };
}
