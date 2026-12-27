#!/usr/bin/env node
/* Draws Singe Maps' pictures from the game's own maps, the name (art/singe-name.svg), and the monkey (art/monkey/):
     icon.svg             the square icon: the monkey on a folded map
     art/wide.svg         the wide picture (16:9) for the whole game: the name and the monkey on a folded map of the world
     art/alternative/     other designs for those two, kept to choose from: nothing uses them
     art/wide/<set>.svg   a wide picture for each set of maps: its places on a folded map, a few in the answer colours
     pics/<set>.svg       the same picture with plainer coasts, small enough for the game's zip: at the top of its menu
     maps/<map>/small.js  the small map on each menu card of the continents' maps
     art/candle-lit.svg, art/candle-out.svg  the name's candle, for the menu (edugame.json's "look" names them)

   Run it again when a map's shapes change, or to change what's coloured (SETS and WORLD below):
     node tools/pictures.js
   docs/PICTURES.md says how they're designed. No libraries needed. */
"use strict";
const fs = require("fs"), path = require("path");
const ROOT = path.join(__dirname, "..");
const read = f => fs.readFileSync(path.join(ROOT, f), "utf8");

// ---------- the maps ----------
global.window = {};
for (const m of fs.readdirSync(path.join(ROOT, "maps")).sort()) for (const f of ["shapes", "settings"])
  if (fs.existsSync(path.join(ROOT, "maps", m, f + ".js"))) require(path.join(ROOT, "maps", m, f + ".js"));
const shapes = {}, settings = {};
window.GeoMapShapes.forEach(s => { shapes[s.id] = s; });
window.GeoMapSettings.forEach(s => { settings[s.id] = s; });

// ---------- what each picture shows ----------
// The game's own colours (light theme): answered first time, answered later, and wrong.
const GREEN = "#009E73", YELLOW = "#F0E442", ORANGE = "#D55E00";
const LAND = "#f5f3ec", OFF = "#d9d9d6", SEA = "#d6e9f5", BLUE = "#1f4e79", CREAM = "#fff8ef";

// A set of maps that isn't in SETS gets its picture by itself: see "a set with no entry in SETS", below. Add one here to
// choose for yourself.
// view: [west, south, east, north] in degrees; without one, the map's own places fill the picture.
// Colour only a few places, medium-sized and apart from each other, and not behind the name or the monkey.
const SETS = {
  "world": { map: "world", view: [-168, -55, 190, 76], colours: { "Mexico": GREEN, "Algeria": ORANGE,
    "Kazakhstan": GREEN, "Sweden": YELLOW, "Democratic Republic of the Congo": YELLOW, "Thailand": ORANGE } },
  "physical-world": { map: "world", view: [-168, -55, 190, 76], biomes: true },
  // the continents in the answer colours, with the Equator, the tropics, and the Prime Meridian over them
  "globe-basics": { map: "world", view: [-168, -55, 190, 76], continents: { AFR: GREEN, MAD: GREEN, EUR: YELLOW,
    NAM: ORANGE, CAM: ORANGE, CAR: ORANGE, GRL: ORANGE, SAM: YELLOW, AUS: ORANGE } },
  "europe": { map: "world", places: "europe", view: [-42, 35.5, 60, 70], colours: { "Sweden": GREEN,
    "Poland": YELLOW, "Italy": ORANGE, "France": GREEN, "Romania": YELLOW } },
  "asia": { map: "world", places: "asia", view: [26, -10, 146, 54], colours: { "Mongolia": GREEN,
    "Saudi Arabia": YELLOW, "Thailand": ORANGE, "Japan": GREEN, "Pakistan": YELLOW } },
  "africa": { map: "world", places: "africa", view: [-26, -35.5, 60, 38], colours: { "Algeria": GREEN,
    "Nigeria": YELLOW, "Ethiopia": ORANGE, "Botswana": GREEN, "Madagascar": YELLOW } },
  "oceania": { map: "world", places: "oceania", view: [92, -47, 215, 22], colours: { "New Zealand": GREEN,
    "Papua New Guinea": ORANGE, "Fiji": YELLOW } },
  "north-america": { map: "world", places: "north_america", view: [-165, 7, -50, 70], colours: { "Mexico": GREEN,
    "Cuba": ORANGE, "Guatemala": YELLOW, "Nicaragua": YELLOW } },
  "south-america": { map: "world", places: "south_america", view: [-85, -55.5, -34, 13], colours: { "Peru": GREEN,
    "Bolivia": YELLOW, "Paraguay": ORANGE, "Venezuela": YELLOW, "Uruguay": GREEN } },
  "sierra-leone": { map: "sierra_leone", colours: { "Kailahun": GREEN, "Koinadugu": YELLOW, "Bo": ORANGE,
    "Port Loko": GREEN } },
  // water: another map with the same coordinates whose rivers and lakes are drawn over the places (a physical map's)
  "sierra-leone-physical": { map: "sierra_leone_land", water: "sierra_leone_coast", colours: { "Coastal swamps": YELLOW,
    "Loma Mountains": GREEN, "Sierra Leone Peninsula Mountains": ORANGE, "Kangari Hills": ORANGE, "Gori Hills": GREEN } },
  "us": { map: "us", colours: { "Montana": GREEN, "Utah": YELLOW, "Missouri": ORANGE, "Georgia": GREEN,
    "New York": YELLOW } },
  "british-isles": { map: "british_isles", view: [-12, 49.6, 4, 60.9], colours: { "Scotland": GREEN,
    "Wales": YELLOW, "Isle of Man": ORANGE } },
  "france": { map: "france", colours: { "Brittany": GREEN, "Occitania": YELLOW, "Grand Est": ORANGE,
    "Corsica": GREEN } },
  "east-asia": { map: "east_asia", view: [106.5, 21.8, 142.5, 46], colours: { "Hokkaido": GREEN, "Kantō": ORANGE,
    "Yeongnam": YELLOW, "Gwanbuk": GREEN, "Kyushu": YELLOW } },
  "guianas": { map: "guianas", view: [-68.4, -1.9, -49.2, 10.8], colours: { "Guyana": GREEN, "Suriname": YELLOW,
    "Amapá (Brazil)": ORANGE } }
};
// The folded maps on the icon and the whole game's picture. The green is only a map's green, not the game's. band: how much
// darker every other fold is, on sea and land alike (a little more than on the sets' pictures, to show when small).
const FOLDED = { land: "#93c47d", coast: "#5b8a4c", band: 0.11,
  square: { scale: 0.0725, middle: [-28, 12] },      // the longitude and latitude in the middle: the Atlantic
  wide: { scale: 0.0425, middle: 11, top: 13 } };    // the whole world
// The alternative designs' faint world map: scale, the longitude in the middle, and how far down the map starts.
const WORLD = {
  wide: { scale: 0.0475, middle: 12, top: 14, opacity: 0.3, colours: { "Argentina": GREEN, "Sweden": YELLOW,
    "Kazakhstan": GREEN, "South Africa": ORANGE, "Germany": ORANGE, "Australia": YELLOW,
    "Democratic Republic of the Congo": GREEN } },
  square: { scale: 0.0625, middle: 10, top: 22, opacity: 0.32, colours: { "Argentina": GREEN, "Sweden": YELLOW,
    "Germany": ORANGE, "South Africa": YELLOW, "Angola": GREEN, "Mongolia": GREEN, "Paraguay": ORANGE,
    "Madagascar": ORANGE, "Finland": GREEN } }
};
// An alternative icon's map: scale, the longitude and latitude in the middle (just far enough west to leave Australia out), and
// a few big, clear countries in colour, spread over the three continents. Small ones stay pale: they'd be specks.
const CLOSE_UP = { scale: 0.1025, middle: [53.6, 18.5], edge: "#4a8ac0", colours: { "Russia": GREEN, "Kazakhstan": YELLOW,
  "China": ORANGE, "India": GREEN, "Thailand": YELLOW, "Indonesia": GREEN, "Iran": YELLOW, "Saudi Arabia": ORANGE,
  "Türkiye": ORANGE, "France": GREEN, "Sweden": YELLOW, "Algeria": ORANGE, "Egypt": GREEN, "Nigeria": YELLOW,
  "Ethiopia": YELLOW, "Democratic Republic of the Congo": GREEN, "South Africa": ORANGE, "Madagascar": YELLOW } };

// ---------- shapes ----------
const FINE = 6;             // whole numbers in the files are sixths of a unit: fine enough at 1920 pixels wide
const DETAIL = { coast: 0.09, small: 0.4 };       // how far a simplified coast may move, and the smallest island kept, in
                                                  // units (the picture is 320 wide)
const ICON_DETAIL = { coast: 0.28, small: 1.6 };  // the icon is in every download, and mostly seen small
const CLOSE_DETAIL = { coast: 0.35, small: 3.2 };   // the alternative icon, close up
const MENU_DETAIL = { coast: 0.3, small: 0.9 };   // on the game's own menu: at most 300 pixels wide
let detailNow = DETAIL;

// An SVG path of straight lines as rings of points: M and L (places) or m and l (steps), and H, V, h, and v.
const cache = new Map();
function rings(d) {
  if (cache.has(d)) return cache.get(d);
  const out = []; let ring = null, x = 0, y = 0;
  const odd = (d || "").match(/[^MmLlHhVvZz\d\s.,+-]/);
  if (odd) throw new Error("A shape has a curve (" + odd[0] + "), which tools/pictures.js can't read.");
  for (const part of (d || "").match(/[MmLlHhVvZz][^MmLlHhVvZz]*/g) || []) {
    const c = part[0], n = (part.slice(1).match(/-?(?:\d+\.?\d*|\.\d+)/g) || []).map(Number);
    const step = c === c.toLowerCase(), one = /[HhVv]/.test(c);
    if (/[Zz]/.test(c)) { if (ring) [x, y] = ring[0]; continue; }
    for (let i = 0; one ? i < n.length : i + 1 < n.length; i += one ? 1 : 2) {
      if (/[Hh]/.test(c)) x = step ? x + n[i] : n[i];
      else if (/[Vv]/.test(c)) y = step ? y + n[i] : n[i];
      else if (step) { x += n[i]; y += n[i + 1]; }
      else { x = n[i]; y = n[i + 1]; }
      if (/[Mm]/.test(c) && i === 0) { ring = [[x, y]]; out.push(ring); } else ring.push([x, y]);
    }
  }
  cache.set(d, out);
  return out;
}

// Only what's near the picture: a ring cut to a box (Sutherland and Hodgman).
function cut(ring, [x0, y0, x1, y1]) {
  const sides = [[0, x0, 1], [0, x1, -1], [1, y0, 1], [1, y1, -1]];
  for (const [axis, at, sign] of sides) {
    const inside = p => (p[axis] - at) * sign >= 0, out = [];
    ring.forEach((p, i) => {
      const q = ring[(i + ring.length - 1) % ring.length];
      if (inside(p) !== inside(q)) {
        const t = (at - q[axis]) / (p[axis] - q[axis]);
        out.push([q[0] + (p[0] - q[0]) * t, q[1] + (p[1] - q[1]) * t]);
      }
      if (inside(p)) out.push(p);
    });
    ring = out;
    if (ring.length < 3) return [];
  }
  return ring;
}

// Fewer points, none further than the tolerance from the coast (Douglas and Peucker).
function simplify(p, tolerance) {
  if (p.length < 5) return p;
  let far = 0;
  p.forEach((q, i) => { if (Math.hypot(q[0] - p[0][0], q[1] - p[0][1]) > Math.hypot(p[far][0] - p[0][0], p[far][1] - p[0][1])) far = i; });
  const line = (a, b) => {
    const keep = [], stack = [[a, b]];
    while (stack.length) {
      const [i, j] = stack.pop(), A = p[i], B = p[j % p.length], L = Math.hypot(B[0] - A[0], B[1] - A[1]);
      let worst = 0, at = -1;
      for (let k = i + 1; k < j; k++) {
        const q = p[k], w = L ? Math.abs((B[0] - A[0]) * (A[1] - q[1]) - (A[0] - q[0]) * (B[1] - A[1])) / L
          : Math.hypot(q[0] - A[0], q[1] - A[1]);
        if (w > worst) { worst = w; at = k; }
      }
      if (worst > tolerance) { keep.push(at); stack.push([i, at], [at, j]); }
    }
    return keep;
  };
  return [0, far, ...line(0, far), ...line(far, p.length)].sort((a, b) => a - b).map(i => p[i]);
}

const FRAME = [-4, -4, 324, 184];
function pathOf(list, place, frame, detail = detailNow) {
  let d = "";
  for (let ring of list) {
    ring = ring.map(place);
    const xs = ring.map(p => p[0]), ys = ring.map(p => p[1]);
    const w = Math.max(...xs) - Math.min(...xs), h = Math.max(...ys) - Math.min(...ys);
    if (Math.max(w, h) < detail.small) continue;       // too small to see
    ring = simplify(cut(ring, frame || FRAME), detail.coast).map(p => p.map(v => Math.round(v * FINE)))
      .filter((p, i, a) => !i || p[0] !== a[i - 1][0] || p[1] !== a[i - 1][1]);
    if (ring.length < 3) continue;
    let [x, y] = ring[0];
    d += "M" + x + " " + y + "l" + ring.slice(1).map(p => { const s = (p[0] - x) + " " + (p[1] - y); [x, y] = p; return s; })
      .join(" ").replace(/ -/g, "-") + "z";
  }
  return d;
}

const miller = lat => 1.25 * Math.log(Math.tan(Math.PI / 4 + 0.4 * lat * Math.PI / 180)) * 180 / Math.PI;
function onMap(id, lon, lat) {
  const p = shapes[id].projection;
  return [(lon + 180) * p.k * (p.x_scale || 1), (miller(p.lat_top) - miller(lat)) * p.k];
}

// Where the map goes: a function from the map's own numbers to the picture's (320 by 180).
function fit(box, margin) {
  const s = Math.min((300 - 14) / (box[2] - box[0]), (180 - margin) / (box[3] - box[1]));
  const x = 160 - (box[0] + box[2]) / 2 * s, y = 88.5 - (box[1] + box[3]) / 2 * s;
  return { s, x, y, place: p => [p[0] * s + x, p[1] * s + y] };
}

// ---------- one set of maps ----------
const PACKAGES = JSON.parse(read("edugame.json")).packages;
const chosen = {};
const setOf = id => SETS[id] || (chosen[id] = chosen[id] || choose(id));

// Which places are the set's own (the rest are grey), by the same settings as the game, and what each shape is called.
function placesOf(set) {
  const shape = shapes[set.map], own = shape.regions.filter(r => !r.off), inGame = new Set();
  const variants = (settings[set.places || set.map] || {}).variants || {};
  if (set.places) { for (const v in variants) if (!/_(all|other)$/.test(v)) variants[v].in_game.forEach(n => inGame.add(n)); }
  else if (set.map === "world") shape.regions.forEach(r => { if (r.kind === "un" || r.kind === "observer") inGame.add(r.name); });
  else if (set.map === "east_asia") variants.east_asia_regions.in_game.forEach(n => inGame.add(n));
  else if (settings[set.map].in_game) settings[set.map].in_game.forEach(n => inGame.add(n));
  else if (Object.values(variants).some(v => v.in_game)) for (const v in variants) (variants[v].in_game || []).forEach(n => inGame.add(n));
  else own.forEach(r => inGame.add(r.name));
  const merge = Object.assign({}, set.map === "world" ? settings.world.merge : {}, set.places ? settings[set.places].merge : {});
  const nameOf = r => {
    if (set.map === "east_asia") return r.name.replace(/ \(.*/, "");       // "Gwandong (North Korea)": one region
    if (r.off || ["sierra_leone", "us", "france"].includes(set.map)) return r.name;
    if (inGame.has(r.name) && r.part_of && !inGame.has(r.part_of)) return r.name;
    return r.part_of || merge[r.name] || r.name;
  };
  return { own, inGame, nameOf, turns: shape.wrap ? [0, shape.size[0], -shape.size[0]] : [0] };
}
// Places drawn in a box of their own (Hawaii, Guadeloupe) aren't on the picture, unless a view was chosen.
const isAway = (set, r) => !set.view && !set.box && !!(r.inset || (shapes[set.map].frames || []).some(f => f.region === r.name));

// The part of the map on the picture: [left, top, right, bottom], in the map's own numbers.
function boxOf(set) {
  if (set.box) return set.box;
  if (set.view) {
    const a = onMap(set.map, set.view[0], set.view[3]), b = onMap(set.map, set.view[2], set.view[1]);
    return [a[0], a[1], b[0], b[1]];
  }
  return withRoom(around(placesOf(set).own.filter(r => !isAway(set, r)).flatMap(r => rings(r.d)).flat()));
}
function around(points) {
  const box = [Infinity, Infinity, -Infinity, -Infinity];
  for (const [x, y] of points) {
    if (x < box[0]) box[0] = x; if (y < box[1]) box[1] = y;
    if (x > box[2]) box[2] = x; if (y > box[3]) box[3] = y;
  }
  return box;
}
function withRoom(box) {
  const pad = (box[3] - box[1]) * 0.09;
  return [box[0] - pad, box[1] - pad, box[2] + pad, box[3] + pad];
}
const fitSet = set => fit(boxOf(set), set.map === "world" && !set.places ? 26 : 35);

function mapOf(id) {
  const set = setOf(id), shape = shapes[set.map], at = fitSet(set);
  if (set.biomes) return biomes(at);
  if (set.continents) return continents(at, set.continents);
  const { inGame, nameOf, turns } = placesOf(set);
  const found = new Set(), grey = [], mine = [];
  const width = 0.55 * (id === "world" ? 0.55 : ["oceania", "asia"].includes(id) ? 0.82 : 1);
  const one = (r, place) => {
    const name = nameOf(r), d = pathOf(rings(r.d), place);
    if (!inGame.has(name)) { if (d) grey.push(d); return; }
    const colour = (set.colours || {})[name];
    if (colour) found.add(name);
    if (d) mine.push([colour || LAND, d]);
  };
  // The countries round a map drawn from its own shapes come from the World map.
  if (set.map !== "world" && shape.projection && shape.projection.type === "miller") {
    const kx = shape.projection.k * (shape.projection.x_scale || 1) / 20, ky = shape.projection.k / 20;
    shapes.world.regions.forEach(r => grey.push(pathOf(rings(r.d), p => at.place([p[0] * kx, p[1] * ky]))));
  }
  for (const dx of turns) shape.regions.filter(r => !isAway(set, r)).forEach(r => one(r, p => at.place([p[0] + dx, p[1]])));
  const missing = Object.keys(set.colours || {}).filter(n => !found.has(n));
  if (missing.length) throw new Error(id + ": not on this map: " + missing.join(", "));
  const line = (w, c) => `stroke="${c}" stroke-width="${+(w * FINE).toFixed(2)}" stroke-linejoin="round"`;
  return `<g transform="scale(${+(1 / FINE).toFixed(6)})"><path fill="${OFF}" ${line(width, "#a8a8a8")} d="${grey.join("")}"/>` +
    `<g ${line(width, "#1b1b1b")}>${together(mine)}</g>${set.water ? waterOf(set.water, at, line) : ""}</g>`;
}
// The rivers (lines: their paths are open, so the "z" that closes a shape is taken off) and lakes of a physical map.
function waterOf(map, at, line) {
  const rivers = [], lakes = [];
  shapes[map].regions.forEach(r => {
    if (r.kind === "river" && !r.off) { const d = pathOf(rings(r.d), at.place); if (d) rivers.push(d.replace(/z/g, "")); }
    if (r.kind === "lake") { const d = pathOf(rings(r.d), at.place); if (d) lakes.push(d); }
  });
  return `<path fill="none" ${line(0.9, "#2f72b4")} stroke-linecap="round" d="${rivers.join("")}"/>` +
    `<path fill="#1c4f86" ${line(0.35, "#ffffff")} d="${lakes.join("")}"/>`;
}

// ---------- a set with no entry in SETS ----------
// What someone would choose by hand: the view of its final review, and a few medium-sized places to colour,
// apart from each other, and not behind the name or the monkey.
const NAME_AT = [13, 100, 135, 170], MONKEY_AT = [252, 110, 307, 166], ON_PAPER = [10, 15, 310, 162];
const areaOf = ring => Math.abs(ring.reduce((sum, p, i) => {
  const q = ring[(i + ring.length - 1) % ring.length]; return sum + q[0] * p[1] - p[0] * q[1];
}, 0)) / 2;

function choose(id) {
  const maps = PACKAGES.find(p => p.id === id).config.maps, first = maps[0], file = first.file || first, map = first.shapes || file;
  if (!shapes[map] || !(shapes[map].regions || []).length)
    throw new Error(id + ": its map isn't one of places with borders, so say what its picture shows in SETS (tools/pictures.js).");
  const set = { map };
  if (map === "world" && file === "world") set.view = SETS.world.view;
  else {
    if (map !== file) set.places = file;
    if ((shapes[map].projection || {}).type === "miller") Object.assign(set, reviewView(set, maps));
  }
  set.colours = chooseColours(set);
  return set;
}

// The part of the map the set's final review opens on, as the game does it (fitWindow in js/game.js): its "view", or the
// box round its places with "view_pad" round it.
function reviewView(set, maps) {
  const own = settings[set.places || set.map], variants = own.variants || {}, ids = maps.map(m => m.id || m);
  const last = variants[ids.find(v => (variants[v] || {}).group === "review")] || {};
  if (last.view || own.view) return { view: last.view || own.view };
  const { inGame, nameOf } = placesOf(set), names = last.in_game ? new Set(last.in_game) : inGame;
  const box = around(shapes[set.map].regions.filter(r => names.has(r.name) || names.has(nameOf(r))).flatMap(r => rings(r.d)).flat());
  const pad = Math.max(box[2] - box[0], box[3] - box[1]) * (own.view_pad === undefined ? 0.05 : own.view_pad);
  return { box: [box[0] - pad, box[1] - pad, box[2] + pad, box[3] + pad] };
}

function chooseColours(set) {
  const { inGame, nameOf, turns } = placesOf(set), at = fitSet(set), places = new Map();
  for (const dx of turns) for (const r of shapes[set.map].regions) {
    const name = nameOf(r);
    if (!inGame.has(name) || isAway(set, r)) continue;
    for (const ring of rings(r.d)) {
      const seen = cut(ring.map(p => at.place([p[0] + dx, p[1]])), ON_PAPER);
      if (seen.length < 3) continue;
      const place = places.get(name) || { name, size: 0, hidden: 0, points: [], x: 0, y: 0 }, size = areaOf(seen), box = around(seen);
      for (const cover of [NAME_AT, MONKEY_AT]) { const under = cut(seen, cover); if (under.length > 2) place.hidden += areaOf(under); }
      place.size += size; place.x += size * (box[0] + box[2]) / 2; place.y += size * (box[1] + box[3]) / 2;
      place.points.push(...seen); places.set(name, place);
    }
  }
  const list = [...places.values()].filter(p => p.size > 20 && p.size < 1500 && p.hidden < p.size * 0.12)
    .map(p => Object.assign(p, { x: p.x / p.size, y: p.y / p.size })).sort((a, b) => a.size - b.size || (a.name < b.name ? -1 : 1));
  if (!list.length) return {};
  const medium = Math.max(120, Math.min(650, list[Math.floor(list.length * 0.6)].size));
  const wrong = p => Math.abs(Math.log(p.size / medium));      // 0 for just the right size
  const touching = (a, b) => a.points.some(p => b.points.some(q => Math.abs(p[0] - q[0]) < 2 && Math.abs(p[1] - q[1]) < 2));
  const picked = [], most = Math.min(5, Math.ceil(places.size / 2));
  for (const apart of [true, false]) while (picked.length < Math.min(most, apart ? 5 : 3)) {
    let best = null, top = -Infinity;
    for (const p of list) {
      if (picked.includes(p) || (apart && picked.some(q => touching(p, q)))) continue;
      const far = picked.length ? Math.min(90, ...picked.map(q => Math.hypot(p.x - q.x, p.y - q.y))) : 0, score = far / 30 - wrong(p) * 2;
      if (score > top) { best = p; top = score; }
    }
    if (!best) break;
    picked.push(best);
  }
  const colours = {};
  picked.sort((a, b) => a.x - b.x).forEach((p, i) => { colours[p.name] = [GREEN, YELLOW, ORANGE][i % 3]; });
  return colours;
}

// Places of one colour share one path.
function together(list) {
  const by = new Map();
  list.forEach(([c, d]) => by.set(c, (by.get(c) || "") + d));
  return [...by].map(([c, d]) => `<path fill="${c}" d="${d}"/>`).join("");
}

// The continents (maps/continents/shapes.js: pieces of land), the uncoloured ones as plain land, and a few lines.
function continents(at, colours) {
  const out = [], line = (w, c) => `stroke="${c}" stroke-width="${+(w * FINE).toFixed(2)}" stroke-linejoin="round"`;
  const pieces = shapes.continents.pieces, by = new Map();
  for (const id in pieces) {
    let d = "";
    for (const dx of [0, 360, -360]) for (const piece of pieces[id]) {
      const list = piece.map(r => {
        const ring = [];
        for (let i = 0; i < r.length; i += 2) ring.push(onMap("world", r[i] + dx, Math.max(-70, Math.min(83.9, r[i + 1]))));
        return ring;
      });
      d += pathOf(list, at.place);
    }
    const c = colours[id] || LAND;
    by.set(c, (by.get(c) || "") + d);
  }
  for (const [c, d] of by) out.push(`<path fill="${c}" ${line(0.45, "#1b1b1b")} d="${d}"/>`);
  const lat = y => { const a = at.place(onMap("world", -180, y)), b = at.place(onMap("world", 180, y)); return `M${a[0] * FINE} ${a[1] * FINE}H${b[0] * FINE}`; };
  const top = at.place(onMap("world", 0, 83.9)), bottom = at.place(onMap("world", 0, -70));
  out.push(`<path fill="none" ${line(0.9, BLUE)} stroke-dasharray="${3 * FINE} ${2 * FINE}" d="${lat(0)}M${top[0] * FINE} ${top[1] * FINE}V${bottom[1] * FINE}"/>`);
  out.push(`<path fill="none" ${line(0.6, BLUE)} stroke-dasharray="${1.5 * FINE} ${1.5 * FINE}" d="${lat(23.44)}${lat(-23.44)}"/>`);
  return `<g transform="scale(${+(1 / FINE).toFixed(6)})">${out.join("")}</g>`;
}

const BIOMES = ["#4EB265", "#90C987", "#CAE0AB", "#5289C7", "#1965B0", "#7BAFDE", "#F6C141", "#F7F056", "#882E72",
  "#AE76A3", "#D1BBD7", "#E8601C", "#F1932D", "#DC050C"];
function biomes(at) {
  const colours = {};
  BIOMES.forEach((c, i) => { colours["BI_" + String(i + 1).padStart(2, "0")] = c; });
  colours.BI_ICE = "#ffffff";
  let out = "";
  const land = [];
  for (const dx of [0, 7200, -7200]) shapes.world.regions.forEach(r => land.push(pathOf(rings(r.d), p => at.place([p[0] + dx, p[1]]))));
  out += `<path fill="${LAND}" d="${land.join("")}"/>`;
  for (const id in colours) {
    let d = "";
    for (const dx of [0, 360, -360]) for (const piece of shapes.biomes.pieces[id] || []) {
      const list = piece.map(r => {
        const ring = [];
        for (let i = 0; i < r.length; i += 2) ring.push(onMap("world", r[i] + dx, Math.max(-70, Math.min(83.9, r[i + 1]))));
        return ring;
      });
      d += pathOf(list, at.place);
    }
    out += `<path fill="${colours[id]}" d="${d}"/>`;
  }
  return `<g transform="scale(${+(1 / FINE).toFixed(6)})">${out}</g>`;
}

// ---------- the name and the monkey ----------
const inner = f => read(f).replace(/<\/?svg[^>]*>|<title>[^]*?<\/title>/g, "").trim();
const NAME = inner("art/singe-name.svg"), MONKEY = inner("art/monkey/smiling.svg");
const NAME_BOX = read("art/singe-name.svg").match(/viewBox="([^"]*)"/)[1].split(" ").map(Number);
const EDGE = 6;     // the name's drawing has this much room round its letters
function name(x, y, width) {
  const s = width / (NAME_BOX[2] - 2 * EDGE);
  return `<g transform="translate(${x} ${y}) scale(${+s.toFixed(5)}) translate(${-NAME_BOX[0] - EDGE} ${-NAME_BOX[1] - EDGE})">${NAME}</g>`;
}
const OUTLINE = [...MONKEY.matchAll(/fill="#291911" (?:stroke|fill-rule)[^>]*? d="([^"]*)"/g)].map(m => m[1]).join("");
function monkey(x, y, width, edge) {      // with a cream edge on the dark blue, where its outline wouldn't show
  return `<g transform="translate(${x} ${y}) scale(${+(width / 712).toFixed(5)}) translate(-512 -512)">` +
    (edge ? `<path d="${OUTLINE}" fill="${CREAM}" stroke="${CREAM}" stroke-width="40" stroke-linejoin="round"/>` : "") +
    `${MONKEY.replace(/ id="[^"]*"/g, "")}</g>`;
}

// ---------- the pictures ----------
// The folded map, with room round it: some places cut the picture's corners round.
const PAPER = "M10 14L84 7 160 15 236 7 310 14V169L236 162 160 170 84 162 10 169z";
const svg = (box, title, body) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${box}">\n<title>${title}</title>\n${body}\n</svg>\n`;

function wideSet(id) {
  return svg("320 180", "Singe Maps", `<rect width="320" height="180" fill="${BLUE}"/>
<clipPath id="paper"><path d="${PAPER}"/></clipPath>
<path d="${PAPER}" transform="translate(2.5 4)" opacity=".28"/>
<g clip-path="url(#paper)"><rect width="320" height="180" fill="${SEA}"/>
${mapOf(id)}
<path d="M84 0h76v180H84zM236 0h84v180h-84z" fill="#0b1d2e" opacity=".07"/></g>
${name(15, 107, 118)}
${monkey(279.5, 137.5, 50)}`);
}

// The same picture for the game's own menu: plainer coasts, so it's a few KB in the zip.
function menuPicture(id) {
  detailNow = MENU_DETAIL;
  try { return wideSet(id); } finally { detailNow = DETAIL; }
}

// ---------- the small maps on the menu's cards ----------
// Each continent's maps, in a square of 100 by 100: every place's shape once, and which of them each map asks about.
const SMALL_SIZE = 100, SMALL = { coast: 0.35, small: 0.55 }, DOT = { under: 2.6, apart: 4, size: 2.5 };
function smallMaps(id) {
  const set = setOf(id), own = settings[set.places], shape = shapes.world, box = boxOf(set), a = box.slice(0, 2), b = box.slice(2);
  const s = SMALL_SIZE / Math.max(b[0] - a[0], b[1] - a[1]);
  const x = (SMALL_SIZE - (b[0] - a[0]) * s) / 2, y = (SMALL_SIZE - (b[1] - a[1]) * s) / 2;
  const w = SMALL_SIZE, frame = [-2, -2, w + 2, w + 2], place = p => [(p[0] - a[0]) * s + x, (p[1] - a[1]) * s + y];
  const merge = Object.assign({}, settings.world.merge, own.merge);
  const shown = [], names = [], maps = {}, dots = {};
  for (const dx of [0, shape.size[0], -shape.size[0]]) shape.regions.forEach(r => {
    const d = pathOf(rings(r.d), p => place([p[0] + dx, p[1]]), frame, SMALL);
    if (d) { shown.push(d); names.push(r); }
  });
  for (const v in own.variants) {
    const inGame = new Set(own.variants[v].in_game);
    maps[v] = names.map((r, i) => (inGame.has(r.name) || inGame.has(r.part_of) || (!r.part_of && inGame.has(merge[r.name]))) ? i : -1)
      .filter(i => i >= 0);
    // A place too small to see (Micronesia's islands) is a dot, unless it would be on top of another dot.
    dots[v] = [];
    for (const dx of [0, shape.size[0], -shape.size[0]]) shape.regions.forEach(r => {
      if (!inGame.has(r.name) || !r.mk || r.sz * s > DOT.under) return;
      const at = place([r.mk[0] + dx, r.mk[1]]);
      if (at.some(n => n < 1 || n > w - 1) || dots[v].some(q => Math.hypot(q[0] - at[0], q[1] - at[1]) < DOT.apart)) return;
      dots[v].push(at);
    });
    dots[v] = dots[v].map(q => q.map(n => Math.round(n * FINE)));
  }
  const text = JSON.stringify({ size: SMALL_SIZE * FINE, shapes: shown, maps, dots, dot: DOT.size * FINE });
  return `// The small maps on the menu's cards. Drawn by tools/pictures.js: run it again after a map's places change.
(window.SingeSmallMaps = window.SingeSmallMaps || {})[${JSON.stringify(set.places)}] = ${text};
`;
}

// ---------- the candle (edugame.json's "look" gives it to Edugame Kit, with the monkey's faces) ----------
const DARK = "#0b1d2e";
const oneLine = s => s.replace(/>\s+</g, "><").trim();
// The candle of the name's i, by itself: lit, and out (its flame gone, the wick still there).
function candle(lit) {
  const def = id => NAME.match(new RegExp(`<(linear|radial)Gradient id="${id}"[^]*?</\\1Gradient>`))[0];
  const wax = NAME.match(/<path d="([^"]*)" fill="url\(#singe-1\)"/)[1];
  const top = NAME.match(/<path d="([^"]*)" fill="#fbbf24"/)[1], wick = NAME.match(/<path d="([^"]*)" stroke="#5a3416"/)[1];
  const [flame, heart] = ["singe-5", "singe-6"].map(id => NAME.match(new RegExp(`<path d="([^"]*)" fill="url\\(#${id}\\)"`))[1]);
  const at = NAME.match(/<g transform="(translate\(144[^"]*)">/)[1];
  const edge = `fill="${DARK}" stroke="${DARK}" stroke-linejoin="round"`;
  return oneLine(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="111 -178 67 188"><defs>${def("singe-1")}${lit ? def("singe-5") + def("singe-6") : ""}</defs>
<path d="${wax}" ${edge} stroke-width="12.4"/>
${lit ? `<path d="${flame}" transform="${at}" ${edge} stroke-width="4.07"/>`
      : `<path d="${wick}" stroke="${DARK}" stroke-width="13" stroke-linecap="round" fill="none"/>`}
<path d="${wax}" fill="url(#singe-1)" fill-rule="evenodd"/><path d="${top}" fill="#fbbf24"/>
<path d="${wick}" stroke="#5a3416" stroke-width="3.8" stroke-linecap="round"/>
${lit ? `<g transform="${at}"><path d="${flame}" fill="url(#singe-5)"/><path d="${heart}" fill="url(#singe-6)"/></g>` : ""}</svg>`);
}
function faintWorld(w, wide) {
  const at = p => [p[0] * w.scale + (wide ? 160 : 128) - (w.middle + 180) * 20 * w.scale, p[1] * w.scale + w.top];
  const frame = wide ? FRAME : [-4, -4, 260, 260], plain = [], bright = [], found = new Set();
  for (const dx of [0, 7200, -7200]) for (const r of shapes.world.regions) {
    const country = r.part_of || settings.world.merge[r.name] || r.name, d = pathOf(rings(r.d), p => at([p[0] + dx, p[1]]), frame,
      wide ? DETAIL : ICON_DETAIL);
    if (w.colours[country]) { found.add(country); if (d) bright.push([w.colours[country], d]); } else if (d) plain.push(d);
  }
  const missing = Object.keys(w.colours).filter(n => !found.has(n));
  if (missing.length) throw new Error("Not on the world map: " + missing.join(", "));
  const line = `stroke="${BLUE}" stroke-width="${0.45 * FINE}" stroke-linejoin="round"`;
  return `<g transform="scale(${+(1 / FINE).toFixed(6)})" ${line}><path opacity="${w.opacity}" fill="${CREAM}" d="${plain.join("")}"/>` +
    `<g opacity=".95">${together(bright)}</g></g>`;
}

// An alternative icon: the map close up, with a dark coast, an edge that shows on light and dark pages (the land runs into it),
// and the monkey in the Indian Ocean.
function closeUp() {
  const middle = onMap("world", ...CLOSE_UP.middle), at = p => p.map((v, i) => (v - middle[i]) * CLOSE_UP.scale + 128);
  const all = [], plain = [], bright = [], found = new Set();
  for (const dx of [0, 7200, -7200]) for (const r of shapes.world.regions) {
    const country = r.part_of || settings.world.merge[r.name] || r.name, colour = CLOSE_UP.colours[country];
    const d = pathOf(rings(r.d), p => at([p[0] + dx, p[1]]), [-6, -6, 262, 262], CLOSE_DETAIL);
    if (colour) found.add(country);
    if (!d) continue;
    all.push(d);
    if (colour) bright.push([colour, d]); else plain.push(d);
  }
  const missing = Object.keys(CLOSE_UP.colours).filter(n => !found.has(n));
  if (missing.length) throw new Error("Not on the world map: " + missing.join(", "));
  return svg("256 256", "Singe Maps", `<rect x="3" y="3" width="250" height="250" rx="53" fill="${BLUE}" stroke="${CLOSE_UP.edge}" stroke-width="6"/>
<clipPath id="square"><rect x="6" y="6" width="244" height="244" rx="50"/></clipPath>
<g clip-path="url(#square)"><g transform="scale(${+(1 / FINE).toFixed(6)})" stroke-linejoin="round">` +
    `<path fill="${DARK}" stroke="${DARK}" stroke-width="${+(5.4 * FINE).toFixed(2)}" d="${all.join("")}"/>` +
    `<g stroke="${BLUE}" stroke-width="${1.25 * FINE}"><path fill="#cfe0ea" d="${plain.join("")}"/>${together(bright)}</g></g></g>
${monkey(179, 191, 112, true)}`);
}

// A folded map: the sea, the land, and every other fold darker. at: from the World map's numbers to the picture's.
function foldedMap(paper, folds, at, frame, detail, coast) {
  const land = [];
  for (const dx of [0, 7200, -7200]) for (const r of shapes.world.regions)
    land.push(pathOf(rings(r.d), p => at([p[0] + dx, p[1]]), frame, detail));
  const path = (c, w) => `<path fill="${c}" stroke="${c}" stroke-width="${+(w * FINE).toFixed(2)}" d="${land.join("")}"/>`;
  return `<clipPath id="paper"><path d="${paper}"/></clipPath>
<g clip-path="url(#paper)"><rect width="${frame[2]}" height="${frame[3]}" fill="${SEA}"/>
<g transform="scale(${+(1 / FINE).toFixed(6)})" stroke-linejoin="round">${path(FOLDED.coast, coast)}${path(FOLDED.land, 0.45)}</g>
<path d="${folds}" fill="#0b1d2e" opacity="${FOLDED.band}"/></g>`;
}
const ICON_PAPER = "M20 30L74 24 128 31 182 24 236 30V232L182 226 128 232 74 226 20 232z";
function icon() {
  const w = FOLDED.square, middle = onMap("world", ...w.middle), at = p => p.map((v, i) => (v - middle[i]) * w.scale + 128);
  return svg("256 256", "Singe Maps", `<rect width="256" height="256" rx="56" fill="${BLUE}"/>
<path d="${ICON_PAPER}" transform="translate(3 5)" opacity=".28"/>
${foldedMap(ICON_PAPER, "M74 0h54v256H74zM182 0h54v256h-54z", at, [0, 0, 256, 256], CLOSE_DETAIL, 2.6)}
${monkey(128, 131, 158)}`);
}
function wide() {
  const w = FOLDED.wide, at = p => [p[0] * w.scale + 160 - (w.middle + 180) * 20 * w.scale, p[1] * w.scale + w.top];
  return svg("320 180", "Singe Maps", `<rect width="320" height="180" fill="${BLUE}"/>
<path d="${PAPER}" transform="translate(2.5 4)" opacity=".28"/>
${foldedMap(PAPER, "M84 0h76v180H84zM236 0h84v180h-84z", at, [0, 0, 320, 180], { coast: 0.2, small: 1.1 }, 1.7)}
${name(13, 52, 180)}
${monkey(256, 90, 101)}`);
}

function make() {
  const out = {};
  out["icon.svg"] = icon();
  out["art/wide.svg"] = wide();
  // The alternative designs
  out["art/alternative/icon-three-continents.svg"] = closeUp();
  out["art/alternative/icon-name.svg"] = svg("256 256", "Singe Maps", `<rect width="256" height="256" rx="56" fill="${BLUE}"/>
<clipPath id="square"><rect width="256" height="256" rx="56"/></clipPath>
<g clip-path="url(#square)">${faintWorld(WORLD.square, false)}</g>
${name(18, 81.1, 220)}`);
  out["art/alternative/wide-faint-map.svg"] = svg("320 180", "Singe Maps", `<rect width="320" height="180" fill="${BLUE}"/>
${faintWorld(WORLD.wide, true)}
${name(13, 52, 180)}
${monkey(259, 90, 103, true)}`);
  for (const { id } of PACKAGES) {
    out["art/wide/" + id + ".svg"] = wideSet(id);
    out["pics/" + id + ".svg"] = menuPicture(id);
    if (setOf(id).places) out["maps/" + setOf(id).places + "/small.js"] = smallMaps(id);
  }
  out["art/candle-lit.svg"] = candle(true) + "\n";
  out["art/candle-out.svg"] = candle(false) + "\n";
  return out;
}

// Each set of maps in edugame.json names its two pictures: the wide one for Kolibri, and the one on its own menu.
// Drawing adds the names that are missing; checking says so.
function namesIn(text, id) {
  const data = PACKAGES.find(p => p.id === id), wide = `"icon_wide": "art/wide/${id}.svg"`, pic = `"pics/${id}.svg"`, missing = [];
  let at = text.search(new RegExp(`"id": "${id}",\\s*"(icon_wide|title|description|files|config)"`));
  if (at < 0) throw new Error(`${id}: can't find its package in edugame.json (its "id" should come first).`);
  if (!(data.files || []).includes("pics/" + id + ".svg")) {
    missing.push(pic + ' in "files"');
    const files = /"files": \[\s*/g; files.lastIndex = at;
    const found = files.exec(text), next = text.indexOf('"id":', at + 5);
    if (!found || (next > 0 && found.index > next)) throw new Error(`${id}: its package in edugame.json has no "files".`);
    text = text.slice(0, files.lastIndex) + pic + ",\n        " + text.slice(files.lastIndex);
  }
  if (!data.icon_wide) {
    missing.push(wide);
    text = text.replace(`"id": "${id}",`, `"id": "${id}",\n      ${wide},`);
  }
  return { text, missing };
}

if (require.main === module) {
  const check = process.argv.includes("--check"), problems = [], old = [], out = make();
  let names = read("edugame.json");
  for (const { id } of PACKAGES) {
    const { text, missing } = namesIn(names, id);
    names = text;
    if (missing.length) problems.push(`${id}: its package in edugame.json needs ${missing.join(" and ")}.`);
  }
  for (const f in out) {
    const file = path.join(ROOT, f);
    if (check) {
      if (!fs.existsSync(file)) problems.push(f + " is missing.");
      else if (fs.readFileSync(file, "utf8") !== out[f]) old.push(f);
      continue;
    }
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, out[f]);
    console.log(f + "  " + Math.round(Buffer.byteLength(out[f]) / 1024) + " KB");
  }
  for (const folder of ["art/wide", "pics", "art/alternative"]) for (const f of fs.readdirSync(path.join(ROOT, folder)))
    if (!out[folder + "/" + f]) problems.push(`${folder}/${f} belongs to no set of maps in edugame.json${folder === "art/alternative" ? ", and isn't an alternative design" : ""}.`);
  if (old.length) problems.push("Not up to date: " + old.join(", ") + ".");
  if (!check) {
    if (names !== read("edugame.json")) { fs.writeFileSync(path.join(ROOT, "edugame.json"), names); console.log("edugame.json  names the new pictures"); }
    const self = Object.keys(chosen);
    if (self.length) console.log("Chosen by the script, so look at them (SETS changes them): " + self.join(", "));
    problems.splice(0, problems.length, ...problems.filter(p => p.includes("belongs to no")));
  }
  if (problems.length) {
    console.error(problems.join("\n") + (check ? "\nRun node tools/pictures.js, look at the pictures, and commit them." : ""));
    process.exit(1);
  }
}
module.exports = { make, SETS };
