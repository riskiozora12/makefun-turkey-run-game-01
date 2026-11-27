// main.js — Gravy Run: bootstrap, game loop and state machine.
// Screens: title → playing → caught / escaped → title again. The game runs
// at 1280x720 on a canvas, reads the keyboard and mouse, and draws every
// frame through render.js. A `?shot=` query puts it in a fixed scene for
// screenshots instead of starting the loop.

import { VIEW_W, VIEW_H, STAGES, LIVES, STAGE_BONUS, ESCAPE_BONUS, INVULN_TIME } from './config.js';
import { mulberry32 } from './random.js';
import { createInput } from './input.js';
import { parseStage } from './world.js';
import { createTurkey, updateTurkey } from './turkey.js';
import { createFarmer, updateFarmer } from './farmer.js';
import { createHazards, updateHazards } from './hazards.js';
import { createAudio } from './audio.js';
import { draw } from './render.js';

const BEST_KEY = 'gravy-run-best';

/** A fresh game: title screen, no stage loaded yet. */
export function createGame(seed) {
  const rng = mulberry32(seed);
  const speckles = [];
  for (let i = 0; i < 90; i++) {
    speckles.push({ x: Math.floor(rng() * VIEW_W), y: Math.floor(rng() * VIEW_H) });
  }
  return {
    seed,
    rng,
    screen: 'title', // 'title' | 'playing' | 'caught' | 'escaped'
    stageIndex: 0,
    world: null,
    turkey: null,
    farmer: null,
    hazards: null,
    score: 0,
    distance: 0,
    lives: LIVES,
    time: 0,
    bannerTime: 0,
    particles: [],
    speckles,
    combo: 0,
    best: Number(window.localStorage.getItem(BEST_KEY) || 0),
    muted: false,
  };
}

/** Load a stage and place the turkey and the farmer. */
export function startStage(game, stageIndex) {
  game.stageIndex = stageIndex;
  game.world = parseStage(STAGES[stageIndex], game.rng);
  game.turkey = createTurkey(game.world.turkeySpawn);
  game.farmer = createFarmer(game.world.farmerSpawn, stageIndex);
  game.hazards = createHazards(stageIndex);
  game.bannerTime = 2.2;
  game.combo = 0;
}

/** Start a new run from the title screen. */
export function startRun(game, audio) {
  game.score = 0;
  game.distance = 0;
  game.lives = LIVES;
  game.time = 0;
  game.particles = [];
  startStage(game, 0);
  game.screen = 'playing';
  audio.unlock();
  audio.gobble();
}

function burst(game, x, y, color, n) {
  for (let i = 0; i < n; i++) {
    const a = Math.random() * Math.PI * 2;
    const sp = 60 + Math.random() * 140;
    game.particles.push({
      x,
      y,
      vx: Math.cos(a) * sp,
      vy: Math.sin(a) * sp,
      life: 0.5,
      maxLife: 0.5,
      size: 2 + Math.random() * 3,
      color,
    });
  }
}

/** Lose a life. When none are left, the run ends. */
function hurt(game, audio, x, y) {
  game.lives -= 1;
  game.turkey.invuln = INVULN_TIME;
  game.combo = 0;
  burst(game, x, y, '#e74c3c', 18);
  audio.hurt();
  if (game.lives <= 0) {
    game.screen = 'caught';
    game.best = Math.max(game.best, game.score);
    window.localStorage.setItem(BEST_KEY, String(game.best));
    audio.lose();
  }
}

/** One frame of play: move everything, handle events, keep score. */
function updatePlaying(game, input, audio, dt) {
  game.time += dt;
  game.bannerTime = Math.max(0, game.bannerTime - dt);

  const tEvents = updateTurkey(game.turkey, input, game.world, dt);
  for (const ev of tEvents) {
    if (ev.type === 'corn') {
      game.combo += 1;
      game.score += ev.score;
      burst(game, ev.x, ev.y, '#f7d54d', 8);
      audio.pickup(game.combo);
    } else if (ev.type === 'dash') {
      audio.dash();
    } else if (ev.type === 'oven') {
      hurt(game, audio, game.turkey.x, game.turkey.y);
    } else if (ev.type === 'exit') {
      game.score += STAGE_BONUS;
      audio.stageClear();
      if (game.stageIndex >= STAGES.length - 1) {
        game.score += ESCAPE_BONUS;
        game.screen = 'escaped';
        game.best = Math.max(game.best, game.score);
        window.localStorage.setItem(BEST_KEY, String(game.best));
        audio.win();
      } else {
        startStage(game, game.stageIndex + 1);
      }
    }
  }

  if (game.screen !== 'playing') return;

  const fEvents = updateFarmer(game.farmer, game.turkey, game.world, dt, game.rng);
  for (const ev of fEvents) {
    if (ev.type === 'spotted') audio.spotted();
    else if (ev.type === 'caught') hurt(game, audio, game.turkey.x, game.turkey.y);
  }

  if (game.screen !== 'playing') return;

  const hEvents = updateHazards(game.hazards, game.turkey, dt, game.rng);
  for (const ev of hEvents) {
    if (ev.type === 'knife') hurt(game, audio, ev.x, ev.y);
  }

  game.distance = game.turkey.distance + game.stageIndex * 60;

  // Particles drift and fade.
  for (let i = game.particles.length - 1; i >= 0; i--) {
    const p = game.particles[i];
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.life -= dt;
    if (p.life <= 0) game.particles.splice(i, 1);
  }
}

/** Boot the game on a canvas element. Returns the game state. */
export function boot(canvas) {
  const ctx = canvas.getContext('2d');
  const params = new URLSearchParams(window.location.search);
  const shot = params.get('shot');
  const seed = Number(params.get('seed') || 1);
  const input = createInput(canvas);
  input.attach();
  const audio = createAudio();

  // Screenshot mode: draw one fixed scene, no loop, no input.
  if (shot !== null) {
    import('./shots.js').then(({ stateForShot }) => {
      const game = stateForShot(shot, seed);
      game.muted = true;
      draw(ctx, game);
    });
    return null;
  }

  const game = createGame(seed);
  window.__game = game; // test hook: lets a play-test read the game state
  let last = performance.now();

  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    if (game.screen === 'title') game.time += dt; // keep the title blinking

    if (input.pressed.has('KeyM')) {
      game.muted = audio.toggleMute();
    }

    if (game.screen === 'title') {
      if (input.pressed.has('Enter') || input.clicked) {
        startRun(game, audio);
      }
    } else if (game.screen === 'playing') {
      updatePlaying(game, input, audio, dt);
    } else {
      // Caught or escaped: R, Enter or a click starts again.
      if (input.pressed.has('KeyR') || input.pressed.has('Enter') || input.clicked) {
        startRun(game, audio);
      }
    }

    draw(ctx, game);
    input.update(); // forget this frame's presses and clicks
    requestAnimationFrame(frame);
  }

  requestAnimationFrame(frame);
  return game;
}
