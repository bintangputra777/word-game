// Keystone rules: the pure game logic. A tower is a stack of words; the keystone
// letter is the middle letter of the top word, and every new word must contain it.
// This module has no DOM or dictionary-file access, so the Node test harness and
// the screenshot autopilot run the exact rules the player faces.

export const LETTER_VALUES = {
  a: 1, b: 3, c: 3, d: 2, e: 1, f: 4, g: 2, h: 4, i: 1, j: 8, k: 5, l: 1, m: 3,
  n: 1, o: 1, p: 3, q: 10, r: 1, s: 1, t: 1, u: 1, v: 4, w: 4, x: 8, y: 4, z: 10,
};

export const MIN_WORD = 3;
export const MAX_WORD = 12;
export const GOLD_BRICKS = 12;
export const MAX_CRACKS = 3;
export const ROUND_SECONDS = 180;
export const HINT_COST = 5;
export const SCAFFOLD_COST = 15;

/** Index of a word's middle letter: the exact centre for odd lengths, left of centre for even. */
export function middleIndex(word) {
  return Math.floor((word.length - 1) / 2);
}

/** The keystone letter a word hands to the next brick. */
export function keystoneOf(word) {
  return word[middleIndex(word)];
}

/** True when the keystone letter sits in the word's exact middle (odd length, centred). */
export function isPerfectKeystone(word, keystone) {
  return word.length % 2 === 1 && word[middleIndex(word)] === keystone;
}

/** Letter-value sum of a word. */
export function letterScore(word) {
  let total = 0;
  for (const ch of word) total += LETTER_VALUES[ch] ?? 0;
  return total;
}

/**
 * Score one accepted word. Returns the breakdown the feedback panel shows:
 * letters, length bonus, streak bonus, perfect-keystone doubling, and the total.
 */
export function scoreWord(word, keystone, streak) {
  const letters = letterScore(word);
  const lengthBonus = Math.max(0, word.length - 4) * 5;
  const streakBonus = Math.min(10, streak * 2);
  const perfect = isPerfectKeystone(word, keystone);
  const base = letters + lengthBonus + streakBonus;
  const total = perfect ? base * 2 : base;
  return { letters, lengthBonus, streakBonus, perfect, base, total };
}

/** Medal name for a finished tower height. */
export function medalFor(bricks) {
  if (bricks >= 15) return 'MASTER ARCHITECT';
  if (bricks >= GOLD_BRICKS) return 'GOLD';
  if (bricks >= 9) return 'SILVER';
  if (bricks >= 6) return 'BRONZE';
  return 'NO MEDAL YET';
}

/** A fresh round on a foundation word. The foundation counts as brick one and scores nothing. */
export function createRound(foundation, mode) {
  const word = foundation.toLowerCase();
  return {
    mode,
    bricks: [{ word, points: 0, foundation: true }],
    used: new Set([word]),
    keystone: keystoneOf(word),
    score: 0,
    cracks: 0,
    streak: 0,
    scaffoldUsed: false,
    hintsUsed: 0,
    secondsLeft: ROUND_SECONDS,
    over: false,
    endReason: '',
  };
}

/**
 * Judge one attempted word against the round. `isWord` answers dictionary membership.
 * Returns { ok, reason, breakdown } — reason names the exact crack cause for feedback.
 */
export function judgePlay(round, rawWord, isWord) {
  const word = String(rawWord ?? '').trim().toLowerCase();
  if (round.over) return { ok: false, reason: 'over', word };
  if (!/^[a-z]+$/.test(word)) return { ok: false, reason: 'letters', word };
  if (word.length < MIN_WORD) return { ok: false, reason: 'short', word };
  if (word.length > MAX_WORD) return { ok: false, reason: 'long', word };
  if (round.used.has(word)) return { ok: false, reason: 'repeat', word };
  if (!word.includes(round.keystone)) return { ok: false, reason: 'keystone', word };
  if (!isWord(word)) return { ok: false, reason: 'dictionary', word };
  return { ok: true, reason: 'ok', word, breakdown: scoreWord(word, round.keystone, round.streak) };
}

/** Apply a judged play: lay the brick, or crack the tower. Returns the judge result. */
export function applyPlay(round, rawWord, isWord) {
  const result = judgePlay(round, rawWord, isWord);
  if (round.over) return result;
  if (!result.ok) {
    round.cracks += 1;
    round.streak = 0;
    if (round.cracks >= MAX_CRACKS) {
      round.over = true;
      round.endReason = 'collapse';
    }
    return result;
  }
  const { word, breakdown } = result;
  round.bricks.push({ word, points: breakdown.total, foundation: false });
  round.used.add(word);
  round.score += breakdown.total;
  round.streak += 1;
  round.keystone = keystoneOf(word);
  return result;
}

/** Spend the once-per-round scaffold: swap the keystone for a chosen vowel. */
export function useScaffold(round, vowel) {
  if (round.over || round.scaffoldUsed) return false;
  if (!'aeiou'.includes(vowel)) return false;
  round.scaffoldUsed = true;
  round.keystone = vowel;
  round.score = Math.max(0, round.score - SCAFFOLD_COST);
  return true;
}

/** Charge a hint. Returns false when the round is over. */
export function useHint(round) {
  if (round.over) return false;
  round.hintsUsed += 1;
  round.score = Math.max(0, round.score - HINT_COST);
  return true;
}

/** End the round by banking: the tower stands and the score is kept. */
export function bankTower(round) {
  if (round.over) return false;
  round.over = true;
  round.endReason = 'banked';
  return true;
}

/** Tick the clock one second; returns true when time runs out. */
export function tickSecond(round) {
  if (round.over) return false;
  round.secondsLeft -= 1;
  if (round.secondsLeft <= 0) {
    round.secondsLeft = 0;
    round.over = true;
    round.endReason = 'time';
    return true;
  }
  return false;
}

/** Human sentence for a crack reason, shown in the feedback panel. */
export function reasonText(reason, round, word) {
  switch (reason) {
    case 'letters': return 'Letters only — no spaces or symbols.';
    case 'short': return 'Too short: a brick needs at least 3 letters.';
    case 'long': return 'Too long: a brick holds at most 12 letters.';
    case 'repeat': return `“${word.toUpperCase()}” is already in the tower.`;
    case 'keystone': return `Missing the keystone ${round.keystone.toUpperCase()} — every brick must carry it.`;
    case 'dictionary': return `“${word.toUpperCase()}” is not in the dictionary.`;
    default: return 'That brick does not hold.';
  }
}
