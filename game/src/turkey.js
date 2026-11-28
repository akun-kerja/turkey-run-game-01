// Feathered Fugitive: Tom the turkey. He runs on the ground, jumps (twice) over
// low dangers, ducks under high ones, dashes forward on a cooldown, and can dive
// into a haystack to hide from the farmer. A stumble costs a life, bursts
// feathers everywhere and shoves him toward the farmer; a short invulnerable
// window after it keeps the next hit fair.

import { FIELD, TURKEY } from './config.js';

export function createTurkey() {
  return {
    x: 420,
    y: FIELD.groundY,
    vy: 0,
    onGround: true,
    jumpsUsed: 0,
    dashTimer: 0,
    dashCooldown: 0,
    ducking: false,
    hidden: false,
    hideTimer: 0,
    invulnerable: 0,
    panic: 0,
    runCycle: 0,
    facing: 1,
  };
}

/** The turkey's hit box, shrunk a little so near misses feel fair. */
export function turkeyBox(turkey) {
  const height = turkey.ducking ? TURKEY.duckHeight : TURKEY.height;
  return {
    x: turkey.x + 6,
    y: turkey.y - height + 4,
    width: TURKEY.width - 12,
    height: height - 4,
  };
}

export function updateTurkey(turkey, dt, input, hidden) {
  const speed = TURKEY.runSpeed;
  if (hidden) {
    turkey.hidden = true;
    return;
  }
  turkey.hidden = false;

  if (input.left) {
    turkey.x -= speed * dt;
    turkey.facing = -1;
  }
  if (input.right) {
    turkey.x += speed * dt;
    turkey.facing = 1;
  }
  // The ground moves under the turkey: stand still and he drifts back toward Gus.
  if (!input.left && !input.right && turkey.onGround) turkey.x -= 30 * dt;
  turkey.x = Math.min(FIELD.width - 120, Math.max(50, turkey.x));

  turkey.ducking = input.down && turkey.onGround;

  if (input.jumpPressed && turkey.jumpsUsed < 2) {
    // A second press in the air is the double jump, a little weaker than the
    // first. Pressing twice in a row spends it at once, so the timing is the
    // player's to learn.
    turkey.vy = turkey.jumpsUsed === 0 ? -TURKEY.jumpSpeed : -TURKEY.doubleJumpSpeed;
    turkey.jumpsUsed += 1;
    turkey.onGround = false;
    turkey.ducking = false;
  }

  if (input.dashPressed && turkey.dashCooldown <= 0 && !turkey.hidden) {
    turkey.dashTimer = TURKEY.dashSeconds;
    turkey.dashCooldown = TURKEY.dashCooldown;
    turkey.x = Math.min(FIELD.width - 120, turkey.x + 60);
  }
  if (turkey.dashTimer > 0) turkey.dashTimer -= dt;
  if (turkey.dashCooldown > 0) turkey.dashCooldown -= dt;

  if (!turkey.onGround) {
    turkey.vy += TURKEY.gravity * dt;
    turkey.y += turkey.vy * dt;
    if (turkey.y >= FIELD.groundY) {
      turkey.y = FIELD.groundY;
      turkey.vy = 0;
      turkey.onGround = true;
      turkey.jumpsUsed = 0;
    }
  }

  if (turkey.onGround && (input.left || input.right)) turkey.runCycle += dt * 11;
  if (turkey.invulnerable > 0) turkey.invulnerable -= dt;
  if (turkey.panic > 0) turkey.panic -= dt;
  if (turkey.hideTimer > 0) turkey.hideTimer -= dt;
}

/** Knock the turkey back toward the farmer after a stumble. */
export function stumbleTurkey(turkey) {
  turkey.x = Math.max(60, turkey.x - 110);
  turkey.invulnerable = TURKEY.invulnerable;
  turkey.panic = 1.2;
  turkey.vy = -320;
  turkey.onGround = false;
}
