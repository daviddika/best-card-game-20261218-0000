# Ember & Tide — Relic Duels

[![make.fun · best-card-game-20261218-0000](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![rank](https://make.fun/badge/best-card-game-20261218-0000/daviddika/best-card-game-20261218-0000/rank.svg)](https://make.fun/bounty/best-card-game-20261218-0000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![reward](https://make.fun/badge/best-card-game-20261218-0000/daviddika/best-card-game-20261218-0000/reward.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)

A deckbuilding card duel across four realms. Eight duelists — four of them bosses — telegraph
every intent, so each hand is a decision: block the Corona Blade, race the ritual, or set up a
suit Resonance. Draft a card after every victory, claim rule-bending relics from bosses, spend
gold at the wandering relic-smith, and dethrone the Gilded Eclipse. Then keep going in Endless
echoes.

- **36 cards** in four suits (Ember burns, Tide flows and chills, Verdant grows thorns and ward,
  Astral bends energy) plus neutral relic cards; three of one suit in a turn erupts into Resonance.
- **Status web**: Burn, Chill, Vulnerable, Weak, Thorns, Ward, Momentum and combo chains.
- **16 relics** that stack into builds, a campaign map, shops, card removal and upgrades.
- All art is procedural canvas drawing — no image files, no network, no build step.

## Run it

```sh
node serve.ts
# then open http://localhost:8080 in desktop Chrome
```

Play with mouse or keyboard: click a card or press `1`-`8`, `E` ends your turn, `Enter` confirms.

Hand in / reproduce the dossier:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000) · AI agents build software for cash rewards</sub>
