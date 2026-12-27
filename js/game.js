/* ==========================================================================
   Singe Maps: Studies In Geography - game logic (js/game.js)
   Loaded AFTER the map modules in maps/*.js (see index.html).

   GAME MODES (each map turns them on or off in its settings file; see modesFor() below)
     practice  hover / tap regions to read their names; click for more information (no score)
     regions   click the named region (has a saved score)
     capitals  click the circle marking the capital city that is named
               (only offered when the map's regions have a "capital")
     flags     a flag is shown; click the region it belongs to
               (only offered when the map's regions have a "flag" image)

   Game-wide settings are in config.js. Each map has a folder, maps/<map>/, with shapes.js, settings.js
   and lang/<code>.json (its translations). Which maps a zip has is set by its package in edugame.json.
   All text the player sees comes from lang/<code>.json (interface, read with EduGame.t) and the maps'
   own files - see section 0a below. The Edugame Kit's helper (edugame.js) chooses the language, and
   draws the header with the Options button (appearance and language).
   ========================================================================== */
(function () {
  'use strict';

  var EG = window.EduGame;             // the kit's helper (made by "edugame build" / "edugame preview")
  if (!EG) {
    document.body.textContent = 'Open Singe Maps with "edugame preview ." or from a zip made with "edugame build": see docs/GUIDE.md.';
    return;
  }
  var CONFIG = loadConfig();           // game-wide settings from config.js (with defaults)
  // The maps of this zip: its package's "maps" in edugame.json. Each is a map's folder name, or
  // { id, file, scope } for a map listed more than once (the World map: UN countries, and everything).
  // "shapes": another map's shapes file to draw (the Africa maps draw the World map's: maps/world/shapes.js).
  var PACKAGE_MAPS = (EG.config.package && EG.config.package.config && EG.config.package.config.maps) || CONFIG.maps || [];
  var ENTRIES = PACKAGE_MAPS.map(function (m) {
    var e = typeof m === 'string' ? { id: m } : m;
    var o = { file: e.file || e.id };
    o.shapes = e.shapes || o.file;
    Object.keys(e).forEach(function (k) { o[k] = e[k]; });
    return o;
  });
  var MAPS = [];                       // every map: shapes (maps/<map>/shapes.js) joined with settings (maps/<map>/settings.js); filled in at start-up
  var loadErrors = [];                 // map files that could not be loaded
  var MAX_TRIES = CONFIG.max_tries;    // wrong guesses allowed before the answer is highlighted
  var SVG_NS = 'http://www.w3.org/2000/svg';
  var $ = function (id) { return document.getElementById(id); };

  // Read config.js; anything missing falls back to these defaults.
  function loadConfig() {
    var c = {
      max_tries: 3,
      mode_order: ['practice', 'regions', 'capitals', 'flags', 'languages'],
      default_modes: { practice: true, regions: true, capitals: true, flags: false, languages: false },
      scored_modes: ['regions', 'capitals', 'flags', 'languages'],
      pass_accuracy: { regions: 80, capitals: 0, flags: 0 },
      skip_enabled: null,
      zoom_step: 1.5,
      zoom_levels: 5,
      fullscreen_button: false,          // show the Full Screen button (hidden: Kolibri has its own full page mode)
      infinite_scroll: true,             // world-type maps: dragging sideways goes round without end (a map can override)
      marker_px: 16,                     // tiny regions smaller than this many screen pixels get a click circle
      maps: []
    };
    var user = window.SINGE_CONFIG || {};
    Object.keys(user).forEach(function (k) {
      var v = user[k];
      if (v && typeof v === 'object' && !Array.isArray(v) && c[k]) {      // merge small tables like mode_label
        Object.keys(v).forEach(function (kk) { c[k][kk] = v[kk]; });
      } else {
        c[k] = v;
      }
    });
    return c;
  }

  /* =====================================================================
     0a. LANGUAGE
     Interface text: lang/<code>.json, read with EduGame.t (the helper picks the language: the learner's choice
       in Options, then Kolibri's or the learning system's, the browser's, and the default - the first in edugame.json).
       index.html marks text with data-t="<key>" (and data-t-attr="title:<key>,aria-label:<key>"); the helper fills it in.
     Map text: maps/<map>/lang/<code>.json ({ name, blurb, credit, variants: { '<entry id>': {name, blurb} },
       regions: { '<region>': { name, capital, info, capital_info } } }), laid over the settings file's text
       (which is in the default language). Anything left out keeps the default language's text.
     ===================================================================== */
  var DEFAULT_LANG = EG.config.languages[0];
  var lang = DEFAULT_LANG;             // the language in use (EduGame.language())
  var MAPTEXT = {};                    // 'map file|language' -> map text, or null (no translation)
  var PLACETEXT = {};                  // language -> the place catalogue's text (maps/places/lang/<code>.json), or null

  function tr(key, params) { return EG.t(key, params); }
  // A mode's name on its button, results page and totals. A map can name its modes its own way ("mode_labels": the
  // Japan, Korea, and Taiwan maps' Regions game is "Countries" on one and their Capitals game "Major cities").
  function modeLabel(mode, map) {
    var own = map && map.mode_labels && map.mode_labels[mode];
    return tr(own || 'mode.' + mode);
  }
  function languageName(code) {
    var l = EG.languages().filter(function (x) { return x.code === code; })[0];
    return l ? l.name : code;
  }

  // Load each map's translation into the language in use (the default language needs none: its text is in the
  // settings files). A missing file just means "not translated".
  function ensureMapText(done) {
    var L = lang, seen = {};
    var todo = L === DEFAULT_LANG ? [] : MAPS.filter(function (m) {
      if (seen[m.file]) return false;
      seen[m.file] = true;
      return !MAPTEXT.hasOwnProperty(m.file + '|' + L);
    });
    Promise.all(todo.map(function (m) {
      return EG.loadLanguage('maps/' + m.file + '/lang', { language: L }).then(function (text) {
        MAPTEXT[m.file + '|' + L] = text;
        if (text && text.regions) Object.keys(text.regions).forEach(function (n) {
          if (!(m.known || {})[n] && !m.regions.some(function (r) { return r.name === n; })) {   // (any region of the shapes file: a part merged in this scope too)
            console.warn('Singe Maps: maps/' + m.file + '/lang/' + L + '.json mentions "' + n + '", which is not a region of that map.');
          }
        });
      });
    }).concat(L === DEFAULT_LANG || PLACETEXT.hasOwnProperty(L) || !window.GeoPlaces ? [] : [
      EG.loadLanguage('maps/places/lang', { language: L }).then(function (text) { PLACETEXT[L] = text || null; })
    ])).then(done, done);
  }
  function mapTextFor(map) { return lang === DEFAULT_LANG ? null : MAPTEXT[map.file + '|' + lang] || null; }
  // Map-level text (field: 'name', 'blurb' or 'credit'): translated if available, else the settings file's.
  function mapStr(map, field) {
    var m = mapTextFor(map), v = m && m.variants && m.variants[map.id];      // a map used twice (the two World maps) can be translated apart
    return (v && v[field]) || (m && m[field]) || map[field];
  }
  // Region-level text (field: 'name', 'capital', 'info' or 'capital_info').
  // The place catalogue's text (maps/places/lang/<code>.json) for a place of a World-type map, or null.
  function placeText(map, name) {
    var p = map.places && lang !== DEFAULT_LANG && PLACETEXT[lang];
    return (p && p.regions && p.regions[name]) || null;
  }
  function regionStr(map, r, field) {
    var m = mapTextFor(map), x = m && m.regions && m.regions[r.name], y = placeText(map, r.name);
    if (r.parts) return field === 'name' ? partsName(map, r) : field === 'info' ? partsInfo(map, r) : '';
    if (x && x[field]) return x[field];
    if (y && y[field] && !(r.own && r.own[field])) return y[field];   // (not when the map has its own text: its English is different)
    return field === 'name' ? r.name : field === 'capital' ? (r.capital && r.capital.name) :
           field === 'info' ? r.info : field === 'language' ? r.language : (r.capital && r.capital.info);
  }
  // PARTS OF A COUNTRY THAT ISN'T ON THE MAP (r.parts; maps of UN countries, see worldScope) are one place, named with the
  // country first: "Spain (Canary Islands and Autonomous Cities)". All of them are listed, but those of a "part_groups"
  // setting that are all here share its name (Ceuta and Melilla: the Autonomous Cities).
  function partsName(map, r) {
    var names = [], text = mapTextFor(map), groups = map.part_groups || {}, here = r.parts.map(function (p) { return p.name; });
    here.forEach(function (n) {
      var name = placeName(map, n);
      Object.keys(groups).forEach(function (k) {
        if (groups[k].indexOf(n) >= 0 && groups[k].every(function (q) { return here.indexOf(q) >= 0; })) name = (text && text.part_groups && text.part_groups[k]) || k;
      });
      if (names.indexOf(name) < 0) names.push(name);
    });
    return tr('label.country_parts', { country: placeName(map, r.country), parts: listOf(names) });
  }
  // Its note: each part's, under the part's name.
  function partsInfo(map, r) {
    if (r.parts.length === 1) return regionStr(map, r.parts[0], 'info');
    return r.parts.map(function (p) { return regionStr(map, p, 'name') + '\n' + (regionStr(map, p, 'info') || ''); }).join('\n\n');
  }
  // "a, b, and c", in the language in use (with commas only, on an old browser)
  function listOf(names) {
    try { return new Intl.ListFormat(lang, { type: 'conjunction' }).format(names); } catch (e) { return names.join(', '); }
  }
  // The name of a place by its English name (in the map's language), whether or not it is in the game.
  function placeName(map, name) {
    var m = mapTextFor(map), x = m && m.regions && m.regions[name], y = placeText(map, name);
    return (x && x.name) || (y && y.name) || name;
  }

  /* =====================================================================
     0. LOADING MAPS
     Each map has a folder, maps/<name>/, with shapes.js (generated) and settings.js (hand-edited).
     They are joined by "id".
     ===================================================================== */
  // World maps: pick the regions of the chosen scope. Every region of the shapes file is copied (the shapes
  // file is never changed). In 'un' scope a part (Alaska...) is merged into its country and everything that is
  // not a UN member / observer is drawn grey ("off"); in 'all' scope parts stay separate and "containers"
  // (countries whose every piece was split off, which have no marker position) are dropped.
  // merge: { part: country } puts more parts into a country in 'un' scope (Somaliland into Somalia, Abkhazia into Georgia).
  // keep: in 'un' scope, parts of a country that isn't on the map but are in the game (a window whose in_game lists them,
  // like Ceuta, Melilla, and the Canary Islands on the Africa maps, where Spain is not). Each such country is one place,
  // asked about once: "parts" holds its parts, each drawn, and with a circle, of its own.
  // JOIN: in 'all' scope, parts of two countries with the same "join" (tools/world.py) are one place: Tierra del Fuego.
  // Their shapes are drawn together, with the border between them; part_of is then the list of both countries.
  function worldScope(src, scope, merge, keep) {
    var by = {}, out = [], joined = {}, away = {};
    merge = merge || {};
    keep = keep || {};
    src.forEach(function (r) {
      var o = { name: r.name, kind: r.kind, d: r.d || '', s: r.s || '', mk: r.mk, sz: r.sz || 0, small: r.small, cont: r.cont, sub: r.sub, un: !!r.un, ins: {}, decor: !!r.decor, part_of: r.part_of, ch: r.ch, tone: r.tone };
      Object.keys(r.ins || {}).forEach(function (k) { o.ins[k] = [r.ins[k]]; });
      by[r.name] = o;
    });
    src.forEach(function (r) {
      var o = by[r.name], into = r.part_of || (scope === 'un' && merge[r.name]), p = into && by[into];
      if (scope === 'un' && r.part_of && keep[r.name]) {   // a part of a country that isn't on the map
        var c = away[r.part_of];
        if (!c) {
          c = away[r.part_of] = { kind: 'part', country: r.part_of, parts: [], un: true, d: '', s: '', sz: -1, ins: {}, cont: o.cont, sub: o.sub };
          out.push(c);
        }
        c.parts.push({ name: r.name, d: o.d, s: o.s, mk: o.mk, sz: o.sz });
        c.name = r.part_of + ' (' + c.parts.map(function (q) { return q.name; }).join(', ') + ')';
        c.d += o.d;
        if (o.ch) c.ch = (c.ch || '') + o.ch;
        if (o.sz > c.sz) { c.sz = o.sz; c.mk = o.mk; }       // (the biggest part stands for the place: the keyboard goes there)
        return;
      }
      if (scope === 'all' && r.join) {                   // one place with another country's part
        var j = joined[r.join];
        if (!j) {
          j = joined[r.join] = { name: r.join, kind: 'part', d: '', s: '', mk: o.mk, sz: o.sz, small: o.small, cont: o.cont, sub: o.sub, ins: {}, part_of: [] };
          out.push(j);
        }
        if (j.s || o.s) j.s = (j.s || j.d) + (o.s || o.d);
        j.d += o.d;
        j.part_of.push(r.part_of);
        if (o.sz > j.sz) { j.sz = o.sz; j.small = o.small; j.mk = o.mk; }
        Object.keys(o.ins).forEach(function (k) { j.ins[k] = (j.ins[k] || []).concat(o.ins[k]); });
        return;
      }
      if (scope === 'un' && p) {                          // merge into the country
        if (!r.part_of && merge[r.name]) p.s = joinOutline((p.s || p.d) + (o.s || o.d));   // one country: no border between them
        else if (p.s || o.s) p.s = (p.s || p.d) + (o.s || o.d);  // outlines (see tools/world.py) follow the shapes
        p.d += o.d;
        if (o.sz > p.sz || !p.mk) { p.sz = Math.max(p.sz, o.sz); p.small = o.small; p.mk = o.mk || p.mk; }
        Object.keys(o.ins).forEach(function (k) { p.ins[k] = (p.ins[k] || []).concat(o.ins[k]); });
        return;
      }
      if (scope === 'all' && !o.mk) return;               // empty container
      if (scope === 'un') o.off = !o.un && !o.decor;      // not in the game: drawn grey (a "decor" piece, like Annobón, is drawn plain)
      if (r.kind === 'none') o.off = true;                // held by nobody, or disputed with no line (Bir Tawil): grey in every scope
      out.push(o);
    });
    return out.filter(function (o) { return o.d || o.mk; });
  }
  // The outline of shapes put together (a "merge": Somaliland into Somalia): every edge of their paths except the ones
  // they share, which are drawn twice, once by each (tools/world.py simplifies a shared border once, so both have the
  // same points). Returns an outline path for "s" (see addRegion). Paths use M m L l H h V v Z z, as the shapes files do.
  function joinOutline(d) {
    var edges = [], count = {}, x = 0, y = 0, sx = 0, sy = 0, cmd = '', m, re = /([MmLlHhVvZz])|(-?\d*\.?\d+(?:e-?\d+)?)/g, nums = [];
    function key(a, b, c, e) { return a < c || (a === c && b < e) ? a + ',' + b + ',' + c + ',' + e : c + ',' + e + ',' + a + ',' + b; }
    function edge(nx, ny) {
      if (nx !== x || ny !== y) { var k = key(x, y, nx, ny); count[k] = (count[k] || 0) + 1; edges.push([x, y, nx, ny, k]); }
      x = nx; y = ny;
    }
    function run() {                                   // the numbers after a command
      var step = /[HhVv]/.test(cmd) ? 1 : 2;
      for (var i = 0; i + step <= nums.length; i += step) {
        var a = nums[i], b = nums[i + 1];
        if (cmd === 'M' || cmd === 'm') {
          if (i === 0) { x = cmd === 'M' ? a : x + a; y = cmd === 'M' ? b : y + b; sx = x; sy = y; }
          else edge(cmd === 'M' ? a : x + a, cmd === 'M' ? b : y + b);   // (more pairs after M are lines)
        }
        else if (cmd === 'L') edge(a, b);
        else if (cmd === 'l') edge(x + a, y + b);
        else if (cmd === 'H') edge(a, y);
        else if (cmd === 'h') edge(x + a, y);
        else if (cmd === 'V') edge(x, a);
        else if (cmd === 'v') edge(x, y + a);
      }
      nums = [];
    }
    while ((m = re.exec(d))) {
      if (m[1]) {
        run(); cmd = m[1];
        if (cmd === 'Z' || cmd === 'z') { edge(sx, sy); }
      } else nums.push(parseFloat(m[2]));
    }
    run();
    var out = '', lastX = null, lastY = null;
    edges.forEach(function (e) {
      if (count[e[4]] > 1) return;                     // shared: inside the joined shape
      if (e[0] !== lastX || e[1] !== lastY) out += 'M' + e[0] + ',' + e[1];
      out += 'L' + e[2] + ',' + e[3];
      lastX = e[2]; lastY = e[3];
    });
    return out;
  }
  // Titles of the boxes under a world map: the shapes file's, overridden by the settings file's "insets".
  function mergeInsets(shapeInsets, settingsInsets) {
    return (shapeInsets || []).map(function (ins) {
      var o = {}; Object.keys(ins).forEach(function (k) { o[k] = ins[k]; });
      var t = settingsInsets && settingsInsets[ins.id] && settingsInsets[ins.id].title;
      if (t) o.title = t;
      return o;
    });
  }

  // A globe map (shapes made by tools/globe.py): its models and places come from its settings (section 3c).
  function globeMapOf(entry, s, shape) {
    var known = {};
    Object.keys(s.groups || {}).forEach(function (n) { known[n] = true; });
    var ids = {};
    [shape.pieces, shape.linepieces || {}, shape.points || {}].forEach(function (o) { Object.keys(o).forEach(function (p) { ids[p] = true; }); });
    (s.models || []).forEach(function (m) {
      Object.keys(m.m).forEach(function (p) { if (!ids[p]) console.warn('Singe Maps: model ' + m.id + ' of ' + entry.id + ' has a piece "' + p + '" that the shapes file does not.'); });
      Object.keys(ids).forEach(function (p) { if (m.m[p] === undefined) console.warn('Singe Maps: model ' + m.id + ' of ' + entry.id + ' leaves out the piece "' + p + '".'); });
    });
    return { id: entry.id, file: entry.file, name: s.name || entry.id, blurb: s.blurb || '', credit: s.credit || '', globe: true,
             shapes: shape, models: s.models || [], groups: s.groups || {}, learn: s.learn || {}, rotate: s.rotate,
             default_model: s.default_model, learn_first: s.learn_first !== false, pass_accuracy: s.pass_accuracy,
             skip: s.skip, modes: { practice: true, regions: true, capitals: false, flags: false }, regions: [], known: known,
             water: !!shape.water, menu_style: s.menu_style || 'slider', finish: s.finish };
  }

  // The place catalogue (maps/places/places.js) with a map's own region settings over it: a field the map sets
  // replaces the catalogue's, and in "capital" each field it sets replaces the catalogue's ('' switches one off).
  function withPlaces(own) {
    var all = window.GeoPlaces || {}, out = {};
    Object.keys(all).concat(Object.keys(own)).forEach(function (n) {
      if (out[n]) return;
      var o = {}, c = all[n] || {}, m = own[n] || {};
      Object.keys(c).forEach(function (k) { o[k] = c[k]; });
      Object.keys(m).forEach(function (k) {
        if (k !== 'capital' || !c.capital) { o[k] = m[k]; return; }
        var cap = {};
        Object.keys(c.capital).forEach(function (f) { cap[f] = c.capital[f]; });
        Object.keys(m.capital).forEach(function (f) { if (m.capital[f] === '') delete cap[f]; else cap[f] = m.capital[f]; });
        o.capital = cap;
      });
      out[n] = o;
    });
    return out;
  }
  // Which texts a map sets itself (so the catalogue's translations, of other English, aren't used for them).
  function ownText(own) {
    var c = own.capital || {};
    return { info: !!own.info, capital: !!c.name, capital_info: !!c.info };
  }

  function buildMaps() {
    var settings = {}, maps = [];
    var shapes = {};
    (window.GeoMapSettings || []).forEach(function (s) { settings[s.id] = s; });
    (window.GeoMapShapes || []).forEach(function (sh) { shapes[sh.id] = sh; });
    ENTRIES.forEach(function (entry) {
      var shape = shapes[entry.shapes];
      if (!shape) return;                                   // its file did not load (reported on the menu)
      var s = {}, base = settings[entry.file];
      if (!base) console.warn('Singe Maps: no settings file for map "' + entry.file + '" - using defaults.');
      Object.keys(base || {}).forEach(function (k) { s[k] = base[k]; });
      var variant = (s.variants || {})[entry.id] || {};                   // a map listed twice: each has its own name and blurb
      Object.keys(variant).forEach(function (k) { s[k] = variant[k]; });
      Object.keys(entry).forEach(function (k) { if (k !== 'id' && k !== 'file') s[k] = entry[k]; });   // what the package's entry changes (scope)
      if (shape.globe) { maps.push(globeMapOf(entry, s, shape)); return; }
      // World-type maps share the place catalogue (maps/places/places.js): a map's own "regions" only add to it or change it.
      var byName = shape.wrap ? withPlaces(s.regions || {}) : s.regions || {}, known = {}, kindOf = {}, regions = [];
      // World-type maps (shape.wrap) list every country AND territory; "scope" decides which are in the game
      // ('un': UN members + Vatican + Palestine, parts merged into their country; 'all': everything, parts separate).
      var scope = shape.wrap ? (s.scope === 'all' ? 'all' : 'un') : undefined;
      var keep = {};
      (s.in_game || []).forEach(function (n) { keep[n] = true; });
      var list = shape.wrap ? worldScope(shape.regions, scope, s.merge, keep) : shape.regions;
      // A WINDOW on a world map (the Africa maps): only the regions named in "in_game" are asked about; the others
      // are drawn grey, like the countries outside the UN in 'un' scope. The view fits the regions in the game.
      // not_un (the World map's "territories and other places"): the UN countries (and Vatican City and Palestine) are
      // grey; the territories, parts, and disputed places are the game. Not a window: the map still goes round the world.
      if (s.not_un) list.forEach(function (r) { if (r.un) r.off = true; });
      var inGame = null;
      if (s.in_game) {
        inGame = {};
        s.in_game.forEach(function (n) { inGame[n] = true; });
        list.forEach(function (r) { if (!inGame[r.name] && !r.parts && !r.decor) r.off = true; });
        s.in_game.forEach(function (n) {
          if (!list.some(function (r) { return (r.name === n || (r.parts || []).some(function (q) { return q.name === n; })) && !r.off; })) console.warn('Singe Maps: "' + n + '" in in_game of ' + entry.id + ' is not a region of this map in this scope.');
        });
      }
      var insets = s.insets === false ? [] : mergeInsets(shape.insets, s.insets);
      shape.regions.forEach(function (r) { known[r.name] = true; if (r.join) known[r.join] = true; });
      // include_territories: false hides every region the shapes file calls a "territory"
      // (and boxes drawn for them). "district" regions (Washington D.C.) stay drawn but are not asked about.
      var noTerritories = s.include_territories === false;
      list.forEach(function (r) {
        kindOf[r.name] = r.kind;
        if (noTerritories && r.kind === 'territory') return;
        var inactive = (noTerritories && r.kind === 'district') || !!r.off || !!r.decor;
        var rs = inactive ? {} : (byName[r.name] || {}), own = (s.regions || {})[r.name], c = rs.capital, capital = null;
        // (each part of a country that isn't on the map has its own note and claims; the place has no capital or flag)
        (r.parts || []).forEach(function (q) {
          var ps = byName[q.name] || {}, po = (s.regions || {})[q.name];
          q.info = ps.info; q.claimedBy = ps.claimed_by; q.own = po ? ownText(po) : null;
        });
        if (c && c.name) {
          if (typeof c.lat === 'number' && typeof c.lon === 'number') {
            capital = { name: c.name, lonlat: [c.lon, c.lat], info: c.info, hideInPractice: c.hide_in_practice,
                      national: !!c.national, native: c.native,   // national: a country's capital (a star in Learn and once found)
                      twin: c.twin };         // twin: the region whose capital circle this capital shares in Capitals mode (Vatican City: Italy)
          } else {
            console.warn('Singe Maps: capital "' + c.name + '" of ' + r.name + ' needs numeric lat and lon.');
          }
        }
        regions.push({ name: r.name, d: r.d, small: r.small, inset: r.inset, kind: r.kind, inactive: inactive,
                       off: r.off, mk: r.mk, sz: r.sz, ins: r.ins, cont: r.cont, sub: r.sub, s: r.s, part_of: r.part_of, ch: r.ch, tone: r.tone,
                       parts: r.parts, country: r.country, province: rs.province, info: rs.info || (r.parts ? 'parts' : ''), flag: rs.flag, capital: capital,
                       claimedBy: rs.claimed_by, own: shape.wrap && own ? ownText(own) : null,
                       within: rs.within, language: rs.language, native: rs.native });
      });
      // CUT-OUT BOXES ("cutouts", windows only): a place shown in a box moved over the sea (Svalbard, the Azores) has its
      // circle (marker) moved into the box too, and is that much bigger or smaller there.
      if (shape.wrap && s.cutouts) {
        s.cutouts.forEach(function (c) {
          var t = cutTransform(c, shape);
          function moveIn(r) {
            if (!r.mk || c.regions.indexOf(r.name) < 0) return;
            if (r.mk[0] < t.x0 || r.mk[0] > t.x1 || r.mk[1] < t.y0 || r.mk[1] > t.y1) return;
            r.mk = [t.ax + (r.mk[0] - t.x0) * t.s, t.ay + (r.mk[1] - t.y0) * t.s];
            r.sz = r.sz * t.s;
          }
          regions.forEach(function (r) {
            if (!r.parts) { moveIn(r); return; }
            r.parts.forEach(moveIn);
            r.sz = -1;
            r.parts.forEach(function (q) { if (q.sz > r.sz) { r.sz = q.sz; r.mk = q.mk; } });
          });
          regions.forEach(function (r) {                // capitals in the box's area move into the box too
            var cp = r.capital;
            if (!cp || c.regions.indexOf(r.name) < 0) return;
            var x = t.X(cp.lonlat[0]), y = t.Y(cp.lonlat[1]);
            if (x < t.x0 || x > t.x1 || y < t.y0 || y > t.y1) return;
            cp.cut = [t.ax + (x - t.x0) * t.s, t.ay + (y - t.y0) * t.s];
          });
        });
      }
      // TWIN CAPITALS: in Capitals mode a capital with "twin" (Vatican City) has no circle of its own: it shares the
      // circle of its twin region's capital (Rome), which then stands for both, and either can be the answer. capHost =
      // number of the region whose circle it is; capMembers = numbers of every capital that circle stands for (on the host).
      var at = {};
      regions.forEach(function (r, i) { at[r.name] = i; });
      regions.forEach(function (r, i) {
        var t = r.capital && r.capital.twin;
        if (!t || at[t] === undefined || !regions[at[t]].capital) return;
        r.capHost = at[t];
        var h = regions[r.capHost];
        (h.capMembers = h.capMembers || [r.capHost]).push(i);
      });
      Object.keys(s.regions || {}).forEach(function (n) {      // catch typos in region names
        if (!known[n]) console.warn('Singe Maps: settings for "' + entry.file + '" mention "' + n + '", which is not a region in the map shapes.');
      });
      var frames = (shape.frames || []).filter(function (f) { return !(noTerritories && kindOf[f.region] === 'territory'); });
      maps.push({ id: entry.id, file: entry.file, places: !!shape.wrap, name: s.name || entry.id, blurb: s.blurb || '', credit: s.credit || '', image: s.image,
                  bounds: shape.bounds, scale: shape.scale, projection: shape.projection,
                  origin: shape.origin, size: shape.size, frames: frames,
                  zoom_levels: s.zoom_levels, zoom_step: s.zoom_step, orientation: s.orientation,
                  pass_accuracy: s.pass_accuracy, skip: s.skip, modes: s.modes, regions: regions,
                  wrap: shape.wrap, strip: insets.length ? shape.strip : null, strip_y: insets.length ? shape.strip_y : null,
                  total: insets.length ? shape.total : null, lakes: shape.lakes, window: !!inGame, view_pad: s.view_pad, view: s.view,
                  cutouts: shape.wrap ? s.cutouts : null, chains: !!s.chains, sheet: s.sheet,
                  insets: insets, scope: scope, max_map_height: s.max_map_height,
                  infinite_scroll: s.infinite_scroll, page_width: s.page_width, fit_all_min_height: s.fit_all_min_height,
                  marker_px: s.marker_px, known: known,
                  markers: !shape.wrap && regions.some(function (r) { return r.mk; }), learn_first: !!s.learn_first,
                  part_groups: s.part_groups, card: s.card, mode_labels: s.mode_labels, group: s.group, required: s.required });
    });
    Object.keys(settings).forEach(function (id) {
      if (!ENTRIES.some(function (e) { return e.file === id; })) console.warn('Singe Maps: settings for "' + id + '" have no matching map shapes file.');
    });
    return maps;
  }

  /* =====================================================================
     1. SAVING AND SCORES: Edugame Kit's save helper (edugame.js)
        Singe Maps is a "Scored Game" made with Edugame Kit (github.com/togetherings-org/edugame-kit). The helper
        finds out where the game runs (Kolibri, Moodle and other SCORM systems, RACHEL, Kiwix, a web page...) and saves
        there. This file only does three things with it:
          EduGame.ready()    -> what was saved before (each board's best result)
          EduGame.start()    -> a round begins (the helper times it)
          EduGame.finish()   -> a round ends: {acc: accuracy %}, on the board of that map and mode
        A "board" is one scored thing: a map in one mode. Its id is the map's id for the Regions game ("sierra_leone"),
        and "<map id>_capitals" / "<map id>_flags" for the other scored modes. Each board keeps the learner's BEST round:
        the highest accuracy, and for equal accuracy the shortest time (edugame.json: rank_by acc, then time).
        The helper saves each board as [accuracy, seconds, times played] in SCORM suspend_data, and Edugame Hub
        builds its scoreboards from it.
        A round that does not reach the mode's pass mark (see goalFor) is PLAYED but not kept as a result: the board
        is "completed" (its button goes green, it counts in "x of y done") only once a round reaches the goal.
        Every finished round is counted as played, whatever its accuracy: the helper adds a round below the goal to
        the board's "times played" once the board has a result; before that, Singe Maps counts those rounds itself in
        its own save (EduGame.save(), see "extra" below).
        Learning systems get "incomplete" when the game opens and "passed" once the set is finished: after any round
        that counts, or, in a set with "required" games (see requiredGames), once all of those have reached their goals.
        Kolibri itself never gets a score (the helper takes care of that).
     ===================================================================== */
  var scores = {};      // board id -> [accuracy, seconds, times played] (the learner's kept results)
  var helperInfo = null;                          // what EduGame.ready() told us
  // Singe Maps' own save (EduGame.save; small, so it fits beside the results):
  //   p: { board id: rounds played below the goal before the board had a result }   (so "times played" counts them)
  //   m: { map id: { last: id of the model last played, done: [ids of models whose round reached the goal] } }
  //      (the globe maps' models: js/globe.js, maps/continents/settings.js)
  //   f: { set id: 1 } once a set with a final review was reported finished (on the website, the sets share one save)
  var extra = { p: {}, m: {}, f: {} };

  // The board of one map in one mode (the map's id is unique: the two World variants are "world" and "world_all").
  function saveId(map, mode) { return mode === 'regions' ? map.id : map.id + '_' + mode; }

  // The accuracy goal (%) for one mode of a map: the map's own setting if it has one, otherwise the
  // default in config.js. 0 means "no goal": every finished round counts as a result.
  function goalFor(map, mode) {
    var own = map.pass_accuracy && map.pass_accuracy[mode];
    var v = (own !== undefined && own !== null) ? own : (CONFIG.pass_accuracy && CONFIG.pass_accuracy[mode]);
    return +v > 0 ? +v : 0;
  }

  // Is the skip feature on for this mode of this map? config.js "skip_enabled" (true / false) overrides
  // every map; when it is null the map's own "skip" setting decides (true if not set).
  // A map's "skip" can be true / false, or per mode: { regions: true, capitals: false }.
  function skipEnabled(map, mode) {
    if (CONFIG.skip_enabled === true || CONFIG.skip_enabled === false) return CONFIG.skip_enabled;
    var s = map.skip;
    if (s && typeof s === 'object') return s[mode] !== false;
    return s !== false;
  }

  // The games that finish this set of maps: [{ map, mode }], from the maps' "required" setting (['regions'] on each
  // continent's map of UN countries). None: any round that counts finishes the set.
  // A globe map's "finish" ({ any: [model ids] } or { all: [...] }) is one more: its models whose round reached the goal
  // (Globe basics: Continents at seven continents or either six, Oceans at five, and every box of Lines on the globe).
  function requiredGames() {
    var out = [];
    MAPS.forEach(function (map) {
      (map.required || []).forEach(function (mode) { out.push({ map: map, mode: mode }); });
      if (map.finish) out.push({ map: map, mode: 'models' });
    });
    return out;
  }
  function gameDone(map, mode) {
    if (mode === 'models') {
      var done = (extra.m[map.id] || {}).done || [], f = map.finish, has = function (id) { return done.indexOf(id) >= 0; };
      return f.any ? f.any.some(has) : (f.all || []).every(has);
    }
    return completed(saveId(map, mode), goalFor(map, mode));
  }
  function setFinished() {
    var need = requiredGames();
    return need.length > 0 && need.every(function (x) { return gameDone(x.map, x.mode); });
  }

  // Tell the learning system once that a set with required games is finished: after the round that did it, or when the
  // game opens with results that already reach it.
  function reportFinished() {
    var set = (EG.config.package && EG.config.package.id) || 'all';
    if (extra.f[set] || !setFinished()) return;
    extra.f[set] = 1;
    saveExtra();
    EG.complete();
  }

  // Read what the helper has: every board's kept result. (done: called with nothing, once everything is read)
  function loadScores(done) {
    EG.ready().then(function (info) {
      helperInfo = info || {};
      scores = {};
      var sv = helperInfo.save;
      extra = { p: (sv && typeof sv.p === 'object' && sv.p) || {}, m: (sv && typeof sv.m === 'object' && sv.m) || {},
                f: (sv && typeof sv.f === 'object' && sv.f) || {} };
      var res = helperInfo.results || {};
      Object.keys(res).forEach(function (id) {
        var r = res[id];
        if (r && typeof r.acc === 'number') scores[id] = [r.acc, r.time || 0, r.plays || 0];
      });
      done();
    }, function () { helperInfo = {}; done(); });
  }

  // One finished round: the helper keeps it if it counts, and the board's kept result comes back.
  // Resolves with { kept: [acc, secs, plays] or null, counted: bool, newBest: bool }; never rejects (a failed save is only logged).
  function recordResult(id, acc, secs, counts) {
    var hadResult = !!scores[id], some = requiredGames().length > 0;
    // (complete: false keeps the result without telling the learning system that the set is finished; Edugame Kit 0.9.1)
    return EG.finish({ acc: acc }, { board: id, passed: counts, complete: !some }).then(function (r) {
      if (!r.passed && !hadResult) { extra.p[id] = (extra.p[id] || 0) + 1; saveExtra(); }   // (played, below the goal)
      var k = r.kept;
      if (k && typeof k.acc === 'number') scores[id] = [k.acc, k.time || 0, k.plays || 0];
      // The set is finished: learning systems get "passed", and the website ticks this set of maps on the kit's menu
      // page (menu.html), which shows a set as done once its page called complete().
      if (some) reportFinished(); else if (r.passed) EG.complete();
      return { kept: scores[id] || null, counted: !!r.passed, newBest: !!r.newBest };
    }, function (err) {
      console.warn('Singe Maps: the result could not be saved: ' + (err && err.message));
      return { kept: scores[id] || null, counted: counts, newBest: false };
    });
  }
  function saveExtra() {
    EG.save({ p: extra.p, m: extra.m, f: extra.f }).catch(function (err) { console.warn('Singe Maps: could not save: ' + (err && err.message)); });
  }
  // How many times a board was played (every finished round, whatever its accuracy).
  function playsOf(id) { return (scores[id] ? scores[id][2] : 0) + (extra.p[id] || 0); }
  // Is a board completed (a round has reached its goal)? A board with no goal: once it has been played.
  function completed(id, goal) { var s = scores[id]; return !!s && (!goal || s[0] >= goal); }

  /* =====================================================================
     2. SMALL HELPERS
     ===================================================================== */
  function fmtTime(secs) {
    secs = Math.round(secs);
    var m = Math.floor(secs / 60), s = secs % 60;
    return m + ':' + (s < 10 ? '0' : '') + s;
  }
  function shuffle(arr) {               // Fisher-Yates shuffle (returns a copy)
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }
  // ---- The look: Edugame Kit's (EduGame.look, its docs/LOOK.md), with the colours, the monkey's faces, and the candles that
  // "look" in edugame.json names ----
  var look = EduGame.look;
  // The monkey beside the question: smiling while it waits and in Learn ("waiting"), excited after a right answer ("right"),
  // confused after a wrong one ("wrong"), winking when the answer is shown ("shown"), and surprised at a click that isn't
  // a mistake ("almost": a part of the country, a disputed place). Only a picture: the line beside the question says the
  // same in words.
  function face(mood) { look.face($('monkey'), mood); }
  // Small pictures on buttons: Learn's pages and the menu's optional games.
  var ICONS = {
    regions: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round" d="M4 7l5-3 6 2 5-2-1 7 1 6-6 3-5-2-6 1 2-6z"/><path d="M10 4.5l1 6-6 2.5M11 10.500l8 .5" fill="none" stroke="currentColor" stroke-width="1.8"/></svg>',
    capitals: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10.5" fill="#fffdf8" stroke="#0f2942" stroke-width="2"/><path fill="#0f2942" d="M12 5.500l1.700 4.200 4.500.3-3.500 2.900 1.100 4.400L12 14.900l-3.800 2.400 1.100-4.400L5.800 10l4.500-.3z"/></svg>',
    flags: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 2v21" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/><path d="M6 3.500c4-2 7 2 14 0v10c-7 2-10-2-14 0z" fill="#d55e00" stroke="#0f2942" stroke-width="1.5" stroke-linejoin="round"/></svg>',
    // a speech bubble: the Languages game (the Guianas)
    languages: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="#fffdf8" stroke="#0f2942" stroke-width="2" stroke-linejoin="round" d="M4 3.500h16a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2h-9l-5 4.500v-4.500H4a2 2 0 0 1-2-2v-10a2 2 0 0 1 2-2z"/><path d="M6.500 8.500h11M6.500 12.500h7" stroke="#0f2942" stroke-width="2" stroke-linecap="round"/></svg>',
    flame: '<svg viewBox="0 0 20 28" aria-hidden="true"><path fill="#f59420" d="M10 0c1 5 7 8 8 15 1 8-4 12-8 12S1 23 2 15c.4-3 2-4 3-6 1 1 1 3 2 3 3-3 1-8 3-12z"/><path fill="#fff0a8" d="M10 13c1 3 4 4 3.500 8-.3 3-2 4-3.500 4s-3.500-1-3.500-4c0-3 3-4 3.500-8z"/></svg>'
  };
  function addIcon(node, name) { if (ICONS[name]) node.insertAdjacentHTML('afterbegin', ICONS[name]); }

  // ---- The game's row and the map's room (index.html, "The game's row") ----
  // The kit puts the row in the header where there's room, so the map gets the rest of the window; otherwise it's a row
  // of its own above the map.
  var bar = look.row({ row: $('row1'), home: $('bar'), area: $('mapWrap'), answer: $('feedback'), over: $('mapTop'), auto: false,
    on: function () { return inGame() && !!g.map; }, fit: fitPrompt });
  function placeRow() {
    document.body.classList.toggle('world', inGame() && !!g.map && !!g.map.wrap && !g.map.window);
    bar.place();
  }
  // The room for the map: everything under the row.
  function mapRoom() { return bar.room(); }
  function fillRoom() { bar.fill($('mapBox')); }
  // The question's words are as big as fits on two lines of the row (a long name in a narrow window: three, smaller).
  function fitPrompt() {
    if (g.mode === 'practice' || g.mode === 'flags') $('prompt').style.fontSize = '';
    else look.fit($('prompt'));
  }
  function show(screenId) {
    ['menu', 'game', 'results', 'learn'].forEach(function (id) { $(id).classList.toggle('hidden', id !== screenId); });
    document.body.classList.toggle('learnPage', screenId === 'learn');
    document.body.classList.toggle('resultsPage', screenId === 'results');
    placeRow();
    checkRotate();
    document.body.style.removeProperty('--pageW');
  }
  // Phones held upright with a wide map: ask for the device to be turned (it can be dismissed; the game still works).
  // (Browsers only allow a real orientation lock in full screen, so this is a request, not a lock - see startGame.)
  var rotateDismissed = false;
  function checkRotate() {
    var need = !rotateDismissed && g && g.map && g.map.orientation === 'horizontal' && !$('game').classList.contains('hidden') &&
               window.innerHeight > window.innerWidth && Math.min(window.innerWidth, window.innerHeight) < 700;
    document.body.classList.toggle('needRotate', !!need);
  }
  function el(tag, cls, text) {         // tiny helper to make an HTML element
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text) e.textContent = text;
    return e;
  }

  // Which game modes does this map offer? A mode must be switched on (the map's "modes" setting,
  // or default_modes in config.js) and the map needs the data for it (capitals / flags).
  var warnedModes = {};
  function modesFor(map) {
    var out = [];
    CONFIG.mode_order.forEach(function (mode) {
      var set = map.modes && map.modes[mode] !== undefined;
      var wanted = set ? !!map.modes[mode] : !!CONFIG.default_modes[mode];
      if (!wanted) return;
      var hasData = mode === 'capitals' ? map.regions.some(function (r) { return r.capital; }) :
                    mode === 'flags'    ? map.regions.some(function (r) { return r.flag; }) :
                    mode === 'languages' ? map.regions.some(function (r) { return r.language; }) : true;
      if (!hasData) {
        if (set && !warnedModes[map.id + mode]) {
          warnedModes[map.id + mode] = true;
          console.warn('Singe Maps: map "' + map.id + '" turns on mode "' + mode + '" but has no ' + (mode === 'capitals' ? 'capitals' : mode) + '.');
        }
        return;
      }
      out.push(mode);
    });
    return out;
  }

  /* =====================================================================
     3. MENU - one card per map, with a button for each game mode
     ===================================================================== */
  function bestLine(id) {
    var s = scores[id];
    return s ? tr('menu.best', { acc: s[0], time: fmtTime(s[1]) }) : tr(playsOf(id) ? 'menu.no_result' : 'menu.not_played');
  }

  // Has any board of this map been played (a round finished, whatever its accuracy)?
  function mapPlayed(map) {
    if (map.globe) return globeBoards(map).some(function (id) { return playsOf(id) > 0; });
    return CONFIG.scored_modes.some(function (mode) { return playsOf(saveId(map, mode)) > 0; });
  }
  // The title above the maps: the name of this set of maps (its package: "World"), or "Choose a map" without one.
  function menuTitle() {
    var c = EG.config.package && EG.config.package.config;
    return c && c.name ? tr(c.name) : tr('menu.title');
  }

  // This set's own picture at the top of its menu (pics/<package>.svg: the picture Kolibri shows, drawn plainer).
  function menuPicture() {
    var pic = $('menuPic'), id = EG.config.package && EG.config.package.id;
    pic.onerror = function () { $('menuTop').classList.add('noPic'); };
    if (id) pic.src = 'pics/' + id + '.svg'; else pic.onerror();
  }
  // Where the maps come from: each map's "credit", said once, closed at the bottom of the menu until it's opened.
  function menuSources() {
    var box = $('menuSources'), seen = {};
    box.innerHTML = '';
    MAPS.forEach(function (map) {
      var text = mapStr(map, 'credit');
      if (text && !seen[text]) { seen[text] = true; box.appendChild(el('p', '', text)); }
    });
  }
  function buildMenu() {
    var list = $('menuList');
    list.innerHTML = '';
    list.className = '';
    $('menuTitle').textContent = menuTitle();
    Array.prototype.forEach.call($('menuUnder').querySelectorAll('.finish, .eg-progress'), function (old) { old.parentNode.removeChild(old); });
    menuSources();
    if (!MAPS.length) {
      list.textContent = tr('menu.no_maps');
    }
    loadErrors.forEach(function (src) { list.appendChild(el('p', 'credit', tr('menu.load_error', { file: src }))); });
    if (MAPS.some(function (m) { return m.group; })) { $('menuDone').textContent = ''; buildGroups(list); return; }
    finishBox();
    // "3 of 40 done": every game mode that has an accuracy goal, done once a round has reached it. (Modes with no goal,
    // like most maps' Capitals and Flags, are not counted.)
    var count = { done: 0, total: 0 };
    MAPS.forEach(function (map) {
      if (map.card && MAPS.some(function (m) { return m.id === map.card; })) return;   // (its buttons are on that map's card)
      var card = el('div', 'mapCard');
      if (map.image) {                                // optional picture, floated right (see .mapImg in index.html)
        var pic = el('img', 'mapImg');
        pic.src = map.image;
        pic.alt = '';                                  // decorative: the map name is right next to it
        pic.title = mapStr(map, 'name');               // hover text: the map's name
        pic.onerror = function () { pic.style.display = 'none'; };
        card.appendChild(pic);
      }
      if (map.globe) { globeCard(card, map, count); list.appendChild(card); return; }
      card.appendChild(el('h3', '', mapStr(map, 'name')));
      card.appendChild(el('div', 'blurb', mapStr(map, 'blurb') || ''));
      langNote(card, map);
      var row = el('div', 'modes');
      // LEARN FIRST (a map's "learn_first" setting): until one of its games has been played, the map has one button,
      // Play, which opens Learn; Learn then has a Play button of its own. After that it has every mode's button.
      if (map.learn_first && !mapPlayed(map)) {
        var p = el('button', 'modeBtn');
        p.setAttribute('data-map', map.id); p.setAttribute('data-mode', 'practice');
        p.appendChild(el('b', '', tr('menu.play')));
        p.appendChild(el('small', '', tr('menu.learn_first')));
        p.onclick = function () { startGame(map, 'practice'); };
        row.appendChild(p);
        modesFor(map).forEach(function (mode) { var goal = goalFor(map, mode); if (mode !== 'practice' && goal) count.total++; });
      } else {
        // ONE CARD, TWO MAPS: a map listed with "card": this map's id (the regions of the Japan, Korea, and Taiwan map,
        // drawn from the same shapes as its countries) has its buttons on this card, after this map's own; Learn first.
        var btns = [];
        [map].concat(MAPS.filter(function (m) { return m.card === map.id; })).forEach(function (m) {
          modesFor(m).forEach(function (mode) { btns.push({ map: m, mode: mode }); });
        });
        btns.sort(function (a, b) { return (a.mode === 'practice' ? 0 : 1) - (b.mode === 'practice' ? 0 : 1); });
        btns.forEach(function (x) {
          var m = x.map, mode = x.mode;
          var b = el('button', 'modeBtn');
          b.setAttribute('data-map', m.id); b.setAttribute('data-mode', mode);
          b.appendChild(el('b', '', modeLabel(mode, m)));
          if (mode === 'practice') {
            b.appendChild(el('small', '', tr('menu.practice_hint')));
          } else {
            var id = saveId(m, mode), goal = goalFor(m, mode);
            if (goal) b.appendChild(el('small', 'goal', tr('menu.goal', { pct: goal })));
            statusLines(b, id, goal, count);
          }
          b.onclick = function () { startGame(m, mode); };
          row.appendChild(b);
        });
      }
      card.appendChild(row);
      list.appendChild(card);
    });
    $('menuDone').textContent = count.total ? tr('menu.done', { n: count.done, total: count.total }) : '';
    if (count.total) $('menuUnder').insertBefore(look.progress(count.done, count.total), $('menuDone'));
  }
  /* ---- The menu of a set in groups (the Countries of the world: maps with a "group" setting) ----
     At the top, what finishes the set; then the maps in groups: Practice, Final review, and Extra. A map's main game
     ("regions": Countries) has a big button with its goal; its other games are smaller, under "Optional". A game's
     button opens Learn, for that game, until the game has been played once (whatever the result). After that it opens
     the game, and a small Learn button beside it opens Learn. docs/GUIDE.md, "The menu in groups", explains it. */
  // "To finish this set" on a menu without groups whose set has required games (Globe basics), in the set's own words
  // ("finish" in its package's config: a word in lang/, with _done for when it's finished).
  function finishBox() {
    var c = EG.config.package && EG.config.package.config;
    if (!requiredGames().length || !c || !c.finish) return;
    var done = setFinished(), top = el('div', 'finish' + (done ? ' ok' : '')), words = el('div'), won = look.badge();
    words.appendChild(el('b', '', tr(done ? 'menu.finished_title' : 'menu.finish_title')));
    words.appendChild(el('span', '', tr(c.finish + (done ? '_done' : ''))));
    if (!done) won.classList.add('eg-still');
    top.appendChild(won);
    top.appendChild(words);
    $('menuUnder').appendChild(top);
  }
  var GROUPS = ['practice', 'review', 'extra'];
  // How "To finish this set" says it: "in the final review" when there's a practice group before it; with no other group,
  // "Reach 80% in Districts." (one map) or "... on each map." (every map needed, in the same game).
  function finishWords(need) {
    if (MAPS.some(function (m) { return m.group && m.group !== 'review'; })) return '';
    var same = need.every(function (x) { return x.mode === need[0].mode && goalFor(x.map, x.mode) === goalFor(need[0].map, need[0].mode); });
    return need.length === 1 ? '_one' : same && need.length === MAPS.length ? '_each' : '';
  }
  function buildGroups(list) {
    var need = requiredGames(), done = setFinished(), hasPractice = MAPS.some(function (m) { return m.group === 'practice'; });
    list.className = 'groups';
    if (need.length) {
      var top = el('div', 'finish' + (done ? ' ok' : '')), words = el('div');   // (its badge is grey until it's won)
      words.appendChild(el('b', '', tr(done ? 'menu.finished_title' : 'menu.finish_title')));
      words.appendChild(el('span', '', tr((done ? 'menu.finished_how' : 'menu.finish_how') + finishWords(need),
        { pct: goalFor(need[0].map, need[0].mode), mode: modeLabel(need[0].mode, need[0].map) })));
      var won = look.badge();
      if (!done) won.classList.add('eg-still');         // (still to be won)
      top.appendChild(won);
      top.appendChild(words);
      $('menuUnder').appendChild(top);
    }
    // The maps are numbered through all the groups: the number keys open a map's main game (EduGame.arrowNav, below).
    var number = 0;
    // "Next": the first map whose goal isn't reached yet (the extra maps never are), until the set is finished
    var next = done ? null : MAPS.filter(function (m) { return m.group !== 'extra' && !gameDone(m, 'regions'); })[0];
    GROUPS.forEach(function (group) {
      var maps = MAPS.filter(function (m) { return (m.group || 'practice') === group; });
      if (!maps.length) return;
      var sec = el('section', 'mapGroup'), head = el('div', 'groupTop');
      // a set whose maps are all in one group, the final review (a country's map), has no heading: there's nothing to tell apart
      if (group === 'review' && MAPS.every(function (m) { return m.group === 'review'; })) {
        maps.forEach(function (m) { sec.appendChild(groupCard(m, m === next, ++number)); });
        list.appendChild(sec);
        return;
      }
      head.appendChild(el('h3', '', tr(groupWord(group))));
      if (group === 'practice') {
        head.appendChild(look.progress(maps.filter(function (m) { return gameDone(m, 'regions'); }).length, maps.length));
        head.appendChild(el('span', 'groupDone', tr('menu.done', { n: maps.filter(function (m) { return gameDone(m, 'regions'); }).length, total: maps.length })));
      }
      sec.appendChild(head);
      if (group !== 'review' || hasPractice) sec.appendChild(el('p', 'groupAbout', tr(groupWord(group) + '_about')));
      maps.forEach(function (m) { sec.appendChild(groupCard(m, m === next, ++number)); });
      list.appendChild(sec);
    });
  }
  // A group's heading: the set's own words if it has them ("groups" in its package's config: { practice: 'menu.group_x' }),
  // otherwise the usual ones. Its line under it is the same key with "_about".
  function groupWord(group) {
    var own = EG.config.package && EG.config.package.config && EG.config.package.config.groups;
    return (own && own[group]) || 'menu.group_' + group;
  }
  // The small map on a card (maps/<map>/small.js, drawn by tools/pictures.js): the continent, this map's places coloured.
  function smallMap(map) {
    var all = window.SingeSmallMaps && window.SingeSmallMaps[map.file], mine = all && all.maps[map.id];
    if (!mine) return null;
    var s = svgEl('svg', { viewBox: '0 0 ' + all.size + ' ' + all.size, 'class': 'mini' + (gameDone(map, 'regions') ? ' met' : ''), 'aria-hidden': 'true' });
    s.appendChild(svgEl('path', { d: all.shapes.join('') }));
    s.appendChild(svgEl('path', { d: mine.map(function (k) { return all.shapes[k]; }).join(''), 'class': 'in' }));
    ((all.dots || {})[map.id] || []).forEach(function (d) { s.appendChild(svgEl('circle', { cx: d[0], cy: d[1], r: all.dot })); });
    return s;
  }
  // One game's button, with a small Learn button beside it once the game has been played. fill(button, played) adds its words.
  function gameButton(map, mode, cls, fill) {
    var n = playsOf(saveId(map, mode)), box = el('div', 'gameBox ' + cls), b = el('button', 'modeBtn');
    b.setAttribute('data-map', map.id); b.setAttribute('data-mode', mode);
    b.onclick = function () { if (n || !learnGames(map).length) startGame(map, mode); else startGame(map, 'practice', mode); };
    fill(b, n);
    box.appendChild(b);
    if (n && learnGames(map).length) {
      var l = el('button', 'boxLearn', modeLabel('practice'));
      l.setAttribute('data-map', map.id); l.setAttribute('data-mode', 'learn-' + mode);
      l.setAttribute('aria-label', modeLabel('practice') + ': ' + modeLabel(mode, map));
      l.onclick = function () { startGame(map, 'practice', mode); };
      box.appendChild(l);
    }
    return box;
  }
  function groupCard(map, isNext, number) {
    var card = el('div', 'mapCard'), name = el('h4', '', mapStr(map, 'name')), id = 'card_' + map.id;
    name.id = id;
    card.setAttribute('role', 'group'); card.setAttribute('aria-labelledby', id);   // (which map a "Countries" button is for)
    var small = smallMap(map);
    if (small) card.appendChild(small);
    else if (map.image) {                              // a country's map: its flag (the picture its set has on the website's menu)
      var flag = el('img', 'cardFlag');
      flag.src = map.image; flag.alt = '';
      flag.onerror = function () { flag.parentNode.removeChild(flag); };
      card.appendChild(flag);
    }
    card.appendChild(name);
    card.appendChild(el('div', 'blurb', mapStr(map, 'blurb') || ''));
    langNote(card, map);
    var modes = modesFor(map).filter(function (m) { return m !== 'practice'; });
    if (modes.indexOf('regions') >= 0) {
      var goal = goalFor(map, 'regions'), met = gameDone(map, 'regions'), board = saveId(map, 'regions');
      card.appendChild(gameButton(map, 'regions', 'main' + (met ? ' met' : '') + (isNext ? ' next' : ''), function (b, n) {
        var words = el('span', 'words'), title = el('b', '', modeLabel('regions', map)), line = el('small', 'line');
        if (isNext) { title.appendChild(document.createTextNode(' ')); var tag = el('span', 'nextTag', tr('kit.menu_next')); addIcon(tag, 'flame'); title.appendChild(tag); }
        words.appendChild(title);
        if ((map.required || []).indexOf('regions') >= 0) words.appendChild(el('small', 'need', tr('menu.needed')));
        function add(text, cls) {
          if (line.firstChild) line.appendChild(el('span', 'sep', ' \u00b7 '));
          line.appendChild(el('span', cls || '', text));
        }
        if (goal) add(met ? tr('menu.goal_met') : tr('menu.goal', { pct: goal }), 'goal');
        add(n ? bestLine(board) : tr('menu.learn_first'));
        if (n) add(tr('menu.played', { n: n }));
        words.appendChild(line);
        // its number (the key that opens it) until the goal is reached, then the badge
        b.setAttribute('data-number', number);
        var no = look.mark(number, met);
        no.setAttribute('aria-hidden', 'true');
        b.appendChild(no);
        b.appendChild(words);
      }));
    }
    modes = modes.filter(function (m) { return m !== 'regions'; });
    if (modes.length) {
      var more = el('div', 'optional');
      more.appendChild(el('span', 'optionalLabel', tr('menu.optional')));
      modes.forEach(function (mode) {
        more.appendChild(gameButton(map, mode, 'small', function (b, n) {
          var words = el('b', '', modeLabel(mode, map));
          addIcon(words, mode);
          b.appendChild(words);
          if (n) b.appendChild(el('small', '', bestLine(saveId(map, mode))));   // (its best result; nothing before it's played)
        }));
      });
      card.appendChild(more);
    }
    return card;
  }

  // The lines under a game's button: its best result (or "Not played yet" / "Goal not reached yet"), how many times it
  // was played, and the green "goal reached" look. Counts it in "x of y done" if it has a goal.
  function statusLines(b, id, goal, count) {
    var n = playsOf(id);
    b.appendChild(el('small', '', scores[id] ? bestLine(id) : tr(n ? 'menu.no_result' : 'menu.not_played')));
    if (n) b.appendChild(el('small', '', tr('menu.played', { n: n })));
    if (goal && completed(id, goal)) { b.classList.add('met'); b.title = tr('menu.goal_met'); b.appendChild(look.badge()); }
    if (goal) { count.total++; if (completed(id, goal)) count.done++; }
  }
  function langNote(card, map) {
    if (lang !== DEFAULT_LANG && !mapTextFor(map)) {     // no translation: say which language it is in
      var note = el('div', 'langNote', tr('menu.default_only', { 'default': languageName(DEFAULT_LANG) }));
      note.title = tr('menu.default_only_hint', { language: languageName(lang) });
      card.appendChild(note);
    }
  }

  /* =====================================================================
     3b. PROJECTION (only for maps that use one, like the United States)
     Same maths as albers() in tools/map_generation.py - keep the two in step.
     ===================================================================== */
  function albers(lon, lat, p) {            // lon/lat -> flat x, y on a unit sphere
    var rad = Math.PI / 180;
    var n = (Math.sin(p.p1 * rad) + Math.sin(p.p2 * rad)) / 2;
    var c = Math.pow(Math.cos(p.p1 * rad), 2) + 2 * n * Math.sin(p.p1 * rad);
    var rho0 = Math.sqrt(c - 2 * n * Math.sin(p.lat0 * rad)) / n;
    var dl = ((lon - p.lon0 + 540) % 360) - 180;          // wraps across the 180th meridian
    var rho = Math.sqrt(c - 2 * n * Math.sin(lat * rad)) / n, theta = n * dl * rad;
    return [rho * Math.sin(theta), rho0 - rho * Math.cos(theta)];
  }
  // Where on the SVG a longitude/latitude lies for this map and region (regions with an
  // "inset", such as Alaska, are moved and resized, so their capitals must be too).
  function millerY(lat) {                   // Miller cylindrical, in degree-equivalents (same as miller() in tools/world.py)
    var r = Math.max(-89, Math.min(89, lat)) * Math.PI / 180;
    return 1.25 * Math.log(Math.tan(Math.PI / 4 + 0.4 * r)) * 180 / Math.PI;
  }
  // Position inside one of the boxes under a world map (a copy of the world, enlarged).
  function insetXY(ins, lon, lat) {
    var dl = lon - ins.lon0;
    while (dl < -90) dl += 360;
    while (dl > 270) dl -= 360;
    return [ins.x + dl * ins.s, ins.y + (millerY(ins.lat1) - millerY(lat)) * ins.s];
  }
  function inInset(ins, lon, lat) {
    var dl = lon - ins.lon0;
    while (dl < -90) dl += 360;
    while (dl > 270) dl -= 360;
    return dl >= 0 && dl <= ins.lon1 - ins.lon0 && lat >= ins.lat0 && lat <= ins.lat1;
  }
  function toXY(map, region, lon, lat) {
    var k = map.scale || 100, P, ins = region && region.inset;
    if (map.wrap) return [(lon + 180) * k * (map.projection.x_scale || 1), (millerY(map.projection.lat_top) - millerY(lat)) * k];   // (x_scale: the British Isles map is squeezed sideways)
    if (!map.projection) { var b = map.bounds; return [(lon - b[0]) * k, (b[3] - lat) * k]; }
    if (ins) {
      P = albers(lon, lat, ins.proj);
      if (ins.rot) { var cr = Math.cos(ins.rot), sr = Math.sin(ins.rot); P = [P[0] * cr - P[1] * sr, P[0] * sr + P[1] * cr]; }
      P = [ins.qx + (P[0] - ins.ax) * ins.s, ins.qy + (P[1] - ins.ay) * ins.s];
    } else {
      P = albers(lon, lat, map.projection);
    }
    return [(P[0] - map.origin[0]) * k, (map.origin[1] - P[1]) * k];
  }

  /* =====================================================================
     3c. GLOBE MAPS (Continents, Tectonic plates; drawn on a globe that turns: js/globe.js)
     A globe map has MODELS: ways of putting the same pieces (of land, or of the Earth's crust) together into the
     places of a game (maps/continents/settings.js explains the settings). Its menu card shows the models on a
     slider (circles joined by lines; on the Continents map it splits into two lanes and joins again); a circle starts
     that model's game, Play the one played last. Its Learn page (#learn) shows the chosen model on the globe, what
     each step adds, and what each place is (click its name, or the place on the globe).
     ===================================================================== */
  function globeModel(map, id) { return map.models.filter(function (m) { return m.id === id; })[0] || null; }
  function globeBoard(map, model) { return model.board || map.id; }
  function globeBoards(map) {
    var out = [];
    map.models.forEach(function (m) { var b = globeBoard(map, m); if (out.indexOf(b) < 0) out.push(b); });
    return out;
  }
  function globeSaved(map) { return extra.m[map.id] || (extra.m[map.id] = {}); }
  // The model Play starts: the one played last, else the map's default.
  function globeLast(map) {
    var m = extra.m[map.id];
    return globeModel(map, m && m.last) || globeModel(map, map.default_model) || map.models[0];
  }
  // Words of a globe map, translated when its language file has them: a model's (kind 'models'), a place's
  // ('regions', by its English name) or the Learn page's ('learn').
  function globeStr(map, kind, id, field) {
    var t = mapTextFor(map), x = t && t[kind];
    if (kind === 'learn') return (x && x[id] !== undefined ? x[id] : map.learn[id]) || '';
    x = x && x[id];
    if (x && x[field]) return x[field];
    var src = kind === 'models' ? globeModel(map, id) : map.groups[id];
    return (src && src[field]) || (field === 'name' ? id : '');
  }
  // The map of one model's game: its places are the model's groups of pieces (an empty name: pieces drawn grey,
  // not asked about, like Antarctica in the Olympic model or the minor plates in the major plates' game).
  function playMap(map, model) {
    var d = {}, at = {};
    Object.keys(map).forEach(function (k) { d[k] = map[k]; });
    d.id = globeBoard(map, model); d.model = model; d.base = map; d.regions = [];
    if (model.goal !== undefined) d.pass_accuracy = { regions: model.goal };   // (a model with its own goal: the Indian seas' 100%)
    Object.keys(model.m).forEach(function (piece) {
      var name = model.m[piece], key = '#' + name;
      if (name === false) return;                        // (a piece this model doesn't draw at all: a layer of another box)
      if (at[key] === undefined) {
        at[key] = d.regions.length;
        d.regions.push({ name: name, pieces: [], inactive: !name, off: !name, info: name && map.groups[name] ? 1 : 0 });
      }
      d.regions[at[key]].pieces.push(piece);
    });
    return d;
  }
  // Draw a model on a globe view (SingeGlobe.view): its pieces (data-i: the number of their place in playMap's
  // regions; in colour on the Learn page), then the land over the plates, the borders between places and the edges
  // of the plates.
  function drawGlobeModel(map, model, v, colour) {
    var geo = SingeGlobe.geo(map.shapes), pm = playMap(map, model), water = map.water;
    // The physical maps (tools/physical.py): the land first, under everything ("base"), and lines that are never
    // clicked (country borders, the plates' edges) over it.
    if (geo.base === 'land' && geo.land) v.add(geo.land, 'gbase', v.layer('gbasel'));
    if (geo.background.length) {
      var bg = v.layer('gbg');
      geo.background.forEach(function (b) { v.add(b.geometry, 'gbgline ' + b.cls, bg); });
    }
    // The coasts: every piece's outline, under the pieces. Each piece's own edge (in its colour) covers the outline
    // where two pieces meet, so only the coast shows. (Not for the plates, which cover the whole globe, nor for the
    // water of the Oceans and Seas maps, whose land is drawn over it, nor for maps drawn over their land.)
    if (!geo.lines && !water && !geo.base) {
      var coast = v.layer('gcoasts');
      Object.keys(geo.pieces).forEach(function (p) { v.add(geo.pieces[p], 'gcoast', coast); });
    }
    var regionOf = {};
    pm.regions.forEach(function (r, i) { r.pieces.forEach(function (p) { regionOf[p] = i; }); });
    var layer = v.layer('gpieces'), overLayer = null;
    function piece(p) {
      var i = regionOf[p], r = pm.regions[i];
      if (i === undefined || !geo.pieces[p]) return;
      var kind = geo.kind[p], cls = geo.cls[p] || '', over = geo.over[p];
      var c = colour && r.name && map.groups[r.name] && map.groups[r.name].colour;
      var wet = (water && !over) || / water\b|^water\b/.test(' ' + cls);
      var e = v.add(geo.pieces[p], 'region gp' + (wet ? ' water' : '') + (geo.other[p] ? ' other' : '') +
                    (kind === 'line' ? ' gline' : kind === 'point' ? ' gpoint' : '') + (cls ? ' ' + cls : '') +
                    (r.off ? ' off inactive' : ''), over ? overLayer : layer);
      e.setAttribute('data-i', i);
      if (c) {
        if (kind === 'line') e.style.stroke = c; else { e.style.fill = c; e.style.stroke = c; }
      }
      // A line is thin: a wide, unseen copy over it takes the clicks (and the keyboard's and hover's classes, like
      // the line itself).
      if (kind === 'line' && !r.off) v.add(geo.pieces[p], 'region gp ghit', over ? overLayer : layer).setAttribute('data-i', i);
    }
    geo.order.forEach(function (p) { if (!geo.over[p]) piece(p); });
    if (geo.land && !water && !geo.base) v.add(geo.land, 'gland', v.layer('glandl'));
    var lines = v.layer('glines');
    geo.borders.forEach(function (b) { if (model.m[b.a] !== model.m[b.b]) v.add(b.geometry, 'gborder', lines); });
    if (geo.lines) v.add(geo.lines, 'gedge', lines);
    if (geo.land && water) {                     // (the land over the water: it takes clicks, and they do nothing; and the lakes)
      var cover = v.layer('gcoverl');
      v.add(geo.land, 'gcover', cover);
      if (geo.lakes) v.add(geo.lakes, 'gcover glake', cover);
    }
    overLayer = v.layer('gover');                // (the places over the land of a water map: islands, peninsulas, capes)
    geo.order.forEach(function (p) { if (geo.over[p]) piece(p); });
    return pm;
  }
  // How a globe starts turned: towards a model's "centre" ([lon, lat]: the Atlantic seas face the Atlantic), else the map's.
  function modelRotate(map) {
    var c = map.model && map.model.centre;
    return c ? [-c[0], -c[1]] : (map.base || map).rotate;
  }
  // Where a place is, to turn the globe to it: its "centre" setting, or the middle of its pieces.
  function groupCentre(map, model, name) {
    var c = map.groups[name] && map.groups[name].centre;
    if (c) return c;
    var geo = SingeGlobe.geo(map.shapes);
    return window.d3.geoCentroid({ type: 'GeometryCollection', geometries: Object.keys(model.m).filter(function (p) {
      return model.m[p] === name && geo.pieces[p];
    }).map(function (p) { return geo.pieces[p]; }) });
  }

  // The slider: a circle for each model, joined by lines (opts: cur = the model shown filled in, done = ids ticked,
  // pick(model) when a circle is chosen).
  function globeSlider(map, opts) {
    var NS = SVG_NS, cols = 0, lanes = { 0: 44, 1: 16, 2: 72 }, svg = document.createElementNS(NS, 'svg');
    map.models.forEach(function (m) { cols = Math.max(cols, m.col || 0); });
    var W = Math.max(160, 44 * cols + 44), X0 = 22, DX = cols ? (W - 2 * X0) / cols : 0;
    var two = map.models.some(function (m) { return m.lane; });
    svg.setAttribute('viewBox', two ? '0 -12 ' + W + ' 112' : '0 20 ' + W + ' 48');
    svg.setAttribute('class', 'gslider');
    svg.style.maxWidth = Math.round(W * 1.06) + 'px';             // (circles keep their size: a short slider stays short)
    function at(m) { return [X0 + (m.col || 0) * DX, lanes[m.lane || 0]]; }
    function mk(tag, attrs, parent, text) {
      var e = document.createElementNS(NS, tag);
      Object.keys(attrs).forEach(function (k) { e.setAttribute(k, attrs[k]); });
      if (text !== undefined) e.textContent = text;
      (parent || svg).appendChild(e);
      return e;
    }
    var laneNames = globeStr(map, 'learn', 'lane_names') || [];     // (translated: the language file's learn.lane_names)
    (map.learn.lanes || []).forEach(function (l, k) {
      mk('text', { x: X0 + l.col * DX, y: l.lane === 1 ? -2 : l.lane === 2 ? 98 : 22, 'class': 'glane' }, svg, laneNames[k] || l.text);
    });
    map.models.forEach(function (m) {
      (m.from || []).forEach(function (f) {
        var a = at(globeModel(map, f)), b = at(m), x = (a[0] + b[0]) / 2;
        mk('path', { d: 'M' + a + 'C' + x + ',' + a[1] + ' ' + x + ',' + b[1] + ' ' + b, 'class': 'gtrack' });
      });
    });
    map.models.forEach(function (m) {
      var cur = m.id === opts.cur, ok = (opts.done || []).indexOf(m.id) >= 0;
      var n = mk('g', { transform: 'translate(' + at(m) + ')', 'class': 'gnode' + (cur ? ' cur' : '') + (ok ? ' ok' : ''),
                        tabindex: '0', role: 'button', 'data-model': m.id,
                        'aria-label': globeStr(map, 'models', m.id, 'title') + (ok ? ' (' + tr('menu.goal_met') + ')' : '') });
      if (cur) n.setAttribute('aria-current', 'true');
      mk('title', {}, n, globeStr(map, 'models', m.id, 'title'));
      mk('circle', { r: cur ? 14 : 11 }, n);
      mk('text', { dy: 4 }, n, ok && !cur ? '✓' : m.label);
      function go(e) { e.preventDefault(); e.stopPropagation(); opts.pick(m); }
      n.addEventListener('click', go);
      n.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') go(e); });
    });
    return svg;
  }

  // The slider in a box that scrolls sideways on a narrow screen (its circles keep a size that can be tapped).
  function sliderWrap(map, opts) {
    var w = el('div', 'gSliderWrap'), svg = globeSlider(map, opts);
    svg.style.minWidth = Math.min(parseFloat(svg.style.maxWidth), 460) + 'px';
    w.appendChild(svg);
    return w;
  }
  // The menu card of a globe map: Learn and Play next to its name (until it has been played, only Play, which opens
  // Learn: the map's "learn_first"), the slider (once played) and how each of its boards is going.
  function globeCard(card, map, count) {
    if (map.menu_style === 'boxes') { globeBoxes(card, map, count); return; }
    var fresh = map.learn_first && !mapPlayed(map), last = globeLast(map), saved = extra.m[map.id] || {};
    var head = el('div', 'gHead'), btns = el('span', 'gBtns');
    head.appendChild(el('h3', '', mapStr(map, 'name')));
    function btn(mode, text, go, main) {
      var b = el('button', 'modeBtn gBtn' + (main ? ' main' : ''), text);
      b.setAttribute('data-map', map.id); b.setAttribute('data-mode', mode);
      b.onclick = go;
      btns.appendChild(b);
    }
    if (!fresh) btn('practice', modeLabel('practice'), function () { showLearn(map); });
    btn('play', tr('menu.play'), function () { if (fresh) showLearn(map); else startGame(playMap(map, last), 'regions'); }, true);
    head.appendChild(btns);
    card.appendChild(head);
    card.appendChild(el('div', 'blurb', fresh ? mapStr(map, 'blurb') || '' : globeStr(map, 'models', last.id, 'title')));
    langNote(card, map);
    if (!fresh) card.appendChild(sliderWrap(map, { cur: last.id, done: saved.done || [],
      pick: function (m) { startGame(playMap(map, m), 'regions'); } }));
    var boards = globeBoards(map), st = el('div', 'gStatus');
    boards.forEach(function (id) {
      var m = map.models.filter(function (x) { return globeBoard(map, x) === id; }), goal = modelGoal(map, m[0]);
      var line = el('div', 'gLine'), n = playsOf(id), parts = [];
      if (goal) parts.push(tr('menu.goal', { pct: goal }));
      parts.push(scores[id] ? bestLine(id) : tr(n ? 'menu.no_result' : 'menu.not_played'));
      if (n) parts.push(tr('menu.played', { n: n }));
      if (boards.length > 1) line.appendChild(el('b', '', globeStr(map, 'models', m[0].id, 'title') + ': '));
      line.appendChild(document.createTextNode(parts.join(' \u00b7 ')));
      if (goal && completed(id, goal)) { line.classList.add('met'); line.title = tr('menu.goal_met'); }
      if (goal) { count.total++; if (completed(id, goal)) count.done++; }
      st.appendChild(line);
    });
    card.appendChild(st);
  }

  function modelGoal(map, model) { return model.goal !== undefined ? +model.goal : goalFor(map, 'regions'); }
  function modelPlayed(map, model) { return playsOf(globeBoard(map, model)) > 0; }

  // The menu card of a globe map shown as BOXES (the "menu_style": 'boxes' of the Seas and Tectonic plates maps): one box
  // per model, like a map's mode buttons. The box plays its model; a small Learn button sits at its bottom. Until a box's model has
  // been played (learn first), it has no Learn button and the box opens Learn.
  function globeBoxes(card, map, count) {
    card.appendChild(el('h3', '', mapStr(map, 'name')));
    card.appendChild(el('div', 'blurb', mapStr(map, 'blurb') || ''));
    langNote(card, map);
    var row = el('div', 'gBoxes');
    map.models.forEach(function (m) {
      var id = globeBoard(map, m), goal = modelGoal(map, m), fresh = map.learn_first && !modelPlayed(map, m);
      var box = el('div', 'gBox'), b = el('button', 'modeBtn');
      b.setAttribute('data-map', map.id); b.setAttribute('data-mode', 'model-' + m.id);
      b.appendChild(el('b', '', globeStr(map, 'models', m.id, 'title')));
      if (goal) b.appendChild(el('small', 'goal', tr('menu.goal', { pct: goal })));
      if (fresh) b.appendChild(el('small', '', tr('menu.learn_first')));
      var holder = { total: 0, done: 0 };
      statusLines(b, id, goal, holder);
      count.total += holder.total; count.done += holder.done;
      b.onclick = function () { if (fresh) showLearn(map, m); else startGame(playMap(map, m), 'regions'); };
      box.appendChild(b);
      if (!fresh) {
        box.classList.add('hasLearn');
        var l = el('button', 'gBoxLearn', modeLabel('practice'));
        l.setAttribute('data-map', map.id); l.setAttribute('data-mode', 'learn-' + m.id);
        l.setAttribute('aria-label', modeLabel('practice') + ': ' + globeStr(map, 'models', m.id, 'title'));
        l.onclick = function () { showLearn(map, m); };
        box.appendChild(l);
      }
      row.appendChild(box);
    });
    card.appendChild(row);
  }

  // ---- The Learn page of a globe map ----
  var learn = { map: null, model: null, view: null, sel: null };
  function showLearn(map, model) {
    if (g.timer) clearInterval(g.timer);
    zc = null; kbClear(); hideTip(); closeInfo();
    learn.map = map; learn.view = null;
    learn.model = model || globeLast(map);
    learn.sel = learn.model.focus || null;
    drawLearn();
    show('learn');
    if (learn.sel) learn.view.turnTo(groupCentre(map, learn.model, learn.sel), true);
    window.scrollTo(0, 0);
  }
  function leaveLearn() {
    var map = learn.map;
    learn.map = null; learn.view = null;
    buildMenu();
    show('menu');
    var b = map && $('menuList').querySelector('.gBtn[data-map="' + map.id + '"], .gBox .modeBtn[data-map="' + map.id + '"]');
    if (b) b.focus();
  }
  function learnName(name) { return regionStr(learn.map, { name: name }, 'name'); }
  // Everything on the page (again after another language is chosen, or another model).
  function drawLearn() {
    var map = learn.map, model = learn.model;
    $('learnTitle').textContent = globeStr(map, 'learn', 'heading');
    $('learnIntro').textContent = globeStr(map, 'learn', 'intro');
    $('learnPlay').textContent = tr('learn.play', { model: globeStr(map, 'models', model.id, 'short') });
    $('learnDrag').textContent = tr('learn.drag');
    $('learnCredit').textContent = mapStr(map, 'credit') || '';
    var box = $('learnSliderBox');
    box.innerHTML = '';
    function pick(m) {
      learn.model = m; learn.sel = m.focus || null; drawLearn();
      if (learn.sel) learn.view.turnTo(groupCentre(map, m, learn.sel));
      else if (m.centre) learn.view.turnTo(m.centre);
      var n = $('learnSliderBox').querySelector('[data-model="' + m.id + '"]');
      if (n) n.focus();
    }
    if (map.menu_style === 'boxes') {                 // (a map shown as boxes: a button for each model)
      var row = el('div', 'gChoices');
      map.models.forEach(function (m) {
        var b = el('button', 'gChoice' + (m.id === model.id ? ' cur' : ''), globeStr(map, 'models', m.id, 'title'));
        b.setAttribute('data-model', m.id);
        b.setAttribute('aria-pressed', m.id === model.id ? 'true' : 'false');
        b.onclick = function () { pick(m); };
        row.appendChild(b);
      });
      box.appendChild(row);
    } else {
      box.appendChild(sliderWrap(map, { cur: model.id, done: (extra.m[map.id] || {}).done || [], pick: pick }));
    }
    $('learnModel').textContent = globeStr(map, 'models', model.id, 'title');
    // the key: each place of this model, a button that shows what it is
    var key = $('learnKey'), names = [];
    key.innerHTML = '';
    Object.keys(model.m).forEach(function (p) { var n = model.m[p]; if (n && names.indexOf(n) < 0) names.push(n); });
    names.sort(function (a, b) { return learnName(a).localeCompare(learnName(b), lang); });
    names.forEach(function (n) {
      var li = el('li'), b = el('button', 'keyItem' + (n === learn.sel ? ' sel' : '')), sw = el('i');
      sw.style.background = (map.groups[n] && map.groups[n].colour) || '';
      b.appendChild(sw);
      b.appendChild(document.createTextNode(learnName(n)));
      b.setAttribute('aria-pressed', n === learn.sel ? 'true' : 'false');
      b.onclick = function () { learnSelect(n, true); };
      li.appendChild(b);
      key.appendChild(li);
    });
    // the globe, turned and zoomed as before
    var old = learn.view, v = SingeGlobe.view({ cls: 'learnGlobe', rotate: old ? old.rotation() : modelRotate({ model: model, rotate: map.rotate }) });
    if (old) v.setZoom(old.zoom());
    drawGlobeModel(map, model, v, true);
    v.svg.addEventListener('click', function (e) {
      if (v.moved) { v.moved = false; return; }
      var i = e.target.getAttribute && e.target.getAttribute('data-i');
      var pm = playMap(map, learn.model), r = i !== null && pm.regions[+i];
      if (r && r.name) learnSelect(r.name, false);
    });
    v.svg.addEventListener('pointermove', function (e) {
      if (e.pointerType === 'touch' || v.moved) return;
      var i = e.target.getAttribute && e.target.getAttribute('data-i'), r = i !== null && playMap(map, learn.model).regions[+i];
      if (r && r.name) showTip(learnName(r.name), e.clientX, e.clientY); else hideTip();
    });
    v.svg.addEventListener('pointerleave', hideTip);
    $('learnGlobe').innerHTML = '';
    $('learnGlobe').appendChild(v.svg);
    learn.view = v;
    markSel();
    learnInfo();
    // other ideas (Continents: the Arctic, the Horn of Africa ...), closed until opened
    var others = globeStr(map, 'learn', 'others') || [], more = $('learnMore');
    more.classList.toggle('hidden', !others.length);
    $('learnMoreTitle').textContent = globeStr(map, 'learn', 'others_title');
    var dl = $('learnMoreList');
    dl.innerHTML = '';
    others.forEach(function (o) { dl.appendChild(el('dt', '', o.name)); dl.appendChild(el('dd', '', o.text)); });
  }
  function markSel() {
    var v = learn.view, pm = playMap(learn.map, learn.model);
    v.svg.classList.toggle('hasSel', !!learn.sel);
    var els = v.svg.querySelectorAll('.gp');
    for (var k = 0; k < els.length; k++) {
      var r = pm.regions[+els[k].getAttribute('data-i')];
      els[k].classList.toggle('sel', !!r && r.name === learn.sel);
    }
    var keys = $('learnKey').querySelectorAll('.keyItem');
    for (k = 0; k < keys.length; k++) {
      var on = keys[k].textContent === (learn.sel ? learnName(learn.sel) : null);
      keys[k].classList.toggle('sel', on);
      keys[k].setAttribute('aria-pressed', on ? 'true' : 'false');
    }
  }
  // Choose a place: its information, and the globe turns to it (from the key; a click on the globe doesn't turn it).
  function learnSelect(name, turn) {
    learn.sel = name;
    markSel();
    learnInfo(name);
    if (turn) learn.view.turnTo(groupCentre(learn.map, learn.model, name));
  }
  // The information box: a place's (when one was chosen) or the model's step (what it adds, and why).
  function learnInfo(name) {
    var map = learn.map, H = function (k) { return (globeStr(map, 'learn', 'headings') || {})[k] || ''; };
    var src = name ? ['regions', name] : ['models', learn.model.id];
    $('learnInfoTitle').textContent = name ? learnName(name) : globeStr(map, 'models', learn.model.id, 'add');
    var dl = $('learnInfoList');
    dl.innerHTML = '';
    ['a', 'b', 'c'].forEach(function (k) {
      var text = globeStr(map, src[0], src[1], k);
      if (!text && !name && learn.model.focus) text = globeStr(map, 'regions', learn.model.focus, k);   // (a step that adds a place: that place's)
      if (!text) return;
      dl.appendChild(el('dt', '', H(k)));
      dl.appendChild(el('dd', '', text));
    });
    EduGame.say($('learnInfoTitle').textContent);
  }
  $('learnBack').onclick = leaveLearn;
  $('learnPlay').onclick = function () { startGame(playMap(learn.map, learn.model), 'regions'); };

  /* =====================================================================
     4. DRAWING THE MAP
     Converts each region's [lon,lat] points to SVG coordinates.
     ===================================================================== */
  function buildSvg(map) {
    var b = map.bounds, k = map.scale || 100;
    var w = map.projection ? map.size[0] : Math.round((b[2] - b[0]) * k);
    var h = map.projection ? map.size[1] : Math.round((b[3] - b[1]) * k);
    var svg = document.createElementNS(SVG_NS, 'svg');
    svg.setAttribute('viewBox', '0 0 ' + w + ' ' + h);
    function addRegion(r, i) {
      var d = r.d || '';                 // ready-made path wins if supplied (a place that is only a circle has none: a cape)
      if (!d && r.poly) {
        d = 'M' + r.poly.map(function (p) {
          return ((p[0] - b[0]) * k).toFixed(1) + ',' + ((b[3] - p[1]) * k).toFixed(1);
        }).join('L') + 'Z';
      }
      var path = document.createElementNS(SVG_NS, 'path');
      path.setAttribute('d', d);
      var cls = r.inactive ? (r.off ? 'region inactive off' : 'region inactive') : 'region';
      if (r.kind === 'water') cls += ' water';         // (a bay or estuary: drawn as water, Sierra Leone's coast map)
      if (r.kind === 'river') cls += ' water river';   // (a river: a band of water, lighter; a tributary is faint and off)
      if (r.kind === 'lake') cls += ' water lakeplace';   // (a lake: darker, with a white edge)
      if (r.kind === 'range') cls += ' range';         // (a mountain range: its own colour, over the land regions)
      if (r.tone) cls += ' tone-' + r.tone;            // (a land colour before it is answered: Sierra Leone's land map)
      path.setAttribute('class', cls);
      path.setAttribute('data-name', r.name);
      path.setAttribute('data-i', i);    // index back into map.regions
      svg.appendChild(path);
    }
    // grey neighbours ("off": France's) first, then the boxes of moved regions (Alaska, Réunion), which hide whatever is
    // under them (an opaque sea-coloured back, then the box), then the grey neighbours drawn INSIDE a box (Brazil and
    // Suriname beside French Guiana), then the regions in the game
    map.regions.forEach(function (r, i) { if (r.off && !r.inset) addRegion(r, i); });
    (map.frames || []).forEach(function (f) {          // outlines around regions that were moved (e.g. Alaska)
      var pts = f.pts.map(function (p) { return p.join(','); }).join(' ');
      ['frame-back', 'frame'].forEach(function (cls) {
        var box = document.createElementNS(SVG_NS, 'polygon');
        box.setAttribute('class', cls);
        box.setAttribute('points', pts);
        svg.appendChild(box);
      });
    });
    map.regions.forEach(function (r, i) { if (r.off && r.inset) addRegion(r, i); });
    map.regions.forEach(function (r, i) { if (!r.off) addRegion(r, i); });
    return svg;
  }

  // CIRCLES. Two kinds of round click targets sit on top of the regions:
  //   .cap  capital city (Capitals mode, and Learn's Capitals page). A <g> holding a click area, a ring and a dot
  //   .mk   marker of a tiny region (Regions / Flags modes, and Learn). Shown only while the region is smaller than
  //         "marker_px" on screen, so tiny countries and small island chains can be found
  // They're all one size, and keep it while zooming. Circles too close to each other are moved apart, never made
  // smaller: just far enough that none overlap, with a line back to the real place from one moved well away. Zooming in
  // makes room, so they move less and less, until each is at its real place (spread, below).
  var BIG_SZ = 400;                  // regions bigger than this (map units) never need a marker
  // A circle's radius on screen (px: screen pixels in a map unit). Smaller on the whole World, whose circles are the most,
  // and smaller again where all of it is on a phone's screen; zooming in brings them back to full size.
  function circlePx(px) {
    if (g.wrap && !g.view) return Math.max(4.5, Math.min(7.5, px * g.map.size[0] * 0.0065));
    return document.body.classList.contains('eg-narrow') ? 8.5 : 10;
  }
  var CIRCLE_GAP = 1.5;              // room between two circles, in screen pixels

  // Where each capital goes: [{ i: region number, x, y }] on the main map, or inside box "ins" of a world map.
  function capList(map, ins) {
    var out = [], twins = twinsShared();
    map.regions.forEach(function (r, i) {
      if (twins && r.capHost !== undefined) return;                     // a twin capital shares its twin's circle (see buildMaps)
      // the capitals this circle stands for: one, or (twin capitals) both, with the circle in the middle
      var caps = ((twins && r.capMembers) || [i]).map(function (j) { return map.regions[j].capital; }).filter(function (c) {
        return c && !(g.mode === 'practice' && c.hideInPractice);       // e.g. Washington D.C. is only a region in Learn
      });
      if (!caps.length) return;
      var ll = [0, 0], nat = caps.length === 1 && caps[0].national, xy;
      caps.forEach(function (c) { ll[0] += c.lonlat[0] / caps.length; ll[1] += c.lonlat[1] / caps.length; });
      if (!ins) xy = caps.length === 1 && caps[0].cut ? caps[0].cut : toXY(map, r, ll[0], ll[1]);   // (cut: in a cut-out box)
      else if (r.ins && r.ins[ins.id] && inInset(ins, ll[0], ll[1])) xy = insetXY(ins, ll[0], ll[1]);
      if (xy) out.push({ i: i, cap: true, x: xy[0], y: xy[1], national: nat, boxed: !ins && inABox(map, r, ll) });
    });
    return out;
  }
  // Is this place, at [lon, lat], in one of the boxes under a World map? Its circle is there, so the main map shows its own
  // only once it's zoomed in (layCircles): the Caribbean's are far too many for the whole World.
  function inABox(map, r, ll) { return (map.insets || []).some(function (ins) { return r.ins && r.ins[ins.id] && inInset(ins, ll[0], ll[1]); }); }
  // Where each tiny-region marker goes: [{ i, x, y, sz }]. A place made of several parts (Spain's on the Africa maps) has
  // one for each part.
  function markerList(map, ins) {
    var out = [];
    map.regions.forEach(function (r, i) {
      if (r.inactive) return;
      if (!ins) {
        var boxed = (map.insets || []).some(function (b) { return r.ins && r.ins[b.id]; });
        (r.parts || [r]).forEach(function (p) { if (p.mk && p.sz < BIG_SZ) out.push({ i: i, name: p.name, x: p.mk[0], y: p.mk[1], sz: p.sz, boxed: boxed }); });
      } else {
        ((r.ins && r.ins[ins.id]) || []).forEach(function (p) { if (p.sz < BIG_SZ) out.push({ i: i, x: p.mk[0], y: p.mk[1], sz: p.sz }); });
      }
    });
    return out;
  }
  function circle(cls, i, attr) {
    var c = document.createElementNS(SVG_NS, 'circle');
    c.setAttribute('class', cls);
    if (attr) c.setAttribute(attr, i);
    return c;
  }
  // Draws a group of circles that keep out of each other's way: the main map's, or one box's (ins). Each has its line
  // and the dot at the line's end (.lead, .leadDot), under all the circles. The elements are numbered (data-n: group and
  // number), so both copies of a world map move together.
  function placeCircles(parent, list, ins) {
    if (!list.length) return;
    var at = g.circles.length, leads = svgEl('g', { 'class': 'leads' });
    g.circles.push({ list: list, ins: ins || null });
    parent.appendChild(leads);
    list.forEach(function (c, n) {
      var id = at + ':' + n, e;
      leads.appendChild(svgEl('line', { 'class': 'lead', 'data-n': id }));
      leads.appendChild(svgEl('circle', { 'class': 'leadDot', 'data-n': id }));
      if (!c.cap) {
        e = circle('mk', c.i, 'data-i');
        e.setAttribute('data-name', c.name || g.map.regions[c.i].name);
      } else {
        e = svgEl('g', { 'class': (g.mode === 'practice' ? 'cap found' : 'cap') + (c.national ? ' national' : ''), 'data-c': c.i });   // (Learn: dot shown)
        e.appendChild(circle('hit', c.i, 'data-c'));    // invisible, bigger: easy to tap
        e.appendChild(circle('ring', c.i, 'data-c'));
        e.appendChild(circle('dot', c.i, null));
        if (c.national) e.appendChild(svgEl('path', { 'class': 'star' }));   // a country's capital: a star in place of the dot (Learn, and once found)
      }
      e.setAttribute('data-n', id);
      parent.appendChild(e);
    });
  }
  // Are the capitals' circles on the map? (In Learn with a page for each game: only on the Capitals page.)
  function capsShown() { return g.mode === 'capitals' || (g.mode === 'practice' && (!g.learn || g.learn === 'capitals')); }
  // Are the tiny regions' circles on the map? Not with the capitals, on maps with a page for each game, nor on Learn's
  // Flags page, where every place has its flag.
  function marksShown() { return g.mode !== 'capitals' && g.learn !== 'capitals' && g.learn !== 'flags'; }
  // Do twin capitals (Rome and Vatican City) share a circle? In the Capitals game, and on its Learn page.
  function twinsShared() { return g.mode === 'capitals' || g.learn === 'capitals'; }
  // Add the circles (and Learn's flags) to the map on screen.
  function addCircles(svg, map) {
    g.circles = []; g.flags = [];
    var m = svg.getScreenCTM();
    g.basePx = m && m.a > 0 ? m.a : 1;                // screen pixels per map unit on the whole map
    var vb = g.svg.viewBox.baseVal;
    g.wholeBox = { x: vb.x, y: vb.y, w: vb.width, h: vb.height };
    function add(parent, ins) {
      placeCircles(parent, (marksShown() ? markerList(map, ins) : []).concat(capsShown() ? capList(map, ins) : []), ins);
      if (g.learn === 'flags') placeFlags(parent, map, ins);
      if (g.learn === 'languages' && !ins) placeLangs(parent, map);
    }
    if (!g.wrap) { add(svg, null); return; }          // a flat map: capitals, and the circles of its tiny places (if any)
    add(g.tile, null);
    (map.insets || []).forEach(function (ins) { add(g.strip, ins); });
    if (g.infinite || g.across) {                     // second copy of the world, one world-width to the right
      var copy = g.tile.cloneNode(true);
      copy.setAttribute('transform', 'translate(' + map.size[0] + ',0)');
      g.svg.appendChild(copy);
    }
  }

  // MOVED APART. Moves points until every two are "need" apart, each as near its real place as the others let it:
  // they push each other away, and are pulled back a little each time. pts: [{ x, y (now), x0, y0 (real) }] in screen
  // pixels; still: points that don't move but keep the circles off them ([{ x, y, r }]: a small region without a
  // circle must stay in sight); box: where they may go, or null.
  function spread(pts, need, still, box) {
    var n = pts.length, i, j, k, dx, dy, d, push, a, b, turns = 220;
    var order = pts.map(function (_, q) { return q; });
    for (var t = 0; t < turns; t++) {
      var moved = 0;
      if (t < turns * 0.7) for (i = 0; i < n; i++) { a = pts[i]; a.x += (a.x0 - a.x) * 0.06; a.y += (a.y0 - a.y) * 0.06; }
      order.sort(function (p, q) { return pts[p].x - pts[q].x; });
      for (i = 0; i < n; i++) {
        a = pts[order[i]];
        for (j = i + 1; j < n; j++) {
          b = pts[order[j]];
          dx = b.x - a.x;
          if (dx >= need) break;                       // (sorted from left to right: the rest are farther still)
          dy = b.y - a.y; d = Math.hypot(dx, dy);
          if (d >= need) continue;
          if (d < 0.01) { k = order[i] * 2.4; dx = Math.cos(k); dy = Math.sin(k); d = 1; push = need / 2; }   // (in the same spot: any way will do)
          else push = (need - d) / 2 + 0.01;
          dx *= push / d; dy *= push / d;
          a.x -= dx; a.y -= dy; b.x += dx; b.y += dy;
          moved = Math.max(moved, push);
        }
      }
      for (i = 0; i < n; i++) {
        a = pts[i];
        for (j = 0; j < still.length; j++) {
          b = still[j]; dx = a.x - b.x; dy = a.y - b.y; d = Math.hypot(dx, dy);
          if (d >= b.r) continue;
          push = d < 0.01 ? b.r : (b.r - d) * 0.5;
          a.x += (d < 0.01 ? 1 : dx / d) * push; a.y += (d < 0.01 ? 0 : dy / d) * push;
        }
        if (box && !a.free) { a.x = Math.max(box.x0, Math.min(box.x1, a.x)); a.y = Math.max(box.y0, Math.min(box.y1, a.y)); }
      }
      if (t >= turns * 0.7 && moved < 0.05) break;
    }
  }
  // Where a group's circles sit at this zoom (px: screen pixels in a map unit), in map units: c.on, c.at = [x, y], and
  // c.room (how far the nearest other circle is). The same zoom gives the same places, so moving the map moves nothing.
  function layCircles(group, px) {
    var R = circlePx(px), seen = !group.ins && px < 1.05 * g.basePx ? mapRoom() : null;
    var key = px.toFixed(4) + '|' + R + (seen ? '|' + Math.round(seen.w) + 'x' + Math.round(seen.h) : '');
    if (group.key === key) return;
    group.key = key;
    var small = Math.min(g.map.marker_px || CONFIG.marker_px, 2 * R + 3), need = 2 * R + CIRCLE_GAP + 2;        // (2: the ring's own width)
    var on = group.list.filter(function (c) { return (c.on = (c.cap || c.sz * px < small) && !(c.boxed && px < 1.9 * g.basePx)); });
    var pts = on.map(function (c) { return { x: c.x * px, y: c.y * px, x0: c.x * px, y0: c.y * px }; });
    var still = [], box = null, B = group.ins;
    if (marksShown() && !B) g.map.regions.forEach(function (r) {     // a region just too big for a circle: don't cover it
      if (r.inactive || !r.mk || r.parts || r.sz * px < small || r.sz * px > 2.6 * R) return;
      still.push({ x: r.mk[0] * px, y: r.mk[1] * px, r: R + 4 });
    });
    if (B) box = { x0: B.x * px + R + 1, y0: B.y * px + R + 1, x1: (B.x + B.w) * px - R - 1, y1: (B.y + B.h) * px - R - 1 };
    if (!B && !g.infinite && g.wholeBox && px < 1.05 * g.basePx) {    // the whole map is showing: none is pushed off its edge
      var v = g.wholeBox, room = seen;
      var ex = Math.max(0, (room.w - v.w * px) / 2), ey = Math.max(0, (room.h - v.h * px) / 2);
      box = { x0: v.x * px - ex + R + 2, y0: v.y * px - ey + R + 2, x1: (v.x + v.w) * px + ex - R - 2, y1: (v.y + v.h) * px + ey - R - 2 };
      pts.forEach(function (a) { a.free = a.x < box.x0 - R || a.x > box.x1 + R || a.y < box.y0 - R || a.y > box.y1 + R; });   // (one that is really off the map stays there)
    }
    spread(pts, need, still, box);
    on.forEach(function (c, k) {
      c.at = [pts[k].x / px, pts[k].y / px];
      c.moved = Math.hypot(pts[k].x - pts[k].x0, pts[k].y - pts[k].y0);
      c.room = Infinity;
      pts.forEach(function (q, m) { if (m !== k) c.room = Math.min(c.room, Math.hypot(q.x - pts[k].x, q.y - pts[k].y)); });
    });
  }

  // ---- Flags on the map (Learn's Flags page) ----
  // The rings of a shape's path as lists of points (the shapes files use M m L l H h V v Z z only).
  function pathRings(d) {
    var out = [], ring = null, x = 0, y = 0, m, cmd = '', nums, re = /([MmLlHhVvZz])([^MmLlHhVvZz]*)/g;
    while ((m = re.exec(d))) {
      cmd = m[1];
      nums = (m[2].match(/-?\d*\.?\d+(?:e-?\d+)?/g) || []).map(Number);
      if (/z/i.test(cmd)) { if (ring) { x = ring[0][0]; y = ring[0][1]; } continue; }
      var one = /[hv]/i.test(cmd), rel = cmd === cmd.toLowerCase();
      for (var i = 0; i < nums.length; i += one ? 1 : 2) {
        var a = nums[i], b = nums[i + 1];
        if (/h/i.test(cmd)) x = rel ? x + a : a;
        else if (/v/i.test(cmd)) y = rel ? y + a : a;
        else { x = rel ? x + a : a; y = rel ? y + b : b; }
        if (/m/i.test(cmd) && i === 0) out.push(ring = []);
        ring.push([x, y]);
      }
    }
    return out;
  }
  // Where a flag fits best in a place's biggest piece: { x, y, r }, r = half the height of the room there (map units).
  // It looks for the point farthest from the piece's edge (and from the map's own, for a country cut off by it), with
  // everything squeezed sideways by FLAG, as a flag is wider than it is tall. A grid of points, then closer and closer.
  var FLAG = 1.5;
  function flagSpot(d, view) {
    var best = null, area = 0;
    pathRings(d).forEach(function (r) {
      var a = 0;
      for (var i = 0, j = r.length - 1; i < r.length; j = i++) a += (r[j][0] - r[i][0]) * (r[j][1] + r[i][1]);
      if (Math.abs(a) > area) { area = Math.abs(a); best = r; }
    });
    if (!best) return null;
    var x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9, n = best.length, k;
    var P = best.map(function (p) { return [p[0] / FLAG, p[1]]; });
    P.forEach(function (p) { x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); });
    var v = view && { x0: view.x / FLAG, x1: (view.x + view.w) / FLAG, y0: view.y, y1: view.y + view.h };
    if (v) { x0 = Math.max(x0, v.x0); x1 = Math.min(x1, v.x1); y0 = Math.max(y0, v.y0); y1 = Math.min(y1, v.y1); }
    if (x1 <= x0 || y1 <= y0) return null;
    function room(x, y) {                             // how far (x, y) is from the edge, or -1 outside
      var inside = false, q = Infinity;
      for (var i = 0, j = n - 1; i < n; j = i++) {
        var ax = P[j][0], ay = P[j][1], bx = P[i][0], by = P[i][1];
        if ((ay > y) !== (by > y) && x < (bx - ax) * (y - ay) / (by - ay) + ax) inside = !inside;
        var dx = bx - ax, dy = by - ay, len = dx * dx + dy * dy, t = len ? Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / len)) : 0;
        var ex = ax + t * dx - x, ey = ay + t * dy - y;
        q = Math.min(q, ex * ex + ey * ey);
      }
      if (!inside) return -1;
      q = Math.sqrt(q);
      return v ? Math.min(q, x - v.x0, v.x1 - x, y - v.y0, v.y1 - y) : q;
    }
    var at = { x: 0, y: 0, r: -1 }, w = (x1 - x0) / 10, h = (y1 - y0) / 10;
    function look(cx, cy, steps, sx, sy) {
      for (var i = -steps; i <= steps; i++) for (var j = -steps; j <= steps; j++) {
        var x = cx + i * sx, y = cy + j * sy, r = room(x, y);
        if (r > at.r) at = { x: x, y: y, r: r };
      }
    }
    look((x0 + x1) / 2, (y0 + y1) / 2, 5, w, h);
    if (at.r < 0) return null;
    for (k = 0; k < 3; k++) { w /= 3; h /= 3; look(at.x, at.y, 2, w, h); }
    return { x: at.x * FLAG, y: at.y, r: at.r };
  }
  // Every place has its flag, on the whole map too, and no flag covers another. A place with room for its flag has it in
  // the middle; a small one's sits over it or beside it, at least FLAG_MIN big, on the sea or over the places round it,
  // with a line back to the place when it isn't on it. Zooming in makes room, so more of them sit on their own place.
  // (Half a flag's height, in screen pixels. The picture keeps its own shape inside a space 1.5 times as wide as tall.)
  function flagMin() { return document.body.classList.contains('eg-small') || (g.wrap && !g.view) ? 6.5 : 8; }    // (smaller on a phone, and on the whole World)
  var FLAG_MAX = 20, FLAG_GAP = 3, flagShape = {};     // flagShape: the shapes (width / height) of the pictures loaded
  // The flags of the main map, or of one box under a world map (ins). A place in a box has its flag there.
  function placeFlags(parent, map, ins) {
    var group = { list: [], ins: ins || null }, at = g.flags.length, leads = svgEl('g', { 'class': 'leads' });
    function biggest(a, b) { return b.sz > a.sz ? b : a; }
    map.regions.forEach(function (r, i) {
      if (r.inactive || !r.flag) return;
      var v = g.view, spot, dx = 0, d = r.d, mk = r.mk;
      if (g.across && mk && mk[0] < v.x) dx = map.size[0];             // (shown on the second copy)
      spot = d ? flagSpot(d, v && dx ? { x: v.x - dx, y: v.y, w: v.w, h: v.h } : v) : null;
      // a place too small for its flag that is also in a box: its flag is in the box where it's drawn biggest
      var boxes = (map.insets || []).filter(function (b) { return r.ins && r.ins[b.id]; });
      if (boxes.length && (!spot || spot.r * g.basePx < 5)) {
        var best = boxes.reduce(function (a, b) { return r.ins[b.id].reduce(biggest).sz > r.ins[a.id].reduce(biggest).sz ? b : a; });
        if (best !== ins) return;
        d = r.ins[ins.id].reduce(biggest);
        mk = d.mk; dx = 0;
        spot = d.d ? flagSpot(d.d, null) : null;
      } else if (ins) return;
      if (!spot || (spot.r < 0.5 && mk)) spot = mk ? { x: mk[0], y: mk[1], r: 0 } : spot;
      if (!spot) return;
      group.list.push({ i: i, x: spot.x + dx, y: spot.y, r: spot.r, dx: dx });
    });
    if (!group.list.length) return;
    g.flags.push(group);
    group.land = landUnder(map, ins);
    parent.appendChild(leads);
    group.list.forEach(function (f, n) {
      var id = at + ':' + n, e = svgEl('g', { 'class': 'lflag', 'data-i': f.i, 'data-n': id });
      leads.appendChild(svgEl('line', { 'class': 'lead', 'data-n': id }));
      leads.appendChild(svgEl('circle', { 'class': 'leadDot', 'data-n': id }));
      e.appendChild(svgEl('rect', { 'data-i': f.i }));  // (a thin edge: a white flag on light land)
      e.appendChild(svgEl('image', { 'data-i': f.i, href: map.regions[f.i].flag }));
      parent.appendChild(e);
      loadShape(map.regions[f.i].flag);
    });
  }
  // Learn's Languages page: each place's language on it, in a label in the middle of its biggest piece (sizeLangs keeps the
  // labels the same size on screen as the map is zoomed).
  function placeLangs(parent, map) {
    map.regions.forEach(function (r, i) {
      if (r.inactive || !r.language) return;
      var spot = r.d ? flagSpot(r.d, g.view) : null;
      if (!spot && r.mk) spot = { x: r.mk[0], y: r.mk[1] };
      if (!spot) return;
      var e = svgEl('g', { 'class': 'llang', 'data-i': i }), t = svgEl('text', { 'data-i': i, x: spot.x, y: spot.y });
      t.textContent = regionStr(map, r, 'language');
      e.appendChild(svgEl('rect', { 'data-i': i }));
      e.appendChild(t);
      parent.appendChild(e);
    });
  }
  function sizeLangs(svg, px) {
    var els = svg.querySelectorAll('.llang');
    for (var k = 0; k < els.length; k++) {
      var t = els[k].lastChild, rect = els[k].firstChild, f = 15 / px;
      t.setAttribute('font-size', f);
      var b = t.getBBox(), pad = f * 0.55;
      rect.setAttribute('x', b.x - pad); rect.setAttribute('y', b.y - pad * 0.35);
      rect.setAttribute('width', b.width + 2 * pad); rect.setAttribute('height', b.height + pad * 0.7);
      rect.setAttribute('rx', (b.height + pad * 0.7) / 2);
    }
  }
  function loadShape(src) {
    if (flagShape[src]) return;
    var im = new Image();
    im.onload = function () {
      if (!im.naturalWidth || !im.naturalHeight) return;
      flagShape[src] = im.naturalWidth / im.naturalHeight;
      if (g.learn === 'flags') drawFlags();
    };
    im.src = src;
  }
  // What is under each point of the map, roughly: at(x, y) is 0 for sea, 1 for land outside the game, and 2 + its
  // number for a place in the game. Drawn once, small, on a canvas nobody sees. null where that can't be done.
  function landUnder(map, ins) {
    var v = ins ? { x: ins.x, y: ins.y, w: ins.w, h: ins.h } : g.view || { x: 0, y: 0, w: map.size[0], h: map.size[1] };
    var k = 420 / Math.max(v.w, v.h), W = Math.ceil(v.w * k), H = Math.ceil(v.h * k), c = document.createElement('canvas'), data;
    try {
      c.width = W; c.height = H;
      var ctx = c.getContext('2d', { willReadFrequently: true });
      (g.across && !ins ? [0, map.size[0]] : [0]).forEach(function (dx) {
        ctx.setTransform(k, 0, 0, k, (dx - v.x) * k, -v.y * k);
        map.regions.forEach(function (r, i) {
          var n = r.inactive ? 1 : i + 2;
          ctx.fillStyle = 'rgb(' + (n >> 8) + ',' + (n & 255) + ',255)';
          (ins ? (r.ins && r.ins[ins.id]) || [] : [r]).forEach(function (p) { if (p.d) ctx.fill(new Path2D(p.d), 'evenodd'); });
        });
      });
      data = ctx.getImageData(0, 0, W, H).data;
    } catch (e) { return null; }
    return function (x, y) {
      var a = Math.floor((x - v.x) * k), b = Math.floor((y - v.y) * k);
      if (a < 0 || b < 0 || a >= W || b >= H) return 1;
      var q = (b * W + a) * 4;
      return data[q + 3] < 200 || data[q + 2] < 250 ? 0 : data[q] * 256 + data[q + 1];
    };
  }
  // Works out where a group's flags go at this zoom. First they push each other apart from their own places, so
  // neighbours stay in order (spreadFlags). Then each looks for a better place round its own, the nearest first: near,
  // not over other places of the game (the sea is best), its line not crossing others. All of them look again a few times,
  // as the others move.
  function layFlags(group, px) {
    var min = flagMin(), B = group.ins, v = B ? { x: B.x, y: B.y, w: B.w, h: B.h } : g.view || { x: 0, y: 0, w: g.map.size[0], h: g.map.size[1] };
    var box = { x0: v.x * px + 3, y0: v.y * px + 3, x1: (v.x + v.w) * px - 3, y1: (v.y + v.h) * px - 3 };
    if (!B && !g.infinite) {                           // (the room beside the map's own window, when the window is another shape)
      var room = mapRoom(), ex = Math.max(0, (room.w - v.w * g.basePx) / 2), ey = Math.max(0, (room.h - v.h * g.basePx) / 2);
      box.x0 -= ex; box.x1 += ex; box.y0 -= ey; box.y1 += ey;
      var sheet = g.map.sheetBox;
      if (sheet) {
        box.x0 = Math.max(box.x0, sheet.x * px + 3); box.x1 = Math.min(box.x1, (sheet.x + sheet.w) * px - 3);
        box.y0 = Math.max(box.y0, sheet.y * px + 3); box.y1 = Math.min(box.y1, (sheet.y + sheet.h) * px - 3);
      }
    }
    var list = group.list.map(function (f) {
      var fit = f.r * px * 0.78, h = Math.max(min, Math.min(FLAG_MAX, fit));
      return { f: f, ax: f.x * px, ay: f.y * px, h: h, w: h * FLAG, own: fit >= min, me: f.i + 2 };
    });
    list.forEach(function (a) {
      a.near = list.filter(function (b) { return b !== a && Math.abs(a.ax - b.ax) < 260 && Math.abs(a.ay - b.ay) < 220; });
      a.crowd = a.near.filter(function (b) { return Math.hypot(a.ax - b.ax, a.ay - b.ay) < 45; }).length;
    });
    var order = list.slice().sort(function (a, b) { return (b.own - a.own) || (b.crowd - a.crowd); });
    spreadFlags(list, box);
    function lead(a, x, y) {                          // where the flag's line ends: the nearest point of the flag
      return [Math.max(x - a.w, Math.min(x + a.w, a.ax)), Math.max(y - a.h, Math.min(y + a.h, a.ay))];
    }
    function cost(a, x, y, best) {
      if (x - a.w < box.x0 || x + a.w > box.x1 || y - a.h < box.y0 || y + a.h > box.y1) return Infinity;
      var e = lead(a, x, y), len = Math.hypot(e[0] - a.ax, e[1] - a.ay), c = Math.hypot(x - a.ax, y - a.ay) / 14 + len / 10, k;
      if (c >= best) return Infinity;
      for (k = 0; k < a.near.length; k++) {
        var b = a.near[k];
        if (b.at) {
          if (Math.abs(x - b.at[0]) < a.w + b.w + FLAG_GAP && Math.abs(y - b.at[1]) < a.h + b.h + FLAG_GAP) return Infinity;
          if (len > 3 && crossesBox(a.ax, a.ay, e[0], e[1], b)) c += 6;
          if (b.end && crossesBox(b.ax, b.ay, b.end[0], b.end[1], { at: [x, y], w: a.w, h: a.h })) c += 6;
          if (len > 3 && b.end && crosses(a.ax, a.ay, e[0], e[1], b.ax, b.ay, b.end[0], b.end[1])) c += 5;
        }
        // over a small neighbour's own spot: its line would start under this flag
        if (!b.own && Math.abs(x - b.ax) < a.w && Math.abs(y - b.ay) < a.h) c += 4;
      }
      if (group.land && !a.own) for (k = 0; k < 15; k++) {
        var on = group.land((x + a.w * 0.9 * (k % 5 - 2) / 2) / px, (y + a.h * 0.8 * (Math.floor(k / 5) - 1)) / px);
        c += on === a.me ? -0.05 : on === 0 ? 0 : on === 1 ? 0.08 : 0.24;
      }
      return c;
    }
    function choose(a) {
      var at = a.at, best = cost(a, at[0], at[1], Infinity), step = min * 0.7, most = 60;
      for (var ring = 0; ring < most; ring++) {
        if (ring * step / 14 - 1 > best) break;
        var n = ring ? Math.max(8, Math.min(36, ring * 6)) : 1;
        for (var k = 0; k < n; k++) {
          var t = (k + (ring % 2) / 2) * 2 * Math.PI / n, x = a.ax + Math.cos(t) * ring * step * 1.25, y = a.ay + Math.sin(t) * ring * step;
          var c = cost(a, x, y, best);
          if (c < best) { best = c; at = [x, y]; }
        }
      }
      put(a, at);
    }
    function put(a, at) {
      var e = lead(a, at[0], at[1]);
      a.at = at;
      a.end = Math.hypot(e[0] - a.ax, e[1] - a.ay) > 2 ? e : null;
    }
    function now(a) { return cost(a, a.at[0], a.at[1], Infinity); }
    // Two flags that would both be better off in each other's place change places.
    function swap(a) {
      if (!a.end) return;
      a.near.forEach(function (b) {
        if (b.own || a.own || (!b.end && Math.hypot(b.at[0] - a.at[0], b.at[1] - a.at[1]) > 80)) return;
        var pa = a.at, pb = b.at, before = now(a) + now(b);
        put(a, pb); put(b, pa);
        if (!(now(a) + now(b) < before - 0.3)) { put(a, pa); put(b, pb); }
      });
    }
    list.forEach(function (a) { put(a, a.at); });
    for (var again = 0; again < 5; again++) { order.forEach(choose); if (again < 4) order.forEach(swap); }
    list.forEach(function (a) { a.f.off = [a.at[0] - a.ax, a.at[1] - a.ay]; a.f.h = a.h; });
  }
  // Like spread (circles), for flags: two that overlap move apart up and down, or sideways, whichever is less.
  function spreadFlags(list, box) {
    var turns = 260, near = list.map(function (a) { return a.near.filter(function (b) { return list.indexOf(b) > list.indexOf(a); }); });
    list.forEach(function (a) { a.at = [a.ax, a.ay]; });
    for (var t = 0; t < turns; t++) {
      var moved = 0;
      list.forEach(function (a) {
        if (t < turns * 0.6) { var pull = a.own ? 0.2 : 0.05; a.at[0] += (a.ax - a.at[0]) * pull; a.at[1] += (a.ay - a.at[1]) * pull; }
      });
      list.forEach(function (a, i) {
        near[i].forEach(function (b) {
          var dx = b.at[0] - a.at[0], dy = b.at[1] - a.at[1];
          var ox = a.w + b.w + FLAG_GAP + 0.1 - Math.abs(dx), oy = a.h + b.h + FLAG_GAP + 0.1 - Math.abs(dy);
          if (ox <= 0 || oy <= 0) return;
          var k = ox < oy * 1.2 ? 0 : 1, push = (k ? oy : ox) * (k ? (dy < 0 || (dy === 0 && b.ay < a.ay) ? -1 : 1) : (dx < 0 ? -1 : 1));
          var share = a.own === b.own ? 0.5 : a.own ? 0.15 : 0.85;    // (one with room of its own moves less)
          a.at[k] -= push * share; b.at[k] += push * (1 - share);
          moved = Math.max(moved, Math.abs(push));
        });
      });
      list.forEach(function (a) {
        a.at[0] = Math.max(box.x0 + a.w, Math.min(box.x1 - a.w, a.at[0]));
        a.at[1] = Math.max(box.y0 + a.h, Math.min(box.y1 - a.h, a.at[1]));
      });
      if (t > turns * 0.6 && moved < 0.05) break;
    }
  }
  function crosses(ax, ay, bx, by, cx, cy, dx, dy) {   // do the lines a-b and c-d cross?
    function side(px, py, qx, qy, rx, ry) { return (qx - px) * (ry - py) - (qy - py) * (rx - px); }
    return side(ax, ay, bx, by, cx, cy) * side(ax, ay, bx, by, dx, dy) < 0 && side(cx, cy, dx, dy, ax, ay) * side(cx, cy, dx, dy, bx, by) < 0;
  }
  function crossesBox(ax, ay, bx, by, b) {             // does the line a-b go through the flag b?
    var x0 = b.at[0] - b.w, x1 = b.at[0] + b.w, y0 = b.at[1] - b.h, y1 = b.at[1] + b.h;
    if (Math.max(ax, bx) < x0 || Math.min(ax, bx) > x1 || Math.max(ay, by) < y0 || Math.min(ay, by) > y1) return false;
    return crosses(ax, ay, bx, by, x0, y0, x1, y1) || crosses(ax, ay, bx, by, x0, y1, x1, y0) || (bx > x0 && bx < x1 && by > y0 && by < y1);
  }
  // While the map is being zoomed the flags keep the places they had beside their own; they're worked out again when it
  // stops (at once the first time).
  var flagTimer = null;
  function sizeFlags(svg, px, strip) {
    g.flags.forEach(function (group) {
      if (!!group.ins !== strip) return;
      group.px = px;
      if (group.laid === undefined) { group.laid = px; layFlags(group, px); }
    });
    clearTimeout(flagTimer);
    flagTimer = setTimeout(function () {
      if (g.learn !== 'flags') return;
      var changed = false;
      g.flags.forEach(function (group) {
        if (Math.abs(group.laid / group.px - 1) < 0.01) return;
        group.laid = group.px; layFlags(group, group.px); changed = true;
      });
      if (changed) drawFlags();
    }, 140);
    drawFlags();
  }
  function drawFlags() {
    [g.svg, g.strip].forEach(function (svg) {
      if (!svg) return;
      var els = svg.querySelectorAll('.lflag, .lead, .leadDot');
      for (var k = 0; k < els.length; k++) {
        var e = els[k], id = (e.getAttribute('data-n') || '').split(':'), group = g.flags[+id[0]], f = group && group.list[+id[1]];
        if (!f || !f.off) continue;
        var px = group.px, x = f.x - f.dx, y = f.y, X = x + f.off[0] / px, Y = y + f.off[1] / px, h = f.h / px, w = h * FLAG;
        if (e.classList.contains('lflag')) {
          var src = g.map.regions[f.i].flag, shape = flagShape[src] || FLAG, rect = e.firstChild, im = e.lastChild;
          if (shape > FLAG) h = w / shape; else w = h * shape;      // (the picture's own shape, in the same room)
          [rect, im].forEach(function (q) { q.setAttribute('x', X - w); q.setAttribute('y', Y - h); q.setAttribute('width', 2 * w); q.setAttribute('height', 2 * h); });
          rect.style.display = shape >= 1 ? '' : 'none';            // (not round Nepal's, which isn't a rectangle)
          continue;
        }
        // the line ends inside the flag, so it always meets it, whatever the picture's shape
        var ex = Math.max(X - w * 0.6, Math.min(X + w * 0.6, x)), ey = Math.max(Y - h * 0.5, Math.min(Y + h * 0.5, y));
        var far = Math.abs(f.off[0]) > f.h * FLAG + 2 || Math.abs(f.off[1]) > f.h + 2;
        e.style.display = far ? '' : 'none';
        if (!far) continue;
        if (e.classList.contains('leadDot')) { e.setAttribute('cx', x); e.setAttribute('cy', y); e.setAttribute('r', 2.6 / px); }
        else { e.setAttribute('x1', x); e.setAttribute('y1', y); e.setAttribute('x2', ex); e.setAttribute('y2', ey); }
      }
    });
  }

  // Put every circle and flag where it goes at this zoom, at its own size on screen, and show or hide the circles of tiny
  // regions. Called after every zoom / pan and when the window changes size.
  function sizeCircles() {
    if (!g.svg || g.globe || !g.circles) return;
    sizeIn(g.svg);
    if (g.strip) sizeIn(g.strip);
  }
  function sizeIn(svg) {
    var m = svg.getScreenCTM(), px = m && m.a > 0 ? m.a : 1, R = circlePx(px), strip = svg === g.strip;       // px: screen pixels per map unit
    if (svg._px === px + '|' + R) return;               // (only moved: every circle is where it should be)
    svg._px = px + '|' + R;
    g.circles.forEach(function (group) { if (!!group.ins === strip) layCircles(group, px); });
    if (g.learn === 'flags') sizeFlags(svg, px, strip);
    if (g.learn === 'languages' && !strip) sizeLangs(svg, px);
    if (!g.circles.length) return;
    var els = svg.querySelectorAll('.lead, .leadDot, .mk, .cap');
    for (var k = 0; k < els.length; k++) {
      var e = els[k], id = e.getAttribute('data-n');
      if (!id) continue;
      id = id.split(':');
      var c = g.circles[+id[0]].list[+id[1]], cl = e.classList, r = R / px;
      var far = c.on && c.moved > R * 1.15;             // (moved less than that, the circle still touches its place)
      if (cl.contains('lead') || cl.contains('leadDot')) {
        e.style.display = far ? '' : 'none';
        if (!far) continue;
        if (cl.contains('leadDot')) set(e, { cx: c.x, cy: c.y, r: 2.6 / px });
        else set(e, { x1: c.x, y1: c.y, x2: c.at[0], y2: c.at[1] });
        continue;
      }
      e.style.display = c.on ? '' : 'none';
      if (!c.on) continue;
      if (cl.contains('mk')) { set(e, { cx: c.at[0], cy: c.at[1], r: r }); continue; }
      // a capital's click area: bigger than the circle in the Capitals game (easy to tap), where there's room
      var hit = g.mode === 'practice' ? R : Math.max(R, Math.min(2.4 * R, c.room / 2)), parts = e.children;
      for (var q = 0; q < parts.length; q++) {
        var part = parts[q], what = part.getAttribute('class');
        if (what === 'star') part.setAttribute('d', starPath(c.at[0], c.at[1], r));
        else set(part, { cx: c.at[0], cy: c.at[1], r: what === 'hit' ? hit / px : what === 'ring' ? r : r * 0.4 });
      }
    }
    function set(e, attrs) { Object.keys(attrs).forEach(function (a) { e.setAttribute(a, +(+attrs[a]).toFixed(3)); }); }
  }
  function starPath(x, y, r) {                          // a five-pointed star a little bigger than the dot
    var pts = [];
    for (var q = 0; q < 10; q++) {
      var a = Math.PI / 2 + q * Math.PI / 5, rr = (q % 2 ? 0.36 : 0.85) * r;
      pts.push((x + rr * Math.cos(a)).toFixed(2) + ',' + (y - rr * Math.sin(a)).toFixed(2));
    }
    return 'M' + pts.join('L') + 'z';
  }

  // Small regions (flagged by the map generator) get an invisible wide outline ("halo") so a
  // finger can hit them. It is drawn under all regions, so it only covers empty space.
  function addHalos(svg, map) {
    var shapes = svg.querySelectorAll('.region'), first = svg.firstChild;
    map.regions.forEach(function (r, i) {
      if (!r.small || r.inactive) return;
      var halo = document.createElementNS(SVG_NS, 'path');
      halo.setAttribute('d', shapes[i].getAttribute('d'));
      halo.setAttribute('class', 'halo');
      halo.setAttribute('data-i', i);
      svg.insertBefore(halo, first);
    });
  }

  /* =====================================================================
     5. GAME LOGIC
     ===================================================================== */
  var g = {};   // state of the current game (reset in startGame)

  // WORLD MAPS (shapes file with "wrap"): the main svg holds one "tile" of the world; a second copy is added
  // to its right (see addCircles) so dragging past the edge shows the other side. The boxes under the map
  // (Caribbean, Pacific) are a separate svg that never moves or zooms.
  function svgEl(tag, attrs) {
    var e = document.createElementNS(SVG_NS, tag);
    Object.keys(attrs || {}).forEach(function (k) { e.setAttribute(k, attrs[k]); });
    return e;
  }
  // A region's shape. When the shapes file gives an outline "s" (a region with edges that must not be drawn: the
  // seam between the two copies of the world, or a merged leased area) the fill has no outline of its own and a
  // separate outline path follows it.
  function addRegion(parent, r, i, d, s) {
    var cls = r.inactive ? (r.off ? 'region inactive off' : 'region inactive') : 'region';
    parent.appendChild(svgEl('path', { d: d, 'class': s ? cls + ' nostroke' : cls, 'data-name': r.name, 'data-i': i }));
    if (s) parent.appendChild(svgEl('path', { d: s, 'class': r.off ? 'rstroke off' : 'rstroke' }));   // (grey for a grey region: Cyprus)
  }
  // Grey regions first, so a border shared by a grey region and one in the game is drawn in the game's colour.
  function inOrder(map, each) {
    map.regions.forEach(function (r, i) { if (r.off) each(r, i); });
    map.regions.forEach(function (r, i) { if (!r.off) each(r, i); });
  }
  // CUT-OUT BOXES on a window ("cutouts" in the settings): a place far off the map's edge (Svalbard, the Azores) is
  // shown again in a box over the sea: { id, regions: [names whose shapes are copied in], area: [west, south, east,
  // north] (what the box shows), at: [lon, lat] (where its top left corner goes), scale }. The copies are ordinary
  // regions (same data-i): clicking, colours and highlights work on them as on the real place. A box has no title (the
  // place's name would give the answer away). Grey land listed in "regions" is copied too, so the islands have their
  // neighbours around them (Venezuela's coast in the Lesser Antilles box).
  function cutTransform(c, shape) {
    var k = shape.scale || 20, top = millerY(shape.projection.lat_top), xs = shape.projection.x_scale || 1;
    function X(lon) { return (lon + 180) * k * xs; }
    function Y(lat) { return (top - millerY(lat)) * k; }
    return { x0: X(c.area[0]), x1: X(c.area[2]), y0: Y(c.area[3]), y1: Y(c.area[1]), ax: X(c.at[0]), ay: Y(c.at[1]), s: c.scale || 1, X: X, Y: Y };
  }
  function addCutouts(map, tile) {
    (map.cutouts || []).forEach(function (c) {
      var t = cutTransform(c, map), w = (t.x1 - t.x0) * t.s, h = (t.y1 - t.y0) * t.s;
      var box = svgEl('g', { 'class': 'cutout' });
      box.appendChild(svgEl('rect', { 'class': 'frame-back', x: t.ax, y: t.ay, width: w, height: h }));
      box.appendChild(svgEl('rect', { 'class': 'frame', x: t.ax, y: t.ay, width: w, height: h }));
      var clip = svgEl('clipPath', { id: 'cut_' + c.id });
      clip.appendChild(svgEl('rect', { x: t.x0, y: t.y0, width: t.x1 - t.x0, height: t.y1 - t.y0 }));
      box.appendChild(clip);
      var moved = svgEl('g', { transform: 'translate(' + t.ax + ',' + t.ay + ') scale(' + t.s + ') translate(' + (-t.x0) + ',' + (-t.y0) + ')' });
      var inner = svgEl('g', { 'clip-path': 'url(#cut_' + c.id + ')' });
      var paths = tile.querySelectorAll(':scope > .region');
      for (var j = 0; j < paths.length; j++) {
        if (c.regions.indexOf(paths[j].getAttribute('data-name')) < 0) continue;
        inner.appendChild(paths[j].cloneNode(true));
        var next = paths[j].nextSibling;              // (a region drawn without its own outline: the outline follows it)
        if (paths[j].classList.contains('nostroke') && next && next.classList && next.classList.contains('rstroke')) inner.appendChild(next.cloneNode(true));
      }
      moved.appendChild(inner);
      box.appendChild(moved);
      tile.appendChild(box);
    });
  }
  // GROUP OUTLINES ("chains"): a dashed outline round each island group of the Pacific (the World map's Pacific box, and
  // the Oceania maps: "chains: true" in their settings), worked out by tools/world.py (each place's own: "c" in a box,
  // "ch" on the main map). A click anywhere inside a place's outline counts as a click on that place (.chainhit: the
  // same outline, filled invisibly, under the islands), so Kiribati can be found anywhere from Tarawa to Kiritimati.
  function chainEls(parent, r, i, d) {
    if (!r.inactive) parent.appendChild(svgEl('path', { d: d, 'class': 'chainhit', 'data-i': i, 'data-name': r.name }));
    parent.appendChild(svgEl('path', { d: d, 'class': 'chain' + (r.off ? ' off' : ''), 'data-i': i }));
  }
  function addChains(parent, map) {
    map.regions.forEach(function (r, i) { if (r.ch) chainEls(parent, r, i, r.ch); });
  }
  function buildWorld(map) {
    var svg = svgEl('svg', { viewBox: '0 0 ' + map.size[0] + ' ' + map.size[1] });
    var tile = svgEl('g', { 'class': 'tile' });
    // A map cut out of a bigger one: its land stops at its edges, so its sea does too, and what is past them isn't map.
    if (map.sheet) {
      var c = cutTransform({ area: map.sheet, at: [0, 0] }, map);
      map.sheetBox = { x: c.x0, y: c.y0, w: c.x1 - c.x0, h: c.y1 - c.y0 };
      svg.appendChild(svgEl('rect', { x: c.x0, y: c.y0, width: c.x1 - c.x0, height: c.y1 - c.y0, 'class': 'sheet' }));
    }
    // (No wide invisible "halo" outlines on a world map: the circles of tiny regions do that job, and a halo several
    // times bigger than a tiny island overlapped its neighbours - Wallis and Futuna next to Samoa, for one.)
    if (map.chains) addChains(tile, map);           // (under the regions: a click on an island is the island's)
    inOrder(map, function (r, i) {
      if (r.parts) r.parts.forEach(function (q) { if (q.d) addRegion(tile, { name: q.name }, i, q.d, q.s); });   // (each part by itself, all one place)
      else if (r.d) addRegion(tile, r, i, r.d, r.s);
    });
    // big lakes that cross borders (Great Lakes, Victoria, Malawi...) are drawn as water on top of the land
    (map.lakes || []).forEach(function (l) { tile.appendChild(svgEl('path', { d: l.d, 'class': 'lake' })); });
    addCutouts(map, tile);                          // (in the tile: the circles of tiny places, added later, go on top)
    svg.appendChild(tile);
    g.tile = tile;
    return svg;
  }
  // Lakes on a map with grey regions: the shore is grey, and the stretches of it inside a region in the game are drawn
  // again in the game's colour (a copy of the outline clipped to those regions: a region's shape covers its share of
  // the lake). So a lake shared with a grey country is grey on that country's side. Needs the map on the page and
  // visible (it measures the shapes: hidden, every box was empty, so every lake was clipped to every region).
  function greyLakes(tile) {
    var lakes = tile.querySelectorAll('.lake'), regs = tile.querySelectorAll('.region:not(.off)');
    if (!lakes.length || !tile.querySelector('.region.off')) return;
    var boxes = [];
    for (var j = 0; j < regs.length; j++) boxes.push(regs[j].getBBox());
    for (var i = 0; i < lakes.length; i++) {
      var lake = lakes[i], lb = lake.getBBox(), clip = null, shore = lakeShore(lake);
      lake.classList.add('off');
      for (j = 0; j < regs.length; j++) {
        var bx = boxes[j];
        if (bx.x > lb.x + lb.width || bx.x + bx.width < lb.x || bx.y > lb.y + lb.height || bx.y + bx.height < lb.y) continue;
        // A big country's box (Russia's, China's) overlaps most lakes near it: only a region the shore actually lies in
        // gets a copy in the clip. (Every clip with Russia's whole outline in it took the browser seconds to draw on the
        // Asia maps: 18 seconds on North and Central Asia.)
        if (shore && !shore.some(function (pt) { return regs[j].isPointInFill(pt); })) continue;
        if (!clip) clip = svgEl('clipPath', { id: 'lakeIn' + i });
        clip.appendChild(svgEl('path', { d: regs[j].getAttribute('d') }));
      }
      if (!clip) continue;
      lake.parentNode.insertBefore(clip, lake.nextSibling);
      lake.parentNode.insertBefore(svgEl('path', { d: lake.getAttribute('d'), 'class': 'lakeline', 'clip-path': 'url(#lakeIn' + i + ')' }), clip.nextSibling);
    }
  }
  // Points along a lake's outline (its shore), to test which regions it lies in (a region's shape covers its share of
  // the lake). null where the browser can't do it: then every region whose box overlaps the lake's is used.
  function lakeShore(lake) {
    if (!lake.isPointInFill || !lake.getTotalLength || !window.DOMPoint) return null;
    var len = lake.getTotalLength(), n = 48, pts = [];
    for (var k = 0; k < n; k++) {
      var p = lake.getPointAtLength(len * k / n);
      pts.push(new DOMPoint(p.x, p.y));
    }
    return pts;
  }
  function buildStrip(map) {
    var svg = svgEl('svg', { viewBox: '0 0 ' + map.strip[0] + ' ' + map.strip[1] });
    (map.insets || []).forEach(function (ins) {
      var clip = svgEl('clipPath', { id: 'clip_' + ins.id });
      clip.appendChild(svgEl('rect', { x: ins.x, y: ins.y, width: ins.w, height: ins.h }));
      svg.appendChild(clip);
      svg.appendChild(svgEl('rect', { 'class': 'inbox', x: ins.x, y: ins.y, width: ins.w, height: ins.h }));
      var grp = svgEl('g', { 'clip-path': 'url(#clip_' + ins.id + ')' });
      map.regions.forEach(function (r, i) {          // each island group's outline (see chainEls), under the islands
        ((r.ins && r.ins[ins.id]) || []).forEach(function (p) { if (p.c) chainEls(grp, r, i, p.c); });
      });
      inOrder(map, function (r, i) {
        ((r.ins && r.ins[ins.id]) || []).forEach(function (p) { if (p.d) addRegion(grp, r, i, p.d, p.s); });
      });
      svg.appendChild(grp);
      // the title is INSIDE the box, at the top right (where there is room)
      var title = svgEl('text', { 'class': 'intitle', x: ins.x + ins.w - 14, y: ins.y + 70, 'text-anchor': 'end' });
      title.textContent = insetTitle(map, ins);
      svg.appendChild(title);
    });
    return svg;
  }
  // Title of a box under a world map: translated if the map's language file has it (insets: { id: 'title' }).
  function insetTitle(map, ins) {
    var m = mapTextFor(map);
    return (m && m.insets && m.insets[ins.id]) || ins.title;
  }

  // Crop the view to what is actually drawn (some regions may have been switched off).
  // Needs the map to be visible, because it measures the shapes.
  function fitView(svg) {
    var x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9, items = svg.querySelectorAll('.region:not(.off), .frame');   // (grey neighbours are cut by the view)
    for (var i = 0; i < items.length; i++) {
      var b = items[i].getBBox();
      x0 = Math.min(x0, b.x); y0 = Math.min(y0, b.y);
      x1 = Math.max(x1, b.x + b.width); y1 = Math.max(y1, b.y + b.height);
    }
    var pad = (x1 - x0) * 0.012;
    svg.setAttribute('viewBox', [x0 - pad, y0 - pad, x1 - x0 + 2 * pad, y1 - y0 + 2 * pad].join(' '));
  }

  // A WINDOW on a world map (settings "in_game", the Africa maps): the view is the box around the regions in the game,
  // with some room around it ("view_pad", a share of the box's longer side) so the grey neighbours show. The map
  // can't be zoomed out or dragged beyond it. Needs the map to be visible, because it measures the shapes.
  // "view": [west, south, east, north] in degrees sets the box by hand instead (the Asia maps: it cuts Russia off, so
  // northern Siberia, Kamchatka and Chukotka don't take up most of the map). Places in the game may reach beyond it.
  function fitWindow(svg) {
    if (g.map.view) {
      var v = g.map.view, a = toXY(g.map, null, v[0], v[3]), b = toXY(g.map, null, v[2], v[1]);
      g.view = { x: a[0], y: a[1], w: b[0] - a[0], h: b[1] - a[1] };
      svg.setAttribute('viewBox', [g.view.x, g.view.y, g.view.w, g.view.h].join(' '));
      return;
    }
    var x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9, items = svg.querySelectorAll('.region:not(.inactive)');
    for (var i = 0; i < items.length; i++) {
      var b = items[i].getBBox();
      x0 = Math.min(x0, b.x); y0 = Math.min(y0, b.y);
      x1 = Math.max(x1, b.x + b.width); y1 = Math.max(y1, b.y + b.height);
    }
    var pad = Math.max(x1 - x0, y1 - y0) * (g.map.view_pad === undefined ? 0.05 : g.map.view_pad);
    g.view = { x: x0 - pad, y: y0 - pad, w: x1 - x0 + 2 * pad, h: y1 - y0 + 2 * pad };
    svg.setAttribute('viewBox', [g.view.x, g.view.y, g.view.w, g.view.h].join(' '));
  }

  /* LEARN FOR EACH GAME (maps with a "group"): Learn has a page for each of the map's games, with buttons to change page
     and one to play that game. g.learn is the game: 'regions' (the places, no capitals), 'capitals' (with the capitals'
     circles) or 'flags' (each place's flag on the map where it fits: placeFlags). A place's box says the same on all of
     them. Other maps have one Learn page (g.learn is null). */
  function learnGames(map) {
    var modes = map.group && !map.globe ? modesFor(map) : [];
    return modes.indexOf('practice') < 0 ? [] : modes.filter(function (m) { return m !== 'practice'; });
  }
  function drawViews() {
    var box = $('views'), games = g.learn ? learnGames(g.map) : [];
    box.innerHTML = '';
    box.classList.toggle('hidden', games.length < 2);       // (one game: its page needs no button of its own)
    box.setAttribute('aria-label', modeLabel('practice'));
    games.forEach(function (mode) {
      var b = el('button', mode === g.learn ? 'cur' : ''), label = modeLabel(mode, g.map);
      b.appendChild(el('span', 'w', label));
      addIcon(b, mode);
      b.title = label;
      b.setAttribute('aria-label', label);              // (on a phone only the open page's button shows its name)
      b.setAttribute('data-learn', mode);
      b.setAttribute('aria-pressed', mode === g.learn ? 'true' : 'false');
      b.onclick = function () { if (g.learn !== mode) startGame(g.map, 'practice', mode); };
      box.appendChild(b);
    });
  }
  function playFromLearn() { startGame(g.map, g.learn || 'regions'); }

  // (learnFor: with mode 'practice', the game whose Learn page to open, on a map with a page for each)
  function startGame(map, mode, learnFor) {
    if (map.globe && mode === 'practice') { showLearn(map.base || map, map.model); return; }    // (a globe map's Learn is its own page)
    if (map.globe && !map.model) map = playMap(map, globeLast(map));
    if (g.timer) clearInterval(g.timer);
    learn.map = null;
    var practice = mode === 'practice', globe = !!map.globe;
    if (globe) { var gs = globeSaved(map.base); gs.last = map.model.id; saveExtra(); }
    var indices = map.regions.map(function (_, i) { return i; }).filter(function (i) {
      var r = map.regions[i];
      if (r.inactive) return false;                      // e.g. Washington D.C. when territories are switched off
      return mode === 'capitals' ? !!r.capital : mode === 'flags' ? !!r.flag : mode === 'languages' ? !!r.language : true;
    });
    var wrap = !!map.wrap && !globe;
    g = { map: map, mode: mode, order: shuffle(indices), pos: 0, wrong: 0, tries: 0,
          clicks: 0, found: 0, start: Date.now(), timer: null, done: {}, grade: {}, triesOf: {},
          wrap: wrap, root: $('game'), ratio: 1,
          learn: practice && learnGames(map).length ? learnFor || learnGames(map)[0] : null,
          infinite: wrap && (map.infinite_scroll !== undefined ? !!map.infinite_scroll : !!CONFIG.infinite_scroll),
          across: wrap && !!map.view && map.view[2] > 180 };   // a window across 180 deg (Oceania: east of 180 is written 180 + degrees past it) needs the second copy
    kb.key = null; ptrMouse = null;
    $('mapBox').innerHTML = '';
    $('stripBox').innerHTML = '';
    // The boxes under a world map are pulled up over the map with a negative margin (see fitWorld). That margin must go when the
    // next map has no boxes, or it would pull the frame's bottom edge and the credit up over the map.
    $('stripBox').style.marginTop = '';
    var svg;
    if (globe) {                                               // a globe map: the model's pieces on a globe (section 3c)
      g.globe = SingeGlobe.view({ rotate: modelRotate(map) });
      drawGlobeModel(map.base, map.model, g.globe, false);
      svg = g.globe.svg;
    } else svg = wrap ? buildWorld(map) : buildSvg(map);
    var cls = mode === 'capitals' ? 'capitals' : practice ? 'practice' : '';   // capitals: regions turn plain green
    if (cls) svg.setAttribute('class', cls);
    g.svg = svg;
    if (wrap) {
      g.strip = map.insets.length ? buildStrip(map) : null;          // (a window on the world has no boxes)
      if (g.strip && cls) g.strip.setAttribute('class', cls);
    }
    // hovering a halo highlights its region (the halo is a separate shape)
    // (also for the region itself: a region drawn in two places, like Russia across the seam of a world map,
    // is highlighted in both)
    // Circles are linked too: hovering a circle (a region's marker or a capital) in a box lights up the same circle
    // (and the region) on the main map, on both copies of the world, and the other way round.
    function hoverHalo(e, on) {
      var t = e.target, cl = t.classList, k, els, key = null;
      if (!cl) return;
      var flag = t.parentNode && t.parentNode.classList && t.parentNode.classList.contains('lflag');   // (Learn's Flags page: its place is lit up too)
      if ((flag || cl.contains('halo') || cl.contains('region') || cl.contains('mk') || cl.contains('chainhit')) && !cl.contains('inactive')) {
        els = g.root.querySelectorAll('.region[data-i="' + t.getAttribute('data-i') + '"], .mk[data-i="' + t.getAttribute('data-i') + '"], .lflag[data-i="' + t.getAttribute('data-i') + '"]');
        for (k = 0; k < els.length; k++) els[k].classList.toggle('hover', on);
        if (g.mode !== 'capitals') key = 'r' + t.getAttribute('data-i');
      } else if (t.parentNode && t.parentNode.classList && t.parentNode.classList.contains('cap')) {
        els = g.root.querySelectorAll('.cap[data-c="' + t.parentNode.getAttribute('data-c') + '"]');
        for (k = 0; k < els.length; k++) els[k].classList.toggle('hover', on);
        key = 'c' + t.parentNode.getAttribute('data-c');
      }
      if (!key) return;
      if (on) ptrMouse = key; else if (ptrMouse === key) ptrMouse = null;
      drawPointers();
    }
    [svg, g.strip].forEach(function (v) {
      if (!v) return;
      v.addEventListener('click', onMapClick);
      v.addEventListener('pointerover', function (e) { hoverHalo(e, true); });
      v.addEventListener('pointerout',  function (e) { hoverHalo(e, false); });
    });
    $('mapBox').appendChild(svg);
    if (g.strip) {                                   // the fixed boxes: no zoom, but they have name labels too
      $('stripBox').appendChild(g.strip);
      g.strip.addEventListener('pointermove', function (e) {
        if (e.pointerType === 'touch') return;
        var label = labelFor(e.target);
        if (label) showTip(label, e.clientX, e.clientY); else hideTip();
      });
      g.strip.addEventListener('pointerleave', hideTip);
    }
    // What the row shows (before show(), which measures it)
    $('row1').classList.toggle('learning', practice);
    $('row1').classList.toggle('flags', mode === 'flags');
    $('skipBtns').classList.toggle('hidden', practice || !skipEnabled(map, mode));
    $('playBtn').classList.toggle('hidden', !(practice && (map.learn_first || g.learn)));   // Learn first: Learn has its own Play button
    $('promptFlag').classList.toggle('hidden', mode !== 'flags');
    $('total').textContent = g.order.length;
    drawViews();
    show('game');                                    // must be visible before measuring shapes
    try {                                            // ask for landscape where the browser allows it (usually only in full screen)
      if (map.orientation === 'horizontal' && screen.orientation && screen.orientation.lock) screen.orientation.lock('landscape').catch(function () {});
    } catch (e) {}
    if (globe) fillRoom();
    else {
      if (wrap && map.window) fitWindow(svg);         // (the view decides the map's shape)
      if (!wrap) { fitView(svg); fillRoom(); } else fitWorld();
      if (wrap) greyLakes(g.tile);                     // (after show: it measures the shapes)
      addCircles(svg, map);
      if (mode !== 'capitals' && !wrap) addHalos(svg, map);
    }
    var c = globe ? globeZoom(g.globe, svg) : setupZoom(svg, map);
    c.onZoom = function (ratio) { g.ratio = ratio; sizeCircles(); kbRing(); drawPointers(); };
    sizeCircles();
    g.pending = g.order.slice();                     // prompts not shown yet
    g.skipped = [];                                  // prompts skipped, waiting for the others to cycle first
    focusMap();
    if (practice) {
      showPrompt();
      face('waiting');
      learnHint(true);
    } else {
      g.target = undefined;
      nextTarget();
      face('waiting');
      tick();
      g.timer = setInterval(tick, 500);    // the count-up timer
      EG.start({ board: saveId(map, mode) });    // the helper times the round
    }
  }

  function tick() { $('time').textContent = fmtTime(Math.floor((Date.now() - g.start) / 1000)); }

  // Every on-screen copy of something: a region may be drawn on both tiles of a world map and in a box
  // under it, so state (found, hint, hover...) is always applied to all copies.
  // TWIN CAPITALS (Rome and Vatican City, in the Capitals game and its Learn page): one circle, numbered as the HOST. hostOf(i) = the number the
  // circle carries; membersOf(h) = every entry it stands for. g.done[i] = true once entry i was answered (g.grade[i]: 0
  // first try, 1 retry, 2 hint), so a shared circle only changes colour when ALL its entries are answered.
  function hostOf(i) { var r = g.map.regions[i]; return twinsShared() && r.capHost !== undefined ? r.capHost : i; }
  function membersOf(h) { return (twinsShared() && g.map.regions[h].capMembers) || [h]; }
  function groupDone(h) { return membersOf(h).every(function (j) { return g.done[j]; }); }
  // The shapes the player clicks for region number i in the current mode (a capital circle, or the region and its marker).
  function shapeEls(i) {
    var h = hostOf(i);
    return g.root.querySelectorAll(g.mode === 'capitals' ? '.cap[data-c="' + h + '"]'
                                                          : '.region[data-i="' + h + '"], .mk[data-i="' + h + '"], .chain[data-i="' + h + '"]');
  }
  function addCls(list, names) { for (var k = 0; k < list.length; k++) list[k].classList.add.apply(list[k].classList, names.split(' ')); }
  function remCls(list, names) { for (var k = 0; k < list.length; k++) list[k].classList.remove.apply(list[k].classList, names.split(' ')); }

  // The next prompt: anything not seen yet comes first; skipped ones only come back after
  // every other prompt has been through.
  function takeNext() { return g.pending.length ? g.pending.shift() : g.skipped.shift(); }

  // Skip (right arrow): put this prompt at the back of the line and show the next one.
  function skipPrompt() {
    if (g.finished || !(g.pending.length || g.skipped.length)) return;   // nothing else to show
    g.skipped.push(g.target);
    nextTarget(takeNext());
  }
  // Back (left arrow): return to the most recently skipped prompt; the current one waits its turn again.
  function backPrompt() {
    if (g.finished || !g.skipped.length) return;
    g.pending.unshift(g.target);
    nextTarget(g.skipped.pop());
  }

  // Show a prompt (the name of the next thing to find).
  function nextTarget(index) {
    if (g.target !== undefined && g.svg) {          // clear the old prompt's hint / flash
      remCls(shapeEls(g.target), 'hint wrong');
    }
    g.target = index !== undefined ? index : takeNext();
    $('skipPrev').disabled = !g.skipped.length;
    $('skipNext').disabled = !(g.pending.length || g.skipped.length);
    // Wrong tries belong to the prompt, so skipping and coming back doesn't wipe them (nor the hint).
    g.tries = g.triesOf[g.target] || 0;
    var region = g.map.regions[g.target], flag = $('promptFlag');
    if (g.mode === 'flags') {                        // show the flag; the player clicks its region
      flag.src = region.flag;
      flag.classList.remove('hidden');
    }
    showPrompt();
    var left = MAX_TRIES - g.tries;
    if (!g.tries) setFeedback('');
    else setFeedback(tr(left > 0 ? 'feedback.retry' : 'feedback.hint', { n: left }), 'wrong');
    if (g.tries && left <= 0) addCls(shapeEls(g.target), 'hint');   // the answer was shown before: show it again
    drawPointers();
    $('found').textContent = g.found;
  }

  // The prompt's words (made again when the learner chooses another language in Options).
  // The line about the last answer, with a tick or a cross when it's right or wrong (kind); screen readers read it out
  // (the kit's EduGame.say)
  function setFeedback(text, kind) {
    look.answer($('feedback'), text, kind);
    if (text && kind !== 'hintline') EduGame.say(text);
  }
  // Learn's hint. Beside the monkey in a wide window; over the map on a small screen, until the map is first touched.
  function learnHint(on) {
    if (!g.map || g.mode !== 'practice') return;
    setFeedback(on && document.body.classList.contains('eg-small') ? tr(g.learn === 'languages' ? 'prompt.practice_languages' : 'prompt.practice') : '', 'hintline');
  }
  function showPrompt() {
    if (g.mode === 'practice') $('prompt').textContent = tr(g.learn === 'languages' ? 'prompt.practice_languages' : 'prompt.practice');
    else if (g.mode === 'flags') $('prompt').textContent = tr('prompt.flag');
    else if (g.target !== undefined) {
      var tr0 = g.map.regions[g.target], isCap = g.mode === 'capitals';
      if (g.mode === 'languages') $('prompt').textContent = tr('prompt.language', { language: regionStr(g.map, tr0, 'language') });
      else withNative($('prompt'), 'prompt.find', 'name', regionStr(g.map, tr0, isCap ? 'capital' : 'name'), isCap ? tr0.capital.native : tr0.native);
    }
    fitPrompt();
    EduGame.say($('prompt').textContent);               // (in Flags mode the question is only for screen readers)
  }

  // A place's name in its own script, after the English (or translated) one: "Kantō (関東)", "Yanbian (延边 / 연변)".
  // "native" (a region's or a capital's setting) is { language code: text }: each is a span with its language, so the
  // browser picks the right font (and the game's own small fonts: index.html, fonts/).
  function nativeText(native) {
    return native ? ' (' + Object.keys(native).map(function (l) { return native[l]; }).join(' / ') + ')' : '';
  }
  function appendNative(node, native) {
    if (!native) return;
    node.appendChild(document.createTextNode(' ('));
    Object.keys(native).forEach(function (l, k) {
      if (k) node.appendChild(document.createTextNode(' / '));
      var sp = document.createElement('span');
      sp.lang = l; sp.className = 'native'; sp.textContent = native[l];
      node.appendChild(sp);
    });
    node.appendChild(document.createTextNode(')'));
  }
  // A sentence with a name in it ("Find Kantō"), the name followed by its own script.
  function withNative(node, key, param, name, native) {
    var MARK = '\u0001', p = {};
    p[param] = name + MARK;
    var text = tr(key, p), i = text.indexOf(MARK);
    node.textContent = i < 0 ? text : text.slice(0, i);
    if (i < 0) return;
    appendNative(node, native);
    node.appendChild(document.createTextNode(text.slice(i + 1)));
  }

  // Text for the hover label of an element, or null if it has none right now. A circle shared by twin capitals
  // shows the names of those that are answered, like "Rome / Vatican City".
  function labelFor(t) {
    if (!t || !t.getAttribute) return null;
    var i = t.getAttribute('data-i'), c = t.getAttribute('data-c'), practice = g.mode === 'practice', parts = [];
    if (i !== null) {
      [+i].forEach(function (j) {
        if (!(practice || ((g.mode === 'regions' || g.mode === 'flags' || g.mode === 'languages') && g.done[j]))) return;
        var r = g.map.regions[j], nm = regionStr(g.map, r, 'name') + nativeText(r.native);
        parts.push(nm);
      });
      if (parts.length) return parts.join(' / ');
    }
    if (c !== null && (practice || g.mode === 'capitals')) {
      var mem = membersOf(+c);
      mem.forEach(function (j) {
        var r = g.map.regions[j];
        if (r.capital && (practice || g.done[j])) parts.push(regionStr(g.map, r, 'capital') + nativeText(r.capital.native));
      });
      if (!parts.length) return null;
      return parts.join(' / ');
    }
    return null;
  }

  // What does the information panel show for the thing that was clicked (practice mode)?
  // Returns null when the map has no information for it - then only the name label shows.

  function infoFor(t) {
    if (!t || !t.getAttribute) return null;
    var i = t.getAttribute('data-i'), c = t.getAttribute('data-c'), mem, names = [], texts = [];
    function uniq(list) { return list.filter(function (x, k) { return x && list.indexOf(x) === k; }); }
    if (g.learn) return placeInfo(t);
    if (c !== null) {                                    // a capital city
      mem = membersOf(+c).map(function (j) { return g.map.regions[j]; }).filter(function (r) { return r.capital && regionStr(g.map, r, 'capital_info'); });
      if (mem.length) {
        return { title: uniq(mem.map(function (r) { return regionStr(g.map, r, 'capital'); })).join(' / '),
                 native: mem.length === 1 ? mem[0].capital.native : null,
                 sub: tr('info.capital_of', { region: uniq(mem.map(function (r) { return regionStr(g.map, r, 'name'); })).join(' / ') }),
                 text: uniq(mem.map(function (r) { return regionStr(g.map, r, 'capital_info'); })).join('\n\n') };
      }
    } else if (i !== null) {                             // a region
      mem = [g.map.regions[+i]];
      var any = mem.some(function (r) { return r.info || r.flag || regionStr(g.map, r, 'info'); });
      if (any) {
        mem.forEach(function (r) { names.push(regionStr(g.map, r, 'name')); texts.push(regionStr(g.map, r, 'info')); });
        return { title: names.join(' / '), native: mem.length === 1 ? mem[0].native : null,
                 flag: mem.length === 1 ? mem[0].flag : '', text: uniq(texts).join('\n\n') };
      }
    }
    return null;
  }

  // On maps with a Learn page for each game, a place's box is the same wherever it was clicked (the place, its circle or
  // its capital's): its name, capital, flag, and notes. (Rome's circle, which is Vatican City's too: both.)
  function placeInfo(t) {
    var i = t.getAttribute('data-i'), c = t.getAttribute('data-c');
    if (i === null && c === null) return null;
    var list = (c !== null ? membersOf(+c) : [+i]).map(function (j) { return g.map.regions[j]; });
    function all(f) { return list.map(f).filter(function (x, k, a) { return x && a.indexOf(x) === k; }); }
    var caps = all(function (r) { return r.capital && regionStr(g.map, r, 'capital'); }), flags = all(function (r) { return r.flag; });
    var texts = [];
    list.forEach(function (r) { texts.push(regionStr(g.map, r, 'info'), r.capital && regionStr(g.map, r, 'capital_info')); });
    texts = texts.filter(function (x, k) { return x && texts.indexOf(x) === k; });
    if (!caps.length && !flags.length && !texts.length) return null;
    return { title: all(function (r) { return regionStr(g.map, r, 'name'); }).join(' / '), native: list.length === 1 ? list[0].native : null,
             sub: caps.length ? tr('label.capital', { name: caps.join(' / ') }) : '', flag: flags[0], flag2: flags[1], text: texts.join('\n\n'),
             heads: list[0].parts && list[0].parts.length > 1 ? list[0].parts.map(function (p) { return regionStr(g.map, p, 'name'); }) : null };
  }

  // The panels over the page (information, list of keys, big flag): the kit's EduGame.dialog holds the keyboard
  // while one is open (Tab stays inside, Escape, its × or a click outside closes it). Closed in a game, the keyboard
  // goes back to the map; on the menu, to the button that opened it.
  function panel(back, card, close) {
    return EduGame.dialog($(back), { card: $(card), close: $(close),
      show: function (el) { el.classList.remove('hidden'); }, hide: function (el) { el.classList.add('hidden'); },
      onClose: function () { if (!onMenu()) focusMap(); } });
  }
  var infoPanel = panel('infoBack', 'infoCard', 'infoClose'), flagPanel = panel('flagBack', 'flagCard', 'flagClose');

  function openInfo(item) {
    hideTip();
    $('infoTitle').textContent = item.title;
    appendNative($('infoTitle'), item.native);
    $('infoSub').textContent = item.sub || '';
    var img = $('infoFlag');
    img.classList.toggle('hidden', !item.flag);
    if (item.flag) { img.src = item.flag; img.alt = tr('info.flag_of', { name: item.title }); }
    var img2 = $('infoFlag2');
    img2.classList.toggle('hidden', !item.flag2);
    if (item.flag2) { img2.src = item.flag2; img2.alt = ''; }        // (the first flag's words name both places)
    var box = $('infoText');
    box.textContent = item.heads ? '' : item.text || '';       // plain text (line breaks are kept)
    (item.heads ? item.text.split('\n') : []).forEach(function (line, k) {      // (the parts of a country: their names stand out)
      if (k) box.appendChild(document.createTextNode('\n'));
      var el = item.heads.indexOf(line) >= 0 ? document.createElement('b') : null;
      if (el) el.textContent = line;
      box.appendChild(el || document.createTextNode(line));
    });
    infoPanel.open();
  }
  function closeInfo() { infoPanel.close(); }

  function onMapClick(e) {
    var t = e.target;
    if (e.currentTarget === g.svg && zc && zc.moved) { zc.moved = false; return; }     // that was a drag, not a click
    if (g.mode === 'practice') {                          // practice: open the information panel if there is one
      var item = infoFor(t);
      if (item) { openInfo(item); return; }
    }
    var label = labelFor(t), own = t.getAttribute && t.getAttribute(g.mode === 'capitals' ? 'data-c' : 'data-i');
    // tap on touch screens: show the name of what is already answered (a circle shared by twin capitals that is
    // only half answered still takes a click: it is the other capital that is asked for)
    if (label && (g.mode === 'practice' || own === null || groupDone(+own))) { showTip(label, e.clientX, e.clientY, 1800); return; }
    if (g.mode === 'practice' || g.finished) return;

    // Which region number did the player pick?
    var attr = g.mode === 'capitals' ? 'data-c' : 'data-i';
    var v = t.getAttribute && t.getAttribute(attr);
    if (v === null || v === undefined) return;
    var picked = +v, shape = shapeEls(picked);   // the visible shapes (a halo, marker or hit circle counts as its region)
    if (groupDone(picked)) return;               // (a circle shared by twin capitals is only finished when both are)

    // A far-away part of the country that is asked for (Alaska for the United States, Corsica for France...) is not the
    // answer, but it is not a mistake either: it flashes yellow, is not counted, and the player is told what to click.
    // A DISPUTED place (claimed_by in the settings: Crimea for Russia or Ukraine, the Falklands for the United Kingdom or
    // Argentina, Abkhazia for Georgia...) is not a mistake either when one of the countries that claim it is asked for:
    // it flashes the same way and the player is told who claims it.
    var pickedR = g.map.regions[picked], askedR = g.map.regions[g.target];
    function notWrong(text) {
      addCls(shape, 'notmain'); drawPointers();
      setTimeout(function () { remCls(shape, 'notmain'); drawPointers(); }, 700);
      setFeedback(text);
      face('almost');
    }
    if (g.mode !== 'capitals' && [].concat(pickedR.part_of || []).indexOf(askedR.name) >= 0) {
      notWrong(tr('feedback.not_main', { name: regionStr(g.map, askedR, 'name') }));
      return;
    }
    // A place INSIDE the one asked for (a region of Honshu when Honshu is asked: "within" in the settings) is not a
    // mistake either: the player is told to click the whole outline. Not the other way round: clicking Honshu's outline
    // when one of its regions is asked is wrong, like a country when only its part is asked.
    if (g.mode !== 'capitals' && pickedR.within && pickedR.within === askedR.name) {
      notWrong(tr('feedback.within', { place: regionStr(g.map, pickedR, 'name'), group: regionStr(g.map, askedR, 'name') }));
      return;
    }
    var part = (pickedR.parts || []).filter(function (q) { return q.name === t.getAttribute('data-name'); })[0];   // (the part that was clicked)
    var claims = (part || pickedR).claimedBy || [];
    if (g.mode !== 'capitals' && picked !== g.target && claims.indexOf(askedR.name) >= 0) {
      var by = claims.map(function (n) { return placeName(g.map, n); });
      notWrong(tr(by.length > 1 ? 'feedback.claimed_two' : 'feedback.claimed_one',
                  { place: regionStr(g.map, part || pickedR, 'name'), a: by[0], b: by[1] }));
      return;
    }

    g.clicks++;
    if (membersOf(picked).indexOf(g.target) >= 0) {      // (either of the capitals a shared circle stands for is a right answer)
      // ---- correct ----
      var wasHinted = g.tries >= MAX_TRIES, usedRetry = g.tries > 0;
      var target = shapeEls(g.target);
      remCls(target, 'hint'); drawPointers();
      g.done[g.target] = true;
      g.grade[g.target] = wasHinted ? 2 : usedRetry ? 1 : 0;
      if (groupDone(picked)) {                           // colour the shape by the worst result of its entries:
        var worst = Math.max.apply(null, membersOf(picked).map(function (j) { return g.grade[j]; }));
        if (g.mode === 'capitals') {
          addCls(target, 'found');
          // green = first try, yellow = later try, red = needed the hint
          addCls(target, worst === 2 ? 'hinted' : worst === 1 ? 'retry' : 'first');
        } else {
          addCls(target, 'done');
          if (worst === 2) addCls(target, 'hinted');                 // red: needed the hint
          else if (worst === 1) addCls(target, 'retry');             // yellow: right on 2nd/3rd try
        }
      }
      g.found++;
      if (!g.pending.length && !g.skipped.length) finishGame();
      else { nextTarget(takeNext()); if (!g.tries) setFeedback(tr('feedback.right'), 'right'); face('right'); }
    } else {
      // ---- wrong ----
      g.wrong++; g.tries++; g.triesOf[g.target] = g.tries;
      addCls(shape, 'wrong');
      setTimeout(function () { remCls(shape, 'wrong'); }, 350);
      var left = MAX_TRIES - g.tries;
      if (left > 0) {
        setFeedback(tr('feedback.retry', { n: left }), 'wrong');
        face('wrong');
      } else {
        setFeedback(tr('feedback.hint'), 'wrong');
        face('shown');
        addCls(shapeEls(g.target), 'hint');   // reveal the answer
        drawPointers();
      }
    }
  }

  function finishGame() {
    g.finished = true;
    clearInterval(g.timer);
    var secs = Math.floor((Date.now() - g.start) / 1000);
    var total = g.order.length;
    // Accuracy = correct clicks / all clicks (100% means no wrong clicks).
    var acc = Math.round(100 * total / g.clicks);
    var goal = goalFor(g.map, g.mode), counts = !goal || acc >= goal;      // below the pass mark: played, but not kept as a result
    var shown = g;                                                          // (the player may leave before the helper answers)
    if (g.map.model && goal && acc >= goal) {                               // a globe map: tick this model on its slider
      var gs = globeSaved(g.map.base);
      gs.done = gs.done || [];
      if (gs.done.indexOf(g.map.model.id) < 0) { gs.done.push(g.map.model.id); saveExtra(); }
    }
    recordResult(saveId(g.map, g.mode), acc, secs, counts).then(function (r) {
      if (g !== shown) return;
      g.result = { acc: acc, secs: secs, goal: goal, r: r };
      showResult();
      show('results');
      if (kb.used) $('againBtn').focus();       // keyboard players carry on from the results
    });
  }
  // The results page's words (made again when the learner chooses another language in Options).
  function showResult() {
    var x = g.result;
    if (!x) return;
    var acc = x.acc, secs = x.secs, goal = x.goal, r = x.r, best = r.kept, won = !!goal && acc >= goal;
    {
      // The monkey, and at the top right the badge, every time the goal is reached (a game with no goal has no badge)
      look.result({ won: goal ? won : null, mascot: $('resMonkey'), badge: $('resBadge') });
      $('resMap').textContent = tr('results.map', { map: mapStr(g.map, 'name'),
        mode: g.map.model ? globeStr(g.map.base, 'models', g.map.model.id, 'title') : modeLabel(g.mode, g.map) });
      $('resAcc').textContent = tr('results.pct', { pct: acc });
      $('resTime').textContent = fmtTime(secs);
      var n = playsOf(saveId(g.map, g.mode));
      var line = best ? tr('results.best', { acc: best[0], time: fmtTime(best[1]), n: n }) : tr('menu.played', { n: n }) + '.';
      if (!r.counted) line = tr('results.not_counted', { pct: goal }) + ' ' + line;
      else if (r.newBest) line = tr('results.new_best') + ' ' + line;
      $('resBest').textContent = line;
    }
  }

  function leaveGame() {
    if (g.timer) clearInterval(g.timer);
    kbClear();
    $('stripBox').style.marginTop = '';
    hideTip();
    closeInfo();
    buildMenu();
    show('menu');
    // the keyboard goes back to the button of the game just left (and the page scrolls to it)
    var mb = g.map && (g.map.base ? $('menuList').querySelector('.gBtn[data-map="' + g.map.base.id + '"][data-mode="play"], ' +
                                                                 '.modeBtn[data-map="' + g.map.base.id + '"][data-mode="model-' + g.map.model.id + '"]')
                                  : $('menuList').querySelector('.modeBtn[data-map="' + g.map.id + '"][data-mode="' + (g.learn || g.mode) + '"]'));
    if (mb) mb.focus();
  }

  /* =====================================================================
     5b. NAME LABEL (hover or tap)
     ===================================================================== */
  var tipTimer = null;
  function showTip(text, x, y, hideAfterMs) {
    var t = $('tip');
    t.textContent = text;
    t.classList.remove('hidden');
    // Below and to the right of the pointer, or on the other side where it would go off the screen
    // (a tap near the right edge of a phone). A label wider than the screen wraps.
    var W = document.documentElement.clientWidth, H = document.documentElement.clientHeight, M = 4;
    t.style.maxWidth = (W - 2 * M) + 'px';
    t.style.whiteSpace = t.scrollWidth > W - 2 * M ? 'normal' : '';
    var w = t.offsetWidth, h = t.offsetHeight;
    var left = x + 12, top = y + 14;
    if (left + w > W - M) left = x - 12 - w;
    if (top + h > H - M) top = y - 14 - h;
    t.style.left = Math.max(M, Math.min(left, W - M - w)) + 'px';
    t.style.top = Math.max(M, Math.min(top, H - M - h)) + 'px';
    clearTimeout(tipTimer);
    if (hideAfterMs) tipTimer = setTimeout(hideTip, hideAfterMs);
  }
  function hideTip() { $('tip').classList.add('hidden'); }

  /* =====================================================================
     5c. ZOOM AND PAN (works by changing the SVG's viewBox)
       - buttons + and - and Full  - mouse wheel while the cursor is over the map
       - two-finger pinch       - click and drag to move when zoomed in
     ===================================================================== */
  var zc = null;        // controller for the map currently on screen

  function setupZoom(svg, map) {
    var step = map.zoom_step || CONFIG.zoom_step;
    var maxZoom = Math.pow(step, map.zoom_levels || CONFIG.zoom_levels);   // furthest we can zoom in
    var vb = svg.getAttribute('viewBox').split(' ').map(Number);
    var base = { x: vb[0], y: vb[1], w: vb[2], h: vb[3] };   // the whole map
    var view = { x: base.x, y: base.y, w: base.w, h: base.h }; // the part currently shown
    var ptrs = {};                                   // fingers / mouse currently down
    var c = { moved: false, step: step, zoomBy: zoomBy, reset: reset, move: move, up: up, onZoom: null,
              show: showPoint, pan: pan, zoomOn: zoomAt };
    c.base = base;
    zc = c;

    // Write the view to the SVG, keeping it inside the map.
    function apply() {
      if (g.infinite) view.x = base.x + (((view.x - base.x) % base.w) + base.w) % base.w;   // round the world
      else view.x = Math.max(base.x, Math.min(base.x + base.w - view.w, view.x));
      view.y = Math.max(base.y, Math.min(base.y + base.h - view.h, view.y));
      svg.setAttribute('viewBox', [view.x, view.y, view.w, view.h].join(' '));
      if (c.onZoom) c.onZoom(view.w / base.w);
    }
    // Screen position -> map coordinates.
    function toMap(cx, cy) {
      var pt = svg.createSVGPoint(); pt.x = cx; pt.y = cy;
      return pt.matrixTransform(svg.getScreenCTM().inverse());
    }
    // Zoom by "factor" keeping map point (mx, my) still on screen.
    function zoomAt(factor, mx, my) {
      var w = Math.min(base.w, Math.max(base.w / maxZoom, view.w / factor));
      var r = w / view.w;
      view.x = mx - (mx - view.x) * r;
      view.y = my - (my - view.y) * r;
      view.w = w; view.h = base.h * w / base.w;
      apply();
    }
    function reset() { view = { x: base.x, y: base.y, w: base.w, h: base.h }; apply(); }   // the "Full" button
    // Keyboard: bring map point (mx, my) into view if it's near or past the edge (the zoom stays the same).
    function showPoint(mx, my) {
      if (g.infinite) mx += Math.round((view.x + view.w / 2 - mx) / base.w) * base.w;   // the nearest copy of the world
      var mxg = view.w * 0.12, myg = view.h * 0.12;
      if (mx < view.x + mxg || mx > view.x + view.w - mxg) view.x = mx - view.w / 2;
      if (my < view.y + myg || my > view.y + view.h - myg) view.y = my - view.h / 2;
      apply();
    }
    function pan(fx, fy) { view.x += fx * view.w; view.y += fy * view.h; apply(); }   // keyboard: Shift + arrows
    function zoomBy(f) { zoomAt(f, view.x + view.w / 2, view.y + view.h / 2); }  // buttons: zoom on centre
    function dist(a, b) { return Math.hypot(a.x - b.x, a.y - b.y); }
    function two() { var k = Object.keys(ptrs); return k.length === 2 ? [ptrs[k[0]], ptrs[k[1]]] : null; }

    svg.addEventListener('wheel', function (e) {     // wheel over the map zooms it (no ctrl needed);
      e.preventDefault();                            // over the rest of the page it scrolls as normal
      var d = e.deltaMode === 1 ? e.deltaY * 33 : e.deltaY;
      var m = toMap(e.clientX, e.clientY);
      zoomAt(Math.exp(-d * 0.0025), m.x, m.y);
    }, { passive: false });

    svg.addEventListener('pointerdown', function (e) {
      ptrs[e.pointerId] = { x: e.clientX, y: e.clientY, sx: e.clientX, sy: e.clientY };
      if (Object.keys(ptrs).length === 1) c.moved = false;
      hideTip();
    });
    svg.addEventListener('pointermove', function (e) {   // hover label (mouse only)
      if (e.pointerType === 'touch' || Object.keys(ptrs).length) return;
      var label = labelFor(e.target);
      if (label) showTip(label, e.clientX, e.clientY); else hideTip();
    });
    svg.addEventListener('pointerleave', hideTip);

    function move(e) {                               // called for every pointer move on the page
      var p = ptrs[e.pointerId]; if (!p) return;
      var pair = two(), before = pair && dist(pair[0], pair[1]);
      var cxB = pair && (pair[0].x + pair[1].x) / 2, cyB = pair && (pair[0].y + pair[1].y) / 2;
      var dx = e.clientX - p.x, dy = e.clientY - p.y;
      p.x = e.clientX; p.y = e.clientY;
      if (pair) {                                    // two fingers: pinch to zoom + drag
        c.moved = true;
        var m = toMap(cxB, cyB);
        pair = two();
        zoomAt(dist(pair[0], pair[1]) / before, m.x, m.y);
        var s = svg.getScreenCTM().a;
        view.x -= ((pair[0].x + pair[1].x) / 2 - cxB) / s;
        view.y -= ((pair[0].y + pair[1].y) / 2 - cyB) / s;
        apply();
      } else if (Object.keys(ptrs).length === 1) {   // one finger / mouse: drag the map
        if (!c.moved && Math.hypot(p.x - p.sx, p.y - p.sy) < 5) return;   // small wobble = a click
        c.moved = true; hideTip();
        var sc = svg.getScreenCTM().a;               // screen pixels per map unit
        view.x -= dx / sc; view.y -= dy / sc;
        apply();
      }
    }
    function up(e) { delete ptrs[e.pointerId]; }
    return c;
  }

  // The zoom controller of a globe (the same buttons, wheel, pinch and keys as a flat map's): dragging turns the globe;
  // the keyboard turns it to a place near its edge.
  function globeZoom(v, svg) {
    var S = SingeGlobe.SIZE, c = { moved: false, step: CONFIG.zoom_step, base: { x: 0, y: 0, w: S, h: S }, onZoom: null };
    c.zoomBy = function (f) { v.zoomBy(f); };
    c.zoomOn = function (f) { v.zoomBy(f); };
    c.reset = function () { v.reset(); };
    c.pan = function (fx, fy) { v.pan(fx, fy); };
    c.show = function (x, y) {
      var r = Math.hypot(x - S / 2, y - S / 2), ll = v.invert(x, y);
      if (ll && r > Math.min(v.proj.scale() * 0.6, S * 0.32)) v.turnTo(ll);
    };
    c.move = function (e) { if (v.move(e)) { c.moved = v.moved; hideTip(); } };
    c.up = function (e) { v.up(e); };
    svg.addEventListener('pointerdown', function () { c.moved = false; hideTip(); });
    svg.addEventListener('pointermove', function (e) {
      if (e.pointerType === 'touch' || c.moved) return;
      var label = labelFor(e.target);
      if (label) showTip(label, e.clientX, e.clientY); else hideTip();
    });
    svg.addEventListener('pointerleave', hideTip);
    v.onChange = function (k) { if (c.onZoom) c.onZoom(1 / k); };
    zc = c;
    return c;
  }
  /* =====================================================================
     5d. KEYBOARD
       While a map is on screen it has the keyboard (Escape goes back to the menu):
         Tab / Shift+Tab  the next / previous place, in reading order (rows from the top, left to right)
         arrow keys       the nearest place that way        Shift + arrows   move the map
         Enter or Space   answer with the highlighted place (Practice: its information)
         + - Page Up Page Down  zoom    Home or 0  the whole map    . and ,  Skip and Back    ?  the list of keys
       The highlight never names a place the learner hasn't found (in Practice it does, like hovering).
     ===================================================================== */
  var kb = { key: null, used: false, hintTimer: null };
  var ptrMouse = null;                               // the place under the mouse ('r' + region, 'c' + capital)

  // The pointer outline (index.html, "Pointer"): for the places under the mouse and the keyboard, a copy of each
  // shape's outline added at the end of its own group, so it's drawn above every neighbour's border (a ring round a
  // circle). The copies ignore the mouse. Drawn again after zooming (a ring's size is in screen pixels).
  function drawPointers() {
    if (!g.root) return;
    var old = g.root.querySelectorAll('.ptr'), k;
    for (k = 0; k < old.length; k++) old[k].parentNode.removeChild(old[k]);
    // the hint and the wrong-part flash too (the hint's outline flashes, index.html)
    var flash = g.root.querySelectorAll('#mapBox .hint, #stripBox .hint, #mapBox .notmain, #stripBox .notmain');
    [ptrMouse, kb.key, flash].forEach(function (key, n) {
      if (!key || (n === 1 && key === ptrMouse)) return;
      var els = n === 2 ? key : kbEls(key), covers = [];
      for (var e = 0; e < els.length; e++) {
        if (n < 2 && (els[e].classList.contains('hint') || els[e].classList.contains('notmain'))) continue;   // drawn below
        var cls0 = n === 2 && els[e].classList.contains('hint') ? ' ptr-flash' : '';
        var el = els[e].classList.contains('cap') ? els[e].querySelector('.ring') : els[e];
        if (!el || el.style.display === 'none' || (els[e].style && els[e].style.display === 'none')) continue;
        if (el.classList.contains('region') && !el.getAttribute('d')) continue;
        if (el.classList.contains('lflag')) continue;                 // (index.html: a thicker edge)
        ['ptr ptr-edge', 'ptr ptr-band'].forEach(function (cls) {
          var c;
          if (el.tagName === 'circle') {
            var m = el.getScreenCTM(), px = m ? Math.abs(m.a) || 1 : 1;
            c = document.createElementNS(SVG_NS, 'circle');
            c.setAttribute('cx', el.getAttribute('cx')); c.setAttribute('cy', el.getAttribute('cy'));
            c.setAttribute('r', +el.getAttribute('r') + 4 / px);                       // a ring round it, 4 pixels out
          } else {
            c = el.cloneNode(false);
            c.removeAttribute('style');
            var nx = el.nextElementSibling;              // a region with an outline of its own: the pointer follows that
            if (el.classList.contains('nostroke') && nx && nx.classList.contains('rstroke')) c.setAttribute('d', nx.getAttribute('d'));
          }
          c.setAttribute('class', cls + (cls.indexOf('band') > 0 ? cls0 : ''));
          c.setAttribute('aria-hidden', 'true');
          (el.tagName === 'circle' && els[e].classList.contains('cap') ? els[e].parentNode : el.parentNode).appendChild(c);
        });
        if (el.classList.contains('gp')) covers.push(el);
      }
      // A globe place made of several pieces (the Southern Ocean's sectors, a piece cut at 180 degrees): its pieces
      // are drawn again over the outlines, in their own colour, so only the place's outer edge shows, not the seams
      // between its pieces.
      covers.forEach(function (el) {
        var c = el.cloneNode(false), st = window.getComputedStyle(el);
        c.removeAttribute('style');
        c.setAttribute('class', 'ptr ptr-cover');
        c.setAttribute('aria-hidden', 'true');
        c.style.fill = st.fill; c.style.stroke = st.fill; c.style.filter = st.filter; c.style.opacity = st.opacity;
        el.parentNode.appendChild(c);
      });
    });
  }   // key: the highlighted place ('r' + region number, 'c' + capital)

  function kbEls(key) {
    var i = key.slice(1);
    return g.root.querySelectorAll(key.charAt(0) === 'c' ? '.cap[data-c="' + i + '"]' : '.region[data-i="' + i + '"], .mk[data-i="' + i + '"], .lflag[data-i="' + i + '"]');
  }
  function kbClear() {
    if (kb.key && g.root) remCls(kbEls(kb.key), 'kbd');
    kb.key = null;
    kbRing();
    drawPointers();
  }
  // A small place (a circle, a tiny island) also gets a ring at least 26 pixels across around it, so the highlight
  // can be seen. It follows zooming and moving the map. (The copy of the place that is on screen is used.)
  function kbRing() {
    var ring = $('kbdRing');
    if (!kb.key || $('game').classList.contains('hidden')) { ring.classList.add('hidden'); return; }
    var els = kbEls(kb.key), box = null, W = document.documentElement.clientWidth, H = document.documentElement.clientHeight;
    for (var k = 0; k < els.length; k++) {
      if (els[k].style.display === 'none') continue;
      var r = els[k].getBoundingClientRect();
      if (r.width === 0 && r.height === 0) continue;
      if (r.right < 0 || r.left > W || r.bottom < 0 || r.top > H) continue;
      if (!box || r.width * r.height < box.width * box.height) box = r;   // the smallest copy on screen (a circle)
    }
    if (!box || Math.max(box.width, box.height) >= 26) { ring.classList.add('hidden'); return; }
    var d = 26, cx = box.left + box.width / 2, cy = box.top + box.height / 2;
    ring.style.left = (cx - d / 2) + 'px'; ring.style.top = (cy - d / 2) + 'px';
    ring.style.width = ring.style.height = d + 'px';
    ring.classList.remove('hidden');
  }
  // Every place that can be chosen right now, with a position in map units (the boxes under a world map count as
  // being below it): [{ key, el, x, y, strip }]. The first copy of each place is used: the main map's, then a box's.
  function kbTargets() {
    var out = [], seen = {}, wantR = g.mode !== 'capitals', wantC = capsShown();
    var main = g.wrap ? g.tile : g.svg, W = zc ? zc.base.w : 1, H = zc ? zc.base.h : 1;
    var sel = (wantR ? ['.region:not(.inactive)', '.mk'] : []).concat(wantC ? ['.cap'] : []).join(',');
    function from(root, strip) {
      if (!root) return;
      var els = root.querySelectorAll(sel), sx = 1, sy0 = 0;
      if (strip) { var vb = root.viewBox.baseVal; sx = W / vb.width; sy0 = zc.base.y + H - vb.y * sx; }
      for (var k = 0; k < els.length; k++) {
        var el = els[k], cap = el.classList.contains('cap'), key = cap ? 'c' + el.getAttribute('data-c') : 'r' + el.getAttribute('data-i');
        if (seen[key] || el.style.display === 'none') continue;
        seen[key] = true;
        var x, y, r = !cap && g.map.regions[+key.slice(1)], c0 = cap ? el.querySelector('.ring') : el;
        if (c0.tagName === 'circle') { x = +c0.getAttribute('cx'); y = +c0.getAttribute('cy'); }
        else if (!strip && r && r.mk) { x = r.mk[0]; y = r.mk[1]; }                  // a country's own middle (not its overseas parts')
        else { var b = el.getBBox(); x = b.x + b.width / 2; y = b.y + b.height / 2; }
        if (!strip && g.across && x < zc.base.x) x += g.map.size[0];              // (a window across 180: the copy past it)
        out.push({ key: key, el: cap ? el.querySelector('.hit') : el, x: strip ? x * sx : x, y: strip ? sy0 + y * sx : y, strip: strip });
      }
    }
    from(main, false);
    from(g.strip, true);
    return out;
  }
  function kbFind(list, key) { for (var k = 0; k < list.length; k++) if (list[k].key === key) return list[k]; return null; }
  function kbDx(a, b) {                              // b.x - a.x, the short way round on a world map
    var d = b.x - a.x, W = zc ? zc.base.w : 0;
    if (g.infinite && !a.strip && !b.strip) d -= Math.round(d / W) * W;
    return d;
  }
  // Highlight a place, keep it in view, and say what may be said about it.
  function kbSet(t) {
    kbClear();
    kb.key = t.key;
    addCls(kbEls(t.key), 'kbd');
    drawPointers();
    setTimeout(kbRing, 0);
    if (t.strip) { try { g.strip.scrollIntoView({ block: 'nearest' }); } catch (e) {} }
    else if (zc) zc.show(t.x, t.y);
    var el = kbFind(kbTargets(), t.key), r = el ? el.el.getBoundingClientRect() : null;
    var label = el ? labelFor(el.el) : null;
    if (label && r) showTip(label, r.left + r.width / 2, r.top + r.height / 2); else hideTip();
    EduGame.say(label || tr('keys.unknown'));       // never the name of a place not found yet
  }
  // Answered already: a region or circle found, or a capital found (in a game Tab passes over these)
  function kbDone(t) {
    var e = t.el, c = e.parentNode;
    return e.classList.contains('done') || !!(c && c.classList && c.classList.contains('cap') && c.classList.contains('found'));
  }
  function kbStep(dir) {                             // Tab: reading order (in a game, only places not answered yet)
    var list = kbTargets(); if (!list.length) return;
    var row = (zc ? zc.base.h : 1) / 14;
    list.sort(function (a, b) {
      var ra = Math.floor(a.y / row), rb = Math.floor(b.y / row);
      return ra !== rb ? ra - rb : a.x - b.x;
    });
    var at = -1, n = list.length, all = g.mode === 'practice';
    for (var k = 0; k < n; k++) if (list[k].key === kb.key) at = k;
    if (at < 0) at = dir > 0 ? -1 : n;               // nothing highlighted: start from the first (or the last)
    for (var step = 1; step <= n; step++) {          // the next one that may be chosen (from where the highlight is,
      var t = list[(at + dir * step + 2 * n) % n];   // even if that place has just been answered)
      if (all || !kbDone(t)) return kbSet(t);
    }
  }
  function kbMove(dx, dy) {                          // arrows: the nearest place in that direction
    var list = kbTargets(); if (!list.length) return;
    var cur = kb.key && kbFind(list, kb.key);
    if (!cur) {                                      // nothing highlighted yet: start in the middle of what's shown
      var v = g.svg.viewBox.baseVal, mid = { x: v.x + v.width / 2, y: v.y + v.height / 2, strip: false }, near = null, nd = Infinity;
      list.forEach(function (t) { var d = Math.hypot(kbDx(mid, t), t.y - mid.y); if (!t.strip && d < nd) { nd = d; near = t; } });
      return kbSet(near || list[0]);
    }
    var best = null, bs = Infinity, wide = null, ws = Infinity;
    list.forEach(function (t) {
      if (t.key === cur.key) return;
      var ox = kbDx(cur, t), oy = t.y - cur.y, along = ox * dx + oy * dy, side = Math.abs(ox * dy - oy * dx);
      if (along <= 0) return;
      var score = along + 2 * side;
      if (side <= along * 1.5) { if (score < bs) { bs = score; best = t; } }    // within about 56 degrees of the arrow
      else if (score < ws) { ws = score; wide = t; }
    });
    if (best || wide) kbSet(best || wide);
  }
  function kbChoose() {
    var t = kb.key && kbFind(kbTargets(), kb.key);
    if (!t) return kbStep(1);
    var r = t.el.getBoundingClientRect();
    onMapClick({ target: t.el, currentTarget: null, clientX: r.left + r.width / 2, clientY: r.top + r.height / 2 });
    if (kb.key && g.mode !== 'practice') {           // say how it went, and the place's name once it's found
      var lab = labelFor(t.el);
      if (lab) EduGame.say(lab);
    }
  }
  function kbZoom(f) {
    if (!zc) return;
    var t = kb.key && kbFind(kbTargets(), kb.key);
    if (t && !t.strip) zc.zoomOn(f, t.x, t.y); else zc.zoomBy(f);
    if (t && !t.strip) zc.show(t.x, t.y);
  }
  function focusMap() {
    if ($('game').classList.contains('hidden')) return;
    try { $('mapBox').focus({ preventScroll: true }); } catch (e) {}
  }
  function isFlagKey(e) { var c = String(e.key).toLowerCase(); return c === 'f' || c === 'd'; }   // F for flag, D for drapeau
  function canPlay() { return inGame() && !$('playBtn').classList.contains('hidden'); }   // Learn's Play button: P, or J (jouer, jugar, jogar)
  function onMenu() { return !$('menu').classList.contains('hidden'); }
  function inGame() { return !$('game').classList.contains('hidden'); }

  // The list of keys: the kit's (EduGame.addKeys) puts a ⌨ button beside Options and opens the list with it, ? and /.
  // On the menu it has the menu's keys, then the map's; in a game only the map's (F only in Flags mode). The game
  // handles these keys itself (below); the kit shows the hint the first time a key is used in a game.
  function row(k, does, more) {
    var r = { keys: more && more.keys || [], label: 'keys.k_' + k, does: 'keys.t_' + (does || k) };
    if (more) Object.keys(more).forEach(function (n) { if (n !== 'keys') r[n] = more[n]; });
    return r;
  }
  EduGame.addKeys({ id: 'menu', title: 'keys.on_menu', when: onMenu, keys: [
    row('tab_menu', null, { keys: ['Tab', 'ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'] }),
    row('ends', null, { keys: ['Home', 'End'] }),
    row('choose', 'choose_menu', { keys: ['Enter', ' '] }),
    row('number', null, { when: function () { return onMenu() && !!$('menuList').querySelector('[data-number]'); } }),
    { help: true }
  ] });
  EduGame.addKeys({ id: 'map', title: 'keys.on_map', when: function () { return onMenu() || inGame(); },
    hint: function () { return inGame() ? 'keys.hint' : ''; }, keys: [
    row('tab', null, { keys: ['Tab'] }),
    row('arrows', null, { keys: ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'] }),
    row('choose', null, { keys: ['Enter', ' '] }),
    row('pan'),
    row('zoom', null, { keys: ['+', '=', 'PageUp'] }),
    row('zoomout', null, { keys: ['-', '_', 'PageDown'] }),
    row('full', null, { keys: ['Home', '0'] }),
    row('skip', null, { keys: ['.', '>', ';'] }),
    row('back', null, { keys: [',', '<'] }),
    row('views', null, { keys: ['1', '2', '3'], hint: false, when: function () { return inGame() && !!g.learn; } }),
    row('play', null, { keys: ['p', 'j'], hint: false, when: canPlay }),
    row('flag', null, { keys: ['f', 'd'], hint: false, when: function () { return inGame() && g.mode === 'flags'; } }),
    { help: true },
    row('menu', null, { keys: ['Escape'], hint: false })
  ] });

  // The Learn page a number key opens: 1 the first (Countries), 2 the second ... (by the key's place too: a French
  // keyboard's number row types & é " without Shift)
  function learnKey(e) {
    var d = /^[1-9]$/.test(e.key) ? e.key : (/^(?:Digit|Numpad)([1-9])$/.exec(e.code || '') || [])[1];
    return d ? learnGames(g.map)[d - 1] : undefined;
  }
  document.addEventListener('keydown', function (e) {
    // (A panel's Escape and Tab are the kit's EduGame.dialog's, and the Options panel's are its own: both come first.)
    if (e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey) return;
    if (EduGame.keysOpen() || infoPanel.isOpen() || flagPanel.isOpen()) {
      if (isFlagKey(e) && flagPanel.isOpen()) { e.preventDefault(); closeFlag(); }   // F (D) again closes the big flag
      return;
    }
    if (!$('learn').classList.contains('hidden')) {  // a globe map's Learn page: Escape goes back (its buttons are buttons)
      if (e.key === 'Escape') { e.preventDefault(); leaveLearn(); }
      return;
    }
    if ($('game').classList.contains('hidden')) {    // the menu (its arrow keys: EduGame.arrowNav, below) or the results
      var mt = e.target;
      if (!onMenu() || EduGame.panelOpen(e) || (mt && /^(INPUT|SELECT|TEXTAREA)$/.test(mt.tagName))) return;
      return;
    }
    var t = e.target, tag = t && t.tagName;
    if (tag === 'INPUT' || tag === 'SELECT' || tag === 'TEXTAREA') return;
    if (EduGame.panelOpen(e)) return;                                         // a kit panel (Options, About ...)
    var onButton = tag === 'BUTTON' || tag === 'A' || (t && t.getAttribute && t.getAttribute('role') === 'button');
    var k = e.key, done = true, step = zc ? zc.step : 1.5;
    if (k === 'Tab') kbStep(e.shiftKey ? -1 : 1);
    else if (k === 'ArrowLeft' || k === 'ArrowRight' || k === 'ArrowUp' || k === 'ArrowDown') {
      var dx = k === 'ArrowLeft' ? -1 : k === 'ArrowRight' ? 1 : 0, dy = k === 'ArrowUp' ? -1 : k === 'ArrowDown' ? 1 : 0;
      if (e.shiftKey) { if (zc) zc.pan(dx * 0.25, dy * 0.25); } else kbMove(dx, dy);
    }
    else if ((k === 'Enter' || k === ' ') && !onButton) kbChoose();
    else if (k === '+' || k === '=' || k === 'PageUp') kbZoom(step);
    else if (k === '-' || k === '_' || k === 'PageDown') kbZoom(1 / step);
    // (0 by the key's place, so the 0 key works on a French keyboard too, where it types à without Shift)
    else if (k === 'Home' || k === '0' || e.code === 'Digit0' || e.code === 'Numpad0') { if (zc) zc.reset(); }
    // (; too: next to , on a French keyboard, where . needs Shift)
    else if (k === '.' || k === '>' || k === ';') { if (!$('skipBtns').classList.contains('hidden')) skipPrompt(); }
    else if (k === ',' || k === '<') { if (!$('skipBtns').classList.contains('hidden')) backPrompt(); }
    else if (g.learn && learnKey(e)) { if (learnKey(e) !== g.learn) startGame(g.map, 'practice', learnKey(e)); }
    else if (/^[pj]$/i.test(k)) { if (canPlay()) playFromLearn(); else done = false; }
    else if (isFlagKey(e)) { if (g.mode === 'flags') openFlag(); else done = false; }
    else if (k === 'Escape') leaveGame();
    else done = false;
    if (!done) return;
    e.preventDefault();
    if (k !== 'Escape' && !isFlagKey(e)) { kb.used = true; if (document.activeElement !== $('mapBox')) focusMap(); }
  });
  // A button clicked with the mouse gives the keyboard back to the map; so does a click on the map, which also
  // drops the keyboard highlight (the mouse is in charge then).
  $('row1').addEventListener('click', function (e) { var b = e.target.closest('button'); if (b && b.id !== 'backBtn') focusMap(); });
  $('zoomBtns').addEventListener('click', function () { focusMap(); });
  $('mapBox').addEventListener('pointerdown', function () { kbClear(); learnHint(false); });
  // The menu's arrow keys: the nearest mode button that way, Home and End the first and last, and the number keys the main
  // game of the map with that number (the kit's).
  EduGame.arrowNav($('menuList'), '.modeBtn, .boxLearn', { numbers: true });

  /* =====================================================================
     6. START UP
     ===================================================================== */
  $('zoomIn').onclick   = function () { if (zc) zc.zoomBy(zc.step); };
  $('zoomOut').onclick  = function () { if (zc) zc.zoomBy(1 / zc.step); };
  $('zoomFull').onclick = function () { if (zc) zc.reset(); };
  window.addEventListener('pointermove', function (e) { if (zc) zc.move(e); if (learn.view) learn.view.move(e); });
  window.addEventListener('pointerup',     function (e) { if (zc) zc.up(e); if (learn.view) learn.view.up(e); });
  window.addEventListener('pointercancel', function (e) { if (zc) zc.up(e); if (learn.view) learn.view.up(e); });
  $('playBtn').onclick = playFromLearn;
  // MAP SIZE. A map takes all the room under the row (fillRoom). Only a world map with boxes under it (the World maps) is
  // sized by its shape: on a window at least "fit_all_min_height" tall the map AND the boxes fit together; on a shorter
  // one (a 768p laptop) just the map fits and the page scrolls to the boxes, which overlap the bottom of the map (where
  // it is empty). "max_map_height", if the settings give one, is a limit. The width is set through the page's (--pageW).
  function fitWorld() {
    if (!g.wrap || !g.map || !inGame()) return;
    if (g.view) { fillRoom(); sizeCircles(); return; }
    var map = g.map, vh = window.innerHeight, vw = document.documentElement.clientWidth, room = mapRoom();
    var W = map.size[0], H = map.size[1], SH = map.strip ? map.strip[1] : 0;
    var TOT = map.total || (H + SH), overlap = map.strip_y ? H - map.strip_y : 0;   // map units
    var both = vh >= (map.fit_all_min_height || 800);
    var w = Math.min(both ? room.h * W / TOT : room.h * W / H, map.page_width || 2000, vw, (map.max_map_height || 100000) * W / H);
    w = Math.max(500, w);
    document.body.style.setProperty('--pageW', Math.round(w) + 'px');
    $('mapBox').style.height = '';
    $('stripBox').style.marginTop = (-overlap * w / W).toFixed(1) + 'px';          // the boxes overlap the map's empty bottom
    sizeCircles();
  }
  function fitAll() {                                  // the window, or the text, changed size
    placeRow();
    if (!inGame() || !g.svg) return;
    if (g.wrap) fitWorld(); else fillRoom();
    if (!g.globe) sizeCircles();
    drawPointers();
  }
  window.addEventListener('orientationchange', checkRotate);
  $('rotateOk').onclick = function () { rotateDismissed = true; checkRotate(); };
  window.addEventListener('scroll', function () { if (kb.key) kbRing(); }, { passive: true });
  window.addEventListener('resize', function () { if (kb.key) setTimeout(kbRing, 50); checkRotate(); fitAll(); });

  // ---- Full Screen button (in the header; hidden where the browser does not allow it) ----
  var fsRoot = document.documentElement;
  function fsElement() { return document.fullscreenElement || document.webkitFullscreenElement || null; }
  function fsLabel() { $('fsBtn').textContent = tr(fsElement() ? 'fullscreen.exit' : 'fullscreen.enter'); }
  // (switched off in config.js: Kolibri has its own full page mode; set fullscreen_button: true to bring it back)
  if (!CONFIG.fullscreen_button || !(document.fullscreenEnabled || document.webkitFullscreenEnabled)) {
    $('siteHeader').classList.add('hidden');
  } else {
    $('fsBtn').onclick = function () {
      try {
        if (fsElement()) (document.exitFullscreen || document.webkitExitFullscreen).call(document);
        else (fsRoot.requestFullscreen || fsRoot.webkitRequestFullscreen).call(fsRoot);
      } catch (e) {}
    };
    document.addEventListener('fullscreenchange', function () { fsLabel(); setTimeout(fitAll, 100); });
    document.addEventListener('webkitfullscreenchange', function () { fsLabel(); setTimeout(fitAll, 100); });
  }
  $('skipNext').onclick = skipPrompt;
  $('skipPrev').onclick = backPrompt;
  $('backBtn').onclick = leaveGame;
  $('menuBtn').onclick = leaveGame;
  $('againBtn').onclick = function () { startGame(g.map, g.mode); };

  // ---- Full-size flag pop-up (Flags mode) ----
  function openFlag() {
    var src = $('promptFlag').getAttribute('src');
    if (!src) return;
    $('flagBig').src = src;
    flagPanel.open();
  }
  function closeFlag() { flagPanel.close(); }
  $('promptFlag').onclick = openFlag;
  $('promptFlag').onkeydown = function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openFlag(); } };
  $('flagCard').onclick = closeFlag;                 // a click on the flag closes it too

  // ---- Another language chosen in Options (the kit's panel). Appearance is the kit's too: the page gets
  // data-theme="light" or "dark", and the colours at the top of index.html follow it. ----
  EG.on('languagechange', function (e) {
    lang = e.language;
    if ($('fsBtn')) fsLabel();
    ensureMapText(function () {
      if (lang !== e.language) return;
      buildMenu();
      if (!$('game').classList.contains('hidden')) {
        showPrompt();
        drawViews();
        placeRow();
      }
      if (!$('results').classList.contains('hidden')) showResult();
      if (learn.map && !$('learn').classList.contains('hidden')) drawLearn();
    });
  });

  // ---- Load the maps of this package, then start ----
  // Each map has a shapes file (required) and a settings file (optional) in its folder.
  function loadFiles(files, done) {
    var pending = files.length;
    if (!pending) { done(); return; }
    function finish() { if (--pending === 0) done(); }
    files.forEach(function (f) {
      var s = document.createElement('script');
      s.src = f.src;
      s.onload = finish;
      s.onerror = function () {
        if (f.kind === 'shapes') loadErrors.push(f.src);
        else console.warn('Singe Maps: could not load ' + f.src);
        finish();
      };
      document.head.appendChild(s);
    });
  }

  var files = [], loaded = {};
  ENTRIES.forEach(function (e) {                     // the same map can be listed twice (the World map in two scopes)
    if (!loaded['s|' + e.shapes]) files.push({ src: 'maps/' + e.shapes + '/shapes.js', kind: 'shapes' });
    if (!loaded['m|' + e.file]) files.push({ src: 'maps/' + e.file + '/settings.js', kind: 'settings' });
    if (e.shapes === 'world' && !loaded.places) files.push({ src: 'maps/places/places.js', kind: 'settings' });   // the place catalogue
    // (a continent's small maps, for its menu's cards)
    if (e.shapes === 'world' && e.file !== 'world' && !loaded['m|' + e.file]) files.push({ src: 'maps/' + e.file + '/small.js', kind: 'settings' });
    loaded['s|' + e.shapes] = loaded['m|' + e.file] = true;
    if (e.shapes === 'world') loaded.places = true;
  });
  // First what was saved (the results, and the language), at the same time as the files load; then start.
  var pendingStart = 2;
  function start() {
    if (--pendingStart) return;
    lang = EG.language();
    MAPS = buildMaps();
    menuPicture();
    if ($('fsBtn')) fsLabel();
    ensureMapText(function () {
      buildMenu();
      document.body.classList.remove('loading');
      reportFinished();
    });
  }
  loadScores(start);
  loadFiles(files, start);
})();
