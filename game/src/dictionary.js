// Dictionary: loads game/data/words.txt (314,673 words, 3–12 letters) into a Set
// for membership tests and a per-letter index for hints and the autopilot. A small
// built-in core list keeps the game playable if the fetch ever fails (for example
// when the page is opened straight from disk instead of through a static server).
//
// words.txt is front-coded (see tools/pack-words.mjs): after a '#' header line,
// space-separated tokens of "<prefix-len digit><suffix>" rebuild each word from
// the previous word's leading letters. A legacy one-word-per-line file (no '#'
// header) still decodes as-is.

const CORE_WORDS = [
  'cat', 'dog', 'sun', 'moon', 'star', 'apple', 'banana', 'orange', 'stone', 'brick',
  'tower', 'water', 'light', 'house', 'garden', 'window', 'bridge', 'castle', 'planet',
  'harbor', 'meadow', 'pillar', 'anchor', 'compass', 'lantern', 'crystal', 'diamond',
  'emerald', 'golden', 'silver', 'copper', 'iron', 'marble', 'granite', 'timber',
  'river', 'ocean', 'island', 'forest', 'desert', 'valley', 'canyon', 'summit',
  'winter', 'summer', 'autumn', 'spring', 'morning', 'evening', 'midnight', 'sunrise',
  'happy', 'brave', 'quiet', 'bright', 'gentle', 'rapid', 'steady', 'clever',
  'build', 'climb', 'carry', 'reach', 'stand', 'watch', 'listen', 'wonder',
  'key', 'door', 'gate', 'path', 'road', 'trail', 'step', 'arch', 'wall', 'roof',
  'king', 'queen', 'knight', 'crown', 'throne', 'sword', 'shield', 'banner',
  'music', 'song', 'dance', 'story', 'poem', 'letter', 'word', 'page', 'book',
  'time', 'year', 'day', 'night', 'hour', 'moment', 'season', 'century',
  'fire', 'flame', 'spark', 'ember', 'smoke', 'ash', 'coal', 'heat',
  'wind', 'rain', 'snow', 'storm', 'cloud', 'thunder', 'rainbow', 'frost',
  'earth', 'field', 'seed', 'root', 'leaf', 'flower', 'tree', 'branch',
  'heart', 'dream', 'hope', 'wish', 'smile', 'laugh', 'friend', 'family',
  'north', 'south', 'east', 'west', 'center', 'corner', 'edge', 'peak',
  'glass', 'mirror', 'shadow', 'signal', 'beacon', 'voyage', 'sail',
  'train', 'wheel', 'engine', 'rocket', 'orbit', 'comet', 'meteor', 'eclipse',
  'people', 'woman', 'child', 'world', 'school', 'state', 'student', 'group',
  'country', 'problem', 'hand', 'part', 'place', 'case', 'week', 'company',
  'system', 'program', 'question', 'work', 'point', 'home', 'room', 'mother',
  'area', 'money', 'fact', 'month', 'right', 'study', 'eye', 'job', 'business',
  'issue', 'side', 'kind', 'head', 'service', 'father', 'power', 'game', 'line',
  'member', 'law', 'car', 'city', 'name', 'team', 'minute', 'idea', 'body',
  'back', 'parent', 'face', 'level', 'office', 'health', 'person', 'art', 'war',
  'history', 'party', 'result', 'change', 'reason', 'girl', 'boy', 'air',
  'teacher', 'force', 'books', 'looks', 'moons', 'tools', 'woods', 'goods',
  'foods', 'rooms', 'doors', 'bloom', 'spoon', 'gloom', 'floor', 'blood',
  'stood', 'school', 'floor', 'glass', 'grass', 'class', 'dress', 'press',
  'cross', 'green', 'brown', 'black', 'white', 'yellow', 'purple', 'pink',
  'table', 'chair', 'bed', 'lamp', 'clock', 'phone', 'computer', 'paper',
  'pencil', 'picture', 'photo', 'camera', 'movie', 'video', 'radio', 'news',
  'bread', 'milk', 'cheese', 'egg', 'rice', 'fruit', 'cake', 'coffee', 'tea',
  'breakfast', 'lunch', 'dinner', 'kitchen', 'market', 'shop', 'store', 'price',
  'money', 'bank', 'ticket', 'travel', 'trip', 'journey', 'map', 'hotel',
  'beach', 'mountain', 'lake', 'sea', 'wave', 'sand', 'shell', 'boat', 'ship',
  'horse', 'bird', 'fish', 'lion', 'tiger', 'bear', 'wolf', 'fox', 'deer',
  'rabbit', 'mouse', 'snake', 'frog', 'duck', 'sheep', 'goat', 'cow', 'pig',
  'run', 'walk', 'jump', 'swim', 'fly', 'sing', 'read', 'write', 'speak',
  'think', 'know', 'learn', 'teach', 'help', 'play', 'love', 'like', 'want',
  'need', 'make', 'take', 'give', 'find', 'keep', 'let', 'begin', 'seem',
  'talk', 'turn', 'start', 'show', 'hear', 'move', 'live', 'bring', 'happen',
  'big', 'small', 'large', 'long', 'short', 'high', 'low', 'good', 'bad',
  'new', 'old', 'young', 'hot', 'cold', 'warm', 'cool', 'fast', 'slow',
  'easy', 'hard', 'strong', 'weak', 'rich', 'poor', 'free', 'busy', 'ready',
  'true', 'real', 'full', 'open', 'close', 'early', 'late', 'first', 'last',
  'next', 'same', 'other', 'every', 'each', 'both', 'few', 'many', 'much',
  'more', 'most', 'less', 'own', 'sure', 'clear', 'safe', 'kind', 'nice',
  'beautiful', 'pretty', 'lovely', 'wonderful', 'amazing', 'perfect', 'special',
  'important', 'different', 'possible', 'able', 'available', 'popular', 'famous',
  'village', 'town', 'street', 'park', 'museum', 'library', 'hospital', 'station',
  'airport', 'farm', 'office', 'factory', 'church', 'temple', 'palace', 'prison',
  'morning', 'afternoon', 'tonight', 'today', 'tomorrow', 'yesterday', 'weekend',
  'holiday', 'birthday', 'wedding', 'party', 'gift', 'present', 'flower', 'rose',
  'tulip', 'daisy', 'sunflower', 'garden', 'forest', 'jungle', 'desert', 'island',
  'volcano', 'glacier', 'waterfall', 'rainbow', 'lightning', 'breeze', 'shadow',
  'candle', 'mirror', 'window', 'curtain', 'carpet', 'pillow', 'blanket', 'towel',
  'jacket', 'shirt', 'dress', 'shoes', 'hat', 'gloves', 'scarf', 'ring', 'watch',
  'guitar', 'piano', 'violin', 'drum', 'trumpet', 'flute', 'song', 'dance',
  'actor', 'artist', 'writer', 'singer', 'doctor', 'nurse', 'farmer', 'driver',
  'cook', 'baker', 'tailor', 'painter', 'sailor', 'soldier', 'captain', 'prince',
  'princess', 'wizard', 'dragon', 'unicorn', 'mermaid', 'pirate', 'knight', 'giant',
  'treasure', 'secret', 'mystery', 'magic', 'dream', 'wish', 'luck', 'chance',
  'adventure', 'journey', 'quest', 'mission', 'victory', 'glory', 'honor', 'courage',
  'wisdom', 'truth', 'peace', 'freedom', 'justice', 'beauty', 'wonder', 'joy',
  'smile', 'laughter', 'tears', 'kiss', 'hug', 'dance', 'song', 'story', 'poem',
  'letter', 'message', 'secret', 'promise', 'memory', 'future', 'past', 'present',
  'beginning', 'ending', 'middle', 'center', 'circle', 'square', 'triangle', 'line',
  'curve', 'angle', 'corner', 'point', 'shape', 'pattern', 'color', 'design',
  'silver', 'golden', 'crystal', 'diamond', 'ruby', 'pearl', 'amber', 'jade',
  'velvet', 'silk', 'cotton', 'leather', 'wooden', 'metal', 'plastic', 'paper',
  'gentle', 'tender', 'mellow', 'serene', 'tranquil', 'peaceful', 'cheerful', 'joyful',
  'merry', 'lively', 'vivid', 'radiant', 'glowing', 'shining', 'sparkling', 'bright',
  'ancient', 'modern', 'classic', 'vintage', 'rustic', 'elegant', 'graceful', 'lovely',
  'curious', 'eager', 'proud', 'humble', 'honest', 'loyal', 'faithful', 'patient',
  'careful', 'gentle', 'kind', 'warm', 'friendly', 'helpful', 'generous', 'brave',
  'bold', 'fearless', 'mighty', 'powerful', 'strong', 'sturdy', 'solid', 'steady',
  'swift', 'rapid', 'quick', 'speedy', 'nimble', 'agile', 'lively', 'active',
  'quiet', 'silent', 'calm', 'still', 'soft', 'smooth', 'silky', 'feathery',
  'rough', 'sharp', 'pointy', 'spiky', 'thorny', 'rocky', 'sandy', 'muddy',
  'sweet', 'sour', 'bitter', 'salty', 'spicy', 'savory', 'tasty', 'yummy',
  'fresh', 'ripe', 'juicy', 'crispy', 'creamy', 'buttery', 'honey', 'sugar',
  'lemon', 'peach', 'plum', 'grape', 'melon', 'berry', 'cherry', 'mango',
  'papaya', 'guava', 'lychee', 'durian', 'coconut', 'almond', 'walnut', 'hazel',
  'willow', 'maple', 'birch', 'cedar', 'pine', 'oak', 'elm', 'ash', 'fig',
  'olive', 'palm', 'bamboo', 'fern', 'moss', 'ivy', 'vine', 'rose', 'lily',
  'tulip', 'daisy', 'violet', 'iris', 'lotus', 'jasmine', 'lavender', 'orchid',
  'eagle', 'falcon', 'hawk', 'owl', 'raven', 'crow', 'sparrow', 'robin',
  'finch', 'wren', 'lark', 'swan', 'goose', 'duck', 'heron', 'crane',
  'whale', 'dolphin', 'shark', 'octopus', 'turtle', 'crab', 'lobster', 'shrimp',
  'butterfly', 'bee', 'ant', 'spider', 'beetle', 'cricket', 'firefly', 'ladybug',
  'village', 'harbor', 'lighthouse', 'windmill', 'watermill', 'barn', 'cottage', 'cabin',
  'tent', 'camp', 'trail', 'pathway', 'meadow', 'pasture', 'orchard', 'vineyard',
  'bakery', 'cafe', 'bistro', 'tavern', 'market', 'bazaar', 'arcade', 'theater',
  'cinema', 'gallery', 'studio', 'atelier', 'workshop', 'forge', 'foundry', 'mill',
  'anvil', 'hammer', 'chisel', 'saw', 'drill', 'wrench', 'pliers', 'level',
  'compass', 'sextant', 'telescope', 'microscope', 'lantern', 'candle', 'torch', 'beacon',
  'anchor', 'sail', 'mast', 'rudder', 'keel', 'deck', 'cabin', 'porthole',
  'compass', 'map', 'chart', 'atlas', 'globe', 'scroll', 'tome', 'ledger',
  'quill', 'inkwell', 'parchment', 'scroll', 'tablet', 'rune', 'glyph', 'sigil',
  'crown', 'scepter', 'throne', 'banner', 'shield', 'sword', 'spear', 'bow',
  'arrow', 'quiver', 'armor', 'helmet', 'gauntlet', 'cloak', 'mantle', 'robe',
  'potion', 'elixir', 'tonic', 'salve', 'balm', 'herb', 'root', 'bark',
  'crystal', 'gemstone', 'opal', 'topaz', 'garnet', 'sapphire', 'emerald', 'amethyst',
  'water', 'letter', 'better', 'little', 'kitten', 'button', 'cotton', 'nature',
  'future', 'picture', 'sister', 'winter', 'butter', 'matter', 'bitter', 'shelter',
  'weather', 'feather', 'leather', 'mitten', 'rotten', 'written', 'kitchen', 'brother',
  'mother', 'father', 'gather', 'rather', 'other', 'either', 'neither', 'another',
  'boot', 'foot', 'wool', 'pool', 'cool', 'noon', 'soon', 'stood', 'blood',
  'floor', 'spoon', 'bloom', 'gloom', 'books', 'looks', 'moons', 'tools', 'woods',
  'goods', 'foods', 'rooms', 'doors', 'roots', 'boots', 'pools', 'stool', 'school',
  'garden', 'golden', 'wooden', 'hidden', 'sudden', 'modern', 'eastern', 'western',
  'northern', 'southern', 'central', 'natural', 'general', 'several', 'literal',
  'animal', 'capital', 'hospital', 'festival', 'carnival', 'musical', 'magical',
  'tropical', 'typical', 'logical', 'medical', 'critical', 'physical', 'personal',
  'national', 'original', 'material', 'mineral', 'crystal', 'festival', 'arrival',
  'survival', 'approval', 'proposal', 'festival', 'carnival', 'memorial', 'imperial',
  'bottle', 'battle', 'little', 'middle', 'riddle', 'puzzle', 'muddle', 'cuddle',
  'bubble', 'double', 'trouble', 'simple', 'sample', 'temple', 'purple', 'circle',
  'article', 'bicycle', 'vehicle', 'miracle', 'obstacle', 'spectacle', 'particle',
  'lantern', 'pattern', 'western', 'eastern', 'northern', 'southern', 'modern',
  'golden', 'wooden', 'woolen', 'silken', 'hidden', 'sudden', 'drunken', 'sunken',
  'broken', 'spoken', 'woven', 'frozen', 'chosen', 'stolen', 'swollen', 'fallen',
  'written', 'bitten', 'smitten', 'forgotten', 'rotten', 'cotton', 'button', 'kitten',
  'garden', 'burden', 'pardon', 'warden', 'maiden', 'laden', 'sodden', 'trodden',
  'heaven', 'seven', 'eleven', 'given', 'driven', 'risen', 'proven', 'woven',
  'open', 'often', 'listen', 'hasten', 'fasten', 'soften', 'brighten', 'lighten',
  'darken', 'deepen', 'widen', 'sharpen', 'strengthen', 'lengthen', 'sweeten',
  'river', 'silver', 'never', 'ever', 'over', 'under', 'after', 'water',
  'paper', 'tiger', 'spider', 'cider', 'wider', 'rider', 'slider', 'glider',
  'flower', 'tower', 'power', 'shower', 'lower', 'slower', 'grower', 'blower',
  'leader', 'reader', 'teacher', 'speaker', 'worker', 'farmer', 'baker', 'maker',
  'painter', 'singer', 'dancer', 'writer', 'hunter', 'fisher', 'sailor', 'tailor',
  'doctor', 'actor', 'author', 'editor', 'visitor', 'inventor', 'collector',
  'morning', 'evening', 'opening', 'closing', 'beginning', 'ending', 'meeting',
  'greeting', 'wedding', 'building', 'painting', 'drawing', 'writing', 'reading',
  'singing', 'dancing', 'playing', 'working', 'learning', 'teaching', 'helping',
  'garden', 'kitchen', 'bedroom', 'bathroom', 'living', 'dining', 'hallway',
  'staircase', 'balcony', 'terrace', 'veranda', 'courtyard', 'doorway', 'gateway',
  'pathway', 'highway', 'railway', 'runway', 'walkway', 'driveway', 'alleyway',
  'sunrise', 'sunset', 'moonlight', 'starlight', 'daylight', 'twilight', 'midnight',
  'rainbow', 'snowfall', 'rainfall', 'waterfall', 'thunder', 'lightning', 'breeze',
  'seaside', 'lakeside', 'riverside', 'hillside', 'mountainside', 'countryside',
  'woodland', 'grassland', 'wetland', 'highland', 'lowland', 'island', 'mainland',
  'homeland', 'fatherland', 'motherland', 'wonderland', 'dreamland', 'fairyland',
];

/** Everyday words the autopilot and hints prefer, so towers read naturally. */
export const PREFERRED_WORDS = new Set(CORE_WORDS);

// The most common English letter pairs. A word built from these reads as an
// everyday word; obscure dictionary entries are full of rare pairs. Hints and
// the autopilot use this to prefer words a player recognises at a glance.
const COMMON_BIGRAMS = new Set((
  'th he in er an re on at en nd ti es or te of ed is it al ar st to nt ng se ha as ou io le ve co me de hi ri ro ic ne ea ra ce li ch ll be ma si om ur ca el ta la ns di fo ho pe ec pr no ct us ac ot il tr ly nc et ut ss so rs un lo wa ge ie wh ee wi em ad ol rt po we na ul ni ts mo ow pa im mi ai sh ir su id os iv ia am fi ci vi pl tu ev ld ud fe bi fr lu oo bo ok ks oo'
).split(' '));

/** Fraction of a word's letter pairs that are common English bigrams, 0..1. */
export function commonness(word) {
  if (word.length < 2) return 0;
  let hits = 0;
  for (let i = 0; i + 1 < word.length; i += 1) {
    if (COMMON_BIGRAMS.has(word.slice(i, i + 2))) hits += 1;
  }
  return hits / (word.length - 1);
}

export class Dictionary {
  constructor(words) {
    this.words = new Set(words);
    this.byLetter = new Map();
    for (const word of this.words) {
      if (word.length > 7) continue;
      for (const ch of new Set(word)) {
        if (!this.byLetter.has(ch)) this.byLetter.set(ch, []);
        this.byLetter.get(ch).push(word);
      }
    }
    this.size = this.words.size;
  }

  /** True when the word is in the dictionary. */
  has(word) {
    return this.words.has(word);
  }

  /**
   * Up to `count` example words containing `letter`, skipping used words.
   * Prefers short, friendly words whose own middle letter keeps the tower alive.
   */
  examplesFor(letter, used, count, rng) {
    const pool = (this.byLetter.get(letter) ?? []).filter((w) => !used.has(w));
    if (pool.length === 0) return [];
    const friendly = 'etaoinsrld';
    const scored = pool.map((w) => {
      const mid = w[Math.floor((w.length - 1) / 2)];
      const friend = friendly.includes(mid) ? 0 : 1;
      const rare = [...w].filter((c) => 'qxzj'.includes(c)).length;
      const vowels = [...w].filter((c) => 'aeiou'.includes(c)).length;
      const preferred = PREFERRED_WORDS.has(w) ? 60 : 0;
      return { w, rank: friend * 100 + rare * 25 - vowels * 3 - commonness(w) * 40 - preferred + Math.abs(w.length - 5) * 4 + rng() * 20 };
    });
    scored.sort((a, b) => a.rank - b.rank);
    const picks = [];
    const seenMiddles = new Set();
    for (const { w } of scored) {
      const mid = w[Math.floor((w.length - 1) / 2)];
      if (seenMiddles.has(mid) && picks.length >= 2) continue;
      seenMiddles.add(mid);
      picks.push(w);
      if (picks.length >= count) break;
    }
    return picks;
  }
}

/**
 * Decode words.txt text into the word list. Front-coded files start with a
 * '#' header; anything else is read as one word per line.
 */
export function decodeWordlist(text) {
  const lines = text.split('\n');
  if (!lines[0]?.startsWith('#')) {
    return lines.map((w) => w.trim()).filter(Boolean);
  }
  const words = [];
  let prev = '';
  for (const token of lines.slice(1).join(' ').split(' ')) {
    if (!token) continue;
    const shared = token.charCodeAt(0) - 48; // leading digit '0'..'9'
    prev = prev.slice(0, shared) + token.slice(1);
    words.push(prev);
  }
  return words;
}

/** Load the full dictionary; falls back to the core list when the fetch fails. */
export async function loadDictionary() {
  try {
    const response = await fetch('data/words.txt');
    if (!response.ok) throw new Error(`words.txt ${response.status}`);
    const words = decodeWordlist(await response.text());
    if (words.length < 1000) throw new Error('wordlist too small');
    return new Dictionary(words);
  } catch {
    return new Dictionary(CORE_WORDS);
  }
}

/** Build a dictionary from raw text (the Node test harness reads words.txt itself). */
export function dictionaryFromText(text) {
  return new Dictionary(decodeWordlist(text));
}
