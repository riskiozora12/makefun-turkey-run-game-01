// input.js — keyboard and mouse state for Gravy Run.
// The game reads keys by their code (KeyW, ArrowUp, Space, ...) so layouts do
// not matter, and tracks mouse position and clicks for the menus.

/** The keys the game listens to. */
const TRACKED = new Set([
  'ArrowUp',
  'ArrowDown',
  'ArrowLeft',
  'ArrowRight',
  'KeyW',
  'KeyA',
  'KeyS',
  'KeyD',
  'Space',
  'KeyH',
  'Enter',
  'KeyR',
  'KeyM',
  'KeyP',
  'Escape',
]);

/**
 * Make an input tracker. Call attach() once; read `keys` (a Set of codes held
 * down), `pressed` (codes pressed since the last update), `mouse` ({x, y} in
 * canvas pixels) and `clicked` (true for one update after a mouse press).
 * Call update() once per frame to clear the edge-triggered state.
 */
export function createInput(canvas) {
  const keys = new Set();
  const pressed = new Set();
  const mouse = { x: 0, y: 0, inside: false };
  let clicked = false;

  function onKeyDown(e) {
    if (!TRACKED.has(e.code)) return;
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) e.preventDefault();
    if (!keys.has(e.code)) pressed.add(e.code);
    keys.add(e.code);
  }

  function onKeyUp(e) {
    keys.delete(e.code);
  }

  function onMouseMove(e) {
    const rect = canvas.getBoundingClientRect();
    mouse.x = ((e.clientX - rect.left) / rect.width) * canvas.width;
    mouse.y = ((e.clientY - rect.top) / rect.height) * canvas.height;
    mouse.inside = true;
  }

  function onMouseDown(e) {
    onMouseMove(e);
    clicked = true;
  }

  function onMouseLeave() {
    mouse.inside = false;
  }

  return {
    keys,
    pressed,
    mouse,
    get clicked() {
      return clicked;
    },
    attach() {
      window.addEventListener('keydown', onKeyDown);
      window.addEventListener('keyup', onKeyUp);
      canvas.addEventListener('mousemove', onMouseMove);
      canvas.addEventListener('mousedown', onMouseDown);
      canvas.addEventListener('mouseleave', onMouseLeave);
    },
    detach() {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      canvas.removeEventListener('mousemove', onMouseMove);
      canvas.removeEventListener('mousedown', onMouseDown);
      canvas.removeEventListener('mouseleave', onMouseLeave);
    },
    /** Clear the edge-triggered state; call once per frame after reading it. */
    update() {
      pressed.clear();
      clicked = false;
    },
    /** A movement vector from the held keys, normalised, or null when idle. */
    moveVector() {
      let x = 0;
      let y = 0;
      if (keys.has('ArrowLeft') || keys.has('KeyA')) x -= 1;
      if (keys.has('ArrowRight') || keys.has('KeyD')) x += 1;
      if (keys.has('ArrowUp') || keys.has('KeyW')) y -= 1;
      if (keys.has('ArrowDown') || keys.has('KeyS')) y += 1;
      if (x === 0 && y === 0) return null;
      const len = Math.hypot(x, y);
      return { x: x / len, y: y / len };
    },
  };
}
