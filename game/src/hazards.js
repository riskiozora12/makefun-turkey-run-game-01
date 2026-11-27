// hazards.js — the carving knives that fly across the kitchen (and, rarely,
// the barn). A knife is telegraphed first: a flashing lane marker shows
// where it will fly, then it crosses the room. Touching one costs a life.

import {
  VIEW_W,
  VIEW_H,
  KNIFE_SPEED,
  KNIFE_INTERVAL,
  KNIFE_TELEGRAPH,
  KNIFE_RADIUS,
} from './config.js';
import { range, int } from './random.js';

/** A fresh hazard set for a stage (stageIndex 0 = farmyard: no knives). */
export function createHazards(stageIndex) {
  return {
    interval: KNIFE_INTERVAL[stageIndex],
    timer: KNIFE_INTERVAL[stageIndex] > 0 ? 1.2 : 0,
    telegraphs: [], // {y, dir, t} — a lane about to fire
    knives: [], // {x, y, vx, dir}
  };
}

/**
 * Step the hazards one frame. Returns events: {type:'knife', x, y} when a
 * knife touches the turkey.
 */
export function updateHazards(h, turkey, dt, rng) {
  const events = [];

  // Spawn a new telegraph on schedule.
  if (h.interval > 0) {
    h.timer -= dt;
    if (h.timer <= 0) {
      h.timer = h.interval * range(rng, 0.8, 1.25);
      const dir = rng() < 0.5 ? 1 : -1;
      h.telegraphs.push({
        y: int(rng, 2, 15) * 40 + 20,
        dir,
        t: KNIFE_TELEGRAPH,
      });
    }
  }

  // Telegraphs count down, then fire a knife.
  for (let i = h.telegraphs.length - 1; i >= 0; i--) {
    const tg = h.telegraphs[i];
    tg.t -= dt;
    if (tg.t <= 0) {
      h.telegraphs.splice(i, 1);
      h.knives.push({
        x: tg.dir > 0 ? -30 : VIEW_W + 30,
        y: tg.y,
        vx: tg.dir * KNIFE_SPEED,
        dir: tg.dir,
      });
    }
  }

  // Fly the knives; a touch costs a life.
  for (let i = h.knives.length - 1; i >= 0; i--) {
    const k = h.knives[i];
    k.x += k.vx * dt;
    if (k.x < -60 || k.x > VIEW_W + 60) {
      h.knives.splice(i, 1);
      continue;
    }
    if (
      turkey.invuln <= 0 &&
      Math.hypot(k.x - turkey.x, k.y - turkey.y) < KNIFE_RADIUS + 14
    ) {
      h.knives.splice(i, 1);
      events.push({ type: 'knife', x: k.x, y: k.y });
    }
  }

  return events;
}
