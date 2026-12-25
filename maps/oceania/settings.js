/* ==========================================================================
   MAP SETTINGS: Oceania   (hand-edited - the map SHAPES are the World map's: maps/world/shapes.js)
   --------------------------------------------------------------------------
   See maps/sierra_leone/settings.js for the settings every map has, maps/world/settings.js for those of world-type
   maps (scope, circles, nudges...), maps/africa/settings.js for windows ("in_game", "view_pad") and
   maps/north_america/settings.js for "view", "cutouts" and stand-ins.
   Settings that are specific to this map:
     view          the Oceania maps cross the 180th meridian: east of it is written as 180 + the degrees past it
                   (236 = 124 deg W). The game then draws the second copy of the world, as on the World map.
     chains        true: a dashed outline round each island group (worked out by tools/world.py, like the World
                   map's Pacific box); a click anywhere inside a place's outline counts as a click on that place.
     cutouts       Easter Island/Rapa Nui in a box at the east edge of Polynesia and the whole-Oceania maps, at
                   about its real latitude (at: [232.85, -26.75] is 127.15 deg W).
     variants      the five maps of the Oceania package (edugame.json lists each, with "scope": 'un' or 'all'). The
                   regions are SINGE's own (the owner's choice, 2026-11-29):
                     Australia and Melanesia: Australia, Papua New Guinea, the Solomon Islands, Vanuatu and Fiji,
                       with Indonesia and Timor-Leste (in both Asia and Oceania).
                     Micronesia: Palau, Micronesia, the Marshall Islands, Nauru and Kiribati, with the Ogasawara/Bonin
                       Islands (Japan).
                     Polynesia: New Zealand, Samoa, Tonga and Tuvalu, with Hawaii (United States) and Easter
                       Island/Rapa Nui (Chile): the Polynesian Triangle.
                   Hawaii, Easter Island/Rapa Nui and the Ogasawara/Bonin Islands are "stand-ins" on the maps of UN
                   countries: named with their country, with no capital or flag. The "all" map adds Tasmania, Norfolk
                   Island, New Caledonia, Guam, the Northern Mariana Islands, American Samoa, French Polynesia, Wallis
                   and Futuna, the Pitcairn Islands, the Cook Islands, Niue, Tokelau, and Bougainville (Papua New Guinea's
                   autonomous region). Christmas Island and the Cocos
                   (Keeling) Islands are on the Asia maps only.
                   (translations: maps/oceania/lang/<code>.json)
   Places in two continents (also on the Asia maps): Indonesia, Timor-Leste and the Ogasawara/Bonin Islands. Their notes
   say so; New Zealand's says why it is in Polynesia.
   Region settings: the places' capitals, notes, and flags are in the place catalogue (maps/places/places.js), shared
   with the World map; here only what these maps change: the notes about continents, written for these maps.
   The flags are the World map's (maps/world/flags/), so the package lists each one it uses (and maps/places/*).
   ========================================================================== */

(window.GeoMapSettings = window.GeoMapSettings || []).push({
  id: 'oceania',
  name: 'Oceania',
  blurb: 'Find the countries of Oceania',
  credit: 'Boundaries and capitals: Natural Earth (public domain, naturalearthdata.com), as on the World map. Borders follow Natural Earth\'s de facto lines. Small countries and islands are marked with circles, and a dashed outline goes round each group of islands: a click anywhere inside it counts.',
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
  chains: true,

  variants: {
    oceania_melanesia: {
      name: 'Australia and Melanesia',
      blurb: 'Find the 7 countries of Australia and Melanesia, with Indonesia and Timor-Leste',
      orientation: 'horizontal',
      view: [112, -44.5, 182.5, 3.5],
      in_game: [
        'Australia', 'Fiji', 'Indonesia', 'Papua New Guinea', 'Solomon Islands', 'Timor-Leste', 'Vanuatu'
      ]
    },
    oceania_micronesia: {
      name: 'Micronesia',
      blurb: 'Find the 5 countries of Micronesia, and 1 place that belongs to Japan',
      orientation: 'horizontal',
      view: [128, -12.5, 211, 29],
      in_game: [
        'Kiribati', 'Marshall Islands', 'Micronesia', 'Nauru', 'Ogasawara/Bonin Islands', 'Palau'
      ]
    },
    oceania_polynesia: {
      name: 'Polynesia',
      blurb: 'Find the 4 countries of Polynesia, and 2 places that belong to the United States and Chile',
      orientation: 'vertical',
      credit: 'Boundaries and capitals: Natural Earth (public domain, naturalearthdata.com), as on the World map. Borders follow Natural Earth\'s de facto lines. Small countries and islands are marked with circles, and a dashed outline goes round each group of islands: a click anywhere inside it counts. The map crosses the 180th meridian; Easter Island/Rapa Nui is shown in a box at its east edge.',
      view: [165, -48.5, 236, 29],
      cutouts: [
        { id: 'easter_island', regions: ['Easter Island/Rapa Nui', 'Chile'], area: [-109.5, -27.25, -109.15, -27.0], at: [232.85, -26.75], scale: 9 }
      ],
      in_game: [
        'Easter Island/Rapa Nui', 'Hawaii', 'New Zealand', 'Samoa', 'Tonga', 'Tuvalu'
      ]
    },
    oceania: {
      group: 'review', required: ['regions'],
      name: 'Oceania: UN countries',
      blurb: 'Find the 16 countries of Oceania (with Indonesia and Timor-Leste), and 3 places that belong to the United States, Chile, and Japan',
      orientation: 'horizontal',
      credit: 'Boundaries and capitals: Natural Earth (public domain, naturalearthdata.com), as on the World map. Borders follow Natural Earth\'s de facto lines. Small countries and islands are marked with circles, and a dashed outline goes round each group of islands: a click anywhere inside it counts. The map crosses the 180th meridian; Easter Island/Rapa Nui is shown in a box at its east edge.',
      view: [112, -48.5, 236, 30],
      cutouts: [
        { id: 'easter_island', regions: ['Easter Island/Rapa Nui', 'Chile'], area: [-109.5, -27.25, -109.15, -27.0], at: [232.85, -26.75], scale: 9 }
      ],
      in_game: [
        'Australia', 'Easter Island/Rapa Nui', 'Fiji', 'Hawaii', 'Indonesia', 'Kiribati', 'Marshall Islands',
        'Micronesia', 'Nauru', 'New Zealand', 'Ogasawara/Bonin Islands', 'Palau', 'Papua New Guinea', 'Samoa',
        'Solomon Islands', 'Timor-Leste', 'Tonga', 'Tuvalu', 'Vanuatu'
      ]
    },
    oceania_all: {
      group: 'extra',
      name: 'Oceania: all countries and territories',
      blurb: 'Find every country and territory of Oceania',
      orientation: 'horizontal',
      credit: 'Boundaries and capitals: Natural Earth (public domain, naturalearthdata.com), as on the World map. Borders follow Natural Earth\'s de facto lines. Small countries and islands are marked with circles, and a dashed outline goes round each group of islands: a click anywhere inside it counts. The map crosses the 180th meridian; Easter Island/Rapa Nui is shown in a box at its east edge.',
      view: [112, -48.5, 236, 30],
      cutouts: [
        { id: 'easter_island', regions: ['Easter Island/Rapa Nui', 'Chile'], area: [-109.5, -27.25, -109.15, -27.0], at: [232.85, -26.75], scale: 9 }
      ],
      in_game: [
        'American Samoa', 'Australia', 'Bougainville', 'Cook Islands', 'Easter Island/Rapa Nui', 'Fiji',
        'French Polynesia', 'Guam', 'Hawaii', 'Indonesia', 'Kiribati', 'Marshall Islands', 'Micronesia', 'Nauru',
        'New Caledonia', 'New Zealand', 'Niue', 'Norfolk Island', 'Northern Mariana Islands',
        'Ogasawara/Bonin Islands', 'Palau', 'Papua New Guinea', 'Pitcairn Islands', 'Samoa', 'Solomon Islands',
        'Tasmania', 'Timor-Leste', 'Tokelau', 'Tonga', 'Tuvalu', 'Vanuatu', 'Wallis and Futuna'
      ]
    }
  },

  regions: {
    'Hawaii': {
      info: 'A state of the United States. Geographically in Polynesia, at the northern corner of the Polynesian Triangle.'
    },
    'Indonesia': {
      info: 'Jakarta is the capital. A new capital, Nusantara, is being built on Borneo; the move is planned but hasn\'t happened yet. Indonesia is in both Asia and Oceania: most of it is in Asia, but Western New Guinea (its Papua provinces), on the island of New Guinea, is usually counted in Oceania. These maps are cut off west of Bali.'
    },
    'Kiribati': {
      info: 'Formerly the Gilbert Islands (until 1979). Its islands are spread over about 4,000 km of ocean, on both sides of 180°: the Gilbert Islands (with Tarawa), the Phoenix Islands, and the Line Islands.'
    },
    'New Zealand': {
      info: 'The Cook Islands, Niue, and Tokelau are separate places on the maps of all countries and territories. Usually counted with Australia, as Australasia; on these maps it is in Polynesia, at the south-west corner of the Polynesian Triangle (Hawaii, New Zealand, and Easter Island): the Māori are a Polynesian people.'
    },
    'Samoa': {
      capital: { nudge: [-13.336, -173.069] }
    },
    'Timor-Leste': {
      info: 'Also known as East Timor. Timor-Leste is usually counted in Asia (it is a member of ASEAN), but it lies close to Australia and is sometimes counted in Oceania.'
    }
  }
});
