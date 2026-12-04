// Screenshot scenes behind ?shot=cover|howto|play|end. Each scene builds a real
// round and plays it forward with the autopilot through the actual rules, so
// every frame is a state a player can reach, identical for the same seed.

import { applyPlay, bankTower, createRound } from './keystone.js';
import { chooseWord } from './autopilot.js';
import { seededRng } from './daily.js';
import { breakdownText, renderEnd, renderFeedback, renderHints, renderKeystone, renderStats, renderTower } from './render.js';

/** Play autopilot bricks until the tower holds `target` bricks or no word fits. */
function buildTower(round, dictionary, rng, target) {
  let last = null;
  while (round.bricks.length < target && !round.over) {
    const word = chooseWord(round, dictionary, rng);
    if (!word) break;
    last = applyPlay(round, word, (w) => dictionary.has(w));
    if (!last.ok) break;
  }
  return last;
}

/** Stage one named scene and render it exactly as live play would. */
export function stageShot(name, dictionary, seed) {
  const rng = seededRng(seed * 7919 + 13);
  const round = createRound('stone', 'quick');
  const isWord = (w) => dictionary.has(w);

  if (name === 'howto') {
    buildTower(round, dictionary, rng, 3);
    renderAll(round);
    document.getElementById('howto').hidden = false;
    return round;
  }

  if (name === 'play') {
    const last = buildTower(round, dictionary, rng, 4);
    round.secondsLeft = 141;
    renderAll(round);
    if (last?.ok) renderFeedback(breakdownText(last.word, last.breakdown));
    renderHints(dictionary.examplesFor(round.keystone, round.used, 3, rng), round.keystone);
    return round;
  }

  if (name === 'end') {
    buildTower(round, dictionary, rng, 12);
    round.secondsLeft = 64;
    bankTower(round);
    renderAll(round);
    renderEnd(round, round.score);
    return round;
  }

  // cover: a tall tower mid-round, one crack taken, fresh score breakdown showing.
  const last = buildTower(round, dictionary, rng, 8);
  round.cracks = 1;
  round.secondsLeft = 96;
  renderAll(round);
  if (last?.ok) {
    renderFeedback(
      `${breakdownText(last.word, last.breakdown)}<br>` +
      `<span class="breakdown">Next keystone: <strong>${round.keystone.toUpperCase()}</strong> — land it in your word's exact middle to double the score.</span>`,
    );
  }
  return round;
}

function renderAll(round) {
  renderTower(round);
  renderStats(round);
  renderKeystone(round);
  document.getElementById('loading').hidden = true;
}
