// Render: draws the tower, the keystone card, stats, feedback and end screen
// from round state. Pure presentation — every rule decision lives in keystone.js.

import { GOLD_BRICKS, MAX_CRACKS, medalFor, middleIndex } from './keystone.js';

const el = (id) => document.getElementById(id);

function brickElement(brick, isTop) {
  const div = document.createElement('div');
  div.className = `brick${brick.foundation ? ' foundation' : ''}`;
  const mid = middleIndex(brick.word);
  [...brick.word].forEach((ch, i) => {
    const span = document.createElement('span');
    span.textContent = ch.toUpperCase();
    if (isTop && i === mid) span.className = 'key';
    div.appendChild(span);
  });
  if (!brick.foundation) {
    const points = document.createElement('span');
    points.className = 'points';
    points.textContent = `+${brick.points}`;
    div.appendChild(points);
  }
  return div;
}

/** Draw the whole tower, foundation at the bottom, keystone glowing on top. */
export function renderTower(round, shakeTop = false) {
  const tower = el('tower');
  tower.classList.toggle('tall', round.bricks.length > 8);
  tower.replaceChildren();
  round.bricks.forEach((brick, i) => {
    const node = brickElement(brick, i === round.bricks.length - 1);
    if (shakeTop && i === round.bricks.length - 1) node.classList.add('shake');
    tower.appendChild(node);
  });
}

/** Draw score, bricks, cracks and the clock. */
export function renderStats(round) {
  el('stat-score').textContent = String(round.score);
  el('stat-bricks').textContent = `${round.bricks.length} / ${GOLD_BRICKS}`;
  el('stat-cracks').textContent = '●'.repeat(round.cracks) + '○'.repeat(MAX_CRACKS - round.cracks);
  const m = Math.floor(round.secondsLeft / 60);
  const s = String(round.secondsLeft % 60).padStart(2, '0');
  el('stat-time').textContent = `${m}:${s}`;
}

/** Draw the big keystone letter and where it came from. */
export function renderKeystone(round) {
  el('keystone-letter').textContent = round.keystone.toUpperCase();
  const top = round.bricks[round.bricks.length - 1];
  el('keystone-from').textContent = `the glowing middle letter of ${top.word.toUpperCase()}`;
}

/** Show feedback HTML in the feedback panel. */
export function renderFeedback(html) {
  el('feedback').innerHTML = html;
}

/** The score breakdown line shown after a successful brick. */
export function breakdownText(word, breakdown) {
  const parts = [`letters ${breakdown.letters}`];
  if (breakdown.lengthBonus) parts.push(`length +${breakdown.lengthBonus}`);
  if (breakdown.streakBonus) parts.push(`streak +${breakdown.streakBonus}`);
  if (breakdown.perfect) parts.push('perfect keystone ×2');
  return `<span class="good">${word.toUpperCase()} +${breakdown.total}</span> <span class="breakdown">(${parts.join(' · ')})</span>`;
}

/** Show or hide the hint box with example words. */
export function renderHints(words, keystone) {
  const box = el('hint-box');
  if (!words || words.length === 0) {
    box.hidden = true;
    box.replaceChildren();
    return;
  }
  box.hidden = false;
  box.innerHTML = `Words carrying <strong>${keystone.toUpperCase()}</strong>: ` +
    words.map((w) => `<strong>${w.toUpperCase()}</strong>`).join(' · ');
}

/** Fill and show the end-of-round sheet. */
export function renderEnd(round, best) {
  const medal = medalFor(round.bricks.length);
  el('end-medal').textContent = medal;
  const reason = {
    collapse: 'The third crack brought the tower down.',
    banked: 'You banked the tower and kept every point.',
    time: 'Time ran out — the tower stands as built.',
  }[round.endReason] ?? 'The round is over.';
  el('end-title').textContent = round.bricks.length >= GOLD_BRICKS ? 'Gold tower!' : 'Round over';
  el('end-summary').textContent =
    `${reason} ${round.bricks.length} bricks, score ${round.score}, ${round.cracks} crack${round.cracks === 1 ? '' : 's'}.`;
  const bricks = el('end-bricks');
  bricks.replaceChildren();
  for (const brick of round.bricks) {
    const chip = document.createElement('span');
    chip.className = 'chip';
    chip.textContent = brick.word.toUpperCase();
    bricks.appendChild(chip);
  }
  el('end-best').textContent = best > 0 ? `Best score on this device: ${best}.` : '';
  el('end').hidden = false;
}

/** Hide every overlay sheet. */
export function hideOverlays() {
  el('end').hidden = true;
  el('howto').hidden = true;
  el('tutorial').hidden = true;
}
