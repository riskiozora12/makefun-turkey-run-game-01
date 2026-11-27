// render.js — every pixel of Gravy Run, drawn on a 2D canvas.
// Original Thanksgiving art: a brown turkey, a farmer in a straw hat, an
// autumn farmyard, a wooden barn and a tiled kitchen. No image files: the
// game draws itself, so it ships no assets and loads nothing over the network.

import { VIEW_W, VIEW_H, CELL, COLS, ROWS } from './config.js';

// --------------------------------------------------------------- helpers

function ellipse(ctx, x, y, rx, ry) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

function circle(ctx, x, y, r) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fill();
}

// --------------------------------------------------------------- the turkey

/** Draw the turkey at (x, y). `step` drives the walk cycle, `hidden` crouches it. */
export function drawTurkey(ctx, x, y, facing, step, hidden, invuln, time) {
  ctx.save();
  ctx.translate(x, y);
  if (hidden) ctx.scale(1, 0.72);
  // Blink while invulnerable.
  if (invuln > 0 && Math.floor(time * 12) % 2 === 0) ctx.globalAlpha = 0.45;
  const bob = Math.sin(step) * 1.5;
  const legSwing = Math.sin(step) * 5;

  // Tail feathers: a fan behind the body.
  ctx.fillStyle = '#6b4423';
  for (let i = -2; i <= 2; i++) {
    ctx.save();
    ctx.translate(-facing * 12, -6 + bob);
    ctx.rotate(facing * i * 0.35);
    ctx.beginPath();
    ctx.ellipse(-facing * 10, -8, 5, 13, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  ctx.fillStyle = '#a4713a';
  for (let i = -1; i <= 1; i++) {
    ctx.save();
    ctx.translate(-facing * 12, -6 + bob);
    ctx.rotate(facing * i * 0.3);
    ctx.beginPath();
    ctx.ellipse(-facing * 8, -6, 3.5, 9, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Legs.
  ctx.strokeStyle = '#e08a2e';
  ctx.lineWidth = 3;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-4, 8);
  ctx.lineTo(-4 + legSwing, 16);
  ctx.moveTo(4, 8);
  ctx.lineTo(4 - legSwing, 16);
  ctx.stroke();

  // Body.
  ctx.fillStyle = '#8a5a2b';
  ellipse(ctx, 0, 0 + bob, 17, 14);
  ctx.fillStyle = '#b07a3e';
  ellipse(ctx, facing * 5, 3 + bob, 11, 9);
  // Wing.
  ctx.fillStyle = '#6b4423';
  ctx.beginPath();
  ctx.ellipse(-facing * 2, -1 + bob, 10, 7, facing * 0.4, 0, Math.PI * 2);
  ctx.fill();

  // Head.
  ctx.fillStyle = '#a06a35';
  circle(ctx, facing * 13, -13 + bob, 8);
  // Beak.
  ctx.fillStyle = '#e8892e';
  ctx.beginPath();
  ctx.moveTo(facing * 19, -14 + bob);
  ctx.lineTo(facing * 26, -11 + bob);
  ctx.lineTo(facing * 19, -9 + bob);
  ctx.closePath();
  ctx.fill();
  // Wattle.
  ctx.fillStyle = '#c0392b';
  ellipse(ctx, facing * 19, -8 + bob, 2.5, 4);
  // Eye.
  ctx.fillStyle = '#fff';
  circle(ctx, facing * 15, -15 + bob, 2.6);
  ctx.fillStyle = '#1a1a1a';
  circle(ctx, facing * 16, -15 + bob, 1.3);
  ctx.restore();
}

// --------------------------------------------------------------- the farmer

/** Draw the farmer at (x, y). `mood` is 'patrol', 'chase' or 'search'. */
export function drawFarmer(ctx, x, y, facing, step, mood, time) {
  ctx.save();
  ctx.translate(x, y);
  const legSwing = Math.sin(step) * 6;
  const bob = Math.abs(Math.sin(step)) * 1.5;

  // Legs (dark trousers).
  ctx.strokeStyle = '#2e4053';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-5, 8);
  ctx.lineTo(-5 + legSwing, 18);
  ctx.moveTo(5, 8);
  ctx.lineTo(5 - legSwing, 18);
  ctx.stroke();

  // Body: blue overalls.
  ctx.fillStyle = '#2e6db4';
  rr(ctx, -13, -12 + bob, 26, 24, 6);
  ctx.fillStyle = '#d6c08a';
  ctx.fillRect(-13, -12 + bob, 26, 4);
  // Shirt sleeves.
  ctx.fillStyle = '#c0392b';
  ctx.fillRect(-16, -10 + bob, 6, 14);
  ctx.fillRect(10, -10 + bob, 6, 14);

  // Head.
  ctx.fillStyle = '#e8b88a';
  circle(ctx, 0, -20 + bob, 10);
  // Straw hat.
  ctx.fillStyle = '#e8c85a';
  ctx.beginPath();
  ctx.ellipse(0, -26 + bob, 15, 4.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(0, -29 + bob, 8, 6, 0, Math.PI, 0);
  ctx.fill();
  ctx.fillStyle = '#8a6b42';
  ctx.fillRect(-8, -29 + bob, 16, 2);
  // Eyes: angry dots when chasing.
  ctx.fillStyle = '#1a1a1a';
  circle(ctx, -3.5 + facing * 1.5, -21 + bob, 1.4);
  circle(ctx, 3.5 + facing * 1.5, -21 + bob, 1.4);
  // Moustache.
  ctx.fillStyle = '#6b4423';
  ctx.fillRect(-5, -16 + bob, 10, 2.5);

  // Mood marker.
  if (mood === 'chase') {
    ctx.fillStyle = '#e74c3c';
    circle(ctx, 0, -44 + Math.sin(time * 6) * 2, 9);
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 13px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('!', 0, -44 + Math.sin(time * 6) * 2);
  } else if (mood === 'search') {
    ctx.fillStyle = '#f1c40f';
    circle(ctx, 0, -44, 9);
    ctx.fillStyle = '#3a2a12';
    ctx.font = 'bold 13px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('?', 0, -44);
  }
  ctx.restore();
}

// --------------------------------------------------------------- scenery

function drawHaystack(ctx, x, y) {
  ctx.fillStyle = '#d9a441';
  ctx.beginPath();
  ctx.moveTo(x - 18, y + 16);
  ctx.quadraticCurveTo(x - 14, y - 18, x, y - 22);
  ctx.quadraticCurveTo(x + 14, y - 18, x + 18, y + 16);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#b07f2a';
  ctx.lineWidth = 2;
  for (let i = -1; i <= 1; i++) {
    ctx.beginPath();
    ctx.moveTo(x + i * 8, y - 16);
    ctx.lineTo(x + i * 11, y + 12);
    ctx.stroke();
  }
  ctx.fillStyle = '#c98f2e';
  ctx.beginPath();
  ctx.ellipse(x, y + 16, 18, 4, 0, 0, Math.PI * 2);
  ctx.fill();
}

function drawCrate(ctx, x, y) {
  ctx.fillStyle = '#a08050';
  ctx.fillRect(x - 18, y - 18, 36, 36);
  ctx.strokeStyle = '#6b4e2e';
  ctx.lineWidth = 3;
  ctx.strokeRect(x - 18, y - 18, 36, 36);
  ctx.beginPath();
  ctx.moveTo(x - 18, y - 18);
  ctx.lineTo(x + 18, y + 18);
  ctx.moveTo(x + 18, y - 18);
  ctx.lineTo(x - 18, y + 18);
  ctx.stroke();
}

function drawOven(ctx, x, y, time) {
  const glow = 0.5 + Math.sin(time * 4) * 0.2;
  // Heat glow.
  const g = ctx.createRadialGradient(x, y, 6, x, y, 46);
  g.addColorStop(0, `rgba(255,120,30,${0.35 * glow})`);
  g.addColorStop(1, 'rgba(255,120,30,0)');
  ctx.fillStyle = g;
  ctx.fillRect(x - 46, y - 46, 92, 92);
  // Body.
  ctx.fillStyle = '#3a3a3a';
  rr(ctx, x - 18, y - 18, 36, 36, 4);
  ctx.fillStyle = '#222';
  ctx.fillRect(x - 18, y - 18, 36, 8);
  // Glowing door.
  ctx.fillStyle = `rgba(255,${120 + Math.floor(60 * glow)},20,0.95)`;
  rr(ctx, x - 11, y - 4, 22, 16, 3);
  ctx.fillStyle = '#7a2d12';
  ctx.fillRect(x - 11, y + 4, 22, 2);
  // Chimney.
  ctx.fillStyle = '#4a4a4a';
  ctx.fillRect(x - 5, y - 28, 10, 10);
}

function drawCorn(ctx, x, y, bob) {
  ctx.save();
  ctx.translate(x, y + Math.sin(bob) * 2);
  ctx.fillStyle = '#f7d54d';
  ctx.beginPath();
  ctx.ellipse(0, 0, 7, 10, 0.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffe98a';
  ctx.beginPath();
  ctx.ellipse(-2, -2, 3, 5, 0.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#7fae4e';
  ctx.beginPath();
  ctx.moveTo(0, -8);
  ctx.lineTo(-4, -14);
  ctx.lineTo(4, -14);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawKnife(ctx, x, y, dir) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(dir > 0 ? 0 : Math.PI);
  // Blade.
  ctx.fillStyle = '#dfe6ea';
  ctx.beginPath();
  ctx.moveTo(16, 0);
  ctx.lineTo(-6, -5);
  ctx.lineTo(-12, 0);
  ctx.lineTo(-6, 5);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#8a97a3';
  ctx.lineWidth = 1;
  ctx.stroke();
  // Handle.
  ctx.fillStyle = '#5d3a1a';
  rr(ctx, -24, -4, 12, 8, 3);
  ctx.restore();
}

// --------------------------------------------------------------- the scene

/** Draw the whole playing field: floor, furniture, corn, exit, actors. */
export function drawScene(ctx, s) {
  const stage = s.world.stageDef;
  // Floor: checkerboard of the stage palette.
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      ctx.fillStyle = (r + c) % 2 === 0 ? stage.floor : stage.floorAlt;
      ctx.fillRect(c * CELL, r * CELL, CELL, CELL);
    }
  }
  // Kitchen tiles get grout lines; farmyard gets grass speckles.
  if (s.stageIndex === 2) {
    ctx.strokeStyle = 'rgba(0,0,0,0.08)';
    ctx.lineWidth = 1;
    for (let r = 0; r <= ROWS; r++) {
      ctx.beginPath();
      ctx.moveTo(0, r * CELL);
      ctx.lineTo(VIEW_W, r * CELL);
      ctx.stroke();
    }
    for (let c = 0; c <= COLS; c++) {
      ctx.beginPath();
      ctx.moveTo(c * CELL, 0);
      ctx.lineTo(c * CELL, VIEW_H);
      ctx.stroke();
    }
  } else {
    ctx.fillStyle = 'rgba(0,0,0,0.06)';
    const rng = s.speckles;
    for (const p of rng) {
      ctx.fillRect(p.x, p.y, 3, 3);
    }
  }

  // Exit: a glowing doorway.
  const e = s.world.exit;
  const pulse = 0.6 + Math.sin(s.time * 3) * 0.25;
  ctx.fillStyle = `rgba(46,204,113,${0.25 * pulse})`;
  ctx.fillRect(e.x - 6, e.y - 6, e.w + 12, e.h + 12);
  ctx.fillStyle = '#27ae60';
  ctx.fillRect(e.x + 4, e.y, e.w - 8, e.h);
  ctx.fillStyle = '#1e8449';
  ctx.fillRect(e.x + 4, e.y, e.w - 8, 6);
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 11px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('EXIT', e.x + e.w / 2, e.y + e.h / 2);

  // Furniture.
  for (const solid of s.world.solids) {
    const cx = solid.x + CELL / 2;
    const cy = solid.y + CELL / 2;
    if (solid.kind === 'wall') {
      ctx.fillStyle = stage.wall;
      ctx.fillRect(solid.x, solid.y, CELL, CELL);
      ctx.fillStyle = stage.wallTop;
      ctx.fillRect(solid.x, solid.y, CELL, 8);
      ctx.fillStyle = 'rgba(0,0,0,0.15)';
      ctx.fillRect(solid.x, solid.y + CELL - 5, CELL, 5);
    } else if (solid.kind === 'haystack') {
      drawHaystack(ctx, cx, cy + 2);
    } else if (solid.kind === 'crate') {
      drawCrate(ctx, cx, cy);
    } else if (solid.kind === 'oven') {
      drawOven(ctx, cx, cy, s.time);
    }
  }

  // Corn.
  for (const c of s.world.corn) {
    if (!c.taken) drawCorn(ctx, c.x, c.y, s.time * 2 + c.bob);
  }

  // Knife telegraphs.
  for (const tg of s.hazards.telegraphs) {
    ctx.fillStyle = `rgba(231,76,60,${0.25 + 0.2 * Math.sin(s.time * 20)})`;
    ctx.fillRect(0, tg.y - 8, VIEW_W, 16);
    ctx.fillStyle = '#c0392b';
    ctx.font = 'bold 12px sans-serif';
    ctx.textAlign = tg.dir > 0 ? 'left' : 'right';
    ctx.fillText('!', tg.dir > 0 ? 14 : VIEW_W - 14, tg.y + 4);
  }
  for (const k of s.hazards.knives) drawKnife(ctx, k.x, k.y, k.dir);

  // Particles.
  for (const p of s.particles) {
    ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
    ctx.fillStyle = p.color;
    circle(ctx, p.x, p.y, p.size);
  }
  ctx.globalAlpha = 1;

  // Actors: farmer first, then turkey (on top).
  drawFarmer(ctx, s.farmer.x, s.farmer.y, s.farmer.facing, s.farmer.step, s.farmer.state, s.time);
  drawTurkey(ctx, s.turkey.x, s.turkey.y, s.turkey.facing, s.turkey.step, s.turkey.hidden, s.turkey.invuln, s.time);
  if (s.turkey.hidden) {
    ctx.fillStyle = 'rgba(255,255,255,0.9)';
    ctx.font = 'bold 12px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('hidden…', s.turkey.x, s.turkey.y - 34);
  }
  if (s.turkey.dashCooldown <= 0 && !s.turkey.hidden) {
    // Dash ready: a faint ring under the turkey.
    ctx.strokeStyle = 'rgba(255,255,255,0.35)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(s.turkey.x, s.turkey.y + 16, 16, 5, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
}

// --------------------------------------------------------------- HUD and screens

function drawHud(ctx, s) {
  ctx.fillStyle = 'rgba(20,16,10,0.72)';
  rr(ctx, 0, 0, VIEW_W, 46, 0);
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 20px sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(`Score ${s.score}`, 18, 24);
  ctx.fillText(`Distance ${Math.floor(s.distance)} m`, 220, 24);
  ctx.fillText(`${s.world.stageDef.name}`, 470, 24);
  ctx.fillStyle = '#e8b64c';
  ctx.font = '16px sans-serif';
  ctx.fillText(s.world.stageDef.sub, 620, 24);
  // Lives as feathers.
  ctx.textAlign = 'right';
  for (let i = 0; i < 3; i++) {
    ctx.fillStyle = i < s.lives ? '#f7d54d' : 'rgba(255,255,255,0.25)';
    ctx.beginPath();
    ctx.ellipse(VIEW_W - 30 - i * 30, 24, 6, 11, 0.5, 0, Math.PI * 2);
    ctx.fill();
  }
  // Dash cooldown bar.
  const frac = 1 - Math.max(0, s.turkey.dashCooldown) / 1.1;
  ctx.fillStyle = 'rgba(255,255,255,0.25)';
  rr(ctx, VIEW_W - 150, 36, 110, 5, 2);
  ctx.fillStyle = frac >= 1 ? '#2ecc71' : '#e8b64c';
  rr(ctx, VIEW_W - 150, 36, 110 * frac, 5, 2);
  ctx.fillStyle = 'rgba(255,255,255,0.7)';
  ctx.font = '11px sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText(s.muted ? 'M: sound off' : 'M: sound on', VIEW_W - 160, 24);
}

function drawBanner(ctx, text, sub, time) {
  const alpha = Math.max(0, 1 - time * 0.6);
  if (alpha <= 0) return;
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = 'rgba(20,16,10,0.78)';
  ctx.fillRect(0, 250, VIEW_W, 110);
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 44px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, VIEW_W / 2, 292);
  ctx.fillStyle = '#e8b64c';
  ctx.font = '20px sans-serif';
  ctx.fillText(sub, VIEW_W / 2, 330);
  ctx.restore();
}

function drawTitle(ctx, s) {
  // Warm autumn backdrop.
  const g = ctx.createLinearGradient(0, 0, 0, VIEW_H);
  g.addColorStop(0, '#2b1d12');
  g.addColorStop(1, '#7a4a1e');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  // A big turkey and farmer facing off.
  drawTurkey(ctx, 330, 430, 1, 0, false, 0, s.time);
  drawFarmer(ctx, 950, 430, -1, 0, 'patrol', s.time);
  ctx.fillStyle = '#f7d54d';
  ctx.font = 'bold 96px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('GRAVY RUN', VIEW_W / 2, 190);
  ctx.fillStyle = '#fff';
  ctx.font = '28px sans-serif';
  ctx.fillText("A turkey's Thanksgiving escape", VIEW_W / 2, 258);
  ctx.fillStyle = '#e8b64c';
  ctx.font = '20px sans-serif';
  ctx.fillText('Outrun the farmer · Dodge the oven and the carving knife · Reach the exit', VIEW_W / 2, 310);
  const blink = 0.6 + Math.sin(s.time * 4) * 0.4;
  ctx.fillStyle = `rgba(255,255,255,${blink})`;
  ctx.font = 'bold 26px sans-serif';
  ctx.fillText('Press ENTER or click to play', VIEW_W / 2, 520);
  ctx.fillStyle = 'rgba(255,255,255,0.75)';
  ctx.font = '18px sans-serif';
  ctx.fillText('Move: WASD or arrows   ·   Dash: Space   ·   Hide in hay: hold H   ·   Mute: M', VIEW_W / 2, 566);
  if (s.best > 0) {
    ctx.fillStyle = '#f7d54d';
    ctx.font = 'bold 20px sans-serif';
    ctx.fillText(`Best score: ${s.best}`, VIEW_W / 2, 610);
  }
}

function drawEnd(ctx, s, won) {
  ctx.fillStyle = 'rgba(15,10,6,0.72)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  if (won) {
    ctx.fillStyle = '#2ecc71';
    ctx.font = 'bold 72px sans-serif';
    ctx.fillText('ESCAPED!', VIEW_W / 2, 230);
    ctx.fillStyle = '#fff';
    ctx.font = '26px sans-serif';
    ctx.fillText('The turkey is free — Thanksgiving is cancelled (for one bird).', VIEW_W / 2, 300);
    drawTurkey(ctx, VIEW_W / 2, 400, 1, 0, false, 0, s.time);
  } else {
    ctx.fillStyle = '#e74c3c';
    ctx.font = 'bold 72px sans-serif';
    ctx.fillText('CAUGHT!', VIEW_W / 2, 230);
    ctx.fillStyle = '#fff';
    ctx.font = '26px sans-serif';
    ctx.fillText('The farmer got you. Dinner is served…', VIEW_W / 2, 300);
    drawFarmer(ctx, VIEW_W / 2, 400, 1, 0, 'chase', s.time);
  }
  ctx.fillStyle = '#f7d54d';
  ctx.font = 'bold 30px sans-serif';
  ctx.fillText(`Score ${s.score}   ·   Distance ${Math.floor(s.distance)} m   ·   Time ${formatTime(s.time)}`, VIEW_W / 2, 480);
  const blink = 0.6 + Math.sin(s.time * 4) * 0.4;
  ctx.fillStyle = `rgba(255,255,255,${blink})`;
  ctx.font = 'bold 24px sans-serif';
  ctx.fillText('Press R or click to play again', VIEW_W / 2, 540);
}

function formatTime(t) {
  const m = Math.floor(t / 60);
  const s = Math.floor(t % 60);
  return `${m}:${String(s).padStart(2, '0')}`;
}

/** Draw the current screen: title, play, or an end screen. */
export function draw(ctx, s) {
  ctx.clearRect(0, 0, VIEW_W, VIEW_H);
  if (s.screen === 'title') {
    drawTitle(ctx, s);
    return;
  }
  drawScene(ctx, s);
  drawHud(ctx, s);
  if (s.bannerTime > 0) {
    drawBanner(ctx, s.world.stageDef.name, s.world.stageDef.sub, 2.2 - s.bannerTime);
  }
  if (s.screen === 'caught' || s.screen === 'escaped') {
    drawEnd(ctx, s, s.screen === 'escaped');
  }
}
