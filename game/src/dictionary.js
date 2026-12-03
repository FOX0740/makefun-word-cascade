// The word list as a lookup set, plus the helpers the world uses to judge a word.
import { WORDS_TEXT } from './words.js';

/** Every accepted word, lower case, as a Set for O(1) lookup. */
export const WORD_SET = new Set(WORDS_TEXT.split(/\s+/).filter((w) => w.length > 0));

/** The accepted words as an array, in list order (used by the autopilot and bonus picks). */
export const WORD_LIST = [...WORD_SET];

/** True when `word` is an accepted word of at least 3 letters. */
export function isWord(word) {
  return word.length >= 3 && WORD_SET.has(word.toLowerCase());
}

/** True when every letter of `word` is among the given letters (each used once). */
export function canSpell(word, letters) {
  const pool = letters.map((l) => l.toLowerCase());
  for (const letter of word.toLowerCase()) {
    const at = pool.indexOf(letter);
    if (at === -1) return false;
    pool.splice(at, 1);
  }
  return true;
}
