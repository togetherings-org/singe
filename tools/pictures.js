#!/usr/bin/env node
/* Draws Singe Maps' pictures from the game's own maps, the name (art/singe-name.svg), and the monkey (art/monkey/):
     icon.svg             the square icon: the name on a faint world map
     art/wide.svg         the wide picture (16:9) for the whole game: the name and the monkey on the same map
     art/wide/<set>.svg   a wide picture for each set of maps: its places on a folded map, a few in the answer colours

   Run it again when a map's shapes change, or to change what's coloured (SETS and WORLD below):
     node tools/pictures.js
   docs/PICTURES.md says how they're designed. No libraries needed. */
"use strict";
const fs = require("fs"), path = require("path");
const ROOT = path.join(__dirname, "..");
const read = f => fs.readFileSync(path.join(ROOT, f), "utf8");

// ---------- the maps ----------
global.window = {};
const MAPS = ["world", "africa", "europe", "asia", "oceania", "north_america", "south_america", "sierra_leone", "us",
  "british_isles", "france", "east_asia", "guianas", "biomes"];
for (const m of MAPS) for (const f of ["shapes", "settings"])
  if (fs.existsSync(path.join(ROOT, "maps", m, f + ".js"))) require(path.join(ROOT, "maps", m, f + ".js"));
const shapes = {}, settings = {};
window.GeoMapShapes.forEach(s => { shapes[s.id] = s; });
window.GeoMapSettings.forEach(s => { settings[s.id] = s; });

// ---------- what each picture shows ----------
// The game's own colours (light theme): answered first time, answered later, and wrong.
const GREEN = "#009E73", YELLOW = "#F0E442", ORANGE = "#D55E00";
const LAND = "#f5f3ec", OFF = "#d9d9d6", SEA = "#d6e9f5", BLUE = "#1f4e79", CREAM = "#fff8ef";

// view: [west, south, east, north] in degrees; without one, the map's own places fill the picture.
// Colour only a few places, medium-sized and apart from each other, and not behind the name or the monkey.
const SETS = {
  "world": { map: "world", view: [-168, -55, 190, 76], colours: { "Mexico": GREEN, "Algeria": ORANGE,
    "Kazakhstan": GREEN, "Sweden": YELLOW, "Democratic Republic of the Congo": YELLOW, "Thailand": ORANGE } },
  "physical-world": { map: "world", view: [-168, -55, 190, 76], biomes: true },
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
  "us": { map: "us", colours: { "Montana": GREEN, "Utah": YELLOW, "Missouri": ORANGE, "Georgia": GREEN,
    "New York": YELLOW } },
  "british-isles": { map: "british_isles", view: [-12, 49.6, 4, 60.9], colours: { "Scotland": GREEN,
    "Wales": YELLOW, "Isle of Man": ORANGE } },
  "france": { map: "france", colours: { "Brittany": GREEN, "Occitania": YELLOW, "Grand Est": ORANGE,
    "Corsica": GREEN } },
  "east-asia": { map: "east_asia", view: [112, 21.8, 148, 46], colours: { "Hokkaido": GREEN, "Kantō": ORANGE,
    "Yeongnam": YELLOW, "Gwanbuk": GREEN, "Kyushu": YELLOW } },
  "guianas": { map: "guianas", view: [-68.4, -1.9, -49.2, 10.8], colours: { "Guyana": GREEN, "Suriname": YELLOW,
    "Amapá (Brazil)": ORANGE } }
};
// The faint world map: scale, the longitude in the middle, and how far down the map starts.
const WORLD = {
  wide: { scale: 0.0475, middle: 12, top: 14, opacity: 0.3, colours: { "Argentina": GREEN, "Sweden": YELLOW,
    "Kazakhstan": GREEN, "South Africa": ORANGE, "Germany": ORANGE, "Australia": YELLOW,
    "Democratic Republic of the Congo": GREEN } },
  square: { scale: 0.0625, middle: 10, top: 22, opacity: 0.32, colours: { "Argentina": GREEN, "Sweden": YELLOW,
    "Germany": ORANGE, "South Africa": YELLOW, "Angola": GREEN, "Mongolia": GREEN, "Paraguay": ORANGE,
    "Madagascar": ORANGE, "Finland": GREEN } }
};

// ---------- shapes ----------
const FINE = 6;             // whole numbers in the files are sixths of a unit: fine enough at 1920 pixels wide
const DETAIL = { coast: 0.09, small: 0.4 };       // how far a simplified coast may move, and the smallest island kept, in
                                                  // units (the picture is 320 wide)
const ICON_DETAIL = { coast: 0.28, small: 1.6 };  // the icon is in every download, and mostly seen small

// An SVG path (M x,y l dx,dy ... z) as rings of points.
const cache = new Map();
function rings(d) {
  if (cache.has(d)) return cache.get(d);
  const out = []; let ring = null, x = 0, y = 0;
  for (const part of (d || "").match(/[Mlz][^Mlz]*/g) || []) {
    const n = (part.slice(1).match(/-?[\d.]+/g) || []).map(Number);
    for (let i = 0; i + 1 < n.length; i += 2) {
      if (part[0] === "M" && i === 0) { x = n[0]; y = n[1]; ring = [[x, y]]; out.push(ring); }
      else { x += n[i]; y += n[i + 1]; ring.push([x, y]); }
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
function pathOf(list, place, frame, detail = DETAIL) {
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
  const s = Math.min((320 - 16) / (box[2] - box[0]), (180 - margin) / (box[3] - box[1]));
  const x = 160 - (box[0] + box[2]) / 2 * s, y = 90 - (box[1] + box[3]) / 2 * s;
  return { s, x, y, place: p => [p[0] * s + x, p[1] * s + y] };
}

// ---------- one set of maps ----------
function mapOf(id) {
  const set = SETS[id], shape = shapes[set.map], view = set.view;
  const away = r => !view && (r.inset || (shape.frames || []).some(f => f.region === r.name));
  let own = shape.regions;
  if (set.map === "france") own = own.slice(own.findIndex(r => r.name === "French Guiana"));   // after its neighbours
  let box;
  if (view) {
    const a = onMap(set.map, view[0], view[3]), b = onMap(set.map, view[2], view[1]);
    box = [a[0], a[1], b[0], b[1]];
  } else {
    const all = own.filter(r => !away(r)).flatMap(r => rings(r.d)).flat();
    const lo = k => all.reduce((m, p) => Math.min(m, p[k]), Infinity), hi = k => all.reduce((m, p) => Math.max(m, p[k]), -Infinity);
    box = [lo(0), lo(1), hi(0), hi(1)];
    const pad = (box[3] - box[1]) * 0.09;
    box = [box[0] - pad, box[1] - pad, box[2] + pad, box[3] + pad];
  }
  const at = fit(box, set.map === "world" && !set.places ? 16 : 27);
  if (set.biomes) return biomes(at);

  // Which places are the set's own (the rest are grey), by the same settings as the game.
  const variants = (settings[set.places || set.map] || {}).variants || {}, inGame = new Set();
  if (set.places) for (const v in variants) { if (!/_(all|other)$/.test(v)) variants[v].in_game.forEach(n => inGame.add(n)); }
  else if (set.map === "world") shape.regions.forEach(r => { if (r.kind === "un" || r.kind === "observer") inGame.add(r.name); });
  else if (set.map === "east_asia") variants.east_asia_regions.in_game.forEach(n => inGame.add(n));
  else if (settings[set.map].in_game) settings[set.map].in_game.forEach(n => inGame.add(n));
  else own.forEach(r => inGame.add(r.name));
  const merge = Object.assign({}, set.map === "world" ? settings.world.merge : {}, set.places ? settings[set.places].merge : {});
  const nameOf = r => {
    if (set.map === "east_asia") return r.name.replace(/ \(.*/, "");       // "Gwandong (North Korea)": one region
    if (set.map === "sierra_leone" || set.map === "us" || set.map === "france") return r.name;
    if (inGame.has(r.name) && r.part_of && !inGame.has(r.part_of)) return r.name;
    return r.part_of || merge[r.name] || r.name;
  };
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
  const turns = shape.wrap ? [0, shape.size[0], -shape.size[0]] : [0];
  for (const dx of turns) shape.regions.filter(r => !away(r)).forEach(r => one(r, p => at.place([p[0] + dx, p[1]])));
  const missing = Object.keys(set.colours || {}).filter(n => !found.has(n));
  if (missing.length) throw new Error(id + ": not on this map: " + missing.join(", "));
  const line = (w, c) => `stroke="${c}" stroke-width="${+(w * FINE).toFixed(2)}" stroke-linejoin="round"`;
  return `<g transform="scale(${+(1 / FINE).toFixed(6)})"><path fill="${OFF}" ${line(width, "#a8a8a8")} d="${grey.join("")}"/>` +
    `<g ${line(width, "#1b1b1b")}>${together(mine)}</g></g>`;
}

// Places of one colour share one path.
function together(list) {
  const by = new Map();
  list.forEach(([c, d]) => by.set(c, (by.get(c) || "") + d));
  return [...by].map(([c, d]) => `<path fill="${c}" d="${d}"/>`).join("");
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
function monkey(x, y, width) {      // with a cream edge, so it stands out from any map
  return `<g transform="translate(${x} ${y}) scale(${+(width / 712).toFixed(5)}) translate(-512 -512)"><path d="${OUTLINE}" fill="${CREAM}" ` +
    `stroke="${CREAM}" stroke-width="40" stroke-linejoin="round"/>${MONKEY.replace(/ id="[^"]*"/g, "")}</g>`;
}

// ---------- the pictures ----------
const PAPER = "M4 10L82 4 160 11 238 4 316 10V177L238 170 160 177 82 170 4 177z";
const svg = (box, title, body) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${box}">\n<title>${title}</title>\n${body}\n</svg>\n`;

function wideSet(id) {
  return svg("320 180", "Singe Maps", `<rect width="320" height="180" fill="${BLUE}"/>
<clipPath id="paper"><path d="${PAPER}"/></clipPath>
<path d="${PAPER}" transform="translate(2.5 4)" opacity=".28"/>
<g clip-path="url(#paper)"><rect width="320" height="180" fill="${SEA}"/>
${mapOf(id)}
<path d="M82 0h78v180H82zM238 0h82v180h-82z" fill="#0b1d2e" opacity=".07"/></g>
${name(8, 115.5, 118)}
${monkey(286, 145, 49)}`);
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

function make() {
  const out = {};
  out["icon.svg"] = svg("256 256", "Singe Maps", `<rect width="256" height="256" rx="56" fill="${BLUE}"/>
<clipPath id="square"><rect width="256" height="256" rx="56"/></clipPath>
<g clip-path="url(#square)">${faintWorld(WORLD.square, false)}</g>
${name(18, 81.1, 220)}`);
  out["art/wide.svg"] = svg("320 180", "Singe Maps", `<rect width="320" height="180" fill="${BLUE}"/>
${faintWorld(WORLD.wide, true)}
${name(13, 52, 180)}
${monkey(259, 90, 103)}`);
  for (const id in SETS) out["art/wide/" + id + ".svg"] = wideSet(id);
  return out;
}

if (require.main === module) {
  const out = make(), check = process.argv.includes("--check"), old = [];
  for (const f in out) {
    const file = path.join(ROOT, f);
    if (check) { if (!fs.existsSync(file) || fs.readFileSync(file, "utf8") !== out[f]) old.push(f); continue; }
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, out[f]);
    console.log(f + "  " + Math.round(Buffer.byteLength(out[f]) / 1024) + " KB");
  }
  if (old.length) { console.error("Not up to date (run node tools/pictures.js): " + old.join(", ")); process.exit(1); }
}
module.exports = { make, SETS };
