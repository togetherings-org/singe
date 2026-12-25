/* ==========================================================================
   MAP SETTINGS: South America   (hand-edited - the map SHAPES are the World map's: maps/world/shapes.js)
   --------------------------------------------------------------------------
   See maps/sierra_leone/settings.js for the settings every map has, maps/world/settings.js for those of world-type
   maps (scope, circles, nudges...), maps/africa/settings.js for windows ("in_game", "view_pad") and
   maps/north_america/settings.js for "view", "cutouts" and stand-ins.
   Settings that are specific to this map:
     cutouts       the Galápagos Islands in a box west of Ecuador, at about their real latitude (on Amazonia and the
                   two whole-continent maps). In UN scope the box shows Ecuador's islands, as Ecuador.
     variants      the five maps of the South America package (edugame.json lists each, with "scope": 'un' or
                   'all'). The regional maps have UN countries only. The regions are SINGE's own (the owner's
                   choice, 2026-11-29):
                     Coastal Caribbean: Colombia, Venezuela, Guyana, Suriname and Trinidad and Tobago, with French
                       Guiana (France) and Bonaire (Netherlands).
                     Amazonia: Peru, Ecuador, Brazil and Bolivia.
                     Southern Cone: Paraguay, Uruguay, Argentina and Chile.
                   French Guiana and Bonaire are "stand-ins" on the maps of UN countries (see the North America
                   settings): named with their country, with no capital or flag.
                   The "all" map adds Aruba, Curaçao, the Falkland Islands, the Galápagos Islands, Tierra del Fuego
                   (one place: Argentina's and Chile's parts together) and San Andrés and Providencia. Easter Island
                   is left out (it is in Oceania).
                   (translations: maps/south_america/lang/<code>.json)
   Places in two continents (also on the North America maps): Trinidad and Tobago, Bonaire, Aruba and Curaçao, and San
   Andrés and Providencia. Their notes say so.
   claimed_by: the Falkland Islands are claimed by the United Kingdom and Argentina (see maps/world/settings.js).
   Region settings: the places' capitals, notes, and flags are in the place catalogue (maps/places/places.js), shared
   with the World map; here only what these maps change: the notes about continents, written for these maps.
   The flags are the World map's (maps/world/flags/), so the package lists each one it uses (and maps/places/*).
   ========================================================================== */

(window.GeoMapSettings = window.GeoMapSettings || []).push({
  id: 'south_america',
  name: 'South America',
  blurb: 'Find the countries of South America',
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

  variants: {
    south_america_coastal: {
      name: 'Coastal Caribbean',
      blurb: 'Find the 5 countries of the Caribbean coast of South America, and 2 places that belong to France and the Netherlands',
      orientation: 'horizontal',
      view: [-80, -4.5, -51, 13.5],
      in_game: [
        'Bonaire', 'Colombia', 'French Guiana', 'Guyana', 'Suriname', 'Trinidad and Tobago', 'Venezuela'
      ]
    },
    south_america_amazonia: {
      name: 'Amazonia',
      blurb: 'Find the 4 countries of Amazonia',
      orientation: 'horizontal',
      credit: 'Boundaries and capitals: Natural Earth (public domain, naturalearthdata.com), as on the World map. Borders follow Natural Earth\'s de facto lines. Small countries and islands are marked with circles. The Galápagos Islands are shown in a box.',
      view: [-86, -34.5, -34, 5.8],
      cutouts: [
        { id: 'galapagos', regions: ['Galápagos Islands', 'Ecuador'], area: [-92.2, -1.6, -89, 1.8], at: [-85.8, 1.8], scale: 1 }
      ],
      in_game: [
        'Bolivia', 'Brazil', 'Ecuador', 'Peru'
      ]
    },
    south_america_southern_cone: {
      name: 'Southern Cone',
      blurb: 'Find the 4 countries of the Southern Cone',
      orientation: 'vertical',
      view: [-81.5, -56.5, -52.5, -17],
      in_game: [
        'Argentina', 'Chile', 'Paraguay', 'Uruguay'
      ]
    },
    south_america: {
      group: 'review', required: ['regions'],
      name: 'South America: UN countries',
      blurb: 'Find the 13 countries of South America, and 2 places that belong to France and the Netherlands',
      orientation: 'vertical',
      credit: 'Boundaries and capitals: Natural Earth (public domain, naturalearthdata.com), as on the World map. Borders follow Natural Earth\'s de facto lines. Small countries and islands are marked with circles. The Galápagos Islands are shown in a box.',
      view: [-86, -56.5, -34, 13.5],
      cutouts: [
        { id: 'galapagos', regions: ['Galápagos Islands', 'Ecuador'], area: [-92.2, -1.6, -89, 1.8], at: [-85.8, 1.8], scale: 1 }
      ],
      in_game: [
        'Argentina', 'Bolivia', 'Bonaire', 'Brazil', 'Chile', 'Colombia', 'Ecuador', 'French Guiana', 'Guyana',
        'Paraguay', 'Peru', 'Suriname', 'Trinidad and Tobago', 'Uruguay', 'Venezuela'
      ]
    },
    south_america_all: {
      group: 'extra',
      name: 'South America: all countries and territories',
      blurb: 'Find every country and territory of South America',
      orientation: 'vertical',
      credit: 'Boundaries and capitals: Natural Earth (public domain, naturalearthdata.com), as on the World map. Borders follow Natural Earth\'s de facto lines. Small countries and islands are marked with circles. The Galápagos Islands are shown in a box.',
      view: [-86, -56.5, -34, 13.5],
      cutouts: [
        { id: 'galapagos', regions: ['Galápagos Islands', 'Ecuador'], area: [-92.2, -1.6, -89, 1.8], at: [-85.8, 1.8], scale: 1 }
      ],
      in_game: [
        'Argentina', 'Aruba', 'Bolivia', 'Bonaire', 'Brazil', 'Chile', 'Colombia', 'Curaçao', 'Ecuador',
        'Falkland Islands', 'French Guiana', 'Galápagos Islands', 'Guyana', 'Paraguay', 'Peru',
        'San Andrés and Providencia', 'Suriname', 'Tierra del Fuego', 'Trinidad and Tobago', 'Uruguay', 'Venezuela'
      ]
    }
  },

  regions: {
    'Aruba': {
      info: 'A country within the Kingdom of the Netherlands, off the coast of Venezuela, one of the Lesser Antilles; it is on the North America maps too.'
    },
    'Bonaire': {
      info: 'A Dutch special municipality off the coast of Venezuela, one of the Lesser Antilles; it is on the North America maps too.'
    },
    'Chile': {
      info: 'Easter Island/Rapa Nui and its part of Tierra del Fuego (together with Argentina\'s) are separate places on the maps of all countries and territories.'
    },
    'Curaçao': {
      info: 'A country within the Kingdom of the Netherlands, off the coast of Venezuela, one of the Lesser Antilles; it is on the North America maps too.'
    },
    'Ecuador': {
      info: 'The Galápagos Islands are a separate place on the maps of all countries and territories. The Galápagos Islands, far out in the Pacific, are shown in a box on these maps.'
    },
    'Galápagos Islands': {
      info: 'Islands far out in the Pacific, a province of Ecuador. They are shown in a box, moved east from their real place.'
    },
    'San Andrés and Providencia': {
      info: 'Islands in the Caribbean Sea, off the coast of Nicaragua: a department of Colombia. Geographically in Central America, off Nicaragua, they are on the North America maps too.'
    },
    'Trinidad and Tobago': {
      info: 'It is one of the Lesser Antilles, so it is on the North America maps too.'
    }
  }
});
