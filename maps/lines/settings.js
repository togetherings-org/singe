/* ==========================================================================
   MAP SETTINGS: Lines on the globe   (hand-edited; the shapes are made by tools/physical.py: maps/lines/shapes.js)
   --------------------------------------------------------------------------
   A GLOBE MAP shown on the menu as BOXES (menu_style: 'boxes', like the Seas and coasts map): one box per model, each
   with its own board and goal, and a Learn button. maps/continents/settings.js explains the settings. In a model's
   "m", each piece of the shapes file is the place it belongs to, '' (drawn, but not asked about: the lakes and
   rivers around the deltas) or false (not drawn: a layer of another box). A place that is a line (a river) or a
   point (a peak) is drawn and clicked like an area (js/globe.js, tools/physical.py). docs/PHYSICAL_WORLD.md says
   which places are on the map, and why.
   Three boxes: Lines and poles (2026-12-04: the Equator, the tropics, the polar circles, the Prime Meridian, the
   International Date Line, Natural Earth's, which bends around island countries, and the two poles, circles);
   Hemispheres (the four quarters, between the Equator, the Prime Meridian, and the 180th meridian); and Latitude and
   longitude (the lines every 30 degrees). In the Globe basics set, all three are needed to finish it.
   Translations: maps/lines/lang/<code>.json.
   ========================================================================== */
(function () {
  // Each box names every piece of the shapes file: its place, '' (drawn, not asked about), or false (not drawn).
  var LINES = { LN_EQU: "Equator", LN_TCN: "Tropic of Cancer", LN_TCP: "Tropic of Capricorn", LN_ARC: "Arctic Circle", LN_ANT: "Antarctic Circle", LN_PRM: "Prime Meridian", LN_IDL: "International Date Line", PO_N: "North Pole", PO_S: "South Pole" };
  var QUARTERS = { HE_NE: "Northern and Eastern Hemispheres", HE_NW: "Northern and Western Hemispheres", HE_SE: "Southern and Eastern Hemispheres", HE_SW: "Southern and Western Hemispheres" };
  var GRID = {};
  [30, 60].forEach(function (d) { GRID['LA_' + d + 'N'] = d + '°N'; GRID['LA_' + d + 'S'] = d + '°S'; });
  [30, 60, 90, 120, 150].forEach(function (d) { GRID['LO_' + d + 'E'] = d + '°E'; GRID['LO_' + d + 'W'] = d + '°W'; });
  function box(own, shown) {        // own: the box's places; shown: other pieces drawn as guides ('')
    var m = {};
    [LINES, QUARTERS, GRID, { LN_180: '' }].forEach(function (set) { Object.keys(set).forEach(function (k) { m[k] = false; }); });
    Object.keys(own).forEach(function (k) { m[k] = own[k]; });
    (shown || []).forEach(function (k) { m[k] = ''; });
    return m;
  }
  var M = box(LINES);
  // the groups of the second and third boxes: colour, where Learn turns the globe to, and the two texts
  function grid(name, lat, lon, colour) {
    var ns = lat !== null, d = ns ? Math.abs(lat) : Math.abs(lon), side = ns ? (lat > 0 ? 'north' : 'south') : (lon > 0 ? 'east' : 'west');
    return { colour: colour, centre: ns ? [20, lat] : [lon, 20],
      a: ns ? 'A line of latitude, ' + d + '° ' + side + ' of the Equator.' : 'A line of longitude (a meridian), ' + d + '° ' + side + ' of the Prime Meridian.',
      b: ns ? 'Lines of latitude run east and west, all the way around the globe, and get shorter towards the poles.'
            : 'Lines of longitude run from the North Pole to the South Pole. They all meet at the poles.' };
  }

  (window.GeoMapSettings = window.GeoMapSettings || []).push({
    id: 'lines',
    name: 'Lines on the globe',
    blurb: 'The Equator, the tropics, the polar circles, the Prime Meridian, the Date Line, and the poles; the hemispheres; and lines of latitude and longitude.',
    credit: 'The International Date Line and the land: Natural Earth (public domain). Drawn on a globe with d3-geo.',
    menu_style: 'boxes',
    learn_first: true,
    default_model: 'lines',
    finish: { all: ['lines', 'hemispheres', 'latlong'] },   // (Globe basics: every box)
    rotate: [-20, -20],
    skip: true,
    learn: {
      heading: 'Lines on the globe',
      intro: 'Lines of latitude run east and west, around the globe; lines of longitude (meridians) run from pole to pole. The faint grid shows every 10 degrees.',
      headings: { a: 'Where it is', b: 'About it' }
    },
    groups: {
      "Equator": {"colour": "#e07a5f", "centre": [0, 0], "a": "Halfway between the North and South Poles: latitude 0°.", "b": "It divides the Earth into the Northern and Southern Hemispheres. Days and nights there are about 12 hours long all year."},
      "Tropic of Cancer": {"colour": "#3f7fd0", "centre": [0, 23.4], "a": "About 23.4° north of the Equator.", "b": "The farthest north the sun is ever straight overhead, at noon on the June solstice (about 21 June)."},
      "Tropic of Capricorn": {"colour": "#d9a23c", "centre": [0, -23.4], "a": "About 23.4° south of the Equator.", "b": "The farthest south the sun is ever straight overhead, at noon on the December solstice (about 21 December). Between the two tropics are the tropics."},
      "Arctic Circle": {"colour": "#8c6bb1", "centre": [0, 66.6], "a": "About 66.6° north of the Equator.", "b": "North of it, the sun does not set for at least one day in summer, and does not rise for at least one day in winter."},
      "Antarctic Circle": {"colour": "#2a9d8f", "centre": [0, -66.6], "a": "About 66.6° south of the Equator.", "b": "South of it, the sun does not set for at least one day in summer (December), and does not rise for at least one day in winter (June)."},
      "Prime Meridian": {"colour": "#c0477a", "centre": [0, 30], "a": "Longitude 0°, from the North Pole to the South Pole through Greenwich in London.", "b": "The line from which longitude is measured east and west, agreed in 1884. With the 180° meridian it divides the Eastern and Western Hemispheres."},
      "International Date Line": {"colour": "#7fb069", "centre": [180, 0], "a": "Mostly along the 180° meridian, in the middle of the Pacific.", "b": "Cross it going west and the date moves on a day; going east, it goes back a day. It bends around countries so that each one keeps a single date."},
      "North Pole": {"colour": "#e9c46a", "centre": [0, 90], "a": "The northernmost point of the Earth, in the middle of the Arctic Ocean.", "b": "The Earth turns around the line through the two poles. It lies on floating sea ice, not land."},
      "South Pole": {"colour": "#5b5f73", "centre": [0, -90], "a": "The southernmost point of the Earth, in the middle of Antarctica.", "b": "It lies on about 2,700 m of ice. A research station has stood there since 1956."},
      "Northern and Eastern Hemispheres": {"colour": "#e07a5f", "centre": [90, 30], "a": "North of the Equator and east of the Prime Meridian: most of Europe and Asia, and part of Africa.", "b": "Each place is in two hemispheres at once: one of the Northern and Southern, and one of the Eastern and Western."},
      "Northern and Western Hemispheres": {"colour": "#3f7fd0", "centre": [-90, 30], "a": "North of the Equator and west of the Prime Meridian: North America, Central America, and part of South America and Africa.", "b": "The Western Hemisphere reaches from the Prime Meridian west to the 180th meridian, in the middle of the Pacific."},
      "Southern and Eastern Hemispheres": {"colour": "#d9a23c", "centre": [90, -30], "a": "South of the Equator and east of the Prime Meridian: Australia, most of Southern Africa, and much of the Indian Ocean.", "b": "The Southern Hemisphere has much more sea than land."},
      "Southern and Western Hemispheres": {"colour": "#2a9d8f", "centre": [-90, -30], "a": "South of the Equator and west of the Prime Meridian: most of South America, and much of the Pacific and Atlantic.", "b": "The Equator divides the Northern and Southern Hemispheres; the Prime Meridian and the 180th meridian divide the Eastern and Western."},
      "30°N": grid('30°N', 30, null, '#3f7fd0'), "60°N": grid('60°N', 60, null, '#8c6bb1'),
      "30°S": grid('30°S', -30, null, '#d9a23c'), "60°S": grid('60°S', -60, null, '#2a9d8f'),
      "30°E": grid('30°E', null, 30, '#e07a5f'), "60°E": grid('60°E', null, 60, '#c0477a'), "90°E": grid('90°E', null, 90, '#7fb069'),
      "120°E": grid('120°E', null, 120, '#e9c46a'), "150°E": grid('150°E', null, 150, '#5b5f73'),
      "30°W": grid('30°W', null, -30, '#e07a5f'), "60°W": grid('60°W', null, -60, '#c0477a'), "90°W": grid('90°W', null, -90, '#7fb069'),
      "120°W": grid('120°W', null, -120, '#e9c46a'), "150°W": grid('150°W', null, -150, '#5b5f73')
    },
    models: [
      { id: 'lines', board: 'lines', goal: 80, centre: [20, 20], title: 'Lines and poles', short: 'lines and poles',
        add: 'Lines and poles', m: M,
        a: 'Five lines of latitude, two of longitude, and the two poles.',
        b: 'The tropics and the polar circles move very slowly, as the Earth\'s tilt changes: they are drawn here where they are today.' },
      { id: 'hemispheres', board: 'lines_hemispheres', goal: 80, centre: [20, 10], title: 'Hemispheres', short: 'hemispheres',
        add: 'The four hemispheres', m: box(QUARTERS, ['LN_EQU', 'LN_PRM', 'LN_180']),
        a: 'The Equator divides the Earth into the Northern and Southern Hemispheres. The Prime Meridian and the 180th meridian divide it into the Eastern and Western.',
        b: 'Every place is in one of each pair, so the globe is in four quarters: find the quarter with both hemispheres named.' },
      { id: 'latlong', board: 'lines_latlong', goal: 80, centre: [20, 20], title: 'Latitude and longitude', short: 'latitude and longitude',
        add: 'Every 30 degrees', m: box(GRID, ['LN_EQU', 'LN_PRM', 'LN_180']),
        a: 'Lines of latitude are counted north and south from the Equator (0°) up to the poles (90°). Lines of longitude are counted east and west from the Prime Meridian (0°) to the 180th meridian.',
        b: 'N, S, E, and W say which side: 30°N is 30 degrees north of the Equator, 90°W is 90 degrees west of the Prime Meridian.' }
    ]
  });
})();
