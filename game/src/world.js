// world.js — stage layouts, collision and line of sight for Gravy Run.
// A stage is a grid of 40px cells parsed from config.js; walls, haystacks,
// crates and ovens are solid rectangles, and corn is scattered on open cells
// by seeded chance. Movement slides along solids; sight is a sampled ray.

import { CELL, COLS, ROWS, CORN_PER_STAGE } from './config.js';
import { shuffle } from './random.js';

/** Is a circle (cx, cy, r) touching a rectangle? */
export function circleHitsRect(cx, cy, r, rect) {
  const nx = Math.max(rect.x, Math.min(cx, rect.x + rect.w));
  const ny = Math.max(rect.y, Math.min(cy, rect.y + rect.h));
  const dx = cx - nx;
  const dy = cy - ny;
  return dx * dx + dy * dy < r * r;
}

/**
 * Parse a stage definition into a playable world. `rng` seeds the corn
 * scatter so a given seed always plays the same way.
 */
export function parseStage(stageDef, rng) {
  const solids = [];
  const haystacks = [];
  const ovens = [];
  const solidCells = new Set();
  let turkeySpawn = null;
  let farmerSpawn = null;
  let exit = null;
  const openCells = [];

  stageDef.map.forEach((row, r) => {
    [...row].forEach((ch, c) => {
      const x = c * CELL;
      const y = r * CELL;
      if (ch === '#') {
        solids.push({ x, y, w: CELL, h: CELL, kind: 'wall' });
        solidCells.add(`${c},${r}`);
      } else if (ch === 'H') {
        solids.push({ x, y, w: CELL, h: CELL, kind: 'haystack' });
        haystacks.push({ x: x + CELL / 2, y: y + CELL / 2 });
        solidCells.add(`${c},${r}`);
      } else if (ch === 'C') {
        solids.push({ x, y, w: CELL, h: CELL, kind: 'crate' });
        solidCells.add(`${c},${r}`);
      } else if (ch === 'O') {
        solids.push({ x, y, w: CELL, h: CELL, kind: 'oven' });
        ovens.push({ x, y, w: CELL, h: CELL });
        solidCells.add(`${c},${r}`);
      } else if (ch === 'T') {
        turkeySpawn = { x: x + CELL / 2, y: y + CELL / 2 };
        openCells.push({ x: x + CELL / 2, y: y + CELL / 2 });
      } else if (ch === 'F') {
        farmerSpawn = { x: x + CELL / 2, y: y + CELL / 2 };
        openCells.push({ x: x + CELL / 2, y: y + CELL / 2 });
      } else if (ch === 'E') {
        exit = { x, y, w: CELL, h: CELL };
        openCells.push({ x: x + CELL / 2, y: y + CELL / 2 });
      } else {
        openCells.push({ x: x + CELL / 2, y: y + CELL / 2 });
      }
    });
  });

  // Scatter corn on open cells, away from both spawns.
  const far = openCells.filter(
    (p) =>
      Math.hypot(p.x - turkeySpawn.x, p.y - turkeySpawn.y) > 120 &&
      Math.hypot(p.x - farmerSpawn.x, p.y - farmerSpawn.y) > 120,
  );
  shuffle(rng, far);
  const corn = far.slice(0, CORN_PER_STAGE).map((p) => ({
    x: p.x + (rng() - 0.5) * 16,
    y: p.y + (rng() - 0.5) * 16,
    taken: false,
    bob: rng() * Math.PI * 2,
  }));

  const world = {
    stageDef,
    solids,
    haystacks,
    ovens,
    solidCells,
    turkeySpawn,
    farmerSpawn,
    exit,
    corn,
  };

  /** Is the point inside any solid rectangle? */
  world.pointSolid = (x, y) => {
    const c = Math.floor(x / CELL);
    const r = Math.floor(y / CELL);
    return solidCells.has(`${c},${r}`);
  };

  /** Does a circle at (x, y) with radius r touch any solid? */
  world.circleSolid = (x, y, r) => {
    for (const s of solids) if (circleHitsRect(x, y, r, s)) return true;
    return false;
  };

  /**
   * Move a circle by (dx, dy), sliding along solids: try x first, then y.
   * Returns the new position {x, y} and how far it actually moved.
   */
  world.moveCircle = (pos, dx, dy, r) => {
    let { x, y } = pos;
    const nx = x + dx;
    if (!world.circleSolid(nx, y, r) && nx - r >= 0 && nx + r <= COLS * CELL) x = nx;
    const ny = y + dy;
    if (!world.circleSolid(x, ny, r) && ny - r >= 0 && ny + r <= ROWS * CELL) y = ny;
    return { x, y, moved: Math.hypot(x - pos.x, y - pos.y) };
  };

  /** Is there a clear line of sight between two points? */
  world.hasLineOfSight = (x1, y1, x2, y2) => {
    const dist = Math.hypot(x2 - x1, y2 - y1);
    const steps = Math.max(1, Math.ceil(dist / 8));
    for (let i = 1; i < steps; i++) {
      const t = i / steps;
      if (world.pointSolid(x1 + (x2 - x1) * t, y1 + (y2 - y1) * t)) return false;
    }
    return true;
  };

  /** The nearest haystack to a point, or null when there is none. */
  world.nearestHaystack = (x, y) => {
    let best = null;
    let bestD = Infinity;
    for (const h of haystacks) {
      const d = Math.hypot(h.x - x, h.y - y);
      if (d < bestD) {
        bestD = d;
        best = h;
      }
    }
    return best === null ? null : { ...best, dist: bestD };
  };

  /** A random open point (for farmer patrols). */
  world.randomOpenPoint = (rng2) => {
    const p = openCells[Math.floor(rng2() * openCells.length)];
    return { x: p.x, y: p.y };
  };

  /** Is a point inside the exit? */
  world.inExit = (x, y) => x >= exit.x && x < exit.x + exit.w && y >= exit.y && y < exit.y + exit.h;

  return world;
}
