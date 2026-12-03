// Boot: read the ?shot= and ?seed= query, stage a screenshot scene or a fresh
// title screen, then run the 60 Hz loop that steps the world and renders it.
import { createWorld, startRound, step, toggleCell, submitWord, clearTray, SCREEN_PLAY } from './world.js';
import { render, bindButtons } from './render.js';
import { bindKeyboard } from './input.js';
import { stageShot } from './shots.js';
import { BEST_KEY } from './config.js';

const params = new URLSearchParams(window.location.search);
const seed = Number(params.get('seed') ?? '1') || 1;
const shot = params.get('shot');

const world = createWorld(seed);
try {
  world.best = Number(window.localStorage.getItem(BEST_KEY) ?? '0') || 0;
} catch {
  world.best = 0;
}

const hooks = {
  onCellClick(col, row) {
    toggleCell(world, col, row);
    render(world, hooks);
  },
  onSubmit() {
    submitWord(world);
    render(world, hooks);
  },
  onClear() {
    clearTray(world);
    render(world, hooks);
  },
  onStart() {
    startRound(world);
    render(world, hooks);
  },
};

bindButtons(hooks);
bindKeyboard(hooks, () => world.screen);

// A ?shot= URL stages a scene for screenshots; otherwise the title screen waits.
if (shot) {
  stageShot(shot, world);
} else {
  startRound(world);
  world.screen = 'title';
  world.score = 0;
}
render(world, hooks);

// Remember the best score between visits.
const saveBest = () => {
  try {
    if (world.score > world.best) {
      world.best = world.score;
      window.localStorage.setItem(BEST_KEY, String(world.best));
    }
  } catch {
    // Private mode or no storage: the score still shows for this visit.
  }
};

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.1, (now - last) / 1000);
  last = now;
  if (world.screen === SCREEN_PLAY) {
    if (!step(world, dt)) saveBest();
    render(world, hooks);
  }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
