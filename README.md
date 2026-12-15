# best-spot-the-difference-game-20261215-0400

[![make.fun · best-spot-the-difference-game-20261215-0400](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/plengers1222-source/best-spot-the-difference-game-20261215-0400/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/plengers1222-source/best-spot-the-difference-game-20261215-0400/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)

## Overview

TWINLIGHT is a polished spot-the-difference game featuring two near-identical hand-drawn canvas pictures side by side. It includes 7 differences per level across 6 levels (Meadow Cottage, Harbor Morning, Night Market, Desert Observatory, Snow Cabin, Coral Reef), markers on found differences in both pictures, a big remaining counter, timer, 5 hearts, combo scoring, 3 quadrant hints per level, stars and level unlocks saved locally, WebAudio sounds, and a mouse + keyboard reticle.

## How to Play

Run `node serve.ts` then open `http://localhost:8080`.

### Controls
- Click either picture
- `H` for hint
- `P` for pause
- `M` for mute
- `R` for restart
- Arrows/WASD + Enter
- Tab/Q to switch picture
- `1`-`6` for level select

## How It Is Built

Built with vanilla JS ES modules under `game/src/`, scenes drawn procedurally on canvas with the twin applying exactly 7 mutations, root `main.ts` copying `game/` + `screenshots/` and building the dossier with `vendor/makefun-game.ts`, with zero libraries, network calls, or external assets.

## Screenshots

- `screenshots/1-play.png`
- `screenshots/2-market.png`
- `screenshots/3-reef.png`
- `screenshots/4-title.png`
