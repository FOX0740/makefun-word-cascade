// Draws the world into the page's DOM: the well grid, the side panel, the tray,
// and the title / game-over overlays. Every frame re-renders only what changed.
import { WELL, ROUND_SECONDS } from './config.js';
import { SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE, trayWord, END_OVERFLOW } from './world.js';

const $ = (id) => document.getElementById(id);

let wellBuilt = false;

/** Build the well's 7 x 8 cells once; later renders only update their contents. */
function buildWell(onCellClick) {
  const well = $('well');
  well.innerHTML = '';
  for (let row = 0; row < WELL.rows; row += 1) {
    for (let col = 0; col < WELL.cols; col += 1) {
      const cell = document.createElement('div');
      cell.className = 'cell empty';
      cell.dataset.col = String(col);
      cell.dataset.row = String(row);
      cell.setAttribute('role', 'gridcell');
      cell.addEventListener('click', () => onCellClick(col, row));
      well.appendChild(cell);
    }
  }
  wellBuilt = true;
}

function cellAt(col, row) {
  return document.querySelector(`.cell[data-col="${col}"][data-row="${row}"]`);
}

/** Render one frame of `world`. */
export function render(world, hooks) {
  if (!wellBuilt) buildWell(hooks.onCellClick);

  // --- side panel ---
  $('score').textContent = String(world.score);
  const seconds = Math.ceil(world.timeLeft);
  const timer = $('timer');
  timer.textContent = String(seconds);
  timer.classList.toggle('low', world.timeLeft <= 10 && world.screen === SCREEN_PLAY);
  $('multiplier').textContent = `×${world.combo}`;
  $('level').textContent = String(world.level);
  const bonus = $('bonusWord');
  bonus.textContent = world.bonusWord || '—';
  bonus.classList.toggle('done', world.bonusDone);
  $('wellCount').textContent = `${countLetters(world)} letters in the well`;

  // --- tray ---
  const tray = $('tray');
  const word = trayWord(world);
  tray.textContent = word || 'click letters in the well to build a word';
  tray.classList.toggle('empty', word === '');
  tray.classList.remove('good', 'bad');
  if (world.messageKind === 'good' && word === '') tray.classList.add('good');
  if (world.messageKind === 'bad') tray.classList.add('bad');

  // --- feedback line ---
  const feedback = $('feedback');
  feedback.textContent = world.message;
  feedback.className = world.messageKind;

  // --- found words ---
  $('foundList').innerHTML = world.found.length === 0
    ? '—'
    : world.found.map((w) => `<b>${w}</b>`).join(' · ');

  // --- buttons ---
  $('submitBtn').disabled = world.screen !== SCREEN_PLAY || word.length === 0;
  $('clearBtn').disabled = world.screen !== SCREEN_PLAY || word.length === 0;

  // --- well cells ---
  const danger = world.screen === SCREEN_PLAY && topFilled(world);
  for (let row = 0; row < WELL.rows; row += 1) {
    for (let col = 0; col < WELL.cols; col += 1) {
      const el = cellAt(col, row);
      const cell = world.cells[row][col];
      const falling = world.falling && world.falling.col === col && world.falling.row === row;
      el.classList.toggle('empty', !cell && !falling);
      el.classList.toggle('falling', Boolean(falling));
      el.classList.toggle('selected', Boolean(cell && cell.selected));
      el.classList.toggle('golden', Boolean(cell && cell.golden));
      el.classList.toggle('danger', danger && row === 0);
      el.textContent = falling ? world.falling.letter : cell ? cell.letter : '';
      el.setAttribute('aria-label', cell ? `letter ${cell.letter}` : 'empty');
    }
  }

  // --- overlays ---
  $('titleOverlay').hidden = world.screen !== SCREEN_TITLE;
  $('overOverlay').hidden = world.screen !== SCREEN_OVER;
  if (world.screen === SCREEN_OVER) {
    $('overTitle').textContent = world.endReason === END_OVERFLOW
      ? 'The well overflowed!'
      : "Time's up!";
    $('finalScore').textContent = String(world.score);
    const best = Math.max(world.best, world.score);
    $('overStats').textContent =
      `${world.found.length} word${world.found.length === 1 ? '' : 's'} spelled` +
      (world.goldenFound > 0 ? ` · ${world.goldenFound} golden letter${world.goldenFound === 1 ? '' : 's'} caught` : '') +
      (world.bonusDone ? ' · bonus word cracked!' : ` · bonus word was ${world.bonusWord}`);
    $('bestLine').textContent = world.score >= best && world.score > 0
      ? `🏆 New best score!`
      : `Best score: ${best}`;
  }

  // --- screen-reader status ---
  const status = $('status');
  const statusText = world.screen === SCREEN_PLAY
    ? `Score ${world.score}, ${seconds} seconds left, ${countLetters(world)} letters in the well.`
    : world.screen === SCREEN_OVER
      ? `Round over. Final score ${world.score}.`
      : 'Word Cascade. Press Start to play.';
  if (status.textContent !== statusText) status.textContent = statusText;
}

function countLetters(world) {
  let n = 0;
  for (let row = 0; row < WELL.rows; row += 1) {
    for (let col = 0; col < WELL.cols; col += 1) {
      if (world.cells[row][col]) n += 1;
    }
  }
  return n;
}

/** True when any column is one letter away from the top row. */
function topFilled(world) {
  for (let col = 0; col < WELL.cols; col += 1) {
    if (world.cells[1][col]) return true;
  }
  return false;
}

/** Wire the page's buttons to the game. Call once at boot. */
export function bindButtons(hooks) {
  $('startBtn').addEventListener('click', hooks.onStart);
  $('againBtn').addEventListener('click', hooks.onStart);
  $('submitBtn').addEventListener('click', hooks.onSubmit);
  $('clearBtn').addEventListener('click', hooks.onClear);
}
