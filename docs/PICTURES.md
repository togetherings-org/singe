# The pictures

Singe Maps has a square icon, a wide picture for the whole game, and a wide picture for each set of maps. Kolibri shows
wide (16:9) pictures on its cards; everywhere else uses the square one. The game itself uses the same drawings: a set's
picture is at the top of its menu, and the monkey, the candle, and the badge are in the game
([GUIDE.md](GUIDE.md), "The look").

| File | What it is |
|---|---|
| `icon.svg` | the square icon: the monkey on a folded map |
| `art/wide.svg` | the wide picture for the whole game (a folder or channel in Kolibri): the name and the monkey on a folded map of the world |
| `art/alternative/` | other designs for those two ("The alternative designs", below) |
| `art/wide/<set>.svg` | the wide picture for each set of maps |
| `art/singe-name.svg` | the name, with its dark edge and a clear background |
| `art/monkey/` | the monkey's face, smiling, surprised, excited, confused, and winking |
| `pics/<set>.svg` | the set's wide picture with plainer coasts, small enough for the game's zip: at the top of its menu |
| `maps/<map>/small.js` | the small maps on the menu's cards: a practice map's places on its continent, with a dot for one too small to see |
| `art/candle-lit.svg`, `art/candle-out.svg` | the candle, lit and out, for the menus |

`node tools/pictures.js` draws all of them but the name and the monkey, which it uses, from the game's own maps. **Run it
again when a map's shapes or places change** (GitHub's checks say when they're out of date), and never edit those files by
hand. What each picture shows is in `SETS`, `FOLDED`, `WORLD`, and `CLOSE_UP` at the top of the script. `art/` is left out of the game's zips: the kit puts
the monkey's faces and the candle in `edugame.js`, from `"look"` in `edugame.json` (each part they share once). The badge is
Edugame Kit's, which began as Singe Maps'.

## How they look

- **The name** isn't translated, so one set of pictures works in every language. Never put other words on them.
- **The i is a candle,** with the flame from the Togetherings logo, shaded. The letters are like wax, a little uneven, and
  singed at the bottom.
- **The monkey is a brown capuchin** ("singe" is French for monkey). It has a cream edge only on the alternative
  designs, where its dark outline wouldn't show on the blue: on a map it doesn't need one, and the edge looks rough when small.
- **Each set's picture is a folded map** with the set's own places on it, and the places round them in grey. The blue round it
  is room for places that cut a picture's corners round.
- **Only a few places are coloured,** in the game's three answer colours: green, yellow, and orange. Pick medium-sized
  places that aren't next to one of the same colour or behind the name. The rest stay off-white, so the picture isn't busy.
  Physical world is the exception: it shows the biomes in their own colours.
- **The icon and the whole game's picture are a pair:** a folded map on the same blue as the sets' pictures, with plain green
  land. It's a map's green, not the game's, since nothing is answered here. Every other fold is darker, on sea and land alike.
- **The icon has no name on it:** it's too small to read there. The monkey is large, in the middle of the Atlantic, with land
  on both sides of him.
- **The badge** for a goal reached is a gold seal, like the name's letters, with a white check on green: the check says it
  without the colour. The big one, on the results page, has two blue ribbons.
- **The candle** is the name's i, exactly: lit, or out with its wick showing. One for each practice map, so it suits sets
  with about six at most.
- **The name is at the bottom left and the monkey at the bottom right,** both all on the paper, with a little space round
  them. They may cover part of a map.

## The alternative designs

`art/alternative/` keeps other designs for the icon and the whole game's picture. Nothing uses them: Kolibri, the website, and
the releases use `icon.svg` and `art/wide.svg`. The script draws them too, so they keep up with the maps.

| File | What it is |
|---|---|
| `icon-three-continents.svg` | an icon: Europe, Asia, and Africa close up, a few countries in the game's colours, and the monkey in the Indian Ocean. It has a blue edge, since the land runs off the sides |
| `icon-name.svg` | an icon: the name on a faint world map (the icon until 0.7.1) |
| `wide-faint-map.svg` | the whole game's picture: the name and the monkey on a faint world map (used until 0.7.1) |

To use one, swap it with the main one in `make()`, in `tools/pictures.js`, and run the script.

## Adding a set of maps

Add its package to `edugame.json`, then run `node tools/pictures.js`. For a set that isn't in `SETS`, the script:

- shows the part of the map that the set's final review opens on (`view` in the map's settings, or the box round its places);
- colours up to five medium-sized places, apart from each other, and not behind the name or the monkey;
- adds the picture's names to the package in `edugame.json` (`"icon_wide"`, and `pics/<set>.svg` in `"files"`).

**Look at the picture,** large and at about 160 pixels wide. To choose the places or the part of the map yourself, add the set to
`SETS` at the top of the script and run it again. A set of globes (like Physical world) always needs an entry there.

**Globe basics** (`continents: { AFR: GREEN, ... }` in its `SETS` entry) draws the Continents map's pieces on the World, a few
in the answer colours, with the Equator, the tropics, and the Prime Meridian dashed over them.

**A physical country map** draws its land map's places, with the rivers and lakes of another map on the same coordinates
over them (`water: 'sierra_leone_coast'` in its `SETS` entry): Physical Sierra Leone colours the coastal swamps and a few
mountain ranges, so it doesn't look like the districts' picture.

GitHub's checks (`node tools/pictures.js --check`) fail when a set has no picture, when a picture is out of date, and when a
picture belongs to no set.
