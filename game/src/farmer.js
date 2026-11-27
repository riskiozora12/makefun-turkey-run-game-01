// farmer.js — the farmer who chases the turkey.
// Three moods: patrol (wander the stage), chase (he sees the turkey or hears
// a dash), and search (he lost the turkey and checks where he last saw it).
// He is slower than the turkey's top speed but faster than its walk, so the
// turkey must dash, hide or use the furniture to stay ahead.

import {
  FARMER_SPEED,
  FARMER_CHASE_MULT,
  FARMER_VISION,
  FARMER_CATCH,
  FARMER_SEARCH_TIME,
  FARMER_RADIUS,
  DASH_NOISE,
} from './config.js';

/** A fresh farmer at a spawn point. */
export function createFarmer(spawn, stageIndex) {
  return {
    x: spawn.x,
    y: spawn.y,
    state: 'patrol', // 'patrol' | 'chase' | 'search'
    speed: FARMER_SPEED[stageIndex],
    patrolTarget: null,
    lastSeen: null,
    loseSight: 0,
    searchTime: 0,
    stuckTime: 0,
    lastX: spawn.x,
    lastY: spawn.y,
    facing: -1,
    step: 0,
  };
}

/**
 * Step the farmer one frame. Returns events: {type:'caught'} when he reaches
 * the turkey, {type:'spotted'} the moment he first sees it (for feedback).
 */
export function updateFarmer(f, turkey, world, dt, rng) {
  const events = [];
  const dx = turkey.x - f.x;
  const dy = turkey.y - f.y;
  const dist = Math.hypot(dx, dy);
  const sees =
    !turkey.hidden && dist < FARMER_VISION && world.hasLineOfSight(f.x, f.y, turkey.x, turkey.y);
  const hears = turkey.noise > 0 && dist < DASH_NOISE;

  if (sees) {
    if (f.state !== 'chase') events.push({ type: 'spotted' });
    f.state = 'chase';
    f.lastSeen = { x: turkey.x, y: turkey.y };
    f.loseSight = 0;
  } else if (hears) {
    if (f.state !== 'chase') {
      f.state = 'search';
      f.lastSeen = { x: turkey.x, y: turkey.y };
      f.searchTime = 0;
    }
  } else if (f.state === 'chase') {
    f.loseSight += dt;
    if (f.loseSight > 0.9) {
      f.state = 'search';
      f.searchTime = 0;
    }
  }

  // Pick a target and a speed for the mood.
  let target = null;
  let speed = f.speed;
  if (f.state === 'chase') {
    // Lead the turkey a little, so a straight run does not always escape.
    target = {
      x: turkey.x + turkey.dir.x * 14,
      y: turkey.y + turkey.dir.y * 14,
    };
    speed = f.speed * FARMER_CHASE_MULT;
  } else if (f.state === 'search') {
    f.searchTime += dt;
    target = f.lastSeen;
    if (f.searchTime > FARMER_SEARCH_TIME) {
      f.state = 'patrol';
      f.patrolTarget = null;
    }
  } else {
    if (
      !f.patrolTarget ||
      Math.hypot(f.patrolTarget.x - f.x, f.patrolTarget.y - f.y) < 24
    ) {
      f.patrolTarget = world.randomOpenPoint(rng);
    }
    target = f.patrolTarget;
    speed = f.speed * 0.55;
  }

  // Walk toward the target, sliding along solids.
  if (target !== null) {
    const tx = target.x - f.x;
    const ty = target.y - f.y;
    const tl = Math.hypot(tx, ty);
    if (tl > 4) {
      const moved = world.moveCircle(f, (tx / tl) * speed * dt, (ty / tl) * speed * dt, FARMER_RADIUS);
      f.x = moved.x;
      f.y = moved.y;
      if (tx !== 0) f.facing = tx > 0 ? 1 : -1;
      f.step += dt * 9;
      // Stuck against furniture: pick a fresh patrol point.
      if (moved.moved < speed * dt * 0.25) {
        f.stuckTime += dt;
        if (f.stuckTime > 0.6) {
          f.stuckTime = 0;
          f.patrolTarget = world.randomOpenPoint(rng);
          if (f.state === 'search') f.state = 'patrol';
        }
      } else {
        f.stuckTime = 0;
      }
    }
  }

  // Caught?
  if (dist < FARMER_CATCH && turkey.invuln <= 0) events.push({ type: 'caught' });

  return events;
}
