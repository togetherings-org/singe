/* ==========================================================================
   MAP SETTINGS: Asia   (hand-edited - the map SHAPES are the World map's: maps/world/shapes.js)
   --------------------------------------------------------------------------
   Windows on the World map, like the Africa maps (see maps/africa/settings.js for how windows work: in_game, scope,
   insets, view_pad). Settings that are specific to these maps:
     view          [west, south, east, north] in degrees: the box the map shows, set by hand instead of the box around
                   the places in the game. The two whole-Asia maps use it to cut Russia off at 62 deg N and 150 deg E
                   (northern Siberia, Kamchatka and Chukotka would otherwise fill most of the map: the World map's
                   projection stretches land more the further north it is), and North and Central Asia at 62 deg N and
                   92 deg E, a little past Kazakhstan (some of Mongolia shows), so Russia doesn't fill it. The whole-Asia maps
                   reach 13.5 deg S for Christmas Island and the Cocos (Keeling) Islands, and 26 deg E for Russia's and
                   Türkiye's western borders (so most of Egypt shows too).
     variants      the seven maps of the Asia package (edugame.json lists each, with "scope": 'un' or 'all'). The
                   regional maps have UN countries only (and Palestine), as on the Africa maps:
                     North and Central Asia: the countries of ESCAP's North and Central Asia (the UN Economic and Social
                       Commission for Asia and the Pacific): Russia, the Caucasus and the five Central Asian countries,
                       which share their recent Soviet history.
                     East Asia: UN M49's Eastern Asia (China, Japan, Mongolia and the two Koreas).
                     Southeast Asia: ASEAN's 11 members (Timor-Leste joined in October 2025), the same as M49's.
                     South Asia: SAARC's 8 members (Afghanistan in, Iran not).
                     West Asia (the Middle East): M49's Western Asia without the Caucasus, plus Iran and Egypt.
                   (translations: maps/asia/lang/<code>.json)
   Places in two continents: Russia, Türkiye and Kazakhstan (Asia and Europe), Georgia, Azerbaijan and Armenia (between
   them: in Asia by the main ridge of the Caucasus, often counted in Europe), Cyprus and Northern Cyprus (in Asia, often
   counted in Europe), Egypt (Africa and Asia: Sinai) and Indonesia (Asia and Oceania: Western New Guinea). Each is on
   these maps and its note says so. They can be on the Europe, Africa or Oceania maps too. Christmas Island and the
   Cocos (Keeling) Islands (Australian, but on the Asian side of the Wallace Line) are on the Asia "all" map, and so are
   the Golan Heights, the Andaman and Nicobar Islands and the Ogasawara/Bonin Islands (Japan's: also on the Oceania
   maps, as is Timor-Leste). The "all" map also has Kashmir (one place: India's, Pakistan's, and China's parts), the
   autonomous regions (the Kurdistan Region, Karakalpakstan, Bangsamoro), Sakhalin and the Kuril Islands, and the
   islands Hainan, Jeju, Lakshadweep, and the Socotra Archipelago (docs/PLACES.md has the rules).
   Region settings: the places' capitals, notes, and flags are in the place catalogue (maps/places/places.js), shared
   with the World map; here only what these maps change: the notes about continents, written for these maps.
   The flags are the World map's (maps/world/flags/), so the package lists each one it uses (and maps/places/*).
   ========================================================================== */
(window.GeoMapSettings = window.GeoMapSettings || []).push({
  id: 'asia',
  name: 'Asia',
  blurb: 'Find the countries of Asia',
  credit: 'Boundaries and capitals: Natural Earth (public domain, naturalearthdata.com), as on the World map. Borders follow Natural Earth\'s de facto lines. Regions: ESCAP\'s North and Central Asia, ASEAN, SAARC, and the UN\'s M49. Small countries and islands are marked with circles.',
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
    asia_north_central: {
      name: 'North and Central Asia',
      blurb: 'Find the 9 countries of North and Central Asia',
      orientation: 'horizontal',
      credit: 'Boundaries and capitals: Natural Earth (public domain, naturalearthdata.com), as on the World map. Borders follow Natural Earth\'s de facto lines. Regions: ESCAP\'s North and Central Asia, ASEAN, SAARC, and the UN\'s M49. Small countries and islands are marked with circles. Russia is cut off in the north and east.',
      view: [26, 30, 92, 62],
      in_game: [
        'Armenia', 'Azerbaijan', 'Georgia', 'Kazakhstan', 'Kyrgyzstan', 'Russia', 'Tajikistan', 'Turkmenistan',
        'Uzbekistan'
      ]
    },
    asia_east: {
      name: 'East Asia',
      blurb: 'Find the 5 countries of East Asia',
      orientation: 'horizontal',
      in_game: [
        'China', 'Japan', 'Mongolia', 'North Korea', 'South Korea'
      ]
    },
    asia_southeast: {
      name: 'Southeast Asia',
      blurb: 'Find the 11 countries of Southeast Asia',
      orientation: 'horizontal',
      in_game: [
        'Brunei', 'Cambodia', 'Indonesia', 'Laos', 'Malaysia', 'Myanmar', 'Philippines', 'Singapore', 'Thailand',
        'Timor-Leste', 'Vietnam'
      ]
    },
    asia_south: {
      name: 'South Asia',
      blurb: 'Find the 8 countries of South Asia',
      orientation: 'vertical',
      in_game: [
        'Afghanistan', 'Bangladesh', 'Bhutan', 'India', 'Maldives', 'Nepal', 'Pakistan', 'Sri Lanka'
      ]
    },
    asia_west: {
      name: 'West Asia',
      blurb: 'Find the 17 countries of West Asia (the Middle East)',
      orientation: 'horizontal',
      in_game: [
        'Bahrain', 'Cyprus', 'Egypt', 'Iran', 'Iraq', 'Israel', 'Jordan', 'Kuwait', 'Lebanon', 'Oman', 'Palestine',
        'Qatar', 'Saudi Arabia', 'Syria', 'Türkiye', 'United Arab Emirates', 'Yemen'
      ]
    },
    asia: {
      group: 'review', required: ['regions'],
      name: 'Asia: UN countries',
      blurb: 'Find the 50 countries of Asia (49 UN members and Palestine)',
      orientation: 'horizontal',
      credit: 'Boundaries and capitals: Natural Earth (public domain, naturalearthdata.com), as on the World map. Borders follow Natural Earth\'s de facto lines. Regions: ESCAP\'s North and Central Asia, ASEAN, SAARC, and the UN\'s M49. Small countries and islands are marked with circles. Russia is cut off in the north and east.',
      view: [26, -13.5, 150, 62],
      in_game: [
        'Afghanistan', 'Armenia', 'Azerbaijan', 'Bahrain', 'Bangladesh', 'Bhutan', 'Brunei', 'Cambodia', 'China',
        'Cyprus', 'Egypt', 'Georgia', 'India', 'Indonesia', 'Iran', 'Iraq', 'Israel', 'Japan', 'Jordan',
        'Kazakhstan', 'Kuwait', 'Kyrgyzstan', 'Laos', 'Lebanon', 'Malaysia', 'Maldives', 'Mongolia', 'Myanmar',
        'Nepal', 'North Korea', 'Oman', 'Pakistan', 'Palestine', 'Philippines', 'Qatar', 'Russia', 'Saudi Arabia',
        'Singapore', 'South Korea', 'Sri Lanka', 'Syria', 'Tajikistan', 'Thailand', 'Timor-Leste', 'Turkmenistan',
        'Türkiye', 'United Arab Emirates', 'Uzbekistan', 'Vietnam', 'Yemen'
      ]
    },
    asia_all: {
      group: 'extra',
      name: 'Asia: all countries and territories',
      blurb: 'Find every country and territory of Asia',
      orientation: 'horizontal',
      credit: 'Boundaries and capitals: Natural Earth (public domain, naturalearthdata.com), as on the World map. Borders follow Natural Earth\'s de facto lines. Regions: ESCAP\'s North and Central Asia, ASEAN, SAARC, and the UN\'s M49. Small countries and islands are marked with circles. Russia is cut off in the north and east.',
      view: [26, -13.5, 150, 62],
      in_game: [
        'Abkhazia', 'Afghanistan', 'Andaman and Nicobar Islands', 'Armenia', 'Azerbaijan', 'Bahrain', 'Bangladesh',
        'Bangsamoro', 'Bhutan', 'Brunei', 'Cambodia', 'China', 'Christmas Island', 'Cocos (Keeling) Islands', 'Cyprus',
        'Egypt', 'Georgia', 'Golan Heights', 'Hainan', 'Hong Kong', 'India', 'Indonesia', 'Iran', 'Iraq', 'Israel',
        'Japan', 'Jeju', 'Jordan', 'Karakalpakstan', 'Kashmir', 'Kazakhstan', 'Kurdistan Region', 'Kuwait',
        'Kyrgyzstan', 'Lakshadweep', 'Laos', 'Lebanon', 'Macau', 'Malaysia', 'Maldives', 'Mongolia', 'Myanmar',
        'Nakhchivan', 'Nepal', 'North Korea', 'Northern Cyprus', 'Ogasawara/Bonin Islands', 'Ryukyu Islands', 'Oman',
        'Pakistan', 'Palestine', 'Philippines', 'Qatar', 'Russia', 'Sakhalin and the Kuril Islands', 'Saudi Arabia',
        'Singapore', 'Socotra Archipelago', 'South Korea', 'South Ossetia', 'Sri Lanka', 'Syria', 'Taiwan',
        'Tajikistan', 'Thailand', 'Timor-Leste', 'Türkiye', 'Turkmenistan', 'United Arab Emirates', 'Uzbekistan',
        'Vietnam', 'Yemen'
      ]
    }
  },

  regions: {
    'Abkhazia': {
      info: 'On the Black Sea coast, part of Georgia. It broke away after a war in 1992-1993 and governs itself with Russia\'s support. Russia and a few other countries have recognised it as independent since 2008; most countries count it as part of Georgia. Like Georgia, it is usually counted in Asia, and often in Europe too.'
    },
    'Azerbaijan': {
      info: 'Azerbaijan is between Europe and Asia. Most of it lies south of the main ridge of the Caucasus mountains, which is often taken as the line between them, so it is usually counted in Asia; a little of the north lies beyond it. It is a member of the Council of Europe and is often counted in Europe too. Nakhchivan is a separate place on the maps of all countries and territories.'
    },
    'Bahrain': {
      capital: { nudge: [27.136, 49.983] }
    },
    'Cyprus': {
      capital: { nudge: [34.97, 33.37] }
    },
    'Egypt': {
      info: 'Cairo is the capital. A planned New Capital is being built to the east of Cairo, and much of the government has moved there. Egypt is in both Africa and Asia: most of it is in Africa, but the Sinai Peninsula, east of the Suez Canal, is in Asia.'
    },
    'Georgia': {
      info: 'Georgia is between Europe and Asia. Most of it lies south of the main ridge of the Caucasus mountains, which is often taken as the line between them, so it is usually counted in Asia; a little lies north of it. It is a member of the Council of Europe and is often counted in Europe too. On the maps of UN countries, Abkhazia and South Ossetia are part of Georgia; on the maps of all countries and territories they are separate places.'
    },
    'Indonesia': {
      info: 'Jakarta is the capital. A new capital, Nusantara, is being built on Borneo; the move is planned but hasn\'t happened yet. Indonesia is in both Asia and Oceania: Western New Guinea (its Papua provinces), on the island of New Guinea, is usually counted as part of Oceania.'
    },
    'Israel': {
      capital: { nudge: [31.5, 34.9] }
    },
    'Kazakhstan': {
      info: 'Astana has been the capital since 1997 (before that it was Almaty); it was called Nur-Sultan from 2019 to 2022. Kazakhstan is in both Asia and Europe: a small part, west of the Ural River, is counted as Europe.'
    },
    'Nakhchivan': {
      info: 'An exclave of Azerbaijan: an autonomous republic, cut off from the rest of the country by Armenia. It has no official flag of its own. Like Azerbaijan, it is usually counted in Asia, and often in Europe too.'
    },
    'Northern Cyprus': {
      capital: { nudge: [35.3, 33.55] },
      info: 'The north of the island of Cyprus, which declared itself independent in 1983. Only Türkiye recognises it, and Cyprus claims it. The island of Cyprus is in Asia, south of Türkiye, but it is usually counted in Europe too.'
    },
    'Palestine': {
      capital: { nudge: [32.1, 35.25] }
    },
    'Qatar': {
      capital: { nudge: [24.387, 52.433] }
    },
    'Russia': {
      info: 'Russia is in both Europe and Asia. Its Asian part, Siberia, east of the Ural Mountains, is about three-quarters of its land, but most Russians live in its European part, west of the Urals, where Moscow is. This map is cut off in the north and east, so northern Siberia, Kamchatka, and Chukotka don\'t show. Kaliningrad, and Sakhalin and the Kuril Islands, are separate places on the maps of all countries and territories.'
    },
    'South Ossetia': {
      info: 'In the Caucasus mountains, part of Georgia. It broke away in 1991-1992 and governs itself with Russia\'s support. Russia and a few other countries have recognised it as independent since 2008; most countries count it as part of Georgia. Like Georgia, it is usually counted in Asia, and often in Europe too.'
    },
    'Timor-Leste': {
      info: 'Also known as East Timor. It lies close to Australia and is on the Oceania maps too.'
    },
    'Türkiye': {
      info: 'Formerly called Turkey in English: the country asked to be called Türkiye in 2022. Türkiye is in both Asia and Europe. Most of it is Anatolia, in Asia; the small part west of the Bosporus, with part of Istanbul, is in Europe.'
    }
  }
});
