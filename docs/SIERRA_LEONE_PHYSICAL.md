# Sierra Leone's physical maps: how they were drawn, and why the places have their names

This page covers the two maps of the Physical Sierra Leone package (`sierra-leone-physical`, the first set under "Physical
country maps" on the website's menu; the districts are a set of their own, `sierra-leone`). Both are needed to finish it:
80% in Places on each.

- **Land and mountains:** the land regions, the mountain ranges, and the highest peaks.
- **Coast, rivers, and lakes:** the estuaries and bays, the shores, islands, and capes, the rivers, and the lakes.

It records the data we used, the rules that draw each place, and what we found out while choosing the names.

**How the maps are made.** `tools/sierra_leone_physical.py` reads the big source data (the elevation tiles, HydroRIVERS,
and HydroLAKES, which are not in this repository) and writes small files to `data/sierra_leone/physical/`: the land
regions, ranges, peaks, lakes, and river lines. `tools/sierra_leone_coast.py` and `tools/sierra_leone_land.py` make the
two maps from those files and the boundary data, so the maps can be rebuilt without the big data. Rebuild commands are
in `data/sierra_leone/README.md`.

## Data

| Data | Used for | Licence |
|---|---|---|
| Copernicus GLO-90 elevation model (14 tiles, about 90 m) | land regions, ranges, peaks, Lake Sonfon, the Bumbuna reservoir | Copernicus licence (its credit line is in CREDITS.md) |
| GMBA Mountain Inventory v2 | checking and naming the ranges | CC BY 4.0 |
| HydroRIVERS v1.0 | the rivers | HydroSHEDS licence agreement: free for non-commercial and commercial use, with credit; Singe Maps shares only its own simplified lines, not the data |
| HydroLAKES v1.0 | Lake Mape and Lake Mabesi | CC BY 4.0 |
| Singe Maps' Sierra Leone boundaries (`data/sierra_leone/`) | the country, the coast, the Western Area | CC BY-IGO |
| World Database on Protected Areas (WDPA) | **checking only**: the names and positions of forest reserves, national parks, and marine protected areas | not shared: its licence doesn't allow sharing the data, so none of it is in this repository or in the game |

## Land and mountains

### Land regions

- **There are four regions:** coastal swamps, interior plains, interior plateau, and the Sierra Leone Peninsula
  Mountains.
- **The lines come from the elevation data.** Coastal swamps are land below 30 m. The interior plateau is land
  above 250 m. The interior plains are the land in between.
- **The Sierra Leone Peninsula Mountains** follow the Western Area's coast exactly. On the east, they end at the foot of
  the mountains (about the 40 m line west of Waterloo), not at the Western Area's border. We chose the topography
  over the border, so the low land around Waterloo is coastal swamps.
- **Islands get the colour of their own height.** The Banana Islands stay with the peninsula, because Dublin
  rises to about 237 m. Tasso Island (at most about 21 m) is coastal swamps.
- **Smoothing** makes the regions readable instead of blocky: each region's mask is blurred (Gaussian), its
  outline is the 0.5 line of the blur, small pieces and holes are dropped, and the outline is simplified
  (0.004°).
- **Names for notes, not regions:** the Guinea Highlands, the Fouta Djallon, the Guinean mangroves, and the
  bolilands (seasonally flooded grassland) are explained in the notes. Ecoregions (RESOLVE) could be a later map.

### Mountain ranges: the rule

- **A range is rough land:** more than 300 m between the highest and lowest point within about 4 km.
- **We first tried height alone** (land above 500 m). It matched GMBA's ranges poorly (about 30% overlap), because
  the plateau is high but flat. Ruggedness finds the mountains, not the plateau.
- **Names and places come from the protected areas and GMBA.** Each range has seed points, placed by hand where the
  reserve or park that carries its name is (WDPA, looked at only: none of its data is used). The rough land that
  touches a seed point's circle is the range, as far as a wider circle round the same points (`RANGES` in
  `tools/sierra_leone_physical.py`). Land two ranges reach goes to the nearer one. The shapes are smoothed the same
  way as the regions.
- **Every range is called "Mountains" or "Hills",** the names used in Sierra Leone. None is called a "Range",
  even where GMBA uses that word.

### The nine ranges, and where their names come from

| Range | Where its name and place come from | What we found |
|---|---|---|
| Loma Mountains | Loma Mountains National Park | Sierra Leone's highest range, with Bintumani. |
| Tingi Hills | Sankan Biriwa (Tingi Hills) reserve | Sankanbiriwa is its highest peak. |
| Wara Wara Mountains | Wara Wara Hills reserve, just north of Kabala | The reserve says "Hills". The owner chose "Mountains", the other name in use, because they are the high peaks around Kabala. |
| Sula Mountains | GMBA's "Kunsulma Range" | GMBA's Kunsulma Range is broadly the Sula Mountains, the usual name. Lake Sonfon lies in them. |
| Kangari Hills | Kangari Hills reserve | |
| Kambui Hills | Kambui Hills and Extensions, and Kambui South reserves | GMBA's "Kambui Hills" outline is mostly on the Nimini Hills, so we didn't use GMBA's outline here. The rough land makes three pieces, and all three are mostly in the reserves (about 85%, 100%, and 78%), so all three are kept. |
| Nimini Hills | Nimini Hills North, Nimini South, Dodo Hills, and Gboi Hills reserves | The Gboi Hills are north of Kenema, not in the south-east. |
| Gori Hills | Gori Hills reserve | GMBA calls them the "Kongotan Range". GMBA's outline and the Gori Hills reserve overlap by about 87%, so they are the same hills. |
| Kuru Hills | Kuru Hills reserve | |

### Peaks

The peaks are circles. Each uses its official height, because the elevation data is smoothed over about 90 m and
reads lower than the summit.

| Peak | Range | Official height | Elevation data |
|---|---|---|---|
| Bintumani (Loma Mansa) | Loma Mountains | 1,945 m | 1,927 m |
| Sankanbiriwa | Tingi Hills | 1,850 m | 1,698 m |
| Picket Hill | Sierra Leone Peninsula Mountains | 888 m | 871 m |

### Colours

Each place has a land colour until it is answered (the owner's choice, 2026-12-03, after the mockups): pale sand for the
coastal swamps, pale tan for the interior plains, tan for the interior plateau, dark brown for the hills (and the
Sierra Leone Peninsula Mountains), and a darker brown for the two ranges above 1,500 m (the Loma Mountains and the
Tingi Hills). They are earth colours, each well lighter or darker than the answer colours (green, yellow, and
vermillion; 2.3:1 or more against green), so an answered place still stands out when it turns green, yellow, or
vermillion, with colour blindness too. The colours are in `index.html` (`--tone-...`, with darker
ones for the dark theme), and `tools/sierra_leone_land.py` gives each place its `tone`.

## Coast, rivers, and lakes

This map is the coast map joined with the rivers and lakes, because the rivers flow into the estuaries.

### Estuaries and bays

- **Names.** The coastal waters that were called "rivers" are the wide, salty mouths of rivers: estuaries. They
  use the official names of Sierra Leone's marine protected areas, with the capital "Estuary":
  - Sierra Leone River Estuary (was "Sierra Leone River")
  - Scarcies River Estuary (was "Scarcies estuary")
  - Sherbro River Estuary (was "Sherbro River")
  - Yawri Bay (a bay, so its name stays)
- **Shapes:**
  - **Seaward edge:** each estuary is the water behind a straight "mouth line" between two headlands:
    - Sierra Leone River Estuary: Cape Sierra Leone to Tagrin Point.
    - Scarcies River Estuary: the north shore of the Great Scarcies mouth to the southern headland, across
      Kortimaw Island.
    - Yawri Bay: Cape Shilling to Shenge Point.
    - Sherbro River Estuary: two mouths. One runs from Shenge Point to Cape St Ann. The other is the gap at the
      east end of Sherbro Island, by Turner's Peninsula.
  - **Everything else follows the real coastline** from the boundary data. Every creek joined to an estuary is part
    of it, whatever its width. Kagboro Creek, behind the Shenge Peninsula, goes with Yawri Bay.
- The Sherbro's wide outer water, between Shenge and Sherbro Island, counts as part of the estuary for now.
- The protected-area outlines were used only to check the estuaries' size. The game's shapes come from the boundary
  data.

### Turner's Peninsula

- **What the sources say.** Wikipedia's short article gives it as about 110 km long, running west along the coast, with
  Lake Mape and the Waanje behind it. It doesn't say where its east end is, and OpenStreetMap only marks its west tip.
- **How it is drawn** (the owner's choice, 2026-12-03): the land between the sea and the Kittam, the Waanje, and Lakes
  Mape and Mabesi; then, east of Lake Mabesi, a line drawn by hand to the Moa (`TURNER_EAST` in
  `tools/sierra_leone_coast.py`), so it ends at the Moa at Sulima.
- **Why it ends at the Moa.** Measured from its west tip at the Sherbro River Estuary, it is about 95 km to the east end
  of Lake Mape, about 100 km to Lake Mabesi, and about 113 km to Sulima. Only the Moa matches the 110 km.

### Lakes

| Lake | How it is drawn | What we found |
|---|---|---|
| Lake Sonfon | From the elevation data: the flat basin up to the 556 m line, smoothed, then drawn about 450 m wider on every side | Its published height is 549 m, and the basin is flat at 549 to 556 m. The 556 m line gives about 7.5 km² (6.3 km² smoothed). The usual figure is 8.2 km², and in the dry season plants cover the lake, so sources give different sizes. HydroLAKES doesn't have it. |
| Bumbuna reservoir | From the elevation data: the dam lake's water surface, filled up to the 255 m line, smoothed, then drawn about 450 m wider on every side | The elevation data shows a flat water surface at 232 m, only 12.7 km². The reservoir's stated area is 21 km², so the water was low when the data was recorded. Filling to 255 m, stopped at the dam, gives about 21 km² (19 km² smoothed). HydroLAKES doesn't have it. |
| Lake Mape | HydroLAKES | HydroLAKES has two large lakes in Pujehun District, without names. OpenStreetMap's outline of Lake Mape (7.10 to 7.18° N, 11.71 to 11.85° W) matches the western one (about 26 km²), so that is Lake Mape. |
| Lake Mabesi | HydroLAKES | The eastern one (about 15 km²). |

**Making the lakes stand out from their rivers** (the owner's choice, 2026-12-03): lakes are darker than rivers, with
a white edge (dark theme: lighter, with a dark edge). Lake Sonfon and the Bumbuna reservoir are narrow, so they are
drawn about 450 m wider on every side, and have a circle while they are small on screen, like the small islands.
Their notes say they are drawn larger.

### Rivers

- **Ten main rivers are in the game** (the owner's choice): the Great Scarcies, Little Scarcies, Rokel, Jong, Sewa,
  Waanje, Moa, and Mano, and two border rivers, the Meli and the Morro (added 2026-12-03). Every river that forms part
  of a border is in. The rest of the borders are lines over land: with Guinea, in the north and north-east, across the
  Loma Mountains and the Tingi Hills rather than along them; with Liberia, round the "Parrot's Beak" in Kailahun
  District, where the short Magowi (not in the game) forms part of it.
- **Lines:** HydroRIVERS. It has no names, so each river is named by hand (the table below). On the map each is a band
  about 1.3 km wide, a little wider for more water.
- **Other names go after a slash**, like the World map's places: one river can have different names along its
  course, or in different languages.
- **Each river is followed along its main stem to its source,** without a cut-off by size. With a size cut-off,
  the Pampana would start about 20 km south of Lake Sonfon and wouldn't touch it.
- **Rivers are cut where they reach an estuary or cross a lake,** so they leave from the lake's edge.
- **Tributaries are drawn faint and unnamed, and can't be clicked** (the owner's choice). Counting a tributary as
  part of a bigger river would teach the wrong name (the Bafi isn't the Sewa). Faint lines show where each main
  river's water comes from, and the Sewa's two headwaters, the Bagbe and the Bafi, show above where it begins. The
  faint ones: the Bagbe, the Bafi, the Mabole, the Mongo, the Teye, the Bankasoka, and the Bagru (the last
  five matched to their lines by position only).

| River | Where its names come from |
|---|---|
| Great Scarcies River/Kolenté River | Called the Kolenté in Guinea, where it rises, and the Great Scarcies in Sierra Leone. |
| Little Scarcies River/Kaba River | Also called the Kaba. |
| Rokel River/Seli River | Called the Seli in its upper course, where the Bumbuna Dam is; the estuary it flows into is the Sierra Leone River. |
| Jong River/Pampana River | Its upper course, from Lake Sonfon, is the Pampana (a groundwater report lists it as "the Jong (Pampana)"); it is also called the Taia. |
| Sewa River/Kittam River | It begins where the Bagbe and the Bafi meet (8.70° N, 11.25° W, where HydroRIVERS has a junction), and below its meeting with the Waanje it is the Kittam (the owner's choice: one river). Our line is about 248 km to the Waanje; the published length is 240 km. |
| Waanje River | One name. Lake Mape and Lake Mabesi drain into it, and the short channels from the lakes are drawn with it, so the lakes connect to it. It doesn't reach the Moa: its source, near Kenema, is about 8 km from the Moa at its closest. |
| Moa River/Makona River | Called the Makona upstream, in Guinea and along the border. |
| Mano River | One name. |
| Meli River | One name. A tributary of the Moa; the border with Guinea follows it down to the Moa (Makona). About 115 km of it is in or along Sierra Leone. |
| Morro River | Also spelled Moro. A tributary of the Mano; the border with Liberia follows it, then the Mano, to the sea (more than 145 km together). About 76 km of it is along Sierra Leone. |

What we found:

- **Lake Sonfon is the source of the Pampana/Jong.** In HydroRIVERS, the stream leaving the lake's south end is the
  main stem all the way to the sea: it is the bigger branch at every junction, and it reaches the Sherbro River
  Estuary after about 340 km. An FAO survey of African inland waters (Welcomme, 1979) also gives the Jong's
  source as a small lake at 9° 15′ N, 11° 31′ W, which is Lake Sonfon.
- **The Bumbuna reservoir is on the Seli/Rokel.** The Bumbuna Dam holds back the Seli, the upper Rokel. In
  HydroRIVERS, the river runs about 21 km down the middle of the reservoir, leaves just below the dam, and reaches
  the Sierra Leone River Estuary at its eastern end.
- **Lake Mape and Lake Mabesi** drain through short channels into the Waanje, which joins the Sewa and reaches the
  sea, as the Kittam, behind Turner's Peninsula.
