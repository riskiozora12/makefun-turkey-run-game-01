// shots.js — deterministic states for the dossier screenshots.
// `?shot=start` shows the title, `?shot=play` a mid-chase farmyard scene,
// `?shot=kitchen` the oven-and-knife kitchen, `?shot=end` the escaped screen.
// The same seed always stages the same scene, so the screenshots are stable.

import { createGame, startStage } from './main.js';

/**
 * Build a game in the state a screenshot wants. Returns the game state the
 * renderer draws. `seed` picks the corn scatter and the farmer's patrol.
 */
export function stateForShot(shot, seed) {
  const game = createGame(seed);
  if (shot === 'start') {
    return game;
  }
  if (shot === 'play') {
    startStage(game, 0);
    game.screen = 'playing';
    // Stage the chase: turkey mid-field, farmer closing in behind it.
    game.turkey.x = 560;
    game.turkey.y = 380;
    game.turkey.facing = 1;
    game.turkey.step = 2;
    game.farmer.x = 420;
    game.farmer.y = 420;
    game.farmer.state = 'chase';
    game.farmer.facing = 1;
    game.farmer.step = 1;
    game.score = 40;
    game.distance = 38;
    game.time = 42;
    game.bannerTime = 0;
    return game;
  }
  if (shot === 'kitchen') {
    startStage(game, 2);
    game.screen = 'playing';
    // Turkey near the oven, a knife mid-flight, farmer on the hunt.
    game.turkey.x = 700;
    game.turkey.y = 500;
    game.turkey.facing = -1;
    game.turkey.step = 3;
    game.farmer.x = 880;
    game.farmer.y = 460;
    game.farmer.state = 'chase';
    game.farmer.facing = -1;
    game.hazards.knives.push({ x: 620, y: 300, vx: 540, dir: 1 });
    game.hazards.telegraphs.push({ y: 500, dir: -1, t: 0.4 });
    game.score = 260;
    game.distance = 121;
    game.time = 128;
    game.bannerTime = 0;
    return game;
  }
  if (shot === 'end') {
    startStage(game, 2);
    game.screen = 'escaped';
    game.score = 1140;
    game.distance = 214;
    game.time = 187;
    game.bannerTime = 0;
    return game;
  }
  return game;
}
