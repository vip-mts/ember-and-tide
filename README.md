# Ember & Tide

![make.fun bounty](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)
![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/vip-mts/ember-and-tide/rank.svg)
![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/vip-mts/ember-and-tide/reward.svg)

A complete roguelike deckbuilder that runs in a desktop browser from static
files, with no network requests. Built for the make.fun bounty
[Make the best roguelike deckbuilder game](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600).

You are **Wren, keeper of the last lantern**. Chart a course across a drowned
archipelago of nine rooms, build a deck of fire and seawater, read every
enemy's intent before it strikes — and put out **Vesskar, Mother of Wrecks**,
before she puts out you.

![Combat: hand, energy, enemy intents](screenshots/1-combat.jpg)

## What's in the run

- **A branching map** of combat, elite, rest, shop, event and treasure rooms,
  always ending at the boss. Every run rolls a fresh chart from its seed.
- **Turn-based card combat**: draw 5, spend 3 Energy, stack Block, and plan
  around the intent badge above every enemy — attack numbers include Might
  and Fray, so nothing hits you by surprise.
- **32 original cards** across starter/common/uncommon/rare, with Scorch,
  Exposed, Frayed, Might, Thorns, Regen and Exhaust synergies. Rules text is
  generated from the same numbers the engine applies, so upgrades never lie.
- **Deckbuilding between fights**: pick 1 of 3 reward cards (or skip), buy
  and remove cards at the Low Tide Market, rest to heal or upgrade a card,
  and chase elites and treasure wrecks for **12 relics**.
- **9 hand-drawn SVG enemies** plus a boss, a layered night-sea backdrop,
  floating damage numbers, and a WebAudio synth for sound — no image or
  audio files at all.
- **Mouse and keyboard**: click cards and targets, or `1–9` to select,
  `←/→` to aim, `Enter` to play, `E` to end turn, `D` for your deck,
  `H` for help.

![The drowned chart](screenshots/2-map.jpg)

## Play it

```sh
node serve.ts          # then open http://localhost:8080
```

Or serve the `game/` folder with any static file server and open
`game/index.html`. Add `?seed=12345` to replay a specific chart, and
`?shot=combat|map|reward|boss` to stage the screenshot scenes.

## Layout

| Path | Job |
| --- | --- |
| `game/index.html` | The page shell |
| `game/src/cards.js` | Card pool, relics, upgrades, generated rules text |
| `game/src/enemies.js` | Enemy move tables, intents, encounter rolls |
| `game/src/map.js` | Archipelago generation and events |
| `game/src/combat.js` | The turn engine (pure state in, events out) |
| `game/src/art.js` | All SVG art: Wren, enemies, icons, backdrop |
| `game/src/audio.js` | WebAudio sound effects, no audio files |
| `game/src/render.js` | Every screen as a pure function of state |
| `game/src/main.js` | Run orchestration, input, screenshot staging |
| `game/src/style.css` | Night-sea styling, cards, map, animations |
| `main.ts` | Hand-in program: copies `game/` + `screenshots/`, writes the dossier |
| `vendor/makefun-game.ts` | The kit's dossier library, unchanged |

## Hand in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## License

MIT — see [LICENSE](LICENSE).
