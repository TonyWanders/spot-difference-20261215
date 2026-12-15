[![make.fun](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/TonyWanders/spot-difference-20261215/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/TonyWanders/spot-difference-20261215/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400)

# Twin Tales: Spot the Difference

A complete, original spot the difference game that plays offline in a desktop browser. Four illustrated tales, each told twice: a harbor at dusk, a glass garden, a lantern market and a mountain observatory. The twin picture hides 7 to 10 differences: a missing cat, a changed sign, a lantern gone dark, a telescope aimed at a different star.

## How to play

Open `game/index.html` in a desktop browser (or run `node serve.ts` and open http://localhost:8080).

- Click a difference in either picture and it is ringed in gold on both sides, with a burst of sparks. The counter at the top always shows how many are still hiding, with a dot for every one found.
- Your cursor is mirrored: a pale ring shows the same spot in the other picture, so your eyes can compare without losing their place.
- Wrong clicks cost seconds and shake the frame. Quick finds in a row build a streak that pays bonus points.
- Hints ring one hiding place on both pictures and name what to look for. Hints are limited, and saving them earns stars.
- Three difficulties: Cozy (7:00, 5 hints), Keen (5:00, 3 hints) and Eagle (3:30, 2 hints, tighter rings, richer scoring). The time bar drains and pulses red in the last half minute.
- Finish a tale to unlock the next. Up to three stars per tale for speed, accuracy and hints saved, kept in localStorage.
- Keyboard: arrows move the ring, Tab swaps picture, Enter marks, H hint, P pause, M mute, Esc back.
- All art is drawn from canvas shapes and all sound, from the find chime to the music-box loop, is synthesized with WebAudio. No image files, no audio files, no network requests.

## What is in here

- `game/index.html` plus `game/src/`: the game, plain ES modules, no libraries and no build step.
- `game/src/scenes.js`: the four scene painters and their difference lists; each painter draws the original or the twin from the same seeded decoration, so only the listed differences ever move. `engine.js`: the pure rules (hit testing, scoring, streaks, hints, stars) with no DOM, so they also run headlessly under Node. `audio.js`: synthesized sound and music. `main.js`: the shell, HUD, input and rendering. `shots.js`: staged screenshot scenes.
- `screenshots/`: 4 real renders of the game's own code (harbor mid game, lantern market, tale select, observatory solved).
- `main.ts`: the make.fun hand-in program. `vendor/makefun-game.ts`: the kit's library, unchanged.

## Entry

Built for the make.fun bounty [Make the best spot the difference game](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400) ($100, ends 16 Dec 2026 05:00 WAT). Serve and check with `mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts`.
