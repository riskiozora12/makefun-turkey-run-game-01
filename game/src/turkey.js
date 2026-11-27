// turkey.js — the player: a turkey on the run.
// Moves with the keys, dashes with Space (loud: the farmer hears it), hides
// by holding H beside a haystack, and gathers corn. Reports what happened as
// events so the main loop can score, play sounds and change screens.

import {
  TURKEY_SPEED,
  TURKEY_RADIUS,
  DASH_MULT,
  DASH_TIME,
  DASH_COOLDOWN,
  HIDE_RANGE,
  CORN_SCORE,
} from './config.js';

/** A fresh turkey at a spawn point. */
export function createTurkey(spawn) {
  return {
    x: spawn.x,
    y: spawn.y,
    dir: { x: 0, y: -1 },
    facing: 1, // 1 = right, -1 = left
    dashTime: 0,
    dashCooldown: 0,
    hiding: false,
    hidden: false,
    invuln: 0,
    noise: 0, // seconds the farmer can still hear the last dash
    moving: false,
    step: 0, // walk-cycle phase
    distance: 0, // metres run this stage
  };
}

/**
 * Step the turkey one frame. `input` is the input tracker, `world` the
 * parsed stage. Returns events: {type:'dash'}, {type:'corn', x, y},
 * {type:'exit'}, {type:'oven'}.
 */
export function updateTurkey(t, input, world, dt) {
  const events = [];
  t.invuln = Math.max(0, t.invuln - dt);
  t.dashCooldown = Math.max(0, t.dashCooldown - dt);
  t.noise = Math.max(0, t.noise - dt);
  if (t.dashTime > 0) t.dashTime -= dt;

  // Hiding: hold H while close to a haystack. A hidden turkey cannot move.
  const near = world.nearestHaystack(t.x, t.y);
  t.hiding = input.keys.has('KeyH') && near !== null && near.dist < HIDE_RANGE;
  t.hidden = t.hiding;

  // Dash: a short burst that the farmer hears from far away.
  if (input.pressed.has('Space') && t.dashCooldown <= 0 && !t.hidden) {
    t.dashTime = DASH_TIME;
    t.dashCooldown = DASH_COOLDOWN;
    t.noise = 0.5;
    events.push({ type: 'dash' });
  }

  // Move.
  const v = input.moveVector();
  t.moving = v !== null && !t.hidden;
  if (t.moving) {
    t.dir = v;
    if (v.x !== 0) t.facing = v.x > 0 ? 1 : -1;
    const speed = TURKEY_SPEED * (t.dashTime > 0 ? DASH_MULT : 1);
    const moved = world.moveCircle(t, v.x * speed * dt, v.y * speed * dt, TURKEY_RADIUS);
    t.distance += moved.moved / 50; // 50 px = 1 metre
    t.x = moved.x;
    t.y = moved.y;
    t.step += dt * 11;
  }

  // Corn.
  for (const c of world.corn) {
    if (!c.taken && Math.hypot(c.x - t.x, c.y - t.y) < TURKEY_RADIUS + 12) {
      c.taken = true;
      events.push({ type: 'corn', x: c.x, y: c.y, score: CORN_SCORE });
    }
  }

  // The oven burns.
  if (t.invuln <= 0) {
    for (const o of world.ovens) {
      if (
        t.x + TURKEY_RADIUS > o.x &&
        t.x - TURKEY_RADIUS < o.x + o.w &&
        t.y + TURKEY_RADIUS > o.y &&
        t.y - TURKEY_RADIUS < o.y + o.h
      ) {
        events.push({ type: 'oven' });
        break;
      }
    }
  }

  // The exit.
  if (world.inExit(t.x, t.y)) events.push({ type: 'exit' });

  return events;
}
