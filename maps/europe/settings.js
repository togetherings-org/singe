/* ==========================================================================
   MAP SETTINGS: Europe   (hand-edited - the map SHAPES are the World map's: maps/world/shapes.js)
   --------------------------------------------------------------------------
   Windows on the World map, like the Africa and Asia maps (see maps/africa/settings.js for how windows work:
   in_game, scope, view_pad, and maps/asia/settings.js for "view"). Settings that are specific to these maps:
     view          [west, south, east, north] in degrees: the box the map shows. The two whole-Europe maps show
                   25 deg W to 59 deg E and 34 deg N to 71.5 deg N: Iceland, Cyprus, the Caucasus and western
                   Kazakhstan fit; Russia and Kazakhstan are cut off at 59 deg E (near the Ural Mountains), and the
                   far north (Novaya Zemlya, Franz Josef Land) is left out. The regional maps with places far off
                   their country's mainland (Norway's Svalbard, Portugal's Azores, Spain's Canary Islands, France's
                   overseas regions, all part of their country in UN scope) have a view too.
     cutouts       boxes over the sea that show a place far off the map's edge again: Svalbard (at the top of the
                   map, off Norway's coast) and the Azores (at the map's west edge, at about their real latitude),
                   on the two whole-Europe maps and on Northern and Southern Europe. { id, regions: [names whose
                   shapes are copied in], area: [west, south, east, north] (what the box shows), at: [lon, lat] (its
                   top left corner), scale }. In UN scope the box shows Norway's or Portugal's islands, as Norway or
                   Portugal; on the "all" map, Svalbard and the Azores. The boxes have no titles (they would give the
                   answer away). The two whole-Europe maps start at 24.8 deg W, just east of the real Azores.
     variants      the eight maps of the Europe package (edugame.json lists each, with "scope": 'un' or 'all'). The
                   regional maps have UN countries only (and Vatican City), as on the Africa and Asia maps. The
                   regions are SINGE's own (the owner's choice, 2026-11-28):
                     Northern Europe: the five Nordic and three Baltic countries.
                     Western Europe: the United Kingdom, Ireland, Belgium, the Netherlands, Luxembourg and France.
                     Central Europe: Germany, Switzerland, Liechtenstein, Austria, Hungary, Czechia, Slovakia, Poland.
                     Southern Europe: Portugal, Spain, Andorra, Monaco, Italy, San Marino, Vatican City, Malta, Greece,
                       Cyprus and Türkiye.
                     Southeast Europe: the rest of the Balkans (Slovenia, Croatia, Bosnia and Herzegovina, Serbia,
                       Montenegro, Albania, North Macedonia, Bulgaria; Kosovo is grey, as on every UN map).
                     Eastern Europe: Russia, Kazakhstan, Belarus, Ukraine, Moldova, Romania, Georgia, Azerbaijan,
                       Armenia.
                   The "all" map adds Kosovo, Northern Cyprus, Transnistria, Crimea, Abkhazia, South Ossetia,
                   Nakhchivan, Kaliningrad, the Faroe and Åland Islands, Svalbard, Gibraltar, the Isle of Man,
                   Jersey, Guernsey, the Outer Hebrides, Orkney and Shetland, Gagauzia, Corsica, Sardinia, Sicily, Crete, the Balearic
                   Islands and the Azores: the World "all" map's places in Europe, except those on the Africa maps
                   (the Canary Islands, Madeira, Ceuta and Melilla).
                   (translations: maps/europe/lang/<code>.json)
   Places in two continents (also on the Asia maps): Russia, Türkiye and Kazakhstan, Georgia, Azerbaijan and Armenia,
   Cyprus and Northern Cyprus, Abkhazia, South Ossetia and Nakhchivan; Spain and Portugal have places in Africa. Their
   notes say so.
   Region settings: the places' capitals, notes, and flags are in the place catalogue (maps/places/places.js), shared
   with the World map; here only what these maps change: the notes about continents and boxes, written for these maps.
   The flags are the World map's (maps/world/flags/), so the package lists each one it uses (and maps/places/*).
   ========================================================================== */
(window.GeoMapSettings = window.GeoMapSettings || []).push({
  id: 'europe',
  name: 'Europe',
  blurb: 'Find the countries of Europe',

  credit: 'Boundaries and capitals: Natural Earth (public domain, naturalearthdata.com), as on the World map. Borders follow Natural Earth\'s de facto lines. Small countries and islands are marked with circles.',
  insets: false,
  infinite_scroll: false,
  view_pad: 0.04,
  page_width: 1600,
  fit_all_min_height: 600,
  circle_ratio: 0.007,
  marker_px: 16,
  zoom_levels: 4,
  pass_accuracy: { regions: 80, capitals: 0, flags: 0 },
  skip: true,
  nudge_zoom_levels: 2,
  modes: { practice: true, regions: true, capitals: true, flags: true },
  mode_labels: { regions: 'mode.countries' },
  group: 'practice',   // (its maps of one part each; see docs/GUIDE.md, "What finishes a set")
  merge: { 'Abkhazia': 'Georgia', 'South Ossetia': 'Georgia', 'Transnistria': 'Moldova' },
  variants: {
    europe_north: {
      name: 'Northern Europe',
      blurb: 'Find the 8 countries of Northern Europe: the Nordic and Baltic countries',
      orientation: 'horizontal',
      view: [-25, 53.5, 32.5, 71.5],
      cutouts: [
        { id: 'svalbard', regions: ['Svalbard', 'Norway'], area: [9.5, 74.2, 34, 81], at: [-1, 71.5], scale: 0.5 }
      ],
      in_game: [
        'Denmark', 'Estonia', 'Finland', 'Iceland', 'Latvia', 'Lithuania', 'Norway', 'Sweden'
      ]
    },
    europe_west: {
      name: 'Western Europe',
      blurb: 'Find the 6 countries of Western Europe',
      orientation: 'vertical',
      view: [-11, 41.2, 10, 61],
      in_game: [
        'Belgium', 'France', 'Ireland', 'Luxembourg', 'Netherlands', 'United Kingdom'
      ]
    },
    europe_central: {
      name: 'Central Europe',
      blurb: 'Find the 8 countries of Central Europe',
      orientation: 'horizontal',
      in_game: [
        'Austria', 'Czechia', 'Germany', 'Hungary', 'Liechtenstein', 'Poland', 'Slovakia', 'Switzerland'
      ]
    },
    europe_south: {
      name: 'Southern Europe',
      blurb: 'Find the 11 countries of Southern Europe',
      orientation: 'horizontal',
      view: [-20.5, 34, 45, 47.5],
      cutouts: [
        { id: 'azores', regions: ['Azores', 'Portugal'], area: [-31.6, 36.7, -24.9, 40.1], at: [-20, 42], scale: 1.25 }
      ],
      in_game: [
        'Andorra', 'Cyprus', 'Greece', 'Italy', 'Malta', 'Monaco', 'Portugal', 'San Marino', 'Spain', 'Türkiye',
        'Vatican City'
      ]
    },
    europe_southeast: {
      name: 'Southeast Europe',
      blurb: 'Find the 8 countries of Southeast Europe: the Balkans',
      orientation: 'horizontal',
      in_game: [
        'Albania', 'Bosnia and Herzegovina', 'Bulgaria', 'Croatia', 'Montenegro', 'North Macedonia', 'Serbia',
        'Slovenia'
      ]
    },
    europe_east: {
      name: 'Eastern Europe',
      blurb: 'Find the 9 countries of Eastern Europe',
      orientation: 'vertical',
      credit: 'Boundaries and capitals: Natural Earth (public domain, naturalearthdata.com), as on the World map. Borders follow Natural Earth\'s de facto lines. Small countries and islands are marked with circles. Russia and Kazakhstan are cut off at 59° E.',
      view: [19, 38, 59, 70.5],
      in_game: [
        'Armenia', 'Azerbaijan', 'Belarus', 'Georgia', 'Kazakhstan', 'Moldova', 'Romania', 'Russia', 'Ukraine'
      ]
    },
    europe: {
      group: 'review', required: ['regions'],
      name: 'Europe: UN countries',
      blurb: 'Find the 50 countries of Europe (49 UN members and Vatican City)',
      orientation: 'horizontal',
      credit: 'Boundaries and capitals: Natural Earth (public domain, naturalearthdata.com), as on the World map. Borders follow Natural Earth\'s de facto lines. Small countries and islands are marked with circles. Russia and Kazakhstan are cut off at 59° E. Svalbard and the Azores are shown in boxes.',
      view: [-24.8, 34, 59, 71.5],
      cutouts: [
        { id: 'svalbard', regions: ['Svalbard', 'Norway'], area: [9.5, 74.2, 34, 81], at: [-1, 71.5], scale: 0.5 },
        { id: 'azores', regions: ['Azores', 'Portugal'], area: [-31.6, 36.7, -24.9, 40.1], at: [-24.8, 42], scale: 1.5 }
      ],
      in_game: [
        'Albania', 'Andorra', 'Armenia', 'Austria', 'Azerbaijan', 'Belarus', 'Belgium', 'Bosnia and Herzegovina',
        'Bulgaria', 'Croatia', 'Cyprus', 'Czechia', 'Denmark', 'Estonia', 'Finland', 'France', 'Georgia', 'Germany',
        'Greece', 'Hungary', 'Iceland', 'Ireland', 'Italy', 'Kazakhstan', 'Latvia', 'Liechtenstein', 'Lithuania',
        'Luxembourg', 'Malta', 'Moldova', 'Monaco', 'Montenegro', 'Netherlands', 'North Macedonia', 'Norway',
        'Poland', 'Portugal', 'Romania', 'Russia', 'San Marino', 'Serbia', 'Slovakia', 'Slovenia', 'Spain', 'Sweden',
        'Switzerland', 'Türkiye', 'Ukraine', 'United Kingdom', 'Vatican City'
      ]
    },
    europe_all: {
      group: 'extra',
      name: 'Europe: all countries and territories',
      blurb: 'Find every country and territory of Europe',
      orientation: 'horizontal',
      credit: 'Boundaries and capitals: Natural Earth (public domain, naturalearthdata.com), as on the World map. Borders follow Natural Earth\'s de facto lines. Small countries and islands are marked with circles. Russia and Kazakhstan are cut off at 59° E. Svalbard and the Azores are shown in boxes.',
      view: [-24.8, 34, 59, 71.5],
      cutouts: [
        { id: 'svalbard', regions: ['Svalbard', 'Norway'], area: [9.5, 74.2, 34, 81], at: [-1, 71.5], scale: 0.5 },
        { id: 'azores', regions: ['Azores', 'Portugal'], area: [-31.6, 36.7, -24.9, 40.1], at: [-24.8, 42], scale: 1.5 }
      ],
      in_game: [
        'Abkhazia', 'Åland Islands', 'Albania', 'Andorra', 'Armenia', 'Austria', 'Azerbaijan', 'Azores',
        'Balearic Islands', 'Belarus', 'Belgium', 'Bosnia and Herzegovina', 'Bulgaria', 'Corsica', 'Crete', 'Crimea',
        'Croatia', 'Cyprus', 'Czechia', 'Denmark', 'Estonia', 'Faroe Islands', 'Finland', 'France', 'Gagauzia',
        'Georgia', 'Germany', 'Gibraltar', 'Greece', 'Guernsey', 'Hungary', 'Iceland', 'Ireland', 'Isle of Man',
        'Italy', 'Jersey', 'Kaliningrad', 'Kazakhstan', 'Kosovo', 'Latvia', 'Liechtenstein', 'Lithuania', 'Luxembourg',
        'Malta', 'Moldova', 'Monaco', 'Montenegro', 'Nakhchivan', 'Netherlands', 'North Macedonia', 'Northern Cyprus',
        'Norway', 'Orkney Islands', 'Outer Hebrides', 'Poland', 'Portugal', 'Romania', 'Russia', 'San Marino',
        'Sardinia', 'Serbia', 'Shetland Islands', 'Sicily', 'Slovakia', 'Slovenia', 'South Ossetia', 'Spain',
        'Svalbard', 'Sweden', 'Switzerland', 'Transnistria', 'Türkiye', 'Ukraine', 'United Kingdom', 'Vatican City'
      ]
    }
  },

  regions: {
    'Abkhazia': {
      info: 'On the Black Sea coast, part of Georgia. It broke away after a war in 1992-1993 and governs itself with Russia\'s support. Russia and a few other countries have recognised it as independent since 2008; most countries count it as part of Georgia. Like Georgia, it is usually counted in Asia, and often in Europe too.'
    },
    'Azerbaijan': {
      info: 'Nakhchivan is a separate place on the maps of all countries and territories. Azerbaijan is between Europe and Asia. Most of it lies south of the main ridge of the Caucasus mountains, which is often taken as the line between them, so it is usually counted in Asia; a little of the north lies beyond it. It is a member of the Council of Europe and is often counted in Europe too.'
    },
    'Azores': {
      info: 'Islands far out in the Atlantic, an autonomous region of Portugal. They are shown in a box, moved east from their real place.'
    },
    'Cyprus': {
      capital: { nudge: [34.97, 33.37] }
    },
    'Georgia': {
      info: 'Georgia is between Europe and Asia. Most of it lies south of the main ridge of the Caucasus mountains, which is often taken as the line between them, so it is usually counted in Asia; a little lies north of it. It is a member of the Council of Europe and is often counted in Europe too. On the maps of UN countries, Abkhazia and South Ossetia are part of Georgia; on the maps of all countries and territories they are separate places.'
    },
    'Italy': {
      capital: { with: '' }
    },
    'Kazakhstan': {
      info: 'Astana has been the capital since 1997 (before that it was Almaty); it was called Nur-Sultan from 2019 to 2022. Kazakhstan is in both Asia and Europe: a small part, west of the Ural River, is counted as Europe. This map is cut off at 59° E.'
    },
    'Nakhchivan': {
      info: 'An exclave of Azerbaijan: an autonomous republic, cut off from the rest of the country by Armenia. It has no official flag of its own. Like Azerbaijan, it is usually counted in Asia, and often in Europe too.'
    },
    'Northern Cyprus': {
      capital: { nudge: [35.3, 33.55] },
      info: 'The north of the island of Cyprus, which declared itself independent in 1983. Only Türkiye recognises it, and Cyprus claims it. The island of Cyprus is in Asia, south of Türkiye, but it is usually counted in Europe too.'
    },
    'Norway': {
      info: 'Svalbard is a separate place on the maps of all countries and territories. Svalbard, far to the north, is shown in a box on these maps.'
    },
    'Portugal': {
      info: 'The Azores and Madeira are separate places on the maps of all countries and territories. Madeira, off the coast of Africa, is usually counted in Africa (it is on the Africa maps). The Azores, far out in the Atlantic, are shown in a box on these maps.'
    },
    'Russia': {
      info: 'Kaliningrad, and Sakhalin and the Kuril Islands, are separate places on the maps of all countries and territories. Russia is in both Europe and Asia. Most Russians live in its European part, west of the Ural Mountains, where Moscow is; its Asian part, Siberia, is about three-quarters of its land. This map is cut off at 59° E, near the Urals.'
    },
    'South Ossetia': {
      info: 'In the Caucasus mountains, part of Georgia. It broke away in 1991-1992 and governs itself with Russia\'s support. Russia and a few other countries have recognised it as independent since 2008; most countries count it as part of Georgia. Like Georgia, it is usually counted in Asia, and often in Europe too.'
    },
    'Spain': {
      info: 'The Balearic Islands, the Canary Islands, Ceuta, and Melilla are separate places on the maps of all countries and territories. Spain is mostly in Europe; the Canary Islands, Ceuta, and Melilla are in Africa (they are on the Africa maps).'
    },
    'Svalbard': {
      info: 'Arctic islands, part of Norway. They are shown in a box, moved south from their real place far north of Norway.'
    },
    'Türkiye': {
      info: 'Formerly called Turkey in English: the country asked to be called Türkiye in 2022. Türkiye is in both Asia and Europe. Most of it is Anatolia, in Asia; the small part west of the Bosporus, with part of Istanbul, is in Europe.'
    }
  }
});
