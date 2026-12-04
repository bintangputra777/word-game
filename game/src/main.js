// Main: wires the page to the rules. Owns the round state, the clock, input,
// modes (quick and daily), the first-visit tutorial, and the ?shot= scenes.

import { applyPlay, bankTower, createRound, reasonText, tickSecond, useHint, useScaffold } from './keystone.js';
import { loadDictionary } from './dictionary.js';
import { dailyFoundation, quickFoundation, seededRng, todayKey } from './daily.js';
import { chooseWord } from './autopilot.js';
import { breakdownText, hideOverlays, renderEnd, renderFeedback, renderHints, renderKeystone, renderStats, renderTower } from './render.js';
import { playBrick, playCrack, playFanfare } from './sound.js';
import { stageShot } from './shots.js';

const el = (id) => document.getElementById(id);
const params = new URLSearchParams(location.search);

let dictionary = null;
let round = null;
let mode = 'quick';
let timer = null;
let demoTimer = null;
const rng = seededRng(Date.now() % 2147483647);

function bestScore() {
  try { return Number(localStorage.getItem('keystone-best') ?? 0) || 0; } catch { return 0; }
}

function saveBest(score) {
  try {
    if (score > bestScore()) localStorage.setItem('keystone-best', String(score));
  } catch { /* storage unavailable: the round still counts */ }
}

function renderAll(shakeTop = false) {
  renderTower(round, shakeTop);
  renderStats(round);
  renderKeystone(round);
  el('scaffold-button').disabled = round.scaffoldUsed || round.over;
  el('hint-button').disabled = round.over;
  el('bank-button').disabled = round.over;
  el('play-button').disabled = round.over;
  el('word-input').disabled = round.over;
}

function finishRound() {
  clearInterval(timer);
  clearInterval(demoTimer);
  saveBest(round.score);
  renderAll();
  renderEnd(round, bestScore());
  playFanfare();
}

function startRound(nextMode) {
  mode = nextMode;
  hideOverlays();
  clearInterval(timer);
  clearInterval(demoTimer);
  const foundation = mode === 'daily' ? dailyFoundation(todayKey()) : quickFoundation(rng);
  round = createRound(foundation, mode);
  el('quick-button').classList.toggle('active', mode === 'quick');
  el('daily-button').classList.toggle('active', mode === 'daily');
  el('daily-note').textContent = mode === 'daily' ? `${todayKey()} · foundation ${foundation.toUpperCase()}` : '';
  el('word-input').value = '';
  renderHints([], round.keystone);
  renderFeedback(`Your tower stands on <strong>${foundation.toUpperCase()}</strong>. Play a word containing <strong>${round.keystone.toUpperCase()}</strong>.`);
  renderAll();
  el('word-input').focus();
  timer = setInterval(() => {
    if (tickSecond(round)) { finishRound(); return; }
    renderStats(round);
  }, 1000);
  if (params.get('demo') === '1') {
    demoTimer = setInterval(() => {
      const word = chooseWord(round, dictionary, rng);
      if (!word) { bankTower(round); finishRound(); return; }
      el('word-input').value = word;
      submitWord();
    }, 900);
  }
}

function submitWord() {
  if (!round || round.over) return;
  const raw = el('word-input').value;
  const result = applyPlay(round, raw, (w) => dictionary.has(w));
  el('word-input').value = '';
  renderHints([], round.keystone);
  if (result.ok) {
    renderFeedback(breakdownText(result.word, result.breakdown));
    playBrick(result.breakdown.perfect);
    renderAll();
  } else {
    renderFeedback(`<span class="bad">Crack ${round.cracks} of 3.</span> ${reasonText(result.reason, round, result.word)}`);
    playCrack();
    renderAll(true);
  }
  if (round.over) finishRound();
  else el('word-input').focus();
}

function wireControls() {
  el('play-form').addEventListener('submit', (event) => {
    event.preventDefault();
    submitWord();
  });
  el('hint-button').addEventListener('click', () => {
    if (!useHint(round)) return;
    renderHints(dictionary.examplesFor(round.keystone, round.used, 3, rng), round.keystone);
    renderStats(round);
  });
  el('scaffold-button').addEventListener('click', () => {
    const vowels = ['a', 'e', 'i', 'o', 'u'].filter((v) => v !== round.keystone);
    const pick = vowels[Math.floor(rng() * vowels.length)];
    if (useScaffold(round, pick)) {
      renderFeedback(`Scaffold up: the keystone is now <strong>${pick.toUpperCase()}</strong> (−15).`);
      renderAll();
    }
  });
  el('bank-button').addEventListener('click', () => {
    if (bankTower(round)) finishRound();
  });
  el('quick-button').addEventListener('click', () => startRound('quick'));
  el('daily-button').addEventListener('click', () => startRound('daily'));
  el('howto-button').addEventListener('click', () => { el('howto').hidden = false; });
  el('howto-close').addEventListener('click', () => { el('howto').hidden = true; el('word-input').focus(); });
  el('tutorial-close').addEventListener('click', () => {
    el('tutorial').hidden = true;
    try { localStorage.setItem('keystone-seen', '1'); } catch { /* ignore */ }
    el('word-input').focus();
  });
  el('again-button').addEventListener('click', () => startRound(mode));
}

async function boot() {
  dictionary = await loadDictionary();
  el('loading').textContent = `Dictionary ready: ${dictionary.size.toLocaleString('en-US')} words.`;
  const shot = params.get('shot');
  if (shot) {
    stageShot(shot, dictionary, Number(params.get('seed') ?? 1));
    return;
  }
  wireControls();
  startRound('quick');
  let seen = false;
  try { seen = localStorage.getItem('keystone-seen') === '1'; } catch { seen = false; }
  if (!seen) el('tutorial').hidden = false;
}

boot();
