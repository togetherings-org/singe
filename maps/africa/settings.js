/* ==========================================================================
   MAP SETTINGS: Africa   (hand-edited - the map SHAPES are the World map's: maps/world/shapes.js)
   --------------------------------------------------------------------------
   See maps/sierra_leone/settings.js for the settings every map has, and maps/world/settings.js for those of
   world-type maps (scope, circles, nudges...). The Africa maps are WINDOWS on the World map: they draw its shapes
   (borders, circles of small places, lakes, disputed areas) but show only part of the world, and only the regions
   named in "in_game" are asked about. Every other region is drawn grey.
   Settings that are specific to this map:
     insets        false: no boxes under the map (the World map's Caribbean and Pacific Islands)
     merge         in 'un' scope, more parts put into a country, with no border between them (Somaliland into
                   Somalia), as Alaska is put into the United States. In 'all' scope they are places of their own.
     view_pad      room around the regions in the game, as a share of their box's longer side (0.04 = 4%): the map
                   opens on that box and can't be zoomed out or dragged beyond it
     variants      the seven maps of the Africa package (edugame.json lists each with its id, and "scope": 'un' for
                   UN countries only, 'all' for every country and territory). Each has its name, blurb, orientation
                   and "in_game": the regions asked about, by their names in the shapes file. The regions are the
                   African Union's; North Africa leaves out Western Sahara (the Sahrawi Arab Democratic Republic),
                   which is not a UN member. Parts of countries that are not on these maps are in the game on the
                   maps of UN countries too (the Canary Islands, Madeira, Ceuta, Melilla, Réunion, Mayotte): there
                   they are named with their country, "Canary Islands (Spain)", and have no capital or flag (see
                   worldScope in js/game.js). (translations: maps/africa/lang/<code>.json)
   Region settings: the places' capitals, notes, and flags are in the place catalogue (maps/places/places.js), shared
   with the World map; here only what these maps change (a note about how they show a place). Ceuta and Melilla are
   cities, so they have no capital of their own. The flags are the World map's (maps/world/flags/), so the package
   lists each one it uses.
   The package's entries in edugame.json say which shapes to draw ("shapes": "world"), and the package lists
   maps/world/shapes.js, maps/places/*, and the flags it uses, since they are in other folders.
   ========================================================================== */
(window.GeoMapSettings = window.GeoMapSettings || []).push({
  id: 'africa',
  name: 'Africa',
  blurb: 'Find the countries of Africa',
  credit: 'Boundaries and capitals: Natural Earth (public domain, naturalearthdata.com), as on the World map. Borders follow Natural Earth\'s de facto lines. Regions: the African Union\'s. Small countries and islands are marked with circles.',
  insets: false,
  infinite_scroll: false,
  merge: { 'Somaliland': 'Somalia' },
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
    africa_north: {
      name: 'North Africa',
      blurb: 'Find the 6 countries of North Africa, and 4 places that belong to Spain and Portugal',
      orientation: 'horizontal',
      in_game: [
        'Algeria', 'Canary Islands', 'Ceuta', 'Egypt', 'Libya', 'Madeira', 'Mauritania', 'Melilla', 'Morocco', 'Tunisia'
      ]
    },
    africa_west: {
      name: 'West Africa',
      blurb: 'Find the 15 countries of West Africa',
      orientation: 'horizontal',
      in_game: [
        'Benin', 'Burkina Faso', 'Cabo Verde', 'Côte d\'Ivoire', 'Ghana', 'Guinea', 'Guinea-Bissau', 'Liberia', 'Mali',
        'Niger', 'Nigeria', 'Senegal', 'Sierra Leone', 'The Gambia', 'Togo'
      ]
    },
    africa_central: {
      name: 'Central Africa',
      blurb: 'Find the 9 countries of Central Africa',
      orientation: 'vertical',
      in_game: [
        'Burundi', 'Cameroon', 'Central African Republic', 'Chad', 'Democratic Republic of the Congo',
        'Equatorial Guinea', 'Gabon', 'Republic of the Congo', 'São Tomé and Príncipe'
      ]
    },
    africa_east: {
      name: 'East Africa',
      blurb: 'Find the 14 countries of East Africa, and 2 places that belong to France',
      orientation: 'vertical',
      in_game: [
        'Comoros', 'Djibouti', 'Eritrea', 'Ethiopia', 'Kenya', 'Madagascar', 'Mauritius', 'Mayotte', 'Rwanda',
        'Réunion', 'Seychelles', 'Somalia', 'South Sudan', 'Sudan', 'Tanzania', 'Uganda'
      ]
    },
    africa_southern: {
      name: 'Southern Africa',
      blurb: 'Find the 10 countries of Southern Africa',
      orientation: 'vertical',
      in_game: [
        'Angola', 'Botswana', 'Eswatini', 'Lesotho', 'Malawi', 'Mozambique', 'Namibia', 'South Africa', 'Zambia',
        'Zimbabwe'
      ]
    },
    africa: {
      group: 'review', required: ['regions'],
      name: 'Africa: UN countries',
      blurb: 'Find the 54 countries of Africa, and 6 places that belong to Spain, Portugal, and France',
      orientation: 'vertical',
      in_game: [
        'Algeria', 'Angola', 'Benin', 'Botswana', 'Burkina Faso', 'Burundi', 'Cabo Verde', 'Cameroon',
        'Canary Islands', 'Central African Republic', 'Ceuta', 'Chad', 'Comoros', 'Côte d\'Ivoire',
        'Democratic Republic of the Congo', 'Djibouti', 'Egypt', 'Equatorial Guinea', 'Eritrea', 'Eswatini',
        'Ethiopia', 'Gabon', 'Ghana', 'Guinea', 'Guinea-Bissau', 'Kenya', 'Lesotho', 'Liberia', 'Libya',
        'Madagascar', 'Madeira', 'Malawi', 'Mali', 'Mauritania', 'Mauritius', 'Mayotte', 'Melilla', 'Morocco',
        'Mozambique', 'Namibia', 'Niger', 'Nigeria', 'Republic of the Congo', 'Rwanda', 'Réunion', 'Senegal',
        'Seychelles', 'Sierra Leone', 'Somalia', 'South Africa', 'South Sudan', 'Sudan', 'São Tomé and Príncipe',
        'Tanzania', 'The Gambia', 'Togo', 'Tunisia', 'Uganda', 'Zambia', 'Zimbabwe'
      ]
    },
    africa_all: {
      group: 'extra',
      name: 'Africa: all countries and territories',
      blurb: 'Find every country and territory of Africa',
      orientation: 'vertical',
      in_game: [
        'Algeria', 'Angola', 'Benin', 'Botswana', 'Burkina Faso', 'Burundi', 'Cabinda', 'Cabo Verde', 'Cameroon',
        'Canary Islands', 'Central African Republic', 'Ceuta', 'Chad', 'Comoros', 'Côte d\'Ivoire',
        'Democratic Republic of the Congo', 'Djibouti', 'Egypt', 'Equatorial Guinea', 'Eritrea', 'Eswatini',
        'Ethiopia', 'Gabon', 'Ghana', 'Guinea', 'Guinea-Bissau', 'Kenya', 'Lesotho', 'Liberia', 'Libya', 'Madagascar',
        'Madeira', 'Malawi', 'Mali', 'Mauritania', 'Mauritius', 'Mayotte', 'Melilla', 'Morocco', 'Mozambique',
        'Namibia', 'Niger', 'Nigeria', 'Republic of the Congo', 'Réunion', 'Rwanda', 'Saint Helena', 'Senegal',
        'Seychelles', 'Sierra Leone', 'Somalia', 'Somaliland', 'South Africa', 'South Sudan', 'Sudan',
        'São Tomé and Príncipe', 'Tanzania', 'The Gambia', 'Togo', 'Tristan da Cunha', 'Tunisia', 'Uganda',
        'Western Sahara', 'Zambia', 'Zanzibar', 'Zimbabwe'
      ]
    }
  },

  regions: {
    'Democratic Republic of the Congo': {
      capital: { nudge: [-4.571, 15.49] }
    },
    'Republic of the Congo': {
      capital: { nudge: [-4.014, 15.115] }
    },
    'Somaliland': {
      info: 'Declared itself independent of Somalia in 1991 and governs itself. Israel recognised it in December 2025, the first country to do so; most countries count it as part of Somalia. On the maps of UN countries it is part of Somalia.'
    }
  }
});
