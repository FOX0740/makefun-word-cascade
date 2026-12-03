// Every tuning number and colour in one place. The well is a fixed 7 x 8 grid;
// the renderer scales the page to the window, so no rule below depends on the screen size.

export const WELL = { cols: 7, rows: 8 };

/** A round lasts this many seconds. */
export const ROUND_SECONDS = 90;

/** A word must be at least this long to score. */
export const MIN_WORD = 3;

/** Score for a word of length n (before combo and golden bonuses): n * n * 10. */
export const WORD_POINTS = 10;

/** Flat bonus for spelling the round's bonus word. */
export const BONUS_WORD_POINTS = 150;

/** A golden letter inside a spelled word doubles that word's points, once per golden letter. */
export const GOLDEN_MULTIPLIER = 2;

/** Chance a falling letter is golden. */
export const GOLDEN_CHANCE = 0.08;

/** Seconds between falling letters at level 1, and how much faster each level gets. */
export const RAIN = { interval: 1.0, scale: 0.92, minInterval: 0.5 };

/** Seconds of play per level; speeds stop growing at the last level. */
export const LEVEL = { seconds: 18, max: 6 };

/** A combo rises by one for each valid word spelled within this many seconds of the last. */
export const COMBO_WINDOW = 8;

/** Letter frequencies for the rain: common letters fall more often. */
export const LETTER_BAG =
  'EEEEEEEEEEEEAAAAAAAAAIIIIIIIIIOOOOOOOONNNNNNRRRRRRTTTTTT' +
  'LLLLSSSSUUUUDDDDGGGBBCCMMPPFFHHVVWWYYKJXQZ';

/** Consonants only: when the well is drowning in vowels, the rain sends these. */
export const CONSONANT_BAG = 'NNNNNNRRRRRRTTTTTTLLLLSSSSDDDDGGGBBCCMMPPFFHHVVWWYYKJXQZ';

/** The vowels, for counting how vowel-heavy the well has become. */
export const VOWELS = 'AEIOU';

/** Best score between visits (this browser only). */
export const BEST_KEY = 'word-cascade.best';

export const PALETTE = {
  backdrop: '#141a2e',
  panel: '#1e2742',
  panel2: '#27324f',
  gold: '#f5c542',
  teal: '#4fd1c5',
  coral: '#ff7a6b',
  violet: '#a78bfa',
  line: '#3a4668',
  ink: '#f4efe4',
  muted: '#b9b2a0',
};

export const FONT = 'system-ui, -apple-system, "Segoe UI", sans-serif';
