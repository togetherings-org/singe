# Accessibility

What Singe Maps does so that everyone can play it, and what it doesn't do yet. If something stops you from playing,
please [open an issue](../../issues/new/choose) and say what you use (a keyboard, a screen reader, a phone ...):
we'd like to fix it.

## From Edugame Kit

- **Light, dark, and automatic themes** and **text size** (Normal, Larger, and Largest), in Options (⚙). Singe Maps
  starts on Automatic, so it follows a device set to dark; a choice made in Options is kept.
- **High contrast** on the header and panels: text 4.5:1 against its background, and 3:1 for the edges of things to
  press, in both themes.
- **How to play** (?, or the `?` key), with the game's keys.
- **Screen reader names** for the header's buttons, in the player's language, and panels that keep the keyboard
  inside while they're open (Escape closes them).
- **The player's language**, chosen in Options.

## What Singe Maps does

- **Keyboard:** a map on screen has the keyboard: Tab and Shift+Tab move through the places, the arrow keys go to the nearest place in that direction, Shift and the arrows move the map, and Enter chooses. Every key is in How to play, with keys chosen for other keyboard layouts too. In Learn, the number keys change page (1 Countries, 2 Capitals, 3 Flags; on the Guianas, 4 Languages) and P (or J) plays the game. On the menu, 1 to 9 open the map with that number.
- **Screen readers:** the map is a labelled application area, so keys reach it; right and wrong answers are read out (`EduGame.say`), the highlighted place is described without giving the answer away, and flag questions are asked in words too. On the menu, each map is a named group, so its buttons ("Countries") are read with the map's name.
- **Dark colours of its own:** the sea, land, borders, panels, rivers, lakes, and every map's places have their own
  dark colours, not inverted light ones.
- **Colour:** the highlight is a thick two-colour outline that shows on any colour; places found and not found differ by more than colour; on the menu a goal that's reached has a badge with a check and says so in words; and the colours that must be told apart were chosen for colour blindness (biomes are striped until found).
- **Text size:** text is sized in `rem`. Text is in Atkinson Hyperlegible Next, made for people with low vision; only titles, questions, and big buttons are in the game's lettering.
- **Motion:** flashes and movement stop when the device asks for less motion.
- **Touch:** labels open on the other side of the finger near an edge, and small places have a bigger ring to tap. Circles that would touch are moved apart, not made smaller.
- **Time:** there's no time limit. The time taken is counted (a clock counts up) and is part of the score.

## Known gaps

None known yet.

Edugame Kit's [docs/ACCESSIBILITY.md](https://github.com/togetherings-org/edugame-kit/blob/main/docs/ACCESSIBILITY.md)
explains each of these and how to check them.
