// Autopilot: picks strong legal words for the screenshot scenes, the demo mode
// and the Node end-to-end test. It plays by the real rules — every pick goes
// through judgePlay — and prefers words whose middle letter keeps the next
// keystone friendly, so staged towers look like good human play.

import { judgePlay, keystoneOf, scoreWord } from './keystone.js';
import { commonness, PREFERRED_WORDS } from './dictionary.js';

const FRIENDLY = 'etaoinsrld';

/**
 * Rank a candidate word the way a good human plays: a centred keystone and a
 * friendly next keystone first, then readable everyday words (4–6 letters,
 * vowel-rich, no rare-letter clutter), with raw score as a minor tie-break.
 */
function rankWord(word, round) {
  const { total, perfect } = scoreWord(word, round.keystone, round.streak);
  const nextKey = keystoneOf(word);
  const friend = FRIENDLY.includes(nextKey) ? 14 : 0;
  const centre = perfect ? 16 : 0;
  const lengthFit = word.length >= 4 && word.length <= 6 ? 12 : word.length === 7 ? -6 : 0;
  const vowels = [...word].filter((c) => 'aeiou'.includes(c)).length;
  const rare = [...word].filter((c) => 'qxzj'.includes(c)).length;
  const latinEnding = /(ia|ium|ius|ae)$/.test(word) ? 8 : 0;
  const preferred = PREFERRED_WORDS.has(word) ? 34 : 0;
  return centre + friend + lengthFit + vowels * 2 - rare * 9 - latinEnding + preferred + commonness(word) * 42 + Math.min(total, 40) * 0.3;
}

/**
 * Choose the autopilot's next word, or null when no legal word exists.
 * Samples the dictionary's per-letter pool and judges the best few for real.
 */
export function chooseWord(round, dictionary, rng) {
  const pool = dictionary.byLetter.get(round.keystone) ?? [];
  // Sample across the whole alphabetical pool, not just its first page,
  // so everyday words from every part of the dictionary compete.
  const stride = Math.max(1, Math.floor(pool.length / 600));
  const candidates = [];
  for (let i = 0; i < pool.length; i += stride) {
    const word = pool[i];
    if (!round.used.has(word)) candidates.push(word);
  }
  // Everyday preferred words always compete, even when the stride skips them.
  for (const word of PREFERRED_WORDS) {
    if (word.includes(round.keystone) && !round.used.has(word) && dictionary.has(word)) {
      candidates.push(word);
    }
  }
  if (candidates.length === 0) return null;
  candidates.sort((a, b) => rankWord(b, round) - rankWord(a, round));
  const top = candidates.slice(0, 3);
  const pick = top[Math.floor(rng() * top.length)];
  const judged = judgePlay(round, pick, (w) => dictionary.has(w));
  return judged.ok ? pick : null;
}
