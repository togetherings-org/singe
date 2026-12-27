# Country maps: Japan, Korea, and Taiwan; the Guianas

Which places are on these two country maps, what they are called, and why. The other country maps are in
`docs/GUIDE.md` (British Isles, France) and `docs/SIERRA_LEONE_PHYSICAL.md`.

## Japan, Korea, and Taiwan (package `east-asia`)

Japan and Korea share centuries of history, and Japan, South Korea, and Taiwan are today's East Asian democracies; the
map shows them together with the neighbours that shape their region: North Korea, China, and Russia. One view for
every game: from Taiwan and the Ryukyu Islands in the south-west to the four South Kuril Islands in the north-east, with
the Ogasawara Islands in their real place (no boxes).

Two maps from one shapes file (`maps/east_asia/`), each with its own card: **Practice**, the countries map (`east_asia`:
Countries, and Flags under "More"), and **Final review**, the regions map (`east_asia_regions`: Regions, and Major cities
under "More"). Only Regions finishes the set: 80% in it.

### Countries
Japan, South Korea, North Korea, Taiwan, China, and Russia, with Flags for all six. The four South Kuril Islands are
part of Russia here, which holds them (Japan's claim is in Japan's note). There is no Capitals mode: the four capitals
are in Major cities.

### Regions (26)
- **Japan:** the traditional regions, not the 47 prefectures (too many). Hokkaido, Shikoku, and Kyushu are islands and
  regions at once. Honshu is a place too, but split into its five regions (Tōhoku, Kantō, Chūbu, Kansai, Chūgoku), so
  it is a dashed outline round the island (clickable; it goes round Awaji Island, which is Kansai's but not Honshu's).
  Island places: Tsushima (out of Nagasaki), Okinawa Island, the Ryukyu Islands (a dashed outline: the Amami, Okinawa,
  Miyako, and Yaeyama Islands; Okinawa Island is a place of its own inside it, because it is the best known, biggest,
  and most populous), the Ogasawara Islands, and the Northern Territories/South Kurils (Japan's name and the usual
  English one; one place, Russia holds them).
- **Korea:** the traditional regions (the eight provinces of Joseon, with Jeju), which cover North and South Korea
  alike: Gwanseo, Gwanbuk, Haeseo, Gwandong (both sides of the border), Gyeonggi (with Kaesong, both sides), Hoseo,
  Honam, Yeongnam, and Jeju. No outlines round North or South Korea.
- **Taiwan:** one place.
- **China:** the two Korean autonomous areas, Yanbian Prefecture and Changbai County. The rest of China, Russia, and
  Mongolia are grey.

**Within:** a region of Honshu clicked when Honshu is asked for (or Okinawa Island when the Ryukyu Islands are) is not a
mistake: the player is told it is part of it and to click the outline. The other way round is a mistake, like a
country clicked for one of its parts on the other maps.

### Major cities (25)
Each region's biggest city by its city limits; Honshu has none (its regions have theirs). The countries' capitals,
Tokyo, Seoul, Pyongyang, and Taipei, have a star in Learn and once found, and their notes say so. Where two cities are
close in size the note says so: Miyakojima over Ishigaki (Ryukyu Islands; Naha is Okinawa Island's), Sariwon over Haeju
(Haeseo), Wonju with Wonsan about as big (Gwandong).

### Names
English names, with each place's name in its own script in brackets, in prompts and in Learn: Japanese, Korean
(North Korea's own name for itself, 조선, for North Korea), traditional Chinese for Taiwan, and both Chinese and
Korean for Yanbian and Changbai. The fonts are small subsets (`fonts/`, a few KB each, made by `tools/cjk_fonts.py`).

### Boundaries
Natural Earth 5.1.2 admin-1, joined into regions (`tools/east_asia.py`). Natural Earth has no counties outside the US,
so Yanbian, Changbai, and Kaesong come from geoBoundaries (`data/geoboundaries/`). Their inland edges are geoBoundaries'
but the river border with North Korea is Natural Earth's (geoBoundaries' Changbai sits 5–10 km over it), so there is no
gap or overlap between them.

## The Guianas (package `guianas`)

The five Guianas between the Orinoco and the Amazon, from west to east, each one place: **Guayana (Venezuela)**
(Venezuela's Guayana Region: the states of Amazonas, Bolívar, and Delta Amacuro), **Guyana** (drawn whole),
**Suriname**, **French Guiana**, and **Amapá (Brazil)**. Guayana and Amapá are named with their country so that
Guayana is not mistaken for Guyana. No regions inside them. The neighbours are grey, with no names.

Modes: **Learn, Regions, Capitals, Flags, and Languages.**
- **Capitals:** Ciudad Bolívar, Georgetown, Paramaribo, Cayenne, and Macapá. (The World maps' rule for which capitals
  are asked does not apply to country maps.)
- **Flags:** Bolívar State's for Guayana (by far the most populous of its three states; Guayana has no flag of its
  own), Guyana's, Suriname's, French Guiana's regional flag, and Amapá's.
- **Languages:** each place's main official language (Spanish, English, Dutch, French, Portuguese). The prompt says
  "Main official language", and each place's note names the other languages spoken there, local and Indigenous ones too.
- **Disputes,** in one note each: Venezuela's claim to Guyana's land west of the Essequibo in Guayana's note only, and
  Suriname's claims (the Tigri Area with Guyana, the land between the Litani and the Marouini with France) in
  Suriname's note only.
- **Menu flag:** the five flags as upright stripes, west to east.
