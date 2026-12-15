/*
  menu.js - the menu's packages (menu.html). EduGame.site() lists the packages in this page's language, in
  edugame.json's order, each with its title, description, address, config and done (its page called
  EduGame.complete()). Each is one button; done ones get a tick. "Next" is the first one not done after the last one
  done (a review too; not a package with "count": false, a mark or a picture), or else the first one not done. Every
  one stays open.

  Cards: the packages are in the first card ("kit.menu_heading"), unless a package names a group: any name, and each
  group is a card of its own, titled by the word "menu.<group>_heading" in lang/ ("menu.physical_heading"), in the
  order the packages come. pages.menu.groups in edugame.json can set their order, another title word, or "count": false
  for a card without "x of y done":  "groups": [{"id": "physical", "title": "menu.physical", "count": false}]
  Numbers run on through every card, in the order the menu shows the packages; "numbers": "card" in pages.menu starts
  each card at 1 (each card a unit of lessons); "numbers": "heading" makes each heading in a card a section of its
  own (a path through a unit: Treble clef, Bass clef), numbered from 1 with its own "x of y done" by its heading, and
  the number keys act on the section you're in. "Next" follows edugame.json's order. The number keys 1-9 open the package with that number, and 0 the one numbered 10: with "numbers": "card",
  in the card you're in (the one with the keyboard's focus, or else the one with "Next"). "number_keys": false in
  pages.menu turns them off. "mark_keys": true makes a package's mark a key too, when it's one letter or sign ("A" opens
  the package marked A, in either case; not ★, and not ? or /, the kit's list of keys). The menu's keys are in the
  kit's list of keys (⌨, ? and /).

  A package's config can change how it shows here:
    "menu": { "wide": true, "count": false, "mark": "★", "group": "physical", "heading": "menu.europe",
              "picture": "maps/france/flag.svg", "review": true, "name": "menu.france" }
    review   a review of the lessons before it: the whole row (starting a row of its own, below the last lesson),
             a ★ in its circle (or its own "mark"), no number, and not counted in "3 of 8 done" (it can be "Next")
    wide     take a whole row (like a review after the lessons it covers)
    count    false: not counted in "3 of 8 done"
    optional a lesson to take or leave, after its unit's (or section's) review: "Optional" by its name, not counted in
             "3 of 8 done", and never "Next"
    mark     what shows in its circle instead of its number (a letter, a symbol): no number and no number key
    group    the card it's in (any name: see Cards above)
    heading  a heading in its card it's listed under (a word in lang/). A heading with one package gives it the whole
             row. The headings come in pages.menu.headings' order, then in the order their packages come (without
             pages.menu.headings, keep packages with the same heading together in edugame.json):
               "headings": ["menu.europe", "menu.asia", "menu.africa"]
             With pages.menu.headings, packages with no heading come first in their card.
    picture  a picture (a file of the package, like a flag) instead of the numbered circle: no number. A picture
             that can't load is left out.
    name     its name here (a word in lang/), when that's shorter than its title: "France", not "My game: France"
  "Coming soon": pages.menu.soon lists lines for what's planned, greyed out, not buttons:
    "soon": [{"title": "menu.soon_oceania", "about": "menu.soon", "after": "africa"}]
    (after: the package it follows, or "group" for the end of a card; "heading" to list it under one)
*/
(function () {
  var t = EduGame.t, site = EduGame.site();
  function el(id) { return document.getElementById(id); }
  function make(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) { e.className = cls; }
    if (text != null) { e.textContent = text; }
    return e;
  }

  // A mark that is a key: one letter or sign that can be typed (A, b, +), in lower case; not ★, ✓, ? or /
  function markKey(mark) {
    if (typeof mark !== "string" || mark.length !== 1 || mark === "?" || mark === "/") { return null; }
    var k = mark.toLowerCase();
    return (k !== mark.toUpperCase() || /^[!-~]$/.test(mark)) ? k : null;
  }

  var sections = false;                      // "numbers": "heading": each heading a section (see above)

  // One card: a heading, "x of y done", and its list (or lists, under headings).
  function card(title, counted) {
    var box = make("section", "eg-menu-card"), top = make("div", "eg-menu-top");
    top.appendChild(make("h2", null, title));
    var done = make("span", "eg-menu-done");
    if (counted) { top.appendChild(done); }
    box.appendChild(top);
    return { box: box, done: done, counted: counted, blocks: [], n: [0, 0], number: 0 };
  }
  // A list in a card, under a heading or none. With sections ("numbers": "heading"), a heading's line has its own
  // "x of y done", and its numbers start from 1.
  function block(c, heading) {
    var last = c.blocks[c.blocks.length - 1];
    if (last && last.heading === heading) { return last; }
    var done = null;
    if (heading) {
      var h = make("h3", "eg-menu-heading");
      h.appendChild(make("span", "eg-menu-heading-name", t(heading)));
      if (sections && c.counted) {
        done = make("span", "eg-menu-done");
        h.appendChild(document.createTextNode(" "));
        h.appendChild(done);
      }
      c.box.appendChild(h);
    }
    var ul = make("ul", "eg-menu-list");
    c.box.appendChild(ul);
    var b = { heading: heading, ul: ul, items: 0, done: done, n: [0, 0], number: 0 };
    c.blocks.push(b);
    return b;
  }

  function soonLine(s) {
    var li = make("li", "eg-menu-soon-line"), box = make("div", "eg-menu-soon");
    var mark = make("span", "eg-menu-mark", "…"), text = make("span", "eg-menu-text");
    mark.setAttribute("aria-hidden", "true");
    text.appendChild(make("span", "eg-menu-name", t(s.title)));
    if (s.about) { text.appendChild(make("span", "eg-menu-about", t(s.about))); }
    box.appendChild(mark);
    box.appendChild(text);
    li.appendChild(box);
    return li;
  }

  function render() {
    site = EduGame.site();                     // again, now the save is read: each package's "done"
    var menu = site.menu || {}, groups = menu.groups || [], soon = menu.soon || [], headings = menu.headings || [];
    var holder = el("egMenuCards"), cards = {}, order = [];
    while (holder.firstChild) { holder.removeChild(holder.firstChild); }
    cards[""] = card(t("kit.menu_heading"), true);
    order.push("");
    function addCard(id, g) {
      if (cards.hasOwnProperty(id)) { return; }
      cards[id] = card(t((g && g.title) || "menu." + id + "_heading"), !g || g.count !== false);
      order.push(id);
    }
    groups.forEach(function (g) { addCard(g.id, g); });
    site.packages.forEach(function (pkg) {
      var g = pkg.config && pkg.config.menu && pkg.config.menu.group;
      if (g) { addCard(g, null); }
    });
    function addSoon(where) {
      soon.forEach(function (s) {
        if (where(s)) {
          var c = cards[s.group || ""] || cards[""];
          block(c, s.heading || (c.blocks.length ? c.blocks[c.blocks.length - 1].heading : null)).ul.appendChild(soonLine(s));
        }
      });
    }
    var perCard = menu.numbers === "card";
    sections = menu.numbers === "heading";
    // "Next": the first package not done after the last one done (or else the first not done) that can be next: a
    // review, or a numbered package that's counted (in edugame.json's order)
    function canBeNext(pkg) {
      var o = (pkg.config && pkg.config.menu) || {};
      return !pkg.done && o.optional !== true && (o.review === true || (!o.mark && !o.picture && o.count !== false));
    }
    var lastDone = -1, next = null;
    site.packages.forEach(function (pkg, i) { if (pkg.done) { lastDone = i; } });
    site.packages.forEach(function (pkg, i) { if (next === null && i > lastDone && canBeNext(pkg)) { next = pkg; } });
    site.packages.forEach(function (pkg) { if (next === null && canBeNext(pkg)) { next = pkg; } });
    // Where each package shows: its card, then its heading (pages.menu.headings' order, then the order they come;
    // no heading first), then edugame.json's order
    var entries = site.packages.map(function (pkg, i) {
      var opts = (pkg.config && pkg.config.menu) || {};
      if (opts.review) {                       // a review: the whole row, a star, not counted
        var r = { mark: "★" };
        for (var k in opts) { if (opts.hasOwnProperty(k)) { r[k] = opts[k]; } }
        r.wide = true;
        r.count = false;
        opts = r;
      }
      if (opts.optional === true && opts.count !== false) {   // optional: not counted
        var o2 = {};
        for (var k2 in opts) { if (opts.hasOwnProperty(k2)) { o2[k2] = opts[k2]; } }
        o2.count = false;
        opts = o2;
      }
      return { pkg: pkg, opts: opts, card: cards.hasOwnProperty(opts.group || "") ? opts.group || "" : "", i: i };
    });
    var seen = [];
    entries.forEach(function (e) {
      var h = e.opts.heading;
      if (h && headings.indexOf(h) < 0 && seen.indexOf(h) < 0) { seen.push(h); }
    });
    function rank(h) { return !h ? -1 : headings.indexOf(h) >= 0 ? headings.indexOf(h) : headings.length + seen.indexOf(h); }
    if (headings.length) {
      entries.sort(function (a, b) {
        return (order.indexOf(a.card) - order.indexOf(b.card)) || (rank(a.opts.heading) - rank(b.opts.heading)) || (a.i - b.i);
      });
    } else {
      entries.sort(function (a, b) { return (order.indexOf(a.card) - order.indexOf(b.card)) || (a.i - b.i); });
    }
    var n = 0;
    entries.forEach(function (e) {
      var pkg = e.pkg, opts = e.opts, c = cards[e.card];
      var bl = block(c, opts.heading || null);
      var numbered = !opts.mark && !opts.picture;
      if (numbered) { n++; c.number++; bl.number++; }
      if (opts.count !== false && c.counted) {
        c.n[1]++; bl.n[1]++;
        if (pkg.done) { c.n[0]++; bl.n[0]++; }
      }
      var shown = sections ? bl.number : perCard ? c.number : n;   // the number it shows, and its key
      var b = make("button", "eg-menu-item" + (pkg.done ? " done" : "") + (opts.wide ? " wide" : ""));
      b.type = "button";
      if (numbered) { b.setAttribute("data-number", String(shown)); }   // (its number key: 1-9, 0)
      var key = markKey(opts.mark);
      if (!numbered && key && menu.mark_keys === true) { b.setAttribute("data-key", key); }   // (its mark's key)
      var mark;
      if (opts.picture) {                      // a picture (a flag ...) instead of the circle
        mark = make("span", "eg-menu-picture");
        var img = make("img");
        img.alt = "";
        img.onerror = function () { this.style.display = "none"; };
        img.src = pkg.url + opts.picture;
        mark.appendChild(img);
      } else {
        mark = make("span", "eg-menu-mark", pkg.done ? "✓" : (opts.mark || String(shown)));
        mark.className += " eg-symbol-ok";
      }
      mark.setAttribute("aria-hidden", "true");
      var text = make("span", "eg-menu-text");
      var name = make("span", "eg-menu-name", opts.name ? t(opts.name) : pkg.title);
      text.appendChild(name);
      if (pkg.description) { text.appendChild(make("span", "eg-menu-about", pkg.description)); }
      if (pkg === next) {
        b.className += " next";
        name.appendChild(document.createTextNode(" "));
        name.appendChild(make("span", "eg-menu-tag", t("kit.menu_next")));
      }
      if (opts.optional === true) {
        name.appendChild(document.createTextNode(" "));
        name.appendChild(make("span", "eg-menu-tag eg-menu-optional", t("kit.menu_optional")));
      }
      b.appendChild(mark);
      b.appendChild(text);
      b.addEventListener("click", function () { EduGame.goTo(pkg.url); });
      var li = make("li", opts.wide ? "wide" : null);
      if (opts.review) { li.setAttribute("data-review", ""); }
      if (opts.optional === true) { li.setAttribute("data-optional", ""); }
      li.appendChild(b);
      bl.ul.appendChild(li);
      bl.items++;
      addSoon(function (s) { return s.after === pkg.id; });
    });
    addSoon(function (s) { return !s.after; });
    order.forEach(function (id) {
      var c = cards[id];
      if (!c.blocks.length) { return; }        // an empty card (no packages in this language)
      c.blocks.forEach(function (b) {          // a heading with one package: the whole row
        if (b.heading && b.ul.children.length === 1) { b.ul.firstChild.className = "wide"; }
        if (b.done) { b.done.textContent = t("kit.menu_done", { n: b.n[0], total: b.n[1] }); }
      });
      // With sections, a card whose packages all have headings shows no total of its own: each section has its own
      var split = sections && c.blocks.every(function (b) { return b.heading; });
      c.done.hidden = split;
      c.done.textContent = t("kit.menu_done", { n: c.n[0], total: c.n[1] });
      if (id === "") { c.done.id = "egMenuDone"; }
      holder.appendChild(c.box);
    });
    // Other languages with more (a separate language, separate_languages in edugame.json, has packages of its own:
    // never suggested for these, or the other way round)
    var mine = site.languages.filter(function (l) { return l.code === site.language; })[0] || {};
    var more = site.languages.filter(function (l) {
      return l.packages > site.packages.length && !l.separate && !mine.separate;
    });
    el("egMenuMore").hidden = !more.length;
    el("egMenuMore").textContent = t("kit.menu_more", { names: more.map(function (l) { return l.name; }).join(", ") });
  }

  // Keys: Tab and Enter as usual; the arrow keys go to the nearest package in that direction (from nowhere: to "Next"),
  // Home and End to the first and last (EduGame.arrowNav), and 1-9 and 0 (10) open the package with that number, in
  // the card you're in with numbers per card (the section you're in, with sections); "number_keys": false turns them
  // off. "mark_keys": true: a mark's key.
  var keysMenu = (site && site.menu) || {}, numberKeys = keysMenu.number_keys !== false;
  var markKeys = keysMenu.mark_keys === true, cardKeys = keysMenu.numbers === "card";
  var sectionKeys = keysMenu.numbers === "heading";
  EduGame.arrowNav(el("egMenuCards"), ".eg-menu-item", { start: ".next" });
  function cardOf(node, holder, cls) {         // the card (or with cls "eg-menu-list", the section) node is in
    for (var n = node; n && n !== holder; n = n.parentNode) {
      if (n.className && String(n.className).indexOf(cls || "eg-menu-card") >= 0) { return n; }
    }
    return null;
  }
  // 1-9, 0 and marks' keys: run by the kit (EduGame.addKeys, below), which leaves form fields and open panels alone
  function openByKey(e) {
    var holder = el("egMenuCards");
    if (!holder || holder.getClientRects().length === 0) { return; }
    var digit = /^(Digit|Numpad)([0-9])$/.exec(e.code || "") || (/^[0-9]$/.test(e.key) ? [0, 0, e.key] : null);
    var selector = null;
    if (digit && numberKeys) {
      selector = '.eg-menu-item[data-number="' + (digit[2] === "0" ? "10" : digit[2]) + '"]';
    } else if (markKeys && e.key && e.key.length === 1) {
      selector = '.eg-menu-item[data-key="' + e.key.toLowerCase().replace(/["\\]/g, "\\$&") + '"]';
    }
    if (!selector) { return; }
    var box = holder;
    if (cardKeys || sectionKeys) {             // the card (section) with the focus, or else with "Next", or the first
      var cls = sectionKeys ? "eg-menu-list" : "eg-menu-card";
      var focused = holder.contains(document.activeElement) ? document.activeElement : holder.querySelector(".next");
      box = (focused && cardOf(focused, holder, cls)) || holder.querySelector("." + cls) || holder;
    }
    var item = box.querySelector(selector);
    if (item) { item.click(); }
  }

  // The menu's keys in the kit's list of keys (⌨, ? and /): only those this menu has, so EduGame.addKeys can warn
  // when a game's own keys would clash with them
  function listKeys() {
    var holder = el("egMenuCards"), numbers = [], marks = [];
    Array.prototype.forEach.call(holder.querySelectorAll(".eg-menu-item"), function (b) {
      var d = b.getAttribute("data-number"), k = b.getAttribute("data-key");
      if (d && numberKeys && +d <= 10 && numbers.indexOf(+d) < 0) { numbers.push(+d); }
      if (k && marks.indexOf(k) < 0) { marks.push(k); }
    });
    numbers.sort(function (a, b) { return a - b; });
    var last = numbers[numbers.length - 1], rows = [
      { keys: ["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"], does: "kit.keys_menu_move" },
      { keys: ["Home", "End"], does: "kit.keys_menu_ends" }];
    if (numbers.length) {
      rows.push({ keys: numbers.map(function (d) { return d === 10 ? "0" : String(d); }),
                  label: function () { return last === 1 ? "1" : last === 10 ? "1–9, 0" : "1–" + last; },
                  does: cardKeys || sectionKeys ? "kit.keys_menu_number_card" : "kit.keys_menu_number", run: openByKey });
    }
    if (marks.length) { rows.push({ keys: marks, does: "kit.keys_menu_mark", run: openByKey }); }
    EduGame.addKeys({ id: "eg-menu", title: "kit.menu", keys: rows });
  }

  if (!site) { return; }                     // only on the website and in the standalone copy
  EduGame.ready().then(function () { render(); listKeys(); });
})();
