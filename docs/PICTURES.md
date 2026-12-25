# The pictures

Singe Maps has a square icon, a wide picture for the whole game, and a wide picture for each set of maps. Kolibri shows
wide (16:9) pictures on its cards; everywhere else uses the square one. The game itself uses the same drawings: a set's
picture is at the top of its menu, and the monkey, the candle, and the badge are in the game
([GUIDE.md](GUIDE.md), "The look").

| File | What it is |
|---|---|
| `icon.svg` | the square icon: the name on a faint world map |
| `art/wide.svg` | the wide picture for the whole game (a folder or channel in Kolibri): the name and the monkey on the same map |
| `art/wide/<set>.svg` | the wide picture for each set of maps |
| `art/singe-name.svg` | the name, with its dark edge and a clear background |
| `art/monkey/` | the monkey's face, smiling, surprised, excited, confused, and winking |
| `pics/<set>.svg` | the set's wide picture with plainer coasts, small enough for the game's zip: at the top of its menu |
| `maps/<map>/small.js` | the small maps on the menu's cards: a practice map's places on its continent, with a dot for one too small to see |
| `art/candle-lit.svg`, `art/candle-out.svg` | the candle, lit and out, for the menus |

`node tools/pictures.js` draws all of them but the name and the monkey, which it uses, from the game's own maps. **Run it
again when a map's shapes or places change** (GitHub's checks say when they're out of date), and never edit those files by
hand. What each picture shows is in `SETS` and `WORLD` at the top of the script. `art/` is left out of the game's zips: the kit puts
the monkey's faces and the candle in `edugame.js`, from `"look"` in `edugame.json` (each part they share once). The badge is
Edugame Kit's, which began as Singe Maps'.

## How they look

- **The name** isn't translated, so one set of pictures works in every language. Never put other words on them.
- **The i is a candle,** with the flame from the Togetherings logo, shaded. The letters are like wax, a little uneven, and
  singed at the bottom.
- **The monkey is a brown capuchin** ("singe" is French for monkey). It has a cream edge, so it stands out on any map.
- **Each set's picture is a folded map** with the set's own places on it, and the places round them in grey.
- **Only a few places are coloured,** in the game's three answer colours: green, yellow, and orange. Pick medium-sized
  places that aren't next to one of the same colour or behind the name. The rest stay off-white, so the picture isn't busy.
  Physical world is the exception: it shows the biomes in their own colours.
- **The badge** for a goal reached is a gold seal, like the name's letters, with a white check on green: the check says it
  without the colour. The big one, on the results page, has two blue ribbons.
- **The candle** is the name's i, exactly: lit, or out with its wick showing. One for each practice map, so it suits sets
  with about six at most.
- **The name is at the bottom left and the monkey at the bottom right,** both all on the paper, with a little space round
  them. They may cover part of a map.

## Adding a set of maps

Add it to `SETS` in `tools/pictures.js`, run the script, look at the picture large and at about 160 pixels wide, and add
`"icon_wide": "art/wide/<set>.svg"` to its package in `edugame.json`.
