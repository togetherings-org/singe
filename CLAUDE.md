# Notes for working on this repository

- Singe Maps (was SINGE; Singe stands for Studies in Geography) is a **Scored Game** made with Edugame Kit (github.com/togetherings-org/edugame-kit):
  plain HTML, CSS and JavaScript, at the top of the repository, built as one zip per **package** (a set of maps:
  `packages` in `edugame.json`). `docs/GUIDE.md` has the folder layout, the settings, and how to add a map.
- **Which places are on a map, and what they're called, is decided by written rules:** document the criteria and
  the reasons for names in the repository (`docs/PLACES.md`, `docs/COUNTRY_MAPS.md`, `docs/PHYSICAL_WORLD.md`,
  `docs/SIERRA_LEONE_PHYSICAL.md`), alongside the change.
- **Flags are never drawn by hand.** If a flag can't be found from a source, leave it out, say so, and note where
  flags come from (`CREDITS.md`).
- **Pictures** (the icon, and a wide one for each set of maps): `docs/PICTURES.md`. `node tools/pictures.js` draws them from
  the maps: run it when a map's shapes change or a set is added (it chooses what a new
  set's picture shows: look at it, and ask the owner), and never edit them by hand. No words on them but the name.
- Words players see are in `lang/*.json` and each map's `lang/` (English and French first; every language but
  English is a draft waiting for review, marked `"_draft"` where players never see it, and none is added without the owner).
  **After changing any words, run `python3 tools/english_words.py`, then `edugame review .`,** and save `docs/translations/`: GitHub's checks
  fail otherwise (docs/LANGUAGES.md). Sentence case for everything, plain words, active
  voice, and the Oxford comma in English lists (not inside official names). Names that keep their capitals are in
  `_names` in `lang/en.json`.
- **The look** is Edugame Kit's bold look (the kit's docs/LOOK.md): the colours, the title font, the monkey, and the candles
  are in `"look"` in `edugame.json`; only what's Singe Maps' own (the maps, the folded paper) is in `index.html`.
- Games run in sandboxed frames (Kolibri): no forms that submit, `alert()`, pop-ups or downloads, and no
  `focus()` without a tap. Save as the learner plays.
- **This project's `status` issue has only its version, what's next, and what's done**, in under 2,000 characters.
  Anything still to do gets its own issue, and reference goes in `docs/` (togetherings-org/plans' README, "Current
  progress").
- **New issues** get the labels in togetherings-org/plans' README: `planned` or `idea`, `from-owner` or `from-claude`,
  and a kind when one fits (`bug`, `accessibility`, `translation`, `documentation`, `help wanted`).
- **Test pictures never go in the repository or the game's zip** (`screenshots/`, `kolibri-screenshots/`,
  `games-page-screenshots/`).
- **The version changes only in the first pull request after a release is published** (check the latest release
  first), never again before the next release: a significant update bumps the minor number, a smaller one only the
  patch; later pull requests add to that version's CHANGELOG section.
- Every update: add to the CHANGELOG, then run `edugame check .` and `python -m tests.e2e_browser`. GitHub also
  plays each package in a real Kolibri and the first on the Edugame Hub games page (`tests/kolibri_play.py`).
- **ACCESSIBILITY.md** says what the game does for the keyboard, screen readers, colour, text size, motion, and
  touch, and its known gaps. Keep it true: when a change adds or breaks one of these, update it in the same
  pull request.
- Changes reach `main` through pull requests only; the owner merges and publishes releases (tag `vX.Y.Z`).
