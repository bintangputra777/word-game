// Daily tower: one foundation word per calendar day, the same for every player.
// Foundation words are chosen for friendly middle letters, so a daily tower can
// always grow; the date string seeds the pick deterministically.

export const START_WORDS = [
  'stone', 'apple', 'water', 'light', 'bridge', 'castle', 'planet', 'garden',
  'window', 'harbor', 'meadow', 'pillar', 'anchor', 'lantern', 'crystal',
  'compass', 'granite', 'marble', 'summit', 'beacon', 'voyage', 'eclipse',
  'rainbow', 'thunder', 'emerald', 'diamond', 'fortress', 'cathedral',
];

/** Small deterministic hash of a string (FNV-1a), stable across runs and machines. */
export function hashString(text) {
  let hash = 0x811c9dc5;
  for (let i = 0; i < text.length; i += 1) {
    hash ^= text.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193) >>> 0;
  }
  return hash;
}

/** A tiny seeded random generator (mulberry32) for reproducible picks. */
export function seededRng(seed) {
  let state = seed >>> 0;
  return function next() {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Today's date key, YYYY-MM-DD in local time. */
export function todayKey(date = new Date()) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/** The foundation word every player gets on the given day. */
export function dailyFoundation(dateKey) {
  return START_WORDS[hashString(`keystone:${dateKey}`) % START_WORDS.length];
}

/** A random foundation word for quick towers. */
export function quickFoundation(rng) {
  return START_WORDS[Math.floor(rng() * START_WORDS.length)];
}
