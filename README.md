# <img src="icon.svg" alt="" width="32" height="32"> Singe Maps

Find regions, capitals, and flags on maps.

**[Play it](https://faya.games/singe/)** · [Download Singe Maps](https://github.com/togetherings-org/singe/releases/latest) · [What's next](https://faya.games/plans/#singe)

Singe stands for Studies in Geography (it was called SINGE until version 0.7.1).

A map game where you click the correct location of countries, capitals, and flags. It is plain HTML, CSS, and JavaScript (the globe maps use two small parts of D3, in `js/vendor/`), works offline, and is built to run inside the [Kolibri](https://learningequality.org/kolibri/) Offline Learning Platform as an HTML5 app. It is a *Scored Game* made with [Edugame Kit](https://github.com/togetherings-org/edugame-kit), so its scoreboards show on [Edugame Hub](https://github.com/togetherings-org/edugame-hub). Scores are saved through SCORM 1.2 in Kolibri (and in the browser when played elsewhere).

**Maps:** Sierra Leone (18 districts, including the new Bandajuma and Kpanguima), Physical Sierra Leone (the coast, rivers, and lakes; and the land and mountains), United States, British Isles (the UK's four nations, Ireland, the Crown Dependencies, Cornwall, the Isle of Wight, and Scotland's three island groups), France (18 regions, the overseas ones in boxes), Japan, Korea, and Taiwan (the six countries, with flags; 26 regions, the traditional ones of Japan and Korea, with Taiwan, Okinawa Island, and the Korean areas of China; their biggest cities; names in their own scripts too), the Guianas (Guayana, Guyana, Suriname, French Guiana, and Amapá: their capitals, flags, and main official languages), Africa (seven maps: the African Union's five regions, the whole continent, and every country and territory), Asia (seven maps: North and Central, East, Southeast, South, and West Asia, the whole continent, and every country and territory), Europe (eight maps: Northern, Western, Central, Southern, Southeast, and Eastern Europe, the whole continent, and every country and territory), Oceania (five maps), North America (six maps), South America (five maps), World: the countries (UN members only, every country, territory, and island, or only the places that aren't UN countries), Globe basics, for beginners, on a globe that turns: the continents, the oceans, and the lines on the globe (with the hemispheres, and latitude and longitude), and Physical world: the tectonic plates, the seas and coasts (straits, canals, islands, reefs, peninsulas, and capes), the rivers and lakes, the mountains and landforms, and the deserts, forests, and biomes.
**Modes:** Learn, Regions (called Countries, States, Districts ... to suit the map), Capitals, Flags (each can be turned on or off per map).
**Languages:** English, and French, Spanish, Portuguese, Swahili, and Indonesian, which no fluent speaker has checked yet. **Do you speak one of them well?** [docs/LANGUAGES.md](docs/LANGUAGES.md) says how to help: it's one spreadsheet, and you don't need to know how the game is made.

**Current version: 0.6.0** (see [CHANGELOG.md](CHANGELOG.md)).

## Live preview
**[▶ Play Singe Maps in your browser: faya.games/singe](https://faya.games/singe/)**

The site is built from the current `main` branch by Edugame Kit (`edugame pages`). It opens on a menu of the sets of maps (the kit's menu page: `menu.html` and `menu/`), in English or French, and each set has its own address (`/en/france/`, `/fr/world/`). A set gets a tick on the menu once a round in it counts. Scores there are saved in your own browser only, shared by every page of the site. Updates to `main` appear within a few minutes.

*(Maintainers: under Settings → Pages, set Source to "GitHub Actions"; the `GitHub Pages` workflow publishes the site.)*

## Accessibility

[ACCESSIBILITY.md](ACCESSIBILITY.md) says what it does so that everyone can play it (the keyboard, screen
readers, colour, text size, motion, and touch), and what it doesn't do yet.

## Play locally
Install [Edugame Kit](https://github.com/togetherings-org/edugame-kit) (`pip install git+https://github.com/togetherings-org/edugame-kit.git`), then run `edugame preview .` in this folder (`--package world` for the World maps). The kit makes the files the page needs.

## Use in Kolibri
Singe Maps comes in separate zipped packages of maps. Download them from the [Releases](../../releases) page and upload the ones you want to a channel in Kolibri Studio as HTML5 apps (see Edugame Hub's docs). A release has `singe-all-languages-<version>.zip` with every package's zip, `singe-en-<version>.zip` and `singe-fr-<version>.zip` with each package in one language only, and `singe-standalone-<version>.zip`, the website to use on a computer without the internet (unzip it and open `index.html`). The package zips are:

| Package | Maps |
|---|---|
| `singe-globe-basics-<version>.zip` | Continents, Oceans, and Lines on the globe (with the hemispheres, and latitude and longitude), on a globe, for beginners |
| `singe-europe-<version>.zip` | Northern, Western, Central, Southern, Southeast, and Eastern Europe, Europe (UN countries), and Europe (all countries and territories) |
| `singe-asia-<version>.zip` | North and Central, East, Southeast, South, and West Asia, Asia (UN countries), and Asia (all countries and territories) |
| `singe-africa-<version>.zip` | North, West, Central, East, and Southern Africa, Africa (UN countries), and Africa (all countries and territories) |
| `singe-oceania-<version>.zip` | Australia and Melanesia, Micronesia, Polynesia, Oceania (UN countries), and Oceania (all countries and territories) |
| `singe-north-america-<version>.zip` | North America, Central America, Caribbean: Greater Antilles and Lucayan Archipelago, Caribbean: Lesser Antilles, North America (UN countries), and North America (all countries and territories) |
| `singe-south-america-<version>.zip` | Coastal Caribbean, Amazonia, Southern Cone, South America (UN countries), and South America (all countries and territories) |
| `singe-world-<version>.zip` | World (UN countries), World (all countries, territories, and islands), and World (territories and other places) |
| `singe-physical-world-<version>.zip` | Tectonic plates, Seas and coasts, Rivers and lakes, Mountains and landforms, and Deserts, forests, and biomes, on a globe |
| `singe-sierra-leone-<version>.zip` | Sierra Leone's districts |
| `singe-us-<version>.zip` | United States |
| `singe-british-isles-<version>.zip` | British Isles |
| `singe-france-<version>.zip` | France |
| `singe-east-asia-<version>.zip` | Japan, Korea, and Taiwan |
| `singe-guianas-<version>.zip` | The Guianas |
| `singe-sierra-leone-physical-<version>.zip` | Physical Sierra Leone: its coast, rivers, and lakes; and its land and mountains |

All packages are the same game (same id), so a learner's scores from every package appear together on the scoreboards. Each zip has every language (English and French); learners choose theirs with the Options button, and get Kolibri's language until they do. To make your own package, add it to `packages` in `edugame.json` and run `edugame build . -o dist` (see [docs/GUIDE.md](docs/GUIDE.md)).

## Geodata for other programs
Singe Maps publishes the places of its World and continent maps so other programs can use them: a quiz, a game like Beacon
Hunt, a lesson. [data/geodata/](data/geodata/README.md) has `places.json` (about 300 countries, territories, parts,
and disputed places, each with a stable id, its names in English and French, kind, country, claims, capital, note,
flag, and a point on it) and `groupings.json` (Singe Maps' regions, Natural Earth's sub-regions, and the Continents
map's 14 ways of counting continents). Each release also has a geodata zip with the shapes as GeoJSON. It is the same
data the game shows, and Singe Maps' own work in it is public domain (CC0).

## Make a release
Versions are numbered `major.minor.patch` (for example `0.4.0`); the version is set in `edugame.json` and described in `CHANGELOG.md`.

1. Merge your changes into `main` and update the version and `CHANGELOG.md`.
2. Publish a release on GitHub with a new tag such as `v0.4.0` (it must match `version` in `edugame.json`).
3. The `Build` workflow builds the package zips with Edugame Kit (game files at the root) and attaches the bundles of them, the offline copy of the website, the Sierra Leone data zip, and the geodata zip to the release.

Every pull request and every change to `main` builds the zips too: they're in the run's Artifacts (Actions tab > the run > game-zips).

## Checks and kit updates
The `Build` workflow calls Edugame Kit's own (`game.yml`, at a kit release like `@v0.6.2`) on every pull request and every change to `main`: `edugame check`, a zip per package, `tests/e2e_browser.py` (each package in a browser, in English and French, then the website: its menu, a counted round ticking its set, and the menu in French), **Real Kolibri**: each package's zip in a throwaway Kolibri, played with `tests/kolibri_play.py` (a Capitals round of the package's first map), checking that the result is saved, comes back, and that a damaged save isn't written over, split between four jobs that run at the same time, and **Games page**: the first package on the Edugame Hub games page with the same play steps. A pull request that changes only some packages' maps plays only those in Kolibri, and one that changes only documents (`*.md`, `docs/`) skips the slow checks. When the kit has a new release, Dependabot opens a pull request moving it on; merge it when **Checks passed** passes, after reading the release's **What games need to do** (the kit's `docs/UPDATING.md`).

To play the packages in Kolibri on your own computer: `pip install kolibri playwright && python -m playwright install chromium`, then `edugame kolibri-test .` (`--packages 1` for the first package only, `--package france` for one), or
`edugame games-page-test .` for the games page (`pip install "edugame-hub @ git+https://github.com/togetherings-org/edugame-hub"`).

## Documentation
- [data/sierra_leone/](data/sierra_leone/README.md): an **unofficial** updated set of Sierra Leone boundary GeoJSON files (new districts, district capitals), free to reuse with attribution.
- [docs/GUIDE.md](docs/GUIDE.md): folder layout, settings, languages, adding maps, world-map notes, and rebuild commands.
- [docs/PLACES.md](docs/PLACES.md): which places are on the UN and All maps, and the rules behind each choice.
- [docs/COUNTRY_MAPS.md](docs/COUNTRY_MAPS.md): which places are on the Japan, Korea, and Taiwan map and the Guianas map, and why.
- [docs/PHYSICAL_WORLD.md](docs/PHYSICAL_WORLD.md): which seas, straits, islands, rivers, lakes, mountains, deserts, and forests are on the physical World maps, with the rankings and rules behind each choice.
- [docs/SIERRA_LEONE_PHYSICAL.md](docs/SIERRA_LEONE_PHYSICAL.md): how Sierra Leone's land, mountains, coast, rivers, and lakes are drawn, and where their names come from.
- [data/geodata/](data/geodata/README.md): the places of the World maps as data for other programs (CC0).
- [docs/LANGUAGES.md](docs/LANGUAGES.md): the languages Singe Maps has, the drafts waiting for review, and the ones planned.
- [CREDITS.md](CREDITS.md): data and flag sources.

## Licence
Code: MIT (see [LICENSE](LICENSE)). Map data and flags have their own terms; see [CREDITS.md](CREDITS.md). The published geodata (`data/geodata/`) is CC0.

---

A resource in [Faya Games](https://faya.games/), a project by [Togetherings](https://github.com/togetherings-org).
