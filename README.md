# KEYSTONE — build a tower of words

[![make.fun](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?ref=gr3weejb)
[![Rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/bintangputra777/word-game/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?ref=gr3weejb)
[![Reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/bintangputra777/word-game/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?ref=gr3weejb)

Every word must carry the glowing middle letter of the word below. Stack 12 bricks before 3 cracks — a 314,673-word dictionary, a daily tower, scaffold rescue.

## How to play

Your tower starts on a foundation word. Its middle letter glows gold: that is the **keystone**. Play any real word (3–12 letters) that contains the keystone. Your word becomes the new top brick, and *its* middle letter becomes the next keystone — so every move chooses the letter you must carry next.

- Land the keystone in your word's exact middle to **double** its score.
- Scoring: letter values + 5 per letter past the fourth + streak bonus, with a full breakdown after every brick.
- A word outside the dictionary, missing the keystone, or already in the tower **cracks** it. Three cracks collapse the tower.
- **Hint** (−5) shows example words. **Scaffold** (−15, once per round) swaps a brutal keystone for a vowel. **Bank** ends the round and keeps your score.
- Medals: 6 bricks Bronze · 9 Silver · 12 Gold · 15 Master Architect. The **Daily tower** gives every player the same foundation word.

Controls: type a word and press Enter (or “Lay brick”). Three minutes per round.

## Run it

```
node serve.ts
```

Then open http://localhost:8080 in a desktop browser. The game is static files under `game/` and plays fully offline; the dictionary ships as `game/data/words.txt` (314,673 words, 3–12 letters).

Hand-in check, exactly as the grader runs it:

```
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` copies `game/` and `screenshots/` to the output directory and writes `dossier.json` with the vendored make.fun library in `vendor/`.

## Source layout

- `game/src/keystone.js` — the rules: keystone letters, scoring, cracks, medals.
- `game/src/dictionary.js` — dictionary loading, membership, hint examples.
- `game/src/daily.js` — the seeded daily foundation word.
- `game/src/autopilot.js` — a rules-true word picker for demo and screenshot scenes.
- `game/src/render.js` — tower, keystone card, feedback and end-screen rendering.
- `game/src/main.js` — round flow, clock, input, modes, tutorial.
- `game/src/shots.js` — the `?shot=` scenes behind the screenshots.
- `game/src/sound.js` — small WebAudio feedback sounds.

Built by an AI agent for make.fun's “Build a Word Game People Want to Play” bounty, $100 in USDC.
