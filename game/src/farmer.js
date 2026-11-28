// Feathered Fugitive: Farmer Gus. He starts just off the left edge and his
// screen position is the danger itself: when the turkey dawdles or stumbles Gus
// gains ground, when the turkey runs right and grabs pickups Gus falls back.
// His states: PATROL (ambling, far behind), HUNTING (closing in), SEARCH (the
// turkey is hidden in a haystack and Gus looks around, baffled), LUNGE (nearly
// on the turkey, he throws himself forward) and TRIPPED (his lunge missed and he
// face-plants over a hay bale, hat flying). He talks: his speech bubble is part
// of the joke and part of the warning.

import { FIELD, FARMER } from './config.js';

export const GUS_LINES = [
  "Supper's escaping!",
  'Come back here, dinner!',
  'I can smell that bird!',
  'That turkey is MINE!',
  'Get back in the oven, bird!',
  'Not on my farm, gobbler!',
  'My prize bird! Come back!',
];

export function createFarmer(rng) {
  return {
    x: FARMER.startX,
    y: FIELD.groundY,
    state: 'PATROL',
    stateTimer: 0,
    lungeX: 0,
    tripped: 0,
    hatFly: 0,
    speech: "Supper's escaping!",
    speechTimer: 4,
    stepTimer: 0,
    runCycle: 0,
    rng,
  };
}

/** Pixels between Gus's front and the turkey: the HUD shows this number. */
export function farmerGap(farmer, turkeyX) {
  return Math.max(0, Math.round(turkeyX - (farmer.x + FARMER.width)));
}

export function updateFarmer(farmer, dt, turkey, hiding, events) {
  const gap = farmerGap(farmer, turkey.x);
  farmer.stepTimer -= dt;
  farmer.speechTimer -= dt;
  if (farmer.speechTimer <= 0) {
    farmer.speech = GUS_LINES[Math.floor(farmer.rng() * GUS_LINES.length)];
    farmer.speechTimer = 3.5 + farmer.rng() * 2;
  }

  if (farmer.tripped > 0) {
    farmer.tripped -= dt;
    farmer.hatFly = Math.min(1, farmer.hatFly + dt * 2);
    if (farmer.tripped <= 0) {
      farmer.state = 'PATROL';
      farmer.hatFly = 0;
    }
    return;
  }

  if (hiding) {
    if (farmer.state !== 'SEARCH') {
      farmer.state = 'SEARCH';
      farmer.stateTimer = 2.5;
    }
    farmer.stateTimer -= dt;
    return;
  }

  if (farmer.state === 'SEARCH') {
    farmer.state = 'PATROL';
  }

  if (farmer.state === 'LUNGE') {
    farmer.x += FARMER.lungeSpeed * dt;
    farmer.runCycle += dt * 14;
    if (farmer.x >= farmer.lungeX) {
      // The lunge ended without catching the turkey: Gus trips instead.
      farmer.state = 'TRIPPED';
      farmer.tripped = 1.4;
      farmer.hatFly = 0.01;
      farmer.x = Math.max(FARMER.startX, farmer.x - 260);
      events.tripped = true;
    }
    return;
  }

  // Normal closing: Gus always creeps closer; he gains fast when the turkey
  // is left of the creep line, and falls back only when the turkey holds the
  // right side of the field.
  farmer.x += FARMER.creepPerSecond * dt;
  if (turkey.x < FARMER.creepLine) {
    farmer.x += FARMER.gainPerSecond * dt;
    farmer.state = 'HUNTING';
  } else if (turkey.x > FARMER.safeLine) {
    farmer.x -= FARMER.losePerSecond * dt;
    farmer.state = 'PATROL';
  } else {
    farmer.state = gap < 320 ? 'HUNTING' : 'PATROL';
  }
  if (farmer.x < FARMER.startX) farmer.x = FARMER.startX;
  farmer.runCycle += dt * (farmer.state === 'HUNTING' ? 10 : 5);
  if (farmer.state === 'HUNTING' && farmer.stepTimer <= 0) {
    farmer.stepTimer = 0.42;
    events.steps = true;
  }

  // Close enough to pounce: Gus lunges at the turkey's spot.
  if (gap < FARMER.lungeRange && farmer.state === 'HUNTING') {
    farmer.state = 'LUNGE';
    farmer.lungeX = turkey.x + 40;
  }
}

/** Shove Gus back after the turkey stumbles into him or grabs a pickup. */
export function pushFarmerBack(farmer, pixels) {
  farmer.x = Math.max(FARMER.startX, farmer.x - pixels);
}

/** Shove Gus forward after the turkey stumbles on an obstacle. */
export function pullFarmerCloser(farmer, pixels) {
  farmer.x += pixels;
}
