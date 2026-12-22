/* ==========================================================================
   Singe Maps: the globe (js/globe.js)
   --------------------------------------------------------------------------
   Draws a map file made by tools/globe.py (maps/continents, maps/plates) on a globe that turns: the orthographic
   projection of d3-geo (js/vendor/, version 1: plain ES5 like the rest of Singe Maps). js/game.js uses it for the globe
   maps' Learn page and their games.

     var geo = SingeGlobe.geo(shapes)        the shapes file as GeoJSON: geo.pieces[id], geo.borders, geo.lines, geo.land,
                                             geo.lakes, geo.other[id] (the Oceans map's other seas); for the physical
                                             maps (tools/physical.py) also geo.kind[id] ('line' for a place that is a
                                             line, 'point' for one drawn as a circle), geo.cls[id] (its classes),
                                             geo.over[id] (drawn over the land of a water map), geo.order (the order
                                             to draw the pieces in), geo.base ('land': the land is drawn first, under
                                             the pieces) and geo.background (lines under the pieces, never clicked)
     var v = SingeGlobe.view(opts)           a new globe: an <svg> 600 units square (v.svg) with the sea, a grid of
                                             lines every 10 degrees and the globe's edge
       v.add(geometry, cls, parent)          a <path> drawn from a GeoJSON geometry (drawn again whenever the globe
                                             turns); parent: a layer made with v.layer(cls)
       v.render()                            draw every path again (after a change of rotation or zoom)
       v.turnTo([lon, lat])                  turn the globe so that this point faces you (in a short animation)
       v.zoomBy(f) / v.reset()               zoom in or out (1 to 4 times), back to the whole globe
       v.drag(e)                             call with pointer events: dragging turns the globe, two fingers zoom
       v.moved                               true after a drag (the click that ends a drag is not a click on a place)
       v.onChange                            called after every change (rotation or zoom)
   A path on the far side of the globe gets no outline and display: none, so it can't be clicked or chosen with keys.
   ========================================================================== */
(function () {
  'use strict';
  var d3 = window.d3, SVG_NS = 'http://www.w3.org/2000/svg', SIZE = 600, R = 288, MAX_ZOOM = 4;
  // How far the globe tips towards a pole. Never quite 90: with a pole exactly in the middle, d3-geo can't tell the
  // inside of a shape round that pole (Antarctica) from its outside, and the land covered the whole globe.
  var TILT = 89.5;
  function tilt(lat) { return Math.max(-TILT, Math.min(TILT, lat)); }

  // A flat ring [lon, lat, lon, lat, ...] -> [[lon, lat], ...] (closed).
  function ring(flat) {
    var out = [];
    for (var k = 0; k < flat.length; k += 2) out.push([flat[k], flat[k + 1]]);
    if (out.length) out.push(out[0].slice());
    return out;
  }
  function line(flat) {
    var out = [];
    for (var k = 0; k < flat.length; k += 2) out.push([flat[k], flat[k + 1]]);
    return out;
  }
  // d3-geo needs each polygon's outer ring clockwise: a ring the other way round stands for the whole sphere outside
  // it. The tool writes them clockwise; a polygon that still covers more than half the sphere is turned round.
  function polygons(list) {
    return { type: 'MultiPolygon', coordinates: list.map(function (p) {
      var rings = p.map(ring), poly = { type: 'Polygon', coordinates: rings };
      if (d3.geoArea(poly) > 2 * Math.PI) rings.forEach(function (r) { r.reverse(); });
      return rings;
    }) };
  }

  function geo(shapes) {
    if (shapes._geo) return shapes._geo;
    var out = { pieces: {}, borders: [], lines: null, land: null };
    Object.keys(shapes.pieces).forEach(function (id) { out.pieces[id] = polygons(shapes.pieces[id]); });
    (shapes.borders || []).forEach(function (b) {
      out.borders.push({ a: b[0], b: b[1], geometry: { type: 'LineString', coordinates: line(b[2]) } });
    });
    if (shapes.lines) out.lines = { type: 'MultiLineString', coordinates: shapes.lines.map(line) };
    if (shapes.land) out.land = polygons(shapes.land);
    if (shapes.lakes && shapes.lakes.length) out.lakes = polygons(shapes.lakes);
    out.other = {};
    (shapes.other || []).forEach(function (id) { out.other[id] = true; });
    out.kind = {}; out.cls = shapes.cls || {}; out.over = {}; out.base = shapes.base || null;
    Object.keys(shapes.linepieces || {}).forEach(function (id) {
      out.pieces[id] = { type: 'MultiLineString', coordinates: shapes.linepieces[id].map(line) };
      out.kind[id] = 'line';
    });
    Object.keys(shapes.points || {}).forEach(function (id) {     // [lon, lat, radius in degrees]: a circle on the globe
      var p = shapes.points[id];
      out.pieces[id] = d3.geoCircle().center([p[0], p[1]]).radius(p[2]).precision(4)();
      out.kind[id] = 'point';
    });
    (shapes.over || []).forEach(function (id) { out.over[id] = true; });
    out.order = shapes.order || Object.keys(out.pieces);
    out.background = (shapes.background || []).map(function (b) {
      return { cls: b.cls, geometry: { type: 'MultiLineString', coordinates: b.lines.map(line) } };
    });
    shapes._geo = out;
    return out;
  }

  function el(tag, cls) {
    var e = document.createElementNS(SVG_NS, tag);
    if (cls) e.setAttribute('class', cls);
    return e;
  }

  function view(opts) {
    opts = opts || {};
    var proj = d3.geoOrthographic().scale(R).translate([SIZE / 2, SIZE / 2]).clipAngle(90).precision(0.4)
                 .rotate(opts.rotate || [-20, -15]);
    var path = d3.geoPath(proj), items = [], k = 1, frame = null, anim = null;
    var svg = el('svg', 'globe' + (opts.cls ? ' ' + opts.cls : ''));
    svg.setAttribute('viewBox', '0 0 ' + SIZE + ' ' + SIZE);
    svg.setAttribute('xmlns', SVG_NS);
    var sea = el('circle', 'gsea'), rim = el('circle', 'grim'), grid = el('path', 'ggrid'), layers = el('g');
    svg.appendChild(sea); svg.appendChild(grid); svg.appendChild(layers); svg.appendChild(rim);
    var gridGeo = d3.geoGraticule10();
    var v = { svg: svg, moved: false, onChange: null, proj: proj };

    v.layer = function (cls) { var g = el('g', cls); layers.appendChild(g); return g; };
    v.add = function (geometry, cls, parent) {
      var p = el('path', cls);
      (parent || layers).appendChild(p);
      items.push({ el: p, geo: geometry });
      draw(items[items.length - 1]);
      return p;
    };
    v.remove = function (p) {
      items = items.filter(function (it) { return it.el !== p; });
      if (p.parentNode) p.parentNode.removeChild(p);
    };
    function draw(it) {
      var d = path(it.geo) || '';
      it.el.setAttribute('d', d);
      it.el.style.display = d ? '' : 'none';
    }
    v.render = function () {
      frame = null;
      var r = proj.scale();
      [sea, rim].forEach(function (c) { c.setAttribute('cx', SIZE / 2); c.setAttribute('cy', SIZE / 2); c.setAttribute('r', r); });
      grid.setAttribute('d', path(gridGeo) || '');
      items.forEach(draw);
      if (v.onChange) v.onChange(k);
    };
    function later() { if (!frame) frame = (window.requestAnimationFrame || function (f) { return setTimeout(f, 16); })(v.render); }

    v.rotation = function () { return proj.rotate(); };
    v.rotate = function (r) { proj.rotate([r[0], tilt(r[1]), r[2] || 0]); later(); };
    v.zoom = function () { return k; };
    v.setZoom = function (z) { k = Math.max(1, Math.min(MAX_ZOOM, z)); proj.scale(R * k); later(); };
    v.zoomBy = function (f) { v.setZoom(k * f); };
    v.reset = function () { v.setZoom(1); };
    v.invert = function (x, y) { return proj.invert([x, y]); };
    v.project = function (lonlat) { return proj(lonlat); };
    // Is this point on the side of the globe that faces you?
    v.facing = function (lonlat) {
      var r = proj.rotate();
      return d3.geoDistance(lonlat, [-r[0], -r[1]]) < Math.PI / 2;
    };
    // Turn so that lonlat faces you (in about a third of a second; at once when moving is turned down).
    v.turnTo = function (lonlat, now) {
      var from = proj.rotate(), to = [-lonlat[0], Math.max(-80, Math.min(80, -lonlat[1])), 0];
      if (Math.abs(to[0] - from[0]) > 180) to[0] += to[0] > from[0] ? -360 : 360;
      if (anim) clearInterval(anim);
      var reduce = now || (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
      if (reduce) { proj.rotate(to); v.render(); return; }
      var t0 = Date.now();
      anim = setInterval(function () {
        var t = Math.min(1, (Date.now() - t0) / 350), e = t * (2 - t);
        proj.rotate([from[0] + (to[0] - from[0]) * e, from[1] + (to[1] - from[1]) * e, 0]);
        v.render();
        if (t >= 1) { clearInterval(anim); anim = null; }
      }, 16);
    };
    // Turn by a step (keyboard: arrows with Shift): fx, fy in parts of the view.
    v.pan = function (fx, fy) {
      var r = proj.rotate();
      proj.rotate([r[0] - fx * 90 / k, tilt(r[1] + fy * 90 / k), 0]);
      later();
    };

    // ---- Dragging and pinching (pointer events on the svg; moves and ends come from the page) ----
    var ptrs = {};
    function two() { var ks = Object.keys(ptrs); return ks.length === 2 ? [ptrs[ks[0]], ptrs[ks[1]]] : null; }
    function pxPerUnit() { var m = svg.getScreenCTM(); return m ? Math.abs(m.a) || 1 : 1; }
    svg.addEventListener('pointerdown', function (e) {
      ptrs[e.pointerId] = { x: e.clientX, y: e.clientY, sx: e.clientX, sy: e.clientY };
      if (Object.keys(ptrs).length === 1) v.moved = false;
      if (anim) { clearInterval(anim); anim = null; }
    });
    v.move = function (e) {
      var p = ptrs[e.pointerId];
      if (!p) return false;
      var pair = two(), before = pair && Math.hypot(pair[0].x - pair[1].x, pair[0].y - pair[1].y);
      var dx = e.clientX - p.x, dy = e.clientY - p.y;
      p.x = e.clientX; p.y = e.clientY;
      if (pair) {
        v.moved = true;
        pair = two();
        var after = Math.hypot(pair[0].x - pair[1].x, pair[0].y - pair[1].y);
        if (before > 0) v.setZoom(k * after / before);
        return true;
      }
      if (!v.moved && Math.hypot(p.x - p.sx, p.y - p.sy) < 5) return false;   // a small wobble is still a click
      v.moved = true;
      var deg = 180 / Math.PI / (proj.scale() * pxPerUnit());                // screen pixels -> degrees at the centre
      var r = proj.rotate();
      proj.rotate([r[0] + dx * deg, tilt(r[1] - dy * deg), r[2]]);
      later();
      return true;
    };
    v.up = function (e) { delete ptrs[e.pointerId]; };
    svg.addEventListener('wheel', function (e) {
      e.preventDefault();
      var d = e.deltaMode === 1 ? e.deltaY * 33 : e.deltaY;
      v.setZoom(k * Math.exp(-d * 0.0025));
    }, { passive: false });

    v.render();
    return v;
  }

  window.SingeGlobe = { geo: geo, view: view, SIZE: SIZE };
})();
