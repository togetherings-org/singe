# Accessibility

What Singe Maps does so that everyone can play it, and what it doesn't do yet. If something stops you from playing,
please [open an issue](../../issues/new/choose) and say what you use (a keyboard, a screen reader, a phone ...):
we'd like to fix it.

## From Edugame Kit

- **Text size** (Normal, Larger, and Largest), in Options (⚙). Singe Maps uses its own light colours only (see Known gaps).
- **High contrast** on the header and panels: text 4.5:1 against its background, and 3:1 for the edges of things to
  press, in both themes.
- **How to play** (?, or the `?` key), with the game's keys.
- **Screen reader names** for the header's buttons, in the player's language, and panels that keep the keyboard
  inside while they're open (Escape closes them).
- **The player's language**, chosen in Options.

## What Singe Maps does

- **Keyboard:** a map on screen has the keyboard: Tab and Shift+Tab move through the places, the arrow keys go to the nearest place in that direction, Shift and the arrows move the map, and Enter chooses. Every key is in How to play, with keys chosen for other keyboard layouts too.
- **Screen readers:** the map is a labelled application area, so keys reach it; right and wrong answers are read out (`EduGame.say`), the highlighted place is described without giving the answer away, and flag questions are asked in words too.
- **Colour:** the highlight is a thick two-colour outline that shows on any colour; places found and not found differ by more than colour; and the colours that must be told apart were chosen for colour blindness (biomes are striped until found).
- **Text size:** text is sized in `rem`.
- **Motion:** flashes and movement stop when the device asks for less motion.
- **Touch:** labels open on the other side of the finger near an edge, and small places have a bigger ring to tap.
- **Time:** there's no time limit. The time taken is counted (a clock counts up) and is part of the score.

## Known gaps

- **Only light colours:** Singe Maps sets its theme to light (`"theme": "light"`), so there's no dark theme.

Edugame Kit's [docs/ACCESSIBILITY.md](https://github.com/togetherings-org/edugame-kit/blob/main/docs/ACCESSIBILITY.md)
explains each of these and how to check them.
