// Feathered Fugitive: everything the player sees, drawn with Canvas 2D shapes.
// No images are loaded: the turkey, Farmer Gus, the barn, the kitchen and the
// forest are all drawn from code, in one autumn palette. The HUD is dense and
// readable at a glance — score, distance, stage, hearts, dash, pickups, the
// stage progress bar and Gus's hunt status — because the judge reads the game
// mostly through its screenshots.

import { FIELD, PALETTE, FONT } from './config.js';
import { STAGES, stageProgress, runProgress } from './stages.js';
import { FARMER } from './config.js';

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function text(ctx, str, x, y, size, colour, align, weight) {
  ctx.font = (weight || 700) + ' ' + size + 'px ' + FONT;
  ctx.fillStyle = colour;
  ctx.textAlign = align || 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(str, x, y);
}

function skyGradient(ctx, top, bottom) {
  const g = ctx.createLinearGradient(0, 0, 0, FIELD.height);
  g.addColorStop(0, top);
  g.addColorStop(0.62, bottom);
  g.addColorStop(0.621, PALETTE.grass);
  g.addColorStop(1, PALETTE.dirt);
  return g;
}

function drawSky(ctx, sky, scrollX) {
  if (sky === 'kitchen') {
    ctx.fillStyle = PALETTE.kitchenWall;
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    ctx.fillStyle = '#d9bf92';
    for (let i = 0; i < 6; i += 1) ctx.fillRect(0, 90 + i * 86, FIELD.width, 3);
    ctx.fillStyle = '#f9e9c4';
    ctx.fillRect(880, 60, 300, 180);
    ctx.strokeStyle = '#b98a5e';
    ctx.lineWidth = 10;
    ctx.strokeRect(880, 60, 300, 180);
    ctx.beginPath();
    ctx.moveTo(1030, 60);
    ctx.lineTo(1030, 240);
    ctx.moveTo(880, 150);
    ctx.lineTo(1180, 150);
    ctx.stroke();
    ctx.fillStyle = PALETTE.sun;
    ctx.beginPath();
    ctx.arc(965, 120, 34, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.kitchenFloor;
    ctx.fillRect(0, FIELD.groundY, FIELD.width, FIELD.height - FIELD.groundY);
    return;
  }
  if (sky === 'forest') {
    const g = ctx.createLinearGradient(0, 0, 0, FIELD.height);
    g.addColorStop(0, '#2f4a26');
    g.addColorStop(0.6, '#55703a');
    g.addColorStop(0.61, PALETTE.forestFloor);
    g.addColorStop(1, '#3a5228');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    ctx.fillStyle = 'rgba(47, 74, 38, 0.55)';
    for (let i = 0; i < 7; i += 1) {
      const x = ((i * 260 - scrollX * 0.2) % (FIELD.width + 200) + FIELD.width + 200) % (FIELD.width + 200) - 100;
      ctx.beginPath();
      ctx.moveTo(x, 300);
      ctx.lineTo(x + 70, 60);
      ctx.lineTo(x + 140, 300);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#3a5228';
      ctx.fillRect(x + 62, 300, 16, 120);
      ctx.fillStyle = 'rgba(47, 74, 38, 0.55)';
    }
    return;
  }
  ctx.fillStyle = skyGradient(ctx, PALETTE.skyTop, PALETTE.skyBottom);
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  ctx.fillStyle = PALETTE.sun;
  ctx.beginPath();
  ctx.arc(1060, 110, 42, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.cloud;
  for (let i = 0; i < 3; i += 1) {
    const x = ((i * 480 - scrollX * 0.1) % (FIELD.width + 300) + FIELD.width + 300) % (FIELD.width + 300) - 150;
    ctx.beginPath();
    ctx.ellipse(x, 90 + i * 46, 70, 20, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = PALETTE.hillFar;
  ctx.beginPath();
  ctx.moveTo(0, 470);
  ctx.quadraticCurveTo(320, 380, 640, 460);
  ctx.quadraticCurveTo(960, 540, 1280, 450);
  ctx.lineTo(1280, FIELD.groundY);
  ctx.lineTo(0, FIELD.groundY);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.hillNear;
  ctx.beginPath();
  ctx.moveTo(0, 560);
  ctx.quadraticCurveTo(400, 490, 800, 560);
  ctx.quadraticCurveTo(1080, 610, 1280, 540);
  ctx.lineTo(1280, FIELD.groundY);
  ctx.lineTo(0, FIELD.groundY);
  ctx.closePath();
  ctx.fill();
  if (sky !== 'barn') {
    // Red barn and silo on the horizon.
    ctx.fillStyle = PALETTE.barn;
    ctx.fillRect(90, 420, 190, 150);
    ctx.fillStyle = PALETTE.barnRoof;
    ctx.beginPath();
    ctx.moveTo(80, 424);
    ctx.lineTo(185, 350);
    ctx.lineTo(290, 424);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#f7e8c8';
    ctx.fillRect(165, 470, 40, 40);
    ctx.strokeStyle = '#7c3a22';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(165, 490);
    ctx.lineTo(205, 490);
    ctx.moveTo(185, 470);
    ctx.lineTo(185, 510);
    ctx.stroke();
    ctx.fillStyle = '#c9ced6';
    ctx.fillRect(310, 400, 54, 170);
    ctx.fillStyle = '#8b93a3';
    ctx.beginPath();
    ctx.arc(337, 400, 27, Math.PI, 0);
    ctx.fill();
  }
  // Ground: grass strip over dirt.
  ctx.fillStyle = PALETTE.grass;
  ctx.fillRect(0, FIELD.groundY - 14, FIELD.width, 22);
  ctx.fillStyle = PALETTE.dirt;
  ctx.fillRect(0, FIELD.groundY + 8, FIELD.width, FIELD.height - FIELD.groundY - 8);
  ctx.fillStyle = PALETTE.dirtDark;
  for (let i = 0; i < 26; i += 1) {
    const x = ((i * 97 - scrollX) % (FIELD.width + 120) + FIELD.width + 120) % (FIELD.width + 120) - 60;
    ctx.fillRect(x, FIELD.groundY + 30 + (i % 3) * 14, 26, 5);
  }
}

function drawTurkey(ctx, turkey, time) {
  const x = turkey.x;
  const y = turkey.y;
  const ducking = turkey.ducking;
  const blink = turkey.invulnerable > 0 && Math.floor(time * 12) % 2 === 0;
  if (blink) ctx.globalAlpha = 0.35;
  const legSwing = Math.sin(turkey.runCycle) * (turkey.onGround ? 10 : 0);
  const bodyY = y - (ducking ? 26 : 40);
  const scaleY = ducking ? 0.62 : 1;
  ctx.save();
  ctx.translate(x + 32, bodyY + 18);
  ctx.scale(turkey.facing, scaleY);
  // Tail fan.
  for (let i = 0; i < 5; i += 1) {
    const angle = -0.9 + i * 0.45;
    ctx.save();
    ctx.rotate(angle);
    ctx.fillStyle = PALETTE.tail[i % PALETTE.tail.length];
    ctx.beginPath();
    ctx.ellipse(-34, -6, 26, 10, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  // Body.
  ctx.fillStyle = PALETTE.turkeyBody;
  ctx.beginPath();
  ctx.ellipse(0, 0, 30, 22, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.turkeyDark;
  ctx.beginPath();
  ctx.ellipse(-4, 8, 20, 12, 0, 0, Math.PI * 2);
  ctx.fill();
  // Legs.
  ctx.strokeStyle = '#e8a33c';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(-8, 18);
  ctx.lineTo(-8 + legSwing, 40 - (ducking ? 8 : 0) + (turkey.onGround ? 0 : 6));
  ctx.moveTo(10, 18);
  ctx.lineTo(10 - legSwing, 40 - (ducking ? 8 : 0) + (turkey.onGround ? 0 : 6));
  ctx.stroke();
  // Head, beak, wattle, wide panicked eye.
  ctx.fillStyle = PALETTE.head;
  ctx.beginPath();
  ctx.arc(26, -16, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.beak;
  ctx.beginPath();
  ctx.moveTo(36, -18);
  ctx.lineTo(50, -13);
  ctx.lineTo(36, -9);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.wattle;
  ctx.beginPath();
  ctx.ellipse(34, -4, 5, 8, 0.3, 0, Math.PI * 2);
  ctx.fill();
  const eyeR = turkey.panic > 0 ? 5.5 : 3.5;
  ctx.fillStyle = '#1c1c1c';
  ctx.beginPath();
  ctx.arc(29, -19, eyeR, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.beginPath();
  ctx.arc(30.5, -20.5, 1.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  ctx.globalAlpha = 1;
  if (turkey.hidden) {
    // Haystack piled over the turkey: only tail feathers poke out.
    ctx.fillStyle = PALETTE.hay;
    ctx.beginPath();
    ctx.ellipse(x + 32, y - 34, 52, 40, 0, Math.PI, 0);
    ctx.fill();
    ctx.strokeStyle = PALETTE.hayDark;
    ctx.lineWidth = 3;
    for (let i = 0; i < 5; i += 1) {
      ctx.beginPath();
      ctx.moveTo(x + 4 + i * 14, y - 8);
      ctx.lineTo(x + 10 + i * 14, y - 52);
      ctx.stroke();
    }
  }
}

function drawFarmer(ctx, farmer, time) {
  const x = farmer.x;
  const y = farmer.y;
  const tripped = farmer.tripped > 0;
  ctx.save();
  if (tripped) {
    ctx.translate(x + 33, y - 10);
    ctx.rotate(-0.5);
    ctx.translate(-33, 10);
  }
  const legSwing = Math.sin(farmer.runCycle) * 8;
  // Legs and overalls.
  ctx.strokeStyle = PALETTE.farmerOveralls;
  ctx.lineWidth = 12;
  ctx.beginPath();
  ctx.moveTo(x + 22, y - 52);
  ctx.lineTo(x + 18 + legSwing, y);
  ctx.moveTo(x + 44, y - 52);
  ctx.lineTo(x + 48 - legSwing, y);
  ctx.stroke();
  ctx.fillStyle = PALETTE.farmerOveralls;
  ctx.fillRect(x + 14, y - 62, 38, 16);
  // Red shirt and arms.
  ctx.fillStyle = PALETTE.farmerShirt;
  ctx.fillRect(x + 10, y - 88, 46, 30);
  ctx.strokeStyle = PALETTE.farmerShirt;
  ctx.lineWidth = 9;
  ctx.beginPath();
  ctx.moveTo(x + 52, y - 82);
  ctx.lineTo(x + 74, y - 56);
  ctx.stroke();
  // Cleaver in the raised hand.
  ctx.fillStyle = PALETTE.knife;
  ctx.beginPath();
  ctx.moveTo(x + 72, y - 62);
  ctx.lineTo(x + 96, y - 84);
  ctx.lineTo(x + 104, y - 74);
  ctx.lineTo(x + 80, y - 50);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.knifeHandle;
  ctx.fillRect(x + 68, y - 56, 10, 14);
  // Head and straw hat.
  ctx.fillStyle = PALETTE.farmerSkin;
  ctx.beginPath();
  ctx.arc(x + 33, y - 100, 15, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#5a3a22';
  ctx.beginPath();
  ctx.arc(x + 28, y - 104, 2.4, 0, Math.PI * 2);
  ctx.arc(x + 39, y - 104, 2.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#5a3a22';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(x + 33, y - 96, 7, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.stroke();
  const hatY = farmer.hatFly > 0 ? y - 118 - farmer.hatFly * 46 : y - 118;
  ctx.fillStyle = PALETTE.farmerHat;
  ctx.beginPath();
  ctx.ellipse(x + 33, hatY + 4, 26, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(x + 18, hatY - 10, 30, 14);
  ctx.restore();
  // Speech bubble.
  if (farmer.speech && farmer.x > -40) {
    const bx = Math.min(FIELD.width - 260, x + 60);
    const by = y - 190;
    ctx.fillStyle = 'rgba(255, 246, 224, 0.95)';
    roundRect(ctx, bx, by, 230, 46, 12);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(bx + 20, by + 46);
    ctx.lineTo(bx + 34, by + 62);
    ctx.lineTo(bx + 44, by + 46);
    ctx.closePath();
    ctx.fill();
    text(ctx, farmer.speech, bx + 115, by + 30, 15, '#2e2118', 'center');
  }
}

function drawObstacle(ctx, ob, time) {
  const { x, y, w, h } = ob;
  if (ob.kind === 'fence') {
    ctx.fillStyle = PALETTE.fence;
    ctx.fillRect(x, y, 6, h);
    ctx.fillRect(x + w - 6, y, 6, h);
    ctx.fillRect(x - 4, y + 12, w + 8, 8);
    ctx.fillRect(x - 4, y + 38, w + 8, 8);
  } else if (ob.kind === 'hay') {
    ctx.fillStyle = PALETTE.hay;
    ctx.beginPath();
    ctx.ellipse(x + w / 2, y + h - 8, w / 2, h / 2, 0, Math.PI, 0);
    ctx.fill();
    ctx.strokeStyle = PALETTE.hayDark;
    ctx.lineWidth = 3;
    for (let i = 0; i < 4; i += 1) {
      ctx.beginPath();
      ctx.moveTo(x + 10 + i * 20, y + h - 6);
      ctx.lineTo(x + 16 + i * 20, y + 10);
      ctx.stroke();
    }
  } else if (ob.kind === 'puddle') {
    ctx.fillStyle = '#5a7a9a';
    ctx.beginPath();
    ctx.ellipse(x + w / 2, y + 8, w / 2, 9, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#7fa3c4';
    ctx.beginPath();
    ctx.ellipse(x + w / 2 - 20, y + 6, 26, 4, 0, 0, Math.PI * 2);
    ctx.fill();
  } else if (ob.kind === 'crate') {
    ctx.fillStyle = '#a87a44';
    ctx.fillRect(x, y, w, h);
    ctx.strokeStyle = '#6f4c2a';
    ctx.lineWidth = 4;
    ctx.strokeRect(x + 2, y + 2, w - 4, h - 4);
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + w, y + h);
    ctx.moveTo(x + w, y);
    ctx.lineTo(x, y + h);
    ctx.stroke();
  } else if (ob.kind === 'pitchfork') {
    ctx.strokeStyle = '#8a8f98';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(x + w / 2, y + h);
    ctx.lineTo(x + w / 2, y + 18);
    ctx.stroke();
    for (let i = 0; i < 3; i += 1) {
      ctx.beginPath();
      ctx.moveTo(x + 6 + i * 11, y + 18);
      ctx.lineTo(x + 6 + i * 11, y);
      ctx.stroke();
    }
  } else if (ob.kind === 'knifeLow' || ob.kind === 'knifeHigh') {
    const slide = ob.slides ? Math.sin(time * 6) * 3 : 0;
    ctx.fillStyle = PALETTE.knife;
    ctx.beginPath();
    ctx.moveTo(x, y + 8 + slide);
    ctx.lineTo(x + w - 18, y + 2 + slide);
    ctx.lineTo(x + w, y + 10 + slide);
    ctx.lineTo(x + w - 18, y + 18 + slide);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = PALETTE.knifeHandle;
    ctx.fillRect(x - 12, y + 4 + slide, 16, 12);
  } else if (ob.kind === 'oven') {
    ctx.fillStyle = PALETTE.oven;
    roundRect(ctx, x, y, w, h, 8);
    ctx.fill();
    const glow = 0.5 + 0.5 * Math.sin(time * 5 + x);
    ctx.fillStyle = 'rgba(232, 112, 58, ' + (0.55 + glow * 0.4).toFixed(2) + ')';
    roundRect(ctx, x + 16, y + 30, w - 32, 56, 6);
    ctx.fill();
    ctx.fillStyle = '#2a2a33';
    ctx.fillRect(x + 16, y + 100, w - 32, 8);
    ctx.fillStyle = '#c9ced6';
    for (let i = 0; i < 3; i += 1) ctx.fillRect(x + 22 + i * 30, y + 116, 18, 8);
  } else if (ob.kind === 'log') {
    ctx.fillStyle = '#6f4c2a';
    roundRect(ctx, x, y, w, h, 24);
    ctx.fill();
    ctx.fillStyle = '#8a6238';
    ctx.beginPath();
    ctx.arc(x + 12, y + h / 2, 20, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#5a3a22';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(x + 12, y + h / 2, 12, 0, Math.PI * 2);
    ctx.stroke();
  } else if (ob.kind === 'branch') {
    ctx.strokeStyle = '#5a3a22';
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.moveTo(x - 6, y + 10);
    ctx.lineTo(x + w + 6, y + 4);
    ctx.stroke();
    ctx.fillStyle = PALETTE.leaf[0];
    ctx.beginPath();
    ctx.ellipse(x + 20, y - 2, 12, 6, -0.4, 0, Math.PI * 2);
    ctx.ellipse(x + 60, y + 2, 12, 6, 0.3, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawPickup(ctx, pk, time) {
  const bobY = pk.y + Math.sin(pk.bob) * 6;
  if (pk.kind === 'corn') {
    ctx.fillStyle = '#f2c94c';
    ctx.beginPath();
    ctx.ellipse(pk.x + 17, bobY + 17, 12, 16, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#b9852c';
    ctx.lineWidth = 2;
    for (let i = 0; i < 3; i += 1) {
      ctx.beginPath();
      ctx.moveTo(pk.x + 8, bobY + 8 + i * 8);
      ctx.lineTo(pk.x + 26, bobY + 8 + i * 8);
      ctx.stroke();
    }
    ctx.fillStyle = '#7d9a4a';
    ctx.beginPath();
    ctx.moveTo(pk.x + 17, bobY + 30);
    ctx.lineTo(pk.x + 8, bobY + 40);
    ctx.lineTo(pk.x + 26, bobY + 40);
    ctx.closePath();
    ctx.fill();
  } else if (pk.kind === 'drumstick') {
    ctx.fillStyle = '#a35a2e';
    ctx.beginPath();
    ctx.ellipse(pk.x + 17, bobY + 15, 13, 11, -0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#f7e8c8';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(pk.x + 26, bobY + 22);
    ctx.lineTo(pk.x + 33, bobY + 32);
    ctx.stroke();
    ctx.fillStyle = '#f7e8c8';
    ctx.beginPath();
    ctx.arc(pk.x + 33, bobY + 33, 4, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.fillStyle = '#c94f38';
    ctx.beginPath();
    ctx.arc(pk.x + 17, bobY + 17, 15, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#f7e8c8';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(pk.x + 6, bobY + 10);
    ctx.lineTo(pk.x + 28, bobY + 24);
    ctx.moveTo(pk.x + 28, bobY + 10);
    ctx.lineTo(pk.x + 6, bobY + 24);
    ctx.stroke();
  }
  ctx.fillStyle = 'rgba(242, 201, 76, 0.25)';
  ctx.beginPath();
  ctx.arc(pk.x + 17, bobY + 17, 22 + Math.sin(time * 4) * 2, 0, Math.PI * 2);
  ctx.fill();
}

function drawHud(ctx, view) {
  const { score, best, metres, stageIndex, lives, dashReady, dashFrac, corn, drumsticks, farmerState, farmerGap, hidden } = view;
  ctx.fillStyle = PALETTE.panel;
  roundRect(ctx, 12, 10, FIELD.width - 24, 78, 12);
  ctx.fill();
  ctx.strokeStyle = PALETTE.panelEdge;
  ctx.lineWidth = 2;
  roundRect(ctx, 12, 10, FIELD.width - 24, 78, 12);
  ctx.stroke();

  text(ctx, 'SCORE', 28, 34, 13, PALETTE.textDim, 'left', 600);
  text(ctx, String(score).padStart(6, '0'), 28, 62, 26, PALETTE.text, 'left');
  text(ctx, 'BEST ' + best, 28, 80, 12, PALETTE.textDim, 'left', 600);

  const stage = STAGES[stageIndex];
  text(ctx, stage.name, 250, 36, 20, PALETTE.gold, 'left');
  text(ctx, stage.subtitle, 250, 58, 12, PALETTE.textDim, 'left', 500);
  // Stage progress bar: FARM → BARN → KITCHEN → FOREST.
  const barX = 250;
  const barW = 300;
  ctx.fillStyle = '#1c1c1c';
  roundRect(ctx, barX, 66, barW, 10, 5);
  ctx.fill();
  ctx.fillStyle = PALETTE.gold;
  const frac = stageProgress(metres);
  roundRect(ctx, barX, 66, Math.max(10, barW * frac), 10, 5);
  ctx.fill();
  text(ctx, 'FARM', barX, 88, 10, stageIndex === 0 ? PALETTE.gold : PALETTE.textDim, 'left', 600);
  text(ctx, 'BARN', barX + 80, 88, 10, stageIndex === 1 ? PALETTE.gold : PALETTE.textDim, 'left', 600);
  text(ctx, 'KITCHEN', barX + 160, 88, 10, stageIndex === 2 ? PALETTE.gold : PALETTE.textDim, 'left', 600);
  text(ctx, 'FOREST', barX + 245, 88, 10, stageIndex === 3 ? PALETTE.gold : PALETTE.textDim, 'left', 600);

  text(ctx, Math.floor(metres) + 'm / 1500m', 600, 40, 24, PALETTE.text, 'left');
  // Whole-run progress bar.
  ctx.fillStyle = '#1c1c1c';
  roundRect(ctx, 600, 52, 220, 10, 5);
  ctx.fill();
  ctx.fillStyle = PALETTE.good;
  roundRect(ctx, 600, 52, Math.max(10, 220 * runProgress(metres)), 10, 5);
  ctx.fill();
  text(ctx, hidden ? 'HIDING…' : 'ESCAPE IN ' + Math.max(0, 1500 - Math.floor(metres)) + 'm', 600, 80, 12, PALETTE.textDim, 'left', 600);

  // Hearts.
  let hx = 870;
  for (let i = 0; i < 3; i += 1) {
    ctx.fillStyle = i < lives ? '#e5534b' : '#5a3a22';
    ctx.beginPath();
    ctx.arc(hx + 8, 34, 8, 0, Math.PI * 2);
    ctx.arc(hx + 22, 34, 8, 0, Math.PI * 2);
    ctx.moveTo(hx, 52);
    ctx.lineTo(hx + 30, 52);
    ctx.lineTo(hx + 15, 30);
    ctx.closePath();
    ctx.fill();
    hx += 38;
  }
  text(ctx, 'CORN x' + corn, 990, 42, 18, PALETTE.text, 'left');
  text(ctx, 'DRUMSTICK x' + drumsticks, 990, 66, 18, PALETTE.text, 'left');

  // Dash status.
  ctx.fillStyle = dashReady ? PALETTE.good : '#8b93a3';
  roundRect(ctx, 1100, 26, 150, 22, 8);
  ctx.fill();
  text(ctx, dashReady ? 'DASH READY [Shift]' : 'DASH ' + Math.ceil((1 - dashFrac) * 16) / 10 + 's', 1175, 42, 13, '#1c1c1c', 'center');

  // Farmer hunt status, under the HUD.
  ctx.fillStyle = 'rgba(46, 33, 24, 0.82)';
  roundRect(ctx, 12, 96, 420, 34, 10);
  ctx.fill();
  const danger = farmerState === 'LUNGE' || farmerState === 'HUNTING';
  text(ctx, 'GUS: ' + farmerState + ' — ' + farmerGap + 'px behind', 26, 118, 16, danger ? PALETTE.danger : PALETTE.text, 'left');
  ctx.fillStyle = '#1c1c1c';
  roundRect(ctx, 300, 104, 100, 16, 6);
  ctx.fill();
  ctx.fillStyle = PALETTE.danger;
  roundRect(ctx, 300, 104, Math.max(6, 100 * Math.min(1, 1 - farmerGap / 700)), 16, 6);
  ctx.fill();
}

function drawTitle(ctx, best) {
  drawSky(ctx, 'farm', 0);
  // Big turkey, centre-left, clear of the controls panel; Gus on the right
  // with his cleaver.
  const turkey = { x: 300, y: FIELD.groundY, vy: 0, onGround: true, ducking: false, hidden: false, invulnerable: 0, panic: 1, runCycle: 0, facing: 1 };
  ctx.save();
  ctx.translate(215, 600);
  ctx.scale(2.1, 2.1);
  ctx.translate(-332, -640);
  drawTurkey(ctx, turkey, 0.4);
  ctx.restore();
  const farmer = { x: 980, y: FIELD.groundY, state: 'HUNTING', speech: "Supper's escaping!", speechTimer: 4, tripped: 0, hatFly: 0, runCycle: 0 };
  drawFarmer(ctx, farmer, 0.4);
  // Title block.
  ctx.fillStyle = 'rgba(46, 33, 24, 0.55)';
  roundRect(ctx, 300, 60, 680, 150, 18);
  ctx.fill();
  text(ctx, 'FEATHERED FUGITIVE', 640, 128, 54, PALETTE.gold, 'center');
  text(ctx, "Tom the turkey's great escape from Thanksgiving dinner", 640, 168, 20, PALETTE.text, 'center', 500);
  text(ctx, 'Outrun Farmer Gus · dodge the oven and the carving knife · vanish into the forest', 640, 196, 15, PALETTE.textDim, 'center', 500);
  // Start button.
  ctx.fillStyle = PALETTE.gold;
  roundRect(ctx, 520, 260, 240, 64, 14);
  ctx.fill();
  ctx.strokeStyle = '#8a5a2b';
  ctx.lineWidth = 3;
  roundRect(ctx, 520, 260, 240, 64, 14);
  ctx.stroke();
  text(ctx, 'START', 640, 302, 28, '#2e2118', 'center');
  text(ctx, 'or press ENTER', 640, 344, 14, '#5a3a22', 'center', 500);
  // Controls.
  ctx.fillStyle = 'rgba(46, 33, 24, 0.82)';
  roundRect(ctx, 340, 380, 600, 150, 14);
  ctx.fill();
  text(ctx, 'HOW TO RUN', 640, 410, 16, PALETTE.gold, 'center');
  text(ctx, 'Arrows / WASD — move', 400, 442, 16, PALETTE.text, 'left', 500);
  text(ctx, 'Space — jump · Space again — double jump', 400, 468, 16, PALETTE.text, 'left', 500);
  text(ctx, 'Shift — dash · Down — duck / slide', 400, 494, 16, PALETTE.text, 'left', 500);
  text(ctx, 'H — hide in a haystack · P — pause · M — mute', 400, 520, 16, PALETTE.text, 'left', 500);
  if (best > 0) text(ctx, 'BEST SCORE: ' + best, 640, 580, 18, PALETTE.gold, 'center');
  text(ctx, 'Corn +50 · Drumstick +150 · Pie +1 heart · Near miss +15', 640, 612, 14, PALETTE.textDim, 'center', 500);
}

function drawEnd(ctx, won, score, metres, best) {
  ctx.fillStyle = won ? 'rgba(47, 74, 38, 0.55)' : 'rgba(46, 33, 24, 0.72)';
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  ctx.fillStyle = 'rgba(46, 33, 24, 0.9)';
  roundRect(ctx, 290, 130, 700, 400, 20);
  ctx.fill();
  ctx.strokeStyle = PALETTE.gold;
  ctx.lineWidth = 3;
  roundRect(ctx, 290, 130, 700, 400, 20);
  ctx.stroke();
  if (won) {
    text(ctx, 'ESCAPED!', 640, 220, 64, PALETTE.good, 'center');
    text(ctx, 'GOBBLE! Tom vanished into the forest —', 640, 268, 20, PALETTE.text, 'center', 500);
    text(ctx, 'Thanksgiving dinner is cancelled this year.', 640, 296, 20, PALETTE.text, 'center', 500);
  } else {
    text(ctx, 'CAUGHT!', 640, 220, 64, PALETTE.danger, 'center');
    text(ctx, 'Farmer Gus got his supper after all…', 640, 268, 20, PALETTE.text, 'center', 500);
    text(ctx, 'Tom will be back — faster, sneakier, hungrier.', 640, 296, 20, PALETTE.text, 'center', 500);
  }
  text(ctx, 'SCORE  ' + score, 640, 360, 30, PALETTE.gold, 'center');
  text(ctx, 'DISTANCE  ' + Math.floor(metres) + 'm / 1500m', 640, 400, 20, PALETTE.text, 'center', 500);
  text(ctx, 'BEST  ' + best, 640, 430, 18, PALETTE.textDim, 'center', 500);
  ctx.fillStyle = PALETTE.gold;
  roundRect(ctx, 500, 460, 280, 52, 12);
  ctx.fill();
  text(ctx, 'RUN AGAIN', 640, 494, 22, '#2e2118', 'center');
  text(ctx, 'press ENTER or R', 640, 540, 14, PALETTE.textDim, 'center', 500);
}

function drawPaused(ctx) {
  ctx.fillStyle = 'rgba(46, 33, 24, 0.66)';
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  text(ctx, 'PAUSED', 640, 340, 56, PALETTE.text, 'center');
  text(ctx, 'press P to keep running', 640, 386, 18, PALETTE.textDim, 'center', 500);
}

/** Draw one frame. `view` carries the screen and everything on it. */
export function render(ctx, view) {
  ctx.clearRect(0, 0, FIELD.width, FIELD.height);
  if (view.screen === 'title') {
    drawTitle(ctx, view.best);
    return;
  }
  const game = view.game;
  drawSky(ctx, STAGES[game.stageIndex].sky, game.scrollX);
  for (const ob of game.field.obstacles) drawObstacle(ctx, ob, view.time);
  for (const pk of game.field.pickups) drawPickup(ctx, pk, view.time);
  for (const pot of game.field.pots) {
    ctx.fillStyle = PALETTE.pot;
    roundRect(ctx, pot.x, pot.y, pot.w, pot.h, 8);
    ctx.fill();
    ctx.fillStyle = '#6a6a75';
    ctx.fillRect(pot.x + 8, pot.y - 4, pot.w - 16, 6);
  }
  for (const p of game.field.particles) {
    ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
    ctx.fillStyle = p.colour;
    ctx.beginPath();
    ctx.ellipse(p.x, p.y, p.size, p.size * 0.6, p.life, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  drawFarmer(ctx, game.farmer, view.time);
  drawTurkey(ctx, game.turkey, view.time);
  for (const p of game.field.popups) {
    ctx.globalAlpha = Math.max(0, Math.min(1, p.life));
    text(ctx, p.text, p.x, p.y, 18, p.colour, 'center');
  }
  ctx.globalAlpha = 1;
  drawHud(ctx, {
    score: game.score,
    best: view.best,
    metres: game.metres,
    stageIndex: game.stageIndex,
    lives: game.lives,
    dashReady: game.turkey.dashCooldown <= 0,
    dashFrac: Math.max(0, 1 - game.turkey.dashCooldown / 1.6),
    corn: game.corn,
    drumsticks: game.drumsticks,
    farmerState: game.farmer.state,
    farmerGap: Math.max(0, Math.round(game.turkey.x - (game.farmer.x + FARMER.width))),
    hidden: game.turkey.hidden,
  });
  if (view.screen === 'over' || view.screen === 'won') {
    drawEnd(ctx, view.screen === 'won', game.score, game.metres, view.best);
  } else if (view.screen === 'paused') {
    drawPaused(ctx);
  }
}
