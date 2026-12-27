# Physical world: what is on the maps, and why

The rules behind the physical maps of the World (the globe maps in the *Physical world* set), so the choices
don't have to be worked out again. The continents' physical maps will follow the same rules a level down.
Decisions still open are listed at the end.

## Sets of maps and the menu

- **Five cards on the site's menu:** **Globe and map skills** (first, for beginners); the continents' and the World's
  countries; **Physical geography** (`"menu": {"group": "physical"}`); **Country maps**; and **Physical country maps**.
- **Globe basics** (package `globe-basics`, in Globe and map skills) holds the easy globe maps: Continents, Oceans, and Lines
  on the globe. It's marked for beginners in Kolibri (the package's own `catalogue` in `edugame.json`). It's finished by
  seven continents or either six-continent model (the models most countries teach), five oceans (what's taught today; it
  includes the four), and all three boxes of Lines on the globe: each map's `finish` setting. A Map skills set (coordinates,
  compass directions, time zones) will join it later (singe#60).
- **Physical world** (package `physical-world`) holds the other globe maps: Tectonic plates, Seas and coasts, Rivers and
  lakes, Mountains and landforms, and Deserts, forests, and biomes. Each continent will get its own physical set in the
  same card later.
- **Lines on the globe isn't physical geography:** only the poles, the Equator, the tropics, and the polar circles come
  from the Earth itself (its spin and tilt), and schools teach them all as the globe and map skills, so it's in Globe basics.
- **A single country's physical maps** are a set of their own, under Physical country maps (Physical Sierra Leone), because
  each set is one lesson.

## Four map families, the same everywhere

1. **Seas and coasts:** seas, gulfs, bays, estuaries, straits, canals, islands, peninsulas, capes.
2. **Rivers and lakes:** rivers, lakes, reservoirs, waterfalls, deltas, wetlands.
3. **Mountains and landforms:** ranges, peaks, volcanoes, plateaus, plains, basins, rifts, trenches, ridges.
4. **Deserts, forests, and biomes:** the biomes, and named deserts, forests and ice.

A family may be left out where it has little in it, and a small map (a single country) may join two
families, but a family is never split across maps. The World's features (the "major" ones) are also on the
maps of every continent they touch. Lines on the globe, and later the ocean currents, have globe maps of their
own.

**About 10 to 25 places a box, and no more than about 70 on All** is a guide, not a rule.

## Choosing places

- **Where a size can be measured, the data decides.** Rank by the measures, then cut where there is a clear
  break: a big drop from one place to the next. When there are two measures, they're combined as their
  geometric mean, √(a × b), so being 10 times bigger on one counts the same as on the other.
- **Then adjust by hand, in the open:**
  - Where several places sit close together in a thinly peopled region (Siberia, northern Canada), keep one
    or two and drop the rest.
  - Add places that matter for history or are world famous but miss the cut.
  - Make sure every continent has at least one place, where it has one at all.
- **Where nothing can be measured** (straits, capes, peaks, volcanoes), use the best-known ones, or another
  body's list.
- **Names:** a place's name is its most common name in English. A second name only where the name is disputed
  (Persian Gulf/Arabian Gulf, Sea of Japan/East Sea); no "Gulf of America" or "Lake America" as second names. Local
  and older names go in the notes (Everest: Sagarmatha, Chomolungma; Angel Falls: Kerepakupai Merú). Denali is Denali,
  and its note says that it used to be called Mount McKinley (its official name in the United States from 1917 to
  2015, brought back by the United States government in 2025). Kati Thanda–Lake Eyre is Australia's official dual
  name, so it is one name. The Indian Peninsula is called that on this map (the "Indian subcontinent" is all of South
  Asia).

## Seas and coasts

Boxes: the three **seas** boxes (Atlantic, Pacific, Indian) and **All oceans and major seas**, as the Seas map had
them (so their scores stay), then **Straits and canals**, **Islands and reefs**, **Peninsulas and capes**, and **All
seas and coasts** (the seas and every coast place; the oceans are plain water, since they have their own map).

### Seas

The 20 major seas already on the Seas map (the IHO's 1953 limits). The other seas are for the continents.

### Straits and canals (12)

The oil-shipping chokepoints that world trade depends on (the U.S. Energy Information Administration's list),
plus the straits that matter most for geography:

- **Straits:** Bosporus and Dardanelles (one place, both names, since both are well known); Danish Straits
  (one place: the Øresund and the Belts aren't well known); Gibraltar; Hormuz; Bab-el-Mandeb; Malacca;
  Dover; the Bering Strait; the Drake Passage; the Strait of Magellan.
- **Canals:** Suez, Panama.

**Drawing:**
- Each strait is its real shape (the IHO's limits where they exist, otherwise Natural Earth's) and also has a
  click circle, since most are too narrow to tap on a globe.
- Hormuz, Dover and the Bering Strait are only lines between two seas in both data sets, so they're drawn as a
  short band across that line.
- The canals are Natural Earth's river lines.

### Islands (22)

Ranked by the geometric mean of area and population, cut at the break after Greenland. None removed: islands
that are a whole country stay.

| # | Island | Area (km²) | People | √(area × people) | Drop |
|---|---|---|---|---|---|
| 1 | Sumatra | 443,065 | 60.8M | 5,190k | |
| 2 | Honshu | 227,938 | 102.6M | 4,835k | 1.07 |
| 3 | Java | 138,794 | 156.9M | 4,667k | 1.04 |
| 4 | Madagascar | 587,041 | 32.0M | 4,331k | 1.08 |
| 5 | Borneo | 748,168 | 23.7M | 4,213k | 1.03 |
| 6 | Great Britain | 218,634 | 66.3M | 3,808k | 1.11 |
| 7 | New Guinea | 785,753 | 14.8M | 3,410k | 1.12 |
| 8 | Luzon | 109,965 | 64.3M | 2,659k | 1.28 |
| 9 | Sulawesi | 180,681 | 20.6M | 1,928k | 1.38 |
| 10 | Mindanao | 97,530 | 27.4M | 1,634k | 1.18 |
| 11 | Hispaniola | 73,929 | 22.3M | 1,283k | 1.27 |
| 12 | Sri Lanka | 65,268 | 22.0M | 1,198k | 1.07 |
| 13 | Cuba | 104,338 | 10.1M | 1,025k | 1.17 |
| 14 | Taiwan | 34,507 | 23.9M | 908k | 1.13 |
| 15 | Ireland | 84,421 | 7.0M | 770k | 1.18 |
| 16 | Kyushu | 36,782 | 12.3M | 674k | 1.14 |
| 17 | North Island | 111,583 | 4.1M | 674k | 1.00 |
| 18 | Hokkaido | 77,982 | 5.2M | 637k | 1.06 |
| 19 | Hainan | 33,210 | 10.1M | 579k | 1.10 |
| 20 | South Island | 145,836 | ~1.25M | 427k | 1.36 |
| 21 | Sicily | 25,711 | 4.8M | 351k | 1.22 |
| 22 | Greenland | 2,130,800 | ~57k | 347k | 1.01 |
| | *Shikoku (cut)* | 18,296 | 3.6M | 258k | **1.35** |

Areas and populations are from Wikipedia's lists of islands by area and by population; the populations of
thinly peopled islands (~) are estimates. Large empty islands (Baffin, Victoria, Ellesmere) and small crowded
ones (Salsette, Long Island, Singapore) fall below the cut.

### Coral reefs (6)

In the Islands and reefs box: the Great Barrier Reef, the Mesoamerican Reef, the New Caledonia Barrier Reef,
the Red Sea's reefs, the Maldives, and the Coral Triangle (a region, drawn as its outline).

### Peninsulas (8) and capes (5)

- **Peninsulas:** Arabian, Indian subcontinent, Indochina, Scandinavian, Iberian, Labrador, Kamchatka,
  Antarctic.
- **Capes:** Cape Horn, the Cape of Good Hope and Cape Agulhas (Cape Horn and Agulhas are also where the
  Oceans map cuts the Southern Ocean), the North Cape, Cape York.

## Rivers and lakes

Boxes: **Rivers**, **Lakes and reservoirs**, **Waterfalls, deltas, and wetlands**, plus All. On the globe, river *systems* (Mississippi–Missouri,
Ob–Irtysh); on the continents, single rivers.

### Rivers (27)

Ranked by √(length × average flow). After the Amazon the scores fall smoothly; the first clear break is after
the Nelson (31st, then a drop of 1.33). From those 31:

- **Dropped where crowded and thinly peopled (10):**
  - Siberia and the Russian Far East (keeping the Ob–Irtysh and the Yenisei): Lena, Kolyma, Amur
  - Northern Canada and Alaska (keeping the Mackenzie): Nelson, Yukon
  - Mainland Southeast Asia (keeping the Mekong): Irrawaddy, Salween
  - Brazil, next to the Amazon and Paraná: Tocantins–Araguaia, São Francisco
  - Columbia
- **Added (3):**
  - Rhine: a Roman frontier, and Europe's busiest river (33rd)
  - Colorado: the Grand Canyon (36th)
  - Murray–Darling: Oceania's only big river (37th)
- **Added for a delta or a wetland (3):** the Okavango (its delta), the Paraguay (the Pantanal), and the Volta (Lake
  Volta), so each delta, wetland, and reservoir has its river on the map. Natural Earth draws the Paraguay and the lower
  Paraná as one line; it is cut where they meet, at about 27.3° S.
- **The first civilizations' rivers** (Nile 25th, Tigris–Euphrates 28th, Indus 23rd, Yellow River 26th) are
  all inside the cut. The Nile ranks low because it carries little water for its length.

| Continent | Rivers |
|---|---|
| Africa (6) | Nile, Congo, Niger, Zambezi, Okavango, Volta |
| Asia (9) | Yangtze, Yellow River, Ganges–Brahmaputra, Indus, Tigris–Euphrates, Mekong, Pearl, Ob–Irtysh, Yenisei |
| Europe (3) | Volga, Danube, Rhine |
| North America (4) | Mississippi–Missouri, St. Lawrence, Mackenzie, Colorado |
| South America (4) | Amazon, Paraná, Orinoco, Paraguay |
| Oceania (1) | Murray–Darling |
| Antarctica | none (its longest river, the Onyx, is about 32 km and flows only in summer: a note) |

The ranking (length in km, flow in m³/s; figures from Wikipedia's list of river systems by length; the
Orinoco's from its own article):

| # | River system | Length | Flow | Score | Drop |
|---|---|---|---|---|---|
| 1 | Amazon | 6,400 | 230,000 | 38,367 | |
| 2 | Yangtze | 6,300 | 31,900 | 14,176 | 2.71 |
| 3 | Congo | 4,700 | 41,400 | 13,949 | 1.02 |
| 4 | Ganges–Brahmaputra | 3,969 | 43,704 | 13,170 | 1.06 |
| 5 | Mississippi–Missouri | 6,275 | 21,300 | 11,561 | 1.14 |
| 6 | Paraná | 4,880 | 27,225 | 11,526 | 1.00 |
| 7 | Yenisei | 5,539 | 20,200 | 10,578 | 1.09 |
| 8 | Orinoco | 2,140 | 39,000 | 9,136 | 1.16 |
| 9 | Lena | 4,400 | 18,300 | 8,973 | 1.02 |
| 10 | Ob–Irtysh | 5,410 | 13,100 | 8,418 | 1.07 |
| 11 | Mekong | 4,350 | 16,010 | 8,345 | 1.01 |
| 12 | Tocantins–Araguaia | 3,650 | 17,600 | 8,015 | 1.04 |
| 13 | Amur | 4,444 | 12,360 | 7,411 | 1.08 |
| 14 | Irrawaddy | 2,809 | 15,112 | 6,515 | 1.14 |
| 15 | Mackenzie | 4,241 | 9,800 | 6,447 | 1.01 |
| 16 | St. Lawrence | 3,058 | 12,500 | 6,183 | 1.04 |
| 17 | Niger | 4,200 | 8,570 | 5,999 | 1.03 |
| 18 | Volga | 3,645 | 8,380 | 5,527 | 1.09 |
| 19 | Pearl | 2,400 | 10,650 | 5,056 | 1.09 |
| 20 | Yukon | 3,185 | 7,000 | 4,722 | 1.07 |
| 21 | Salween | 3,060 | 6,700 | 4,528 | 1.04 |
| 22 | Danube | 2,888 | 6,452 | 4,317 | 1.05 |
| 23 | Indus | 3,180 | 5,533 | 4,195 | 1.03 |
| 24 | Columbia | 2,250 | 7,480 | 4,102 | 1.02 |
| 25 | Nile | 6,650 | 2,490 | 4,069 | 1.01 |
| 26 | Yellow River | 5,464 | 2,571 | 3,748 | 1.09 |
| 27 | Zambezi | 2,740 | 4,880 | 3,657 | 1.02 |
| 28 | Tigris–Euphrates | 3,596 | 3,350 | 3,471 | 1.05 |
| 29 | São Francisco | 3,180 | 3,300 | 3,239 | 1.07 |
| 30 | Kolyma | 2,513 | 4,100 | 3,210 | 1.01 |
| 31 | Nelson | 2,570 | 3,500 | 2,999 | 1.07 |
| 32 | Essequibo | 1,014 | 5,000 | 2,252 | **1.33** |
| 33 | Rhine | 1,233 | 3,200 | 1,986 | 1.13 |
| 36 | Colorado | 2,945 | 1,200 | 1,880 | |
| 37 | Murray–Darling | 3,672 | 767 | 1,678 | |

### Lakes (15)

Ranked by √(area × volume), with the Great Lakes as one place (five on the North America map). The break after
Onega (14th, then a drop of 1.60) gives 13 lakes once Lake Vostok, under the Antarctic ice, is set aside.
From those:

- **Dropped where crowded and thinly peopled (3):** Great Slave and Winnipeg (northern Canada, keeping Great
  Bear), Onega (northwest Russia, keeping Ladoga).
- **Added (5):**
  - Lake Chad: the Sahel's great lake, famous for shrinking
  - Aral Sea: famous for almost disappearing
  - Dead Sea: the lowest land on Earth, and important in history (a click circle)
  - Kati Thanda–Lake Eyre: Australia's largest lake, a salt lake that's usually dry
  - Lake Vostok: Antarctica's largest lake, under about 4 km of ice, drawn as an outline on the ice, with a note

| Continent | Lakes |
|---|---|
| Africa (4) | Victoria, Tanganyika, Malawi, Chad |
| Asia (5) | Caspian Sea, Baikal, Issyk-Kul, Aral Sea, Dead Sea |
| Europe (1) | Ladoga |
| North America (2) | Great Lakes, Great Bear |
| South America (1) | Titicaca |
| Oceania (1) | Kati Thanda–Lake Eyre |
| Antarctica (1) | Vostok |

**Shrinking lakes** (Chad, the Aral Sea, Kati Thanda–Lake Eyre) are drawn at today's size, so learners see what
they look like now. Each one's note gives its earlier size and why it shrank. Small lakes and the reservoirs also have a
ring, part of the same place, so they can be found and clicked.

The ranking (area in km², volume in km³; from Wikipedia's lists of lakes by area and by volume):

| # | Lake | Area | Volume | Score | Drop |
|---|---|---|---|---|---|
| 1 | Caspian Sea | 389,000 | 78,200 | 174,413 | |
| 2 | Great Lakes | 244,148 | 22,639 | 74,346 | 2.35 |
| 3 | Baikal | 31,722 | 23,610 | 27,367 | 2.72 |
| 4 | Tanganyika | 32,900 | 18,750 | 24,837 | 1.10 |
| 5 | Malawi | 29,600 | 8,640 | 15,992 | 1.55 |
| 6 | Victoria | 59,940 | 2,420 | 12,044 | 1.33 |
| 7 | Great Bear | 31,153 | 2,234 | 8,342 | 1.44 |
| 8 | *Vostok* | 12,500 | 5,400 | 8,216 | 1.02 |
| 9 | Great Slave | 27,200 | 1,115 | 5,507 | 1.49 |
| 10 | Ladoga | 17,700 | 837 | 3,849 | 1.43 |
| 11 | Issyk-Kul | 6,236 | 1,736 | 3,290 | 1.17 |
| 12 | Titicaca | 8,372 | 896 | 2,739 | 1.20 |
| 13 | Winnipeg | 24,514 | 294 | 2,685 | 1.02 |
| 14 | Onega | 9,700 | 291 | 1,680 | 1.60 |
| 15 | *Van (cut)* | 3,755 | 642 | 1,553 | **1.08** |

### Reservoirs (4), deltas (7), and wetlands (5)

- **Reservoirs** (with the lakes): Lake Volta (the largest by area), Lake Kariba (the largest by volume), Lake
  Nasser, the Kuybyshev Reservoir.
- **Deltas:** Ganges–Brahmaputra, Nile, Mekong, Mississippi, Niger, Amazon, Okavango. Each delta's river is on
  the map too.
- **Wetlands:** the Pantanal, the Sundarbans, the Sudd, the Everglades, the Mesopotamian Marshes.
- **Waterfalls (4):** Angel Falls, Iguazú, Niagara, Victoria.

## Mountains and landforms

Boxes: **Mountain ranges**, **Peaks and volcanoes**, **Plateaus, plains, and basins**, **Rifts, trenches,
and ridges**, plus All. The best-known places, since sizes here don't compare well. The plate edges are drawn
faintly behind everything, in a style for each type (spreading, rift, subduction, collision, sliding), from
Bird's PB2002 boundary steps (`PB2002_steps.dat`).

- **Mountain ranges (25):** Himalayas, Andes, Rockies, Alps, Urals, Atlas, Appalachians, Great Dividing Range,
  Ethiopian Highlands, Transantarctic Mountains; Karakoram, Hindu Kush, Tian Shan, Caucasus, Zagros, Pamirs,
  Kunlun, Scandinavian Mountains, Carpathians, Pyrenees, Drakensberg, Sierra Madre Occidental, Sierra Madre
  Oriental, Southern Alps, Alaska Range.
- **Peaks (11):** Everest, K2, Aconcagua, Denali, Kilimanjaro, Elbrus, Vinson, Puncak Jaya, Kosciuszko (the
  Seven Summits in both versions), Mont Blanc, the Matterhorn.
- **Volcanoes (12):** Fuji, Vesuvius, Etna, Krakatoa, Mount St. Helens, Mauna Loa, Pinatubo, Popocatépetl,
  Cotopaxi, Tambora, Eyjafjallajökull, Erebus. **Kilimanjaro** is listed as both a peak and a volcano.
- **Plateaus (7):** Tibetan, Deccan, Brazilian Highlands, Mongolian, Altiplano, Colorado, Central Siberian.
- **Plains (8):** Great Plains, North European, West Siberian, Pampas, Llanos, Indo-Gangetic, North China,
  Kazakh Steppe.
- **Basins (5):** Amazon, Congo, Great Basin, Tarim, Great Artesian.
- **Rifts (4):** the Great Rift Valley, the Baikal Rift, the Red Sea Rift, the Jordan Rift Valley and the Dead
  Sea.
- **Trenches (8):** Mariana, Tonga, Kuril–Kamchatka, Philippine, Peru–Chile, Java, Aleutian, Puerto Rico. Drawn
  along PB2002's subduction edges.
- **Ridges (2):** the Mid-Atlantic Ridge, the East Pacific Rise. Drawn along PB2002's spreading edges.
- **The Ring of Fire,** one place: the belt of trenches and volcanoes around the Pacific.

The lists can grow later.

## Deserts, forests, and biomes

Boxes: **Biomes**, **Deserts**, **Forests and ice**, plus All (the named places only).

- **Biomes:** the 14 RESOLVE biomes (Dinerstein et al. 2017, CC BY 4.0), no slider, kept in their colours in
  Play: Paul Tol's 14-colour discrete rainbow, which stays apart for colour-blind readers. The question is a
  type ("a tropical rainforest"), and any area of it is right.
- **The answer colours stay the same as on every other map** (green, yellow, vermillion). So that an answered
  biome still stands out, the unanswered biomes are drawn with a pattern in their colour; an answered one turns
  solid in its answer colour. If a biome colour still clashes, the biome colour changes, never the answer colours.
- **Deserts (16 + 2 polar):** Sahara, Arabian, Gobi, Kalahari, Namib, Atacama, Patagonian, Great Victoria,
  Great Sandy, Thar, Taklamakan, Syrian, Karakum, Mojave, Sonoran, Chihuahuan; the Antarctic and Arctic polar
  deserts.
- **Forests (10):** the Amazon, Congo, Borneo, New Guinea, Madagascar, Valdivian and Pacific temperate
  rainforests, the Atlantic Forest, the Siberian taiga, the Canadian boreal forest.
- **Ice (5):** the Antarctic and Greenland Ice Sheets, the Southern Patagonian Ice Field, Vatnajökull, and
  **Arctic sea ice**: frozen seawater, not an ice sheet. It's drawn as the area that lasts through the summer
  (NSIDC's long-term September median, hatched to show it floats), with a note on its winter size and how it is
  shrinking. Antarctic sea ice, which mostly melts each summer, is only mentioned in that note.
- **Antarctica on All:** the Antarctic polar desert and the Antarctic Ice Sheet are almost the same shape, so on
  the All map they are one place and one question ("Antarctic Ice Sheet and polar desert"); in their own boxes
  they stay separate.

## Lines on the globe

A map of its own, in Globe basics, with three boxes:

1. **Lines and poles:** the Equator, the Tropics of Cancer and Capricorn, the Arctic and Antarctic Circles, the Prime
   Meridian, the International Date Line (Natural Earth's, which bends around island countries), and the North and South
   Poles.
2. **Hemispheres:** the four hemispheres overlap (a place is in one of the Northern and Southern, and one of the Eastern
   and Western), so a click can't belong to just one. The globe is in four quarters instead, between the Equator, the Prime
   Meridian, and the 180th meridian ("Northern and Eastern Hemispheres"). Two boxes of two halves would be a guess every
   time. It comes before latitude and longitude because they use its N, S, E, and W.
3. **Latitude and longitude:** the lines every 30 degrees (30°N, 60°N, 30°S, 60°S; 30°E to 150°E and 30°W to 150°W), with
   the Equator, the Prime Meridian, and the 180th meridian dashed as guides: what the lines are and how they're counted,
   not reading coordinates (that's Map skills, singe#60). Every 15 degrees would be 30 lines that look almost the same.
   French writes west as O (30° O).

## Notes

Every place has two short notes, "Where it is" and "About it", in English (the other languages have the names; their
notes fall back to English until translated). This file's lists and the maps' settings files
(`maps/seas/`, `maps/rivers/`, `maps/mountains/`, `maps/biomes/`, `maps/lines/`) say the same: change both.
