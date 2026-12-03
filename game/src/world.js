// The game's state and rules: the letter well, the rain, the word tray, scoring,
// combos, golden letters, the bonus word, levels, and the end of a round.
// Pure logic — no DOM here — so the screenshot autopilot can drive it directly.
import {
  WELL, ROUND_SECONDS, MIN_WORD, WORD_POINTS, BONUS_WORD_POINTS,
  GOLDEN_MULTIPLIER, GOLDEN_CHANCE, RAIN, LEVEL, COMBO_WINDOW, LETTER_BAG,
  CONSONANT_BAG, VOWELS,
} from './config.js';
import { isWord, canSpell, WORD_LIST } from './dictionary.js';
import { mulberry32, pick } from './random.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_OVER = 'over';

/** Reasons a round can end. */
export const END_OVERFLOW = 'overflow';
export const END_TIME = 'time';

/**
 * One cell of the well: a letter, whether it is golden, and whether it is
 * currently picked for the word in the tray.
 */
function makeCell(letter, golden) {
  return { letter, golden, selected: false, falling: false };
}

/** A fresh, empty world. `seed` drives the rain and the bonus word. */
export function createWorld(seed = 1) {
  const rand = mulberry32(seed);
  const cells = [];
  for (let row = 0; row < WELL.rows; row += 1) {
    cells.push(new Array(WELL.cols).fill(null));
  }
  return {
    seed,
    rand,
    screen: SCREEN_TITLE,
    cells,
    tray: [], // picked cells, in order: { col, row }
    score: 0,
    best: 0,
    timeLeft: ROUND_SECONDS,
    level: 1,
    combo: 1,
    comboTimer: 0,
    bonusWord: '',
    bonusDone: false,
    found: [], // spelled words, in order
    goldenFound: 0,
    rainTimer: 0,
    elapsed: 0,
    endReason: null,
    message: '',
    messageKind: '',
    falling: null, // the letter still dropping: { col, row, letter, golden, progress }
  };
}

/** The letters currently sitting in the well, row by row. */
export function wellLetters(world) {
  const letters = [];
  for (let row = 0; row < WELL.rows; row += 1) {
    for (let col = 0; col < WELL.cols; col += 1) {
      const cell = world.cells[row][col];
      if (cell) letters.push(cell.letter);
    }
  }
  return letters;
}

/** The word spelled by the tray right now. */
export function trayWord(world) {
  return world.tray.map(({ col, row }) => world.cells[row][col].letter).join('');
}

/** Pick a bonus word the opening well could plausibly spell: 4-6 letters, common. */
function chooseBonusWord(world) {
  const candidates = WORD_LIST.filter((w) => w.length >= 4 && w.length <= 6);
  return pick(world.rand, candidates).toUpperCase();
}

/** Start (or restart) a round: empty well, fresh rain, a new bonus word. */
export function startRound(world) {
  for (let row = 0; row < WELL.rows; row += 1) {
    for (let col = 0; col < WELL.cols; col += 1) world.cells[row][col] = null;
  }
  world.tray = [];
  world.score = 0;
  world.timeLeft = ROUND_SECONDS;
  world.level = 1;
  world.combo = 1;
  world.comboTimer = 0;
  world.bonusWord = chooseBonusWord(world);
  world.bonusDone = false;
  world.found = [];
  world.goldenFound = 0;
  world.rainTimer = 0.6;
  world.elapsed = 0;
  world.endReason = null;
  world.falling = null;
  world.message = 'Spell a word of 3+ letters!';
  world.messageKind = 'info';
  world.screen = SCREEN_PLAY;
  // Seed the well with a few letters so the first word is already there to find.
  for (let i = 0; i < 14; i += 1) dropLetter(world, true);
}

/** How many seconds between raindrops at the current level. */
export function rainInterval(world) {
  return Math.max(RAIN.minInterval, RAIN.interval * Math.pow(RAIN.scale, world.level - 1));
}

/** Drop one letter into a random column. Returns false when the well overflows. */
export function dropLetter(world, instant = false) {
  const col = Math.floor(world.rand() * WELL.cols);
  let row = WELL.rows - 1;
  while (row >= 0 && world.cells[row][col]) row -= 1;
  if (row < 0) return false; // column is full
  // Words eat consonants and leave vowels behind, so when the well is mostly
  // vowels the rain sends consonants instead: the well stays spellable.
  const letters = wellLetters(world);
  const vowels = letters.filter((l) => VOWELS.includes(l)).length;
  const bag = letters.length > 0 && vowels / letters.length > 0.55 ? CONSONANT_BAG : LETTER_BAG;
  const letter = pick(world.rand, bag);
  const golden = world.rand() < GOLDEN_CHANCE;
  const cell = makeCell(letter, golden);
  if (instant) {
    world.cells[row][col] = cell;
    return true;
  }
  world.falling = { col, row, letter, golden, progress: 0 };
  return true;
}

/** Land the falling letter, or end the round when its column has filled meanwhile. */
function landFalling(world) {
  const f = world.falling;
  if (!f) return true;
  world.falling = null;
  if (world.cells[f.row][f.col]) {
    // Something landed there first: try the next free row up.
    let row = f.row - 1;
    while (row >= 0 && world.cells[row][f.col]) row -= 1;
    if (row < 0) return false;
    world.cells[row][f.col] = makeCell(f.letter, f.golden);
    return true;
  }
  world.cells[f.row][f.col] = makeCell(f.letter, f.golden);
  return true;
}

/** Is the top row of any column filled — the well overflowing? */
export function isOverflowing(world) {
  for (let col = 0; col < WELL.cols; col += 1) {
    if (world.cells[0][col]) return true;
  }
  return false;
}

/** Toggle a cell in or out of the tray. Clicking a selected cell unpicks it. */
export function toggleCell(world, col, row) {
  if (world.screen !== SCREEN_PLAY) return;
  const cell = world.cells[row] && world.cells[row][col];
  if (!cell) return;
  const at = world.tray.findIndex((t) => t.col === col && t.row === row);
  if (at !== -1) {
    // Unpick this cell and every cell picked after it.
    for (let i = at; i < world.tray.length; i += 1) {
      const t = world.tray[i];
      world.cells[t.row][t.col].selected = false;
    }
    world.tray.length = at;
    return;
  }
  cell.selected = true;
  world.tray.push({ col, row });
}

/** Clear the tray without spelling. */
export function clearTray(world) {
  for (const t of world.tray) world.cells[t.row][t.col].selected = false;
  world.tray = [];
  world.message = '';
  world.messageKind = '';
}

/** Score a word: length squared x 10, times the combo, doubled per golden letter. */
export function scoreWord(word, goldenCount, combo) {
  return word.length * word.length * WORD_POINTS * combo * Math.pow(GOLDEN_MULTIPLIER, goldenCount);
}

/**
 * Spell the tray's word. A real word pops its letters, scores, and may raise the
 * combo; anything else shakes the tray and breaks the combo.
 */
export function submitWord(world) {
  if (world.screen !== SCREEN_PLAY) return false;
  const word = trayWord(world);
  if (word.length < MIN_WORD) {
    world.message = `Too short — words need ${MIN_WORD}+ letters.`;
    world.messageKind = 'bad';
    world.combo = 1;
    return false;
  }
  if (!isWord(word)) {
    clearTray(world);
    world.message = `"${word}" is not a word — combo lost.`;
    world.messageKind = 'bad';
    world.combo = 1;
    world.comboTimer = 0;
    return false;
  }
  const goldenCount = world.tray.filter((t) => world.cells[t.row][t.col].golden).length;
  const points = scoreWord(word, goldenCount, world.combo);
  world.score += points;
  world.goldenFound += goldenCount;
  world.found.push(word);
  let message = `+${points} — ${word}!`;
  if (goldenCount > 0) message += ` ⭐ ${goldenCount} golden!`;
  if (word === world.bonusWord && !world.bonusDone) {
    world.score += BONUS_WORD_POINTS;
    world.bonusDone = true;
    message += ` 🎯 BONUS WORD +${BONUS_WORD_POINTS}!`;
  }
  world.message = message;
  world.messageKind = 'good';
  // Pop the letters, then let the letters above fall into the gaps.
  const popped = [...world.tray];
  for (const t of popped) world.cells[t.row][t.col] = null;
  world.tray = [];
  collapseColumns(world);
  // A quick second word keeps the combo climbing.
  if (world.comboTimer > 0) world.combo = Math.min(5, world.combo + 1);
  world.comboTimer = COMBO_WINDOW;
  return true;
}

/** Let letters fall down to fill the gaps left by popped words. */
export function collapseColumns(world) {
  for (let col = 0; col < WELL.cols; col += 1) {
    let write = WELL.rows - 1;
    for (let row = WELL.rows - 1; row >= 0; row -= 1) {
      if (world.cells[row][col]) {
        if (write !== row) {
          world.cells[write][col] = world.cells[row][col];
          world.cells[row][col] = null;
        }
        write -= 1;
      }
    }
  }
}

/** End the round, for the given reason. */
export function endRound(world, reason) {
  world.screen = SCREEN_OVER;
  world.endReason = reason;
  world.falling = null;
  world.best = Math.max(world.best, world.score);
}

/**
 * Advance the world by `dt` seconds: the clock, the combo timer, the rain,
 * the falling letter, and the level. Returns true while the round is still live.
 */
export function step(world, dt) {
  if (world.screen !== SCREEN_PLAY) return false;
  world.elapsed += dt;
  world.timeLeft = Math.max(0, ROUND_SECONDS - world.elapsed);
  if (world.comboTimer > 0) {
    world.comboTimer -= dt;
    if (world.comboTimer <= 0) world.combo = 1;
  }
  world.level = Math.min(LEVEL.max, 1 + Math.floor(world.elapsed / LEVEL.seconds));
  // The falling letter lands after a short drop.
  if (world.falling) {
    world.falling.progress += dt / 0.45;
    if (world.falling.progress >= 1 && !landFalling(world)) {
      endRound(world, END_OVERFLOW);
      return false;
    }
    if (isOverflowing(world)) {
      endRound(world, END_OVERFLOW);
      return false;
    }
  } else {
    world.rainTimer -= dt;
    if (world.rainTimer <= 0) {
      world.rainTimer = rainInterval(world);
      if (!dropLetter(world)) {
        endRound(world, END_OVERFLOW);
        return false;
      }
    }
  }
  if (world.timeLeft <= 0) {
    endRound(world, END_TIME);
    return false;
  }
  return true;
}

/**
 * Find a word the well can spell right now: scan the list in a seeded order and
 * return the cells to click, or null when nothing fits. The autopilot uses this.
 */
export function findSpellableWord(world) {
  const letters = wellLetters(world);
  if (letters.length < MIN_WORD) return null;
  const order = [...WORD_LIST];
  // Seeded shuffle, so the same seed always picks the same word.
  for (let i = order.length - 1; i > 0; i -= 1) {
    const j = Math.floor(world.rand() * (i + 1));
    [order[i], order[j]] = [order[j], order[i]];
  }
  for (const word of order) {
    if (word.length < MIN_WORD || word.length > 8) continue;
    if (!canSpell(word, letters)) continue;
    // Map the word's letters to real cells, in order.
    const used = new Set();
    const cells = [];
    let ok = true;
    for (const letter of word.toUpperCase()) {
      let foundCell = null;
      for (let row = 0; row < WELL.rows && !foundCell; row += 1) {
        for (let col = 0; col < WELL.cols; col += 1) {
          const key = `${col},${row}`;
          const cell = world.cells[row][col];
          if (cell && !used.has(key) && cell.letter === letter) {
            foundCell = { col, row };
            used.add(key);
            break;
          }
        }
      }
      if (!foundCell) { ok = false; break; }
      cells.push(foundCell);
    }
    if (ok) return { word: word.toUpperCase(), cells };
  }
  return null;
}
