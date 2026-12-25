/* ==========================================================================
   MAP SETTINGS: North America   (hand-edited - the map SHAPES are the World map's: maps/world/shapes.js)
   --------------------------------------------------------------------------
   See maps/sierra_leone/settings.js for the settings every map has, maps/world/settings.js for those of world-type
   maps (scope, circles...), and maps/africa/settings.js for windows ("in_game", "merge", "view_pad").
   Like the Africa, Asia and Europe maps, the North America maps are WINDOWS on the World map.
   Settings that are specific to this map:
     view          [west, south, east, north]: the box the map shows (instead of fitting the regions in the game).
     cutouts       the Lesser Antilles in a box (5.85 times bigger) in the Atlantic, near the map's south-east corner,
                   on the two whole-continent maps: { id, regions: [names whose shapes are copied in, with grey
                   neighbours], area: [west, south, east, north] (what the box shows), at: [lon, lat] (its top left
                   corner), scale }. The circles of the islands in it move into the box; the real islands can
                   still be clicked. The box has no title (it would give the answer away).
     variants      the six maps of the North America package (edugame.json lists each, with "scope": 'un' or
                   'all'). The regional maps have UN countries only. The regions are SINGE's own (the owner's
                   choice, 2026-11-29):
                     North America: Canada, the United States and Mexico.
                     Central America: Belize, Guatemala, Honduras, El Salvador, Nicaragua, Costa Rica and Panama,
                       with San Andrés and Providencia (Colombia).
                     Caribbean: Greater Antilles and Lucayan Archipelago: Cuba, Jamaica, Haiti, the Dominican
                       Republic and the Bahamas.
                     Caribbean: Lesser Antilles: Antigua and Barbuda, Saint Kitts and Nevis, Dominica, Saint Lucia,
                       Saint Vincent and the Grenadines, Grenada, Barbados and Trinidad and Tobago, with Guadeloupe and
                       Martinique (France), Saba, Sint Eustatius and Bonaire (Netherlands).
                   Parts of countries that are not on the map (Guadeloupe, Martinique, Saba, Sint Eustatius, Bonaire,
                   San Andrés and Providencia) are in the game on the maps of UN countries too. There each such country
                   is one place, "France (Guadeloupe and Martinique)", with no capital or flag (worldScope in
                   js/game.js); part_groups names Bonaire, Saba, and Sint Eustatius together, the Caribbean Netherlands.
                   Self-governing territories (Puerto Rico, Aruba, the Cayman Islands...) are grey there.
                   The "all" map adds Alaska, Newfoundland, the Arctic Archipelago, Prince Edward Island, Greenland, Bermuda, Saint Pierre and
                   Miquelon, Puerto Rico, the Cayman Islands, the Turks and Caicos Islands, the U.S. and British
                   Virgin Islands, Anguilla, Montserrat, Saint Martin, Sint Maarten, Saint Barthélemy, Aruba and
                   Curaçao. Hawaii is left out (it is in Oceania).
                   (translations: maps/north_america/lang/<code>.json)
   Places in two continents (also on the South America maps): Trinidad and Tobago, Bonaire, Aruba and Curaçao (the
   Lesser Antilles off Venezuela), and San Andrés and Providencia (Colombia's islands off Nicaragua). Their notes
   say so.
   Region settings: the places' capitals, notes, and flags are in the place catalogue (maps/places/places.js), shared
   with the World map; here only what these maps change: the notes about continents, written for these maps.
   The flags are the World map's (maps/world/flags/), so the package lists each one it uses (and maps/places/*).
   ========================================================================== */

(window.GeoMapSettings = window.GeoMapSettings || []).push({
  id: 'north_america',
  name: 'North America',
  blurb: 'Find the countries of North America',
  credit: 'Boundaries and capitals: Natural Earth (public domain, naturalearthdata.com), as on the World map. Borders follow Natural Earth\'s de facto lines. Small countries and islands are marked with circles.',
  insets: false,
  infinite_scroll: false,
  part_groups: { 'Caribbean Netherlands': ['Bonaire', 'Saba', 'Sint Eustatius'] },
  view_pad: 0.04,
  marker_px: 16,
  zoom_levels: 4,
  pass_accuracy: { regions: 80, capitals: 0, flags: 0 },
  skip: true,
  modes: { practice: true, regions: true, capitals: true, flags: true },
  mode_labels: { regions: 'mode.countries' },
  group: 'practice',   // (its maps of one part each; see docs/GUIDE.md, "What finishes a set")

  variants: {
    north_america_north: {
      name: 'North America',
      blurb: 'Find the 3 countries of North America',
      orientation: 'horizontal',
      credit: 'Boundaries and capitals: Natural Earth (public domain, naturalearthdata.com), as on the World map. Borders follow Natural Earth\'s de facto lines. Small countries and islands are marked with circles. The map is cut off in the far north and west.',
      view: [-158, 14, -50, 70],
      in_game: [
        'Canada', 'Mexico', 'United States'
      ]
    },
    north_america_central: {
      name: 'Central America',
      blurb: 'Find the 7 countries of Central America, and parts of Colombia',
      orientation: 'horizontal',
      view: [-93.5, 6.5, -77, 18.6],
      in_game: [
        'Belize', 'Costa Rica', 'El Salvador', 'Guatemala', 'Honduras', 'Nicaragua', 'Panama',
        'San Andrés and Providencia'
      ]
    },
    north_america_greater_antilles: {
      name: 'Caribbean: Greater Antilles and Lucayan Archipelago',
      blurb: 'Find the 5 countries of the Greater Antilles and the Lucayan Archipelago',
      orientation: 'horizontal',
      view: [-85.5, 17, -65.1, 27.5],
      in_game: [
        'Cuba', 'Dominican Republic', 'Haiti', 'Jamaica', 'The Bahamas'
      ]
    },
    north_america_lesser_antilles: {
      name: 'Caribbean: Lesser Antilles',
      blurb: 'Find the 8 countries of the Lesser Antilles, and parts of France and the Netherlands',
      orientation: 'horizontal',
      view: [-70.5, 9.8, -59.2, 18.9],
      in_game: [
        'Antigua and Barbuda', 'Barbados', 'Bonaire', 'Dominica', 'Grenada', 'Guadeloupe', 'Martinique', 'Saba',
        'Saint Kitts and Nevis', 'Saint Lucia', 'Saint Vincent and the Grenadines', 'Sint Eustatius',
        'Trinidad and Tobago'
      ]
    },
    north_america: {
      group: 'review', required: ['regions'],
      name: 'North America: UN countries',
      blurb: 'Find the 23 countries of North America, and parts of France, the Netherlands, and Colombia',
      orientation: 'horizontal',
      credit: 'Boundaries and capitals: Natural Earth (public domain, naturalearthdata.com), as on the World map. Borders follow Natural Earth\'s de facto lines. Small countries and islands are marked with circles. The map is cut off in the far north and west, and the Lesser Antilles are shown enlarged in a box.',
      view: [-158, 6, -10, 70],
      cutouts: [
        { id: 'lesser_antilles', regions: ['Anguilla', 'Antigua and Barbuda', 'Barbados', 'Bonaire', 'British Virgin Islands', 'Dominica', 'Grenada', 'Guadeloupe', 'Guyana', 'Martinique', 'Montserrat', 'Puerto Rico', 'Saba', 'Saint Barthélemy', 'Saint Kitts and Nevis', 'Saint Lucia', 'Saint Martin', 'Saint Vincent and the Grenadines', 'Sint Eustatius', 'Sint Maarten', 'Trinidad and Tobago', 'U.S. Virgin Islands', 'Venezuela'], area: [-65.3, 9.9, -59.2, 18.9], at: [-46.1, 54.1], scale: 5.85 }
      ],
      in_game: [
        'Antigua and Barbuda', 'Barbados', 'Belize', 'Bonaire', 'Canada', 'Costa Rica', 'Cuba', 'Dominica',
        'Dominican Republic', 'El Salvador', 'Grenada', 'Guadeloupe', 'Guatemala', 'Haiti', 'Honduras', 'Jamaica',
        'Martinique', 'Mexico', 'Nicaragua', 'Panama', 'Saba', 'Saint Kitts and Nevis', 'Saint Lucia',
        'Saint Vincent and the Grenadines', 'San Andrés and Providencia', 'Sint Eustatius', 'The Bahamas',
        'Trinidad and Tobago', 'United States'
      ]
    },
    north_america_all: {
      group: 'extra',
      name: 'North America: all countries and territories',
      blurb: 'Find every country and territory of North America',
      orientation: 'horizontal',
      credit: 'Boundaries and capitals: Natural Earth (public domain, naturalearthdata.com), as on the World map. Borders follow Natural Earth\'s de facto lines. Small countries and islands are marked with circles. The map is cut off in the far north and west, and the Lesser Antilles are shown enlarged in a box.',
      view: [-158, 6, -10, 70],
      cutouts: [
        { id: 'lesser_antilles', regions: ['Anguilla', 'Antigua and Barbuda', 'Barbados', 'Bonaire', 'British Virgin Islands', 'Dominica', 'Grenada', 'Guadeloupe', 'Guyana', 'Martinique', 'Montserrat', 'Puerto Rico', 'Saba', 'Saint Barthélemy', 'Saint Kitts and Nevis', 'Saint Lucia', 'Saint Martin', 'Saint Vincent and the Grenadines', 'Sint Eustatius', 'Sint Maarten', 'Trinidad and Tobago', 'U.S. Virgin Islands', 'Venezuela'], area: [-65.3, 9.9, -59.2, 18.9], at: [-46.1, 54.1], scale: 5.85 }
      ],
      in_game: [
        'Alaska', 'Anguilla', 'Antigua and Barbuda', 'Arctic Archipelago', 'Aruba', 'Barbados', 'Belize', 'Bermuda',
        'Bonaire', 'British Virgin Islands', 'Canada', 'Cayman Islands', 'Costa Rica', 'Cuba', 'Curaçao', 'Dominica',
        'Dominican Republic', 'El Salvador', 'Greenland', 'Grenada', 'Guadeloupe', 'Guatemala', 'Haiti', 'Honduras',
        'Jamaica', 'Martinique', 'Mexico', 'Montserrat', 'Newfoundland', 'Nicaragua', 'Panama', 'Prince Edward Island',
        'Puerto Rico', 'Saba', 'Saint Barthélemy', 'Saint Kitts and Nevis', 'Saint Lucia', 'Saint Martin',
        'Saint Pierre and Miquelon', 'Saint Vincent and the Grenadines', 'San Andrés and Providencia',
        'Sint Eustatius', 'Sint Maarten', 'The Bahamas', 'Trinidad and Tobago', 'Turks and Caicos Islands',
        'U.S. Virgin Islands', 'United States'
      ]
    }
  },

  regions: {
    'Aruba': {
      info: 'A country within the Kingdom of the Netherlands, off the coast of Venezuela; it is on the South America maps too.'
    },
    'Bonaire': {
      info: 'A Dutch special municipality off the coast of Venezuela; it is on the South America maps too.'
    },
    'Curaçao': {
      info: 'A country within the Kingdom of the Netherlands, off the coast of Venezuela; it is on the South America maps too.'
    },
    'San Andrés and Providencia': {
      info: 'Islands in the Caribbean Sea, off the coast of Nicaragua: a department of Colombia. It is on the South America map of all countries and territories too.'
    },
    'Trinidad and Tobago': {
      info: 'Its islands lie just off South America, so it is on the South America maps too.'
    }
  }
});
