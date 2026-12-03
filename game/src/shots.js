// The screenshot scenes behind ?shot=start|play|end. Each one plays the real rules
// forward from a fresh world for a fixed number of seconds, steered by a simple
// autopilot (find a word the well can spell, click it, spell it, repeat), so the
// frame is what a short game really looks like and the same seed always gives the
// same frame. No scene is faked: the shots show the game playing itself.
import { SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE, createWorld, startRound, step, findSpellableWord, toggleCell, submitWord, endRound, END_TIME } from './world.js';
import { ROUND_SECONDS } from './config.js';

const START_SECONDS = 6;
const PLAY_SECONDS = 8;
const END_SECONDS = 95;
const SAMPLE = 1 / 30;
/** Seconds between autopilot moves: a human pace, so the well stays lively. */
const ACT_EVERY = 1.0;

/**
 * Set `world` to the named scene (start, play or end; any other name is start)
 * and return the screen to draw over it.
 */
export function stageShot(name, world) {
  if (name !== 'play' && name !== 'end') {
    // Title screen: rain a few letters in behind the rules sheet.
    startRound(world);
    for (let i = 0; i < START_SECONDS / SAMPLE; i += 1) step(world, SAMPLE);
    world.screen = SCREEN_TITLE;
    return { screen: SCREEN_TITLE };
  }
  startRound(world);
  const limit = name === 'end' ? END_SECONDS : PLAY_SECONDS;
  let lastAct = -1;
  for (let i = 0; i < limit / SAMPLE; i += 1) {
    if (world.elapsed - lastAct >= ACT_EVERY) {
      autopilot(world);
      lastAct = world.elapsed;
    }
    if (!step(world, SAMPLE)) break;
  }
  if (name === 'play' && world.screen === SCREEN_PLAY) {
    // End the scene mid-word: click a word's letters but do not spell it yet,
    // so the shot shows the tray mid-build with the letters highlighted.
    if (world.tray.length === 0) {
      const found = findSpellableWord(world);
      if (found) for (const cell of found.cells) toggleCell(world, cell.col, cell.row);
    }
  }
  if (name === 'end' && world.screen === SCREEN_PLAY) {
    // The autopilot survived the whole round: end it on the clock, as a real
    // player would, so the end shot always shows the game-over sheet.
    world.timeLeft = 0;
    endRound(world, END_TIME);
  }
  return { screen: world.screen };
}

/**
 * One autopilot move per tick: when the tray is empty, find a word the well can
 * spell and click its letters; when the tray holds a word, spell it.
 */
function autopilot(world) {
  if (world.screen !== SCREEN_PLAY) return;
  if (world.tray.length > 0) {
    submitWord(world);
    return;
  }
  const found = findSpellableWord(world);
  if (!found) return;
  for (const cell of found.cells) toggleCell(world, cell.col, cell.row);
}
