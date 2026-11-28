// Feathered Fugitive: everything the turkey runs into, over or past. Obstacles
// spawn off the right edge and scroll left with the world; pickups (corn,
// drumstick, pie) float where the turkey can grab them; kitchen pots drop from
// above. Collisions use small forgiving boxes, and a near miss — an obstacle
// passing within a hair without touching — pays bonus points.

import { FIELD, SCROLL, SPAWN, POINTS, METRE_PX } from './config.js';
import { range, pick } from './random.js';
import { stageAt } from './stages.js';

const OBSTACLE_DEFS = {
  fence: { w: 26, h: 72, kind: 'fence', solid: true },
  hay: { w: 84, h: 86, kind: 'hay', solid: true, hideable: true },
  puddle: { w: 130, h: 16, kind: 'puddle', solid: false, slows: true },
  crate: { w: 74, h: 92, kind: 'crate', solid: true },
  pitchfork: { w: 34, h: 64, kind: 'pitchfork', solid: true },
  knifeLow: { w: 66, h: 20, kind: 'knifeLow', solid: true, slides: true },
  knifeHigh: { w: 66, h: 20, kind: 'knifeHigh', solid: true, flies: true },
  oven: { w: 120, h: 150, kind: 'oven', solid: true },
  log: { w: 110, h: 56, kind: 'log', solid: true },
  branch: { w: 90, h: 18, kind: 'branch', solid: true, flies: true },
};

export function createField(rng) {
  return {
    rng,
    obstacles: [],
    pickups: [],
    pots: [],
    particles: [],
    popups: [],
    spawnTimer: 0.8,
    pickupTimer: 1.2,
    potTimer: 2.0,
    scrollSpeed: SCROLL.base,
    bonusTimer: 0,
    slowTimer: 0,
  };
}

function spawnObstacle(field, metres) {
  const stage = stageAt(metres);
  const kinds = field.stageKinds || [];
  const kind = kinds.length > 0 ? pick(field.rng, kinds) : 'fence';
  const def = OBSTACLE_DEFS[kind];
  const y = def.flies
    ? (kind === 'knifeHigh' ? FIELD.groundY - 96 : FIELD.groundY - 150)
    : FIELD.groundY - def.h;
  field.obstacles.push({
    kind,
    x: FIELD.width + 40,
    y,
    w: def.w,
    h: def.h,
    solid: def.solid,
    slows: !!def.slows,
    slides: !!def.slides,
    flies: !!def.flies,
    hideable: !!def.hideable,
    passed: false,
    nearMissed: false,
  });
}

function spawnPickup(field) {
  const roll = field.rng();
  const kind = roll < 0.62 ? 'corn' : roll < 0.9 ? 'drumstick' : 'pie';
  const y = kind === 'pie'
    ? FIELD.groundY - 190
    : range(field.rng, FIELD.groundY - 210, FIELD.groundY - 60);
  field.pickups.push({
    kind,
    x: FIELD.width + 40,
    y,
    w: 34,
    h: 34,
    bob: field.rng() * Math.PI * 2,
    taken: false,
  });
}

function spawnPot(field) {
  field.pots.push({
    x: range(field.rng, 300, FIELD.width - 100),
    y: -50,
    vy: 0,
    w: 46,
    h: 34,
    landed: false,
  });
}

function boxOverlap(a, b) {
  return a.x < b.x + b.width && a.x + a.width > b.x && a.y < b.y + b.height && a.y + a.height > b.y;
}

export function burstFeathers(field, x, y, count) {
  for (let i = 0; i < count; i += 1) {
    field.particles.push({
      x,
      y,
      vx: range(field.rng, -160, 160),
      vy: range(field.rng, -260, -40),
      life: range(field.rng, 0.5, 1.1),
      maxLife: 1.1,
      size: range(field.rng, 4, 9),
      colour: pick(field.rng, ['#e8b64c', '#d98e32', '#b85c1e', '#f7e8c8']),
    });
  }
}

export function addPopup(field, x, y, text, colour) {
  field.popups.push({ x, y, text, colour: colour || '#f2c94c', life: 1.1 });
}

/**
 * Move the field one step. Returns an events object the game reads: hit (the
 * turkey stumbled), pickup (kind taken), nearMiss, slowed (standing in a
 * puddle), hid (a haystack is in reach for hiding).
 */
export function updateField(field, dt, metres, turkeyBox, ducking, hiding) {
  const events = { hit: false, pickup: null, nearMiss: false, slowed: false, hid: false };
  const stage = stageAt(metres);
  field.stageKinds = [
    ['fence', 'hay', 'puddle', 'knifeLow'],
    ['crate', 'pitchfork', 'knifeLow', 'knifeHigh', 'hay'],
    ['oven', 'knifeLow', 'knifeHigh'],
    ['log', 'branch', 'knifeLow', 'hay'],
  ][stage];

  let speed = SCROLL.base + stage * SCROLL.perStage;
  if (hiding) speed *= 0.3;
  if (field.bonusTimer > 0) {
    speed += SCROLL.featherBonus;
    field.bonusTimer -= dt;
  }
  if (field.slowTimer > 0) field.slowTimer -= dt;
  field.scrollSpeed = speed;

  field.spawnTimer -= dt;
  if (field.spawnTimer <= 0) {
    spawnObstacle(field, metres);
    field.spawnTimer = SPAWN.interval[stage] * range(field.rng, 0.85, 1.2);
  }
  field.pickupTimer -= dt;
  if (field.pickupTimer <= 0) {
    spawnPickup(field);
    field.pickupTimer = SPAWN.featherInterval * range(field.rng, 0.8, 1.3);
  }
  if (stage === 2) {
    field.potTimer -= dt;
    if (field.potTimer <= 0) {
      spawnPot(field);
      field.potTimer = SPAWN.potInterval * range(field.rng, 0.8, 1.25);
    }
  }

  const move = speed * dt;
  for (const ob of field.obstacles) {
    ob.x -= move + (ob.slides ? 90 * dt : 0);
    if (ob.flies) ob.x -= 60 * dt;
  }
  for (const pk of field.pickups) {
    pk.x -= move;
    pk.bob += dt * 3;
  }
  for (const pot of field.pots) {
    if (!pot.landed) {
      pot.vy += 1500 * dt;
      pot.y += pot.vy * dt;
      if (pot.y + pot.h >= FIELD.groundY) {
        pot.y = FIELD.groundY - pot.h;
        pot.landed = true;
      }
    } else {
      pot.x -= move;
    }
  }

  // Collisions with solid obstacles and pots.
  for (const ob of field.obstacles) {
    if (ob.x + ob.w < -80 || ob.x > FIELD.width + 80) continue;
    const box = { x: ob.x + 5, y: ob.y + 4, width: ob.w - 10, height: ob.h - 6 };
    if (ob.slows && boxOverlap(box, turkeyBox)) {
      events.slowed = true;
      field.slowTimer = 0.15;
    }
    if (!ob.solid || ob.passed) continue;
    if (boxOverlap(box, turkeyBox)) {
      ob.passed = true;
      events.hit = true;
      burstFeathers(field, turkeyBox.x + turkeyBox.width / 2, turkeyBox.y, 14);
    } else if (!ob.nearMissed && ob.x + ob.w < turkeyBox.x && ob.x + ob.w > turkeyBox.x - 46) {
      ob.nearMissed = true;
      events.nearMiss = true;
      addPopup(field, turkeyBox.x + 30, turkeyBox.y - 30, 'CLOSE! +' + POINTS.nearMiss);
    }
  }
  for (const pot of field.pots) {
    if (pot.landed) continue;
    const box = { x: pot.x + 4, y: pot.y + 2, width: pot.w - 8, height: pot.h - 2 };
    if (boxOverlap(box, turkeyBox)) {
      pot.landed = true;
      events.hit = true;
      burstFeathers(field, turkeyBox.x + turkeyBox.width / 2, turkeyBox.y, 14);
    }
  }

  // Pickups.
  for (const pk of field.pickups) {
    if (pk.taken) continue;
    const bobY = pk.y + Math.sin(pk.bob) * 6;
    const box = { x: pk.x, y: bobY, width: pk.w, height: pk.h };
    if (boxOverlap(box, turkeyBox)) {
      pk.taken = true;
      events.pickup = pk.kind;
      field.bonusTimer = SCROLL.featherBonusSeconds;
      const label = pk.kind === 'corn' ? '+50 CORN' : pk.kind === 'drumstick' ? '+150 DRUMSTICK' : '+1 HEART';
      addPopup(field, pk.x, bobY - 24, label, pk.kind === 'pie' ? '#7dc383' : '#f2c94c');
    }
  }

  // A haystack in reach means the turkey may hide.
  if (!hiding) {
    for (const ob of field.obstacles) {
      if (ob.hideable && Math.abs(ob.x + ob.w / 2 - (turkeyBox.x + turkeyBox.width / 2)) < 90) {
        events.hid = true;
        break;
      }
    }
  }

  field.obstacles = field.obstacles.filter((ob) => ob.x + ob.w > -80);
  field.pickups = field.pickups.filter((pk) => !pk.taken && pk.x + pk.w > -60);
  field.pots = field.pots.filter((pot) => pot.x + pot.w > -80);

  for (const p of field.particles) {
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vy += 500 * dt;
    p.life -= dt;
  }
  field.particles = field.particles.filter((p) => p.life > 0);
  for (const p of field.popups) {
    p.y -= 34 * dt;
    p.life -= dt;
  }
  field.popups = field.popups.filter((p) => p.life > 0);

  return events;
}

/** Metres gained this step from the scroll speed. */
export function metresFor(field, dt) {
  const speed = field.slowTimer > 0 ? field.scrollSpeed * 0.55 : field.scrollSpeed;
  return (speed * dt) / METRE_PX;
}
