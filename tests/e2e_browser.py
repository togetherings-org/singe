"""
Plays Singe Maps in Chromium on Edugame Kit's test page, for each package:
the menu lists the package's maps, Options switches to French (map names too),
and a game starts. Then the website (edugame pages): the kit's menu lists the
sets of maps, a counted round ticks its set, and the menu is in French too.
Fails on any error in the browser's console.

    python -m tests.e2e_browser [--screenshots DIR]

Needs Edugame Kit (pip install git+https://github.com/togetherings-org/edugame-kit) and Playwright.
"""
import argparse
import functools
import http.server
import os
import shutil
import subprocess
import sys
import tempfile
import threading

from playwright.sync_api import sync_playwright
from edugame import testing

from edugame import cli

from tests.kolibri_play import PLAY_RIGHT, PLAY_ROUND

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PACKAGES = {
    "europe": (["Northern Europe", "Western Europe", "Central Europe", "Southern Europe", "Southeast Europe", "Eastern Europe",
                "Europe: UN countries", "Europe: all countries and territories"], ["Europe du Nord", "Europe de l'Ouest"]),
    "asia": (["North and Central Asia", "East Asia", "Southeast Asia", "South Asia", "West Asia", "Asia: UN countries",
              "Asia: all countries and territories"], ["Asie du Nord et centrale", "Asie de l'Est"]),
    "africa": (["North Africa", "West Africa", "Central Africa", "East Africa", "Southern Africa", "Africa: UN countries",
                "Africa: all countries and territories"], ["Afrique du Nord", "Afrique de l'Ouest"]),
    "oceania": (["Australia and Melanesia", "Micronesia", "Polynesia", "Oceania: UN countries",
                 "Oceania: all countries and territories"], ["Australie et Mélanésie", "Micronésie"]),
    "north-america": (["North America", "Central America", "Caribbean: Greater Antilles and Lucayan Archipelago",
                       "Caribbean: Lesser Antilles", "North America: UN countries", "North America: all countries and territories"],
                      ["Amérique du Nord", "Amérique centrale"]),
    "south-america": (["Coastal Caribbean", "Amazonia", "Southern Cone", "South America: UN countries",
                       "South America: all countries and territories"], ["Côte caraïbe", "Amazonie"]),
    "world": (["World: UN countries", "World: all countries, territories, and islands", "World: territories and other places"],
              ["Monde : pays de l'ONU", "Monde : tous les pays, territoires et îles"]),
    "physical-world": (["Tectonic plates", "Seas and coasts", "Rivers and lakes", "Mountains and landforms",
                        "Deserts, forests, and biomes"], ["Plaques tectoniques", "Plaques tectoniques"]),
    "globe-basics": (["Continents", "Oceans", "Lines on the globe"], ["Continents", "Lignes du globe"]),
    "sierra-leone": (["Sierra Leone: districts"], ["Sierra Leone : districts", "Sierra Leone : districts"]),
    "sierra-leone-physical": (["Sierra Leone: coast, rivers, and lakes", "Sierra Leone: land and mountains"],
                              ["Sierra Leone : côte, rivières et lacs", "Sierra Leone : relief et montagnes"]),
    "us": (["United States"], ["États-Unis", "États-Unis"]),
    "british-isles": (["British Isles"], ["Îles Britanniques", "Îles Britanniques"]),
    "france": (["France"], ["France", "France"]),
    "east-asia": (["Japan, Korea, and Taiwan: countries", "Japan, Korea, and Taiwan: regions"],
                  ["Japon, Corée et Taïwan : pays", "Japon, Corée et Taïwan : régions"]),
    "guianas": (["The Guianas"], ["Les Guyanes", "Les Guyanes"]),
}
# The title of each package's map menu (its short name), in English and French.
TITLES = {"europe": ("European countries", "Pays d'Europe"), "asia": ("Asian countries", "Pays d'Asie"), "africa": ("African countries", "Pays d'Afrique"), "oceania": ("Oceanian countries", "Pays d'Océanie"),
          "north-america": ("North American countries", "Pays d'Amérique du Nord"), "south-america": ("South American countries", "Pays d'Amérique du Sud"),
          "world": ("World countries", "Pays du monde"), "physical-world": ("Physical world", "Monde physique"), "globe-basics": ("Globe basics", "Bases du globe"), "sierra-leone": ("Sierra Leone", "Sierra Leone"), "us": ("United States", "États-Unis"),
          "british-isles": ("British Isles", "Îles Britanniques"), "france": ("France", "France"),
          "east-asia": ("Japan, Korea, and Taiwan", "Japon, Corée et Taïwan"), "guianas": ("The Guianas", "Les Guyanes"),
          "sierra-leone-physical": ("Physical Sierra Leone", "Sierra Leone physique")}
# The Europe maps: how many places each asks about, the box set by hand (if any), and the cut-out boxes it has.
EUROPE_MAPS = [(8, [-25, 53.5, 32.5, 71.5], ["svalbard"]), (6, [-11, 41.2, 10, 61], []), (8, None, []),
               (11, [-20.5, 34, 45, 47.5], ["azores"]), (8, None, []), (9, [19, 38, 59, 70.5], []),
               (50, [-24.8, 34, 59, 71.5], ["svalbard", "azores"]), (75, [-24.8, 34, 59, 71.5], ["svalbard", "azores"])]
# The Africa maps (windows on the World map): how many places each asks about (on the UN maps, a country's parts in
# Africa are one place, named with the country: "Spain (Canary Islands and Autonomous Cities)").
AFRICA_TOTALS = [8, 15, 9, 15, 10, 57, 66]
# The North America and South America maps: how many places each asks about, the box set by hand, the cut-out boxes,
# and places of other countries asked about on the UN maps (named with their country).
NA_MAPS = [(3, [-158, 14, -50, 70], [], []), (8, [-93.5, 6.5, -77, 18.6], [], ["San Andrés and Providencia"]),
           (5, [-85.5, 17, -65.1, 27.5], [], []),
           (10, [-70.5, 9.8, -59.2, 18.9], [], ["Guadeloupe", "Martinique", "Saba", "Sint Eustatius", "Bonaire"]),
           (26, [-158, 6, -10, 70], ["lesser_antilles"], ["Guadeloupe", "San Andrés and Providencia"]),
           (48, [-158, 6, -10, 70], ["lesser_antilles"], [])]
# The Oceania maps cross 180 deg (east of it written as 180 + degrees): places asked about, the box, the cut-out boxes,
# and places of other countries asked about on the UN maps.
OC_MAPS = [(7, [112, -44.5, 182.5, 3.5], [], []), (6, [128, -12.5, 211, 29], [], ["Ogasawara/Bonin Islands"]),
           (6, [165, -48.5, 236, 29], ["easter_island"], ["Hawaii", "Easter Island/Rapa Nui"]),
           (19, [112, -48.5, 236, 30], ["easter_island"], ["Hawaii", "Easter Island/Rapa Nui", "Ogasawara/Bonin Islands"]),
           (32, [112, -48.5, 236, 30], ["easter_island"], [])]
SA_MAPS = [(7, [-80, -4.5, -51, 13.5], [], ["French Guiana", "Bonaire"]), (4, [-86, -34.5, -34, 5.8], ["galapagos"], []),
           (4, [-81.5, -56.5, -52.5, -17], [], []), (15, [-86, -56.5, -34, 13.5], ["galapagos"], ["French Guiana"]),
           (21, [-86, -56.5, -34, 13.5], ["galapagos"], [])]
# The Asia maps: how many places each asks about, and the box set by hand ("view": west, south, east, north) if any.
ASIA_MAPS = [(9, [26, 30, 92, 62]), (5, None), (11, None), (8, None), (17, None), (50, [26, -13.5, 150, 62]),
             (72, [26, -13.5, 150, 62])]


def open_local(page, base):
    """The test page with the game as a website (RACHEL, Kiwix: saves in the browser), once the test page has
    settled: each of its controls reopens the game, so a click straight after could land in a page on its way out."""
    page.goto(base)
    page.select_option("#mode", "local")
    page.locator("body[data-game=open]").wait_for(state="attached")
    return page.frame_locator("#game")


GROUPED = ("europe", "asia", "africa", "oceania", "north-america", "south-america", "world")   # menus in groups (Countries of the world)


def open_game(game, card, mode):
    """Open a map's game (or "practice", Learn) from its card. On the menus in groups a game opens its Learn page until
    it has been played once; Learn's Play button then starts it."""
    learn = mode == "practice" and not card.locator('.modeBtn[data-mode="practice"]').count()
    card.locator('.modeBtn[data-mode="%s"]' % ("regions" if learn else mode)).first.click()
    game.locator("#prompt:not(:empty)").wait_for(state="attached")                 # (a small screen has Learn's line on the map)
    if not learn and mode != "practice" and game.locator("#playBtn").is_visible():
        game.locator("#playBtn").click()


def check(browser, package, shots):
    server = cli.make_preview_server(ROOT, 0, package=package)
    threading.Thread(target=server.serve_forever, daemon=True).start()
    base = "http://127.0.0.1:%d/" % server.server_address[1]
    english, french = PACKAGES[package]
    try:
        page = browser.new_page()
        game = open_local(page, base)
        game.locator(".mapCard").first.wait_for()
        assert [t.strip() for t in game.locator(".mapCard h3, .mapCard h4").all_inner_texts()] == english
        assert game.locator("#menu h2").inner_text() == TITLES[package][0]
        if package == "physical-world":
            check_globe(game, page, shots)
        if package == "globe-basics":
            check_globe_basics(game, page, shots)
        # The kit's Options panel: French, then the map names follow.
        game.locator(".eg-options-button").click()
        game.locator(".eg-card label[lang=fr]").click()
        game.locator(".eg-card .eg-primary").click()
        game.locator("#menu h2", has_text=TITLES[package][1]).wait_for()
        game.locator(".mapCard h3, .mapCard h4", has_text=french[1]).first.wait_for()
        if package in ("world", "physical-world", "globe-basics"):
            assert game.locator(".langNote").count() == 0               # the World maps are translated now (the place catalogue)
        if shots:
            page.screenshot(path=os.path.join(shots, package + "-menu.png"))
        if package not in ("physical-world", "globe-basics"):           # (their globe maps are played in check_globe...)
            open_game(game, game.locator(".mapCard").first, "regions")
            game.locator("#prompt:not(:empty)").wait_for()
            game.locator("#backBtn:has-text('Retour')").wait_for()            # in French
            if shots:
                page.screenshot(path=os.path.join(shots, package + "-game.png"))
            game.locator("#backBtn").click()
        if package == "africa":
            check_africa(game)
        if package == "asia":
            check_asia(game)
        if package == "europe":
            check_europe(game)
            check_twin_capitals(game)
        if package in ("north-america", "south-america", "oceania"):
            check_americas(game, {"north-america": NA_MAPS, "south-america": SA_MAPS, "oceania": OC_MAPS}[package])
        if package == "oceania":
            check_oceania(game)
        if package == "south-america":
            check_claimed(game)
        if package == "sierra-leone-physical":
            check_coast(game, page, shots)
        if package == "world":
            check_world_other(game, page, shots)
        if package == "east-asia":
            check_east_asia(game)
        if package == "guianas":
            check_guianas(game)
        if package in GROUPED:
            check_learn_pages(game, package)
        page.close()
    finally:
        server.shutdown()


# What of these overlaps on the screen: the flags on Learn's Flags page, or the circles (each shown once a map: the copies
# of a map that goes round the world are left out). Boxes under a World map cover what's beneath them. Returns the pairs.
OVERLAPS = """selector => {
  const all = [...document.querySelectorAll('#mapBox svg')].map(s => [...s.querySelectorAll(selector)].filter(e => !e.closest('[aria-hidden]') &&
    getComputedStyle(e).display !== 'none' && e.getClientRects().length));
  const out = [];
  all.forEach(list => {
    const seen = list.map(e => ({ name: (e.closest('[data-n], [data-c], [data-i]') || e).outerHTML.slice(0, 90), round: e.tagName === 'circle', r: e.getBoundingClientRect() }));
    seen.forEach((a, i) => seen.slice(i + 1).forEach(b => {
      const dx = Math.abs((a.r.left + a.r.right) - (b.r.left + b.r.right)) / 2, dy = Math.abs((a.r.top + a.r.bottom) - (b.r.top + b.r.bottom)) / 2;
      const w = (a.r.width + b.r.width) / 2, h = (a.r.height + b.r.height) / 2;
      if (a.round ? Math.hypot(dx, dy) < w - 2.5 : dx < w - 1 && dy < h - 1) out.push([a.name, b.name, dx, dy, w, h]);
    }));
  });
  return out;
}"""


def check_learn_pages(game, package):
    """Learn has a page for each game (Countries, Capitals, Flags), and a place's box says the same on all of them."""
    review = game.locator('.mapCard:has(.modeBtn[data-map="%s"])' % package.replace("-", "_"))
    name = {"world": "Brazil", "europe": "France", "asia": "India", "africa": "Kenya", "oceania": "Australia",
            "north-america": "Mexico", "south-america": "Brazil"}[package]
    review.locator('.modeBtn[data-mode="regions"]').click()                  # not played yet: its Learn page
    game.locator("#views:not(.hidden)").wait_for()
    boxes = []
    for mode in ("regions", "capitals", "flags"):
        game.locator('#views [data-learn="%s"]' % mode).click()
        assert game.locator('#views [aria-pressed="true"]').get_attribute("data-learn") == mode
        assert (game.locator("#mapBox .cap").count() > 0) == (mode == "capitals"), mode
        assert (game.locator("#mapBox .lflag").count() > 0) == (mode == "flags"), mode
        if mode == "flags":
            game.locator("#mapBox .lflag image[href]").first.wait_for(state="attached")
            flags = game.locator("#mapBox .lflag").evaluate_all("e => e.map(x => x.getBoundingClientRect().width)")
            assert all(w > 10 for w in flags), (package, sorted(flags)[:3])             # every flag shows...
            overlaps = game.locator("body").evaluate("(b, s) => (%s)(s)" % OVERLAPS, "#mapBox .lflag > image")
            assert not overlaps, (package, len(overlaps), overlaps[:3])                 # ...and none is on another
        if mode == "capitals":
            overlaps = game.locator("body").evaluate("(b, s) => (%s)(s)" % OVERLAPS, "#mapBox .cap > .ring")
            assert not overlaps, (package, len(overlaps), overlaps[:3])
        game.locator('#mapBox .region[data-name="%s"]:not(.inactive)' % name).first.dispatch_event("click")
        game.locator("#infoBack:not(.hidden)").wait_for()
        boxes.append([game.locator("#infoTitle").inner_text(), game.locator("#infoSub").inner_text(),
                      game.locator("#infoFlag").get_attribute("src"), game.locator("#infoText").inner_text()])
        assert all(boxes[-1][:3]), boxes[-1]                                 # its name, capital, and flag
        game.locator("#infoClose").click()
    assert boxes[0] == boxes[1] == boxes[2], boxes
    game.locator("#backBtn").click()
    game.locator("#menu .mapCard").first.wait_for()


# Plays a round with wrong answers first, until the hint shows, then the hinted place.
PLAY_BADLY = """async () => {
  const game = document.getElementById('game'), click = e => e.dispatchEvent(new MouseEvent('click', { bubbles: true }));
  for (let n = 0; n < 2000 && !game.classList.contains('hidden'); n++) {
    const hint = game.querySelector('.region.hint[data-i]'), open = [...game.querySelectorAll('.tile > .region[data-i]:not(.inactive):not(.done)')];
    click(hint || open[n % open.length]);
    await new Promise(r => setTimeout(r, 0));
  }
}"""


def check_groups(browser, errors, shots):
    """The menu in groups (Africa): Practice, Final review, Extra; what finishes the set. A game opens Learn until it has
    been played once, then the game, with a small Learn button beside it. Only the final review's Countries, at its
    goal, finishes the set. A save from before the groups (0.7.0) is read as it was."""
    server = cli.make_preview_server(ROOT, 0, package="africa")
    threading.Thread(target=server.serve_forever, daemon=True).start()
    base = "http://127.0.0.1:%d/" % server.server_address[1]
    try:
        context = browser.new_context(viewport={"width": 1200, "height": 900})
        page = context.new_page()
        testing.watch(page, errors)
        page.goto(base + "game/index.html")
        page.locator(".mapCard").first.wait_for()
        assert [t.strip() for t in page.locator(".groupTop h3").all_inner_texts()] == ["Practice", "Final review", "Extra"]
        assert [page.locator(".mapGroup").nth(i).locator(".mapCard").count() for i in range(3)] == [5, 1, 1]
        assert "To finish this set" in page.locator(".finish").inner_text()
        assert page.locator(".groupDone").inner_text() == "0 of 5 done"
        page.evaluate("window.finished = 0; document.addEventListener('edugame:complete', function () { window.finished++; })")
        btn = lambda map, mode: page.locator('.modeBtn[data-map="%s"][data-mode="%s"]' % (map, mode))
        learn = lambda map, mode: page.locator('.boxLearn[data-map="%s"][data-mode="learn-%s"]' % (map, mode))
        assert page.locator(".nextTag").count() == 1 and "Next" in btn("africa_north", "regions").inner_text()

        # the circles' numbers are keys: 2 opens the second map
        assert [t.strip() for t in page.locator(".modeBtn .eg-mark").all_inner_texts()] == [str(n) for n in range(1, 8)]
        page.keyboard.press("2")
        page.locator("#row1.learning").wait_for()
        assert page.locator("#mapBox .region[data-name='Ghana']:not(.inactive)").count() == 1, "2 opened another map"
        page.locator("#backBtn").click()

        # a poor Capitals round: played, so Capitals opens the game from now on, and Countries still opens Learn
        btn("africa_west", "capitals").click()
        assert page.locator('#views .cur').get_attribute("data-learn") == "capitals"
        page.keyboard.press("3")                                             # the keys: 1 to 3 the pages, P plays
        assert page.locator('#views .cur').get_attribute("data-learn") == "flags"
        page.keyboard.press("2")
        page.keyboard.press("p")
        page.locator("#row1:not(.learning)").wait_for()
        assert page.locator("#views").is_hidden()
        assert page.evaluate(PLAY_ROUND) > 0
        page.locator("#results:not(.hidden)").wait_for()
        page.locator("#menuBtn").click()
        assert page.evaluate("document.activeElement.getAttribute('data-map') + ':' + document.activeElement.getAttribute('data-mode')") == "africa_west:capitals"
        assert "Best:" in btn("africa_west", "capitals").inner_text()
        btn("africa_west", "capitals").click()
        assert page.locator("#row1.learning").count() == 0
        page.locator("#backBtn").click()
        learn("africa_west", "capitals").click()                             # the small Learn button
        assert page.locator("#row1.learning").count() == 1 and page.locator('#views .cur').get_attribute("data-learn") == "capitals"
        page.keyboard.press("Escape")
        assert learn("africa_west", "regions").count() == 0
        assert page.evaluate("window.finished") == 0, "an optional game finished the set"

        # a round below the goal: the confused monkey, and no badge
        btn("africa_southern", "regions").click()
        page.locator("#playBtn").click()
        page.evaluate(PLAY_BADLY)
        page.locator("#results:not(.hidden)").wait_for()
        assert page.locator("#resMonkey").get_attribute("data-face") == "lost" and page.locator("#resBadge").is_hidden()
        page.locator("#menuBtn").click()
        assert btn("africa_southern", "regions").locator(".eg-badge").count() == 0

        # a practice map, with every answer right: its goal is reached; the set isn't finished
        btn("africa_central", "regions").click()
        page.locator("#playBtn").click()
        page.evaluate(PLAY_RIGHT)
        page.locator("#results:not(.hidden)").wait_for()
        assert page.locator("#resMonkey").get_attribute("data-face") == "won" and page.locator("#resBadge").is_visible()
        page.locator("#menuBtn").click()
        assert page.locator('.gameBox.met .modeBtn[data-map="africa_central"]').count() == 1
        assert btn("africa_central", "regions").locator(".eg-badge").count() == 1      # the badge, in the number's place
        assert btn("africa_central", "regions").locator(".eg-mark").count() == 0
        assert page.locator(".groupDone").inner_text() == "1 of 5 done"
        assert page.evaluate("window.finished") == 0, "a practice map finished the set"

        # the final review
        btn("africa", "regions").click()
        page.locator("#playBtn").click()
        page.evaluate(PLAY_RIGHT)
        page.locator("#results:not(.hidden)").wait_for()
        page.locator("#menuBtn").click()
        page.locator(".finish.ok:has-text('Finished')").wait_for()
        assert page.evaluate("window.finished") == 1
        assert page.locator(".nextTag").count() == 0
        if shots:
            page.screenshot(path=os.path.join(shots, "africa-groups-done.png"), full_page=True)
        page.reload()                                                        # sent once: not again each time it opens
        page.locator(".finish.ok").wait_for()
        done = "((JSON.parse(localStorage['edugame:org.togetherings.singe'])._save || {}).f || {}).africa"
        assert page.evaluate(done) == 1
        # results that already reach it, never reported: reported when the game opens
        page.evaluate("localStorage.setItem('edugame:org.togetherings.singe', JSON.stringify({ _v: 1, africa: [85, 300, 1] }))")
        page.reload()
        page.locator(".finish.ok").wait_for()
        page.wait_for_function(done + " === 1")
        context.close()

        # a save made by 0.7.0: West Africa's goal reached, East Africa played below it, a Capitals result
        phone = browser.new_context(viewport={"width": 320, "height": 700}, is_mobile=True, has_touch=True)
        page = phone.new_page()
        testing.watch(page, errors)
        page.add_init_script("""localStorage.setItem('edugame:org.togetherings.singe', JSON.stringify({ _v: 1, africa_west: [93, 101, 2],
            africa_west_capitals: [41, 60, 1], _save: { p: { africa_east: 3 }, m: {} } }))""")
        page.goto(base + "game/index.html")
        page.locator(".mapCard").first.wait_for()
        assert "Goal reached" in btn("africa_west", "regions").inner_text() and "93%" in btn("africa_west", "regions").inner_text()
        assert "41%" in btn("africa_west", "capitals").inner_text()
        assert "Played 3 times" in btn("africa_east", "regions").inner_text() and learn("africa_east", "regions").count() == 1
        assert page.locator(".groupDone").inner_text() == "1 of 5 done"
        assert page.evaluate("document.documentElement.scrollWidth <= innerWidth"), "the menu is wider than a phone"
        if shots:
            page.screenshot(path=os.path.join(shots, "africa-groups-phone.png"), full_page=True)
        phone.close()
    finally:
        server.shutdown()


def check_world_other(game, page, shots):
    """World: territories and other places: the UN countries are grey; the territories, the parts shown on their own
    (Kashmir, Alaska), and the disputed places (Taiwan) are the game."""
    card = game.locator(".mapCard").nth(2)
    open_game(game, card, "regions")
    for name in ("France", "India", "Palestine"):
        el = game.locator('.region[data-name="%s"]' % name).first
        assert "inactive" in el.get_attribute("class"), name
    for name in ("Kashmir", "Alaska", "Taiwan", "Greenland", "Zanzibar"):
        el = game.locator('.region[data-name="%s"]' % name).first
        assert "inactive" not in el.get_attribute("class"), name
    total = int(game.locator("#total").inner_text())
    assert 90 < total < 140, total
    if shots:
        page.screenshot(path=os.path.join(shots, "world-other.png"))
    game.locator("#backBtn").click()
    game.locator("#menu .mapCard").first.wait_for()


def check_asia(game):
    """Each Asia map asks about the right number of places; the maps with a "view" show that box (Russia cut off);
    the "all" map asks about the parts and territories (Sakhalin and the Kuril Islands, Christmas Island, Kashmir) that the
    UN map leaves grey or puts in their countries."""
    for i, (total, view) in enumerate(ASIA_MAPS):
        open_game(game, game.locator("#menu .mapCard").nth(i), "regions")
        game.locator("#prompt:not(:empty)").wait_for()
        assert game.locator("#total").inner_text() == str(total), (i, game.locator("#total").inner_text())
        if view:
            box = [float(x) for x in game.locator("#mapBox svg").first.get_attribute("viewBox").split()]
            k = 20.0                                                     # the World map's units per degree
            assert abs(box[0] - (view[0] + 180) * k) < 1 and abs(box[2] - (view[2] - view[0]) * k) < 1, (i, box)
        for name in ("Sakhalin and the Kuril Islands", "Christmas Island", "Taiwan", "Kashmir", "Kurdistan Region"):
            el = game.locator('.region[data-name="%s"]' % name)
            if i == 6:
                assert el.count() == 1 and "inactive" not in el.get_attribute("class"), name
            elif name in ("Christmas Island", "Taiwan"):                 # (in UN scope the parts are in their countries)
                assert el.count() == 0 or "inactive" in el.get_attribute("class"), (i, name)
        game.locator("#backBtn").click()
        game.locator("#menu .mapCard").first.wait_for()


def check_europe(game):
    """Each Europe map asks about the right number of places and shows its box; the cut-out boxes (Svalbard, the
    Azores) hold copies of the places that are clickable like the real ones: Svalbard and the Azores on the "all"
    map, Norway and Portugal (whose islands they are) on the UN maps."""
    for i, (total, view, cuts) in enumerate(EUROPE_MAPS):
        open_game(game, game.locator("#menu .mapCard").nth(i), "regions")
        game.locator("#prompt:not(:empty)").wait_for()
        assert game.locator("#total").inner_text() == str(total), (i, game.locator("#total").inner_text())
        if view:
            box = [float(x) for x in game.locator("#mapBox svg").first.get_attribute("viewBox").split()]
            assert abs(box[0] - (view[0] + 180) * 20.0) < 1 and abs(box[2] - (view[2] - view[0]) * 20.0) < 1, (i, box)
        assert game.locator("#mapBox .cutout").count() == len(cuts), i
        for cut in cuts:
            assert game.locator("#mapBox clipPath#cut_%s" % cut).count() == 1, (i, cut)
            name = {"svalbard": "Svalbard", "azores": "Azores"}[cut] if i == 7 else {"svalbard": "Norway", "azores": "Portugal"}[cut]
            copies = game.locator('#mapBox .cutout .region[data-name="%s"]' % name)
            assert copies.count() == 1 and "inactive" not in copies.first.get_attribute("class"), (i, name)
            real = game.locator('#mapBox .tile > .region[data-name="%s"]' % name)
            assert real.first.get_attribute("data-i") == copies.first.get_attribute("data-i"), (i, name)
        if i == 7:                                                       # (in UN scope Svalbard is part of Norway)
            assert game.locator('#mapBox .region[data-name="Kosovo"]:not(.inactive)').count() == 1
        game.locator("#backBtn").click()
        game.locator("#menu .mapCard").first.wait_for()


def view_of(game):
    return [float(x) for x in game.locator("#mapBox svg").first.get_attribute("viewBox").split()]


def check_americas(game, maps):
    """Each North or South America map asks about the right number of places and shows its box and cut-out boxes;
    on the UN maps the parts of a country that is not on the map are asked about as one place, named with the country
    ("France (Guadeloupe and Martinique)"). The North America "all" map has the two halves of Saint Martin and Saba and Sint Eustatius apart, and
    the South America "all" map has Tierra del Fuego as one place, made of Argentina's and Chile's parts."""
    for i, (total, view, cuts, stand_ins) in enumerate(maps):
        open_game(game, game.locator("#menu .mapCard").nth(i), "practice")       # Practice: every name shows
        game.locator("#mapBox svg").first.wait_for()
        box = view_of(game)
        assert abs(box[0] - (view[0] + 180) * 20.0) < 1 and abs(box[2] - (view[2] - view[0]) * 20.0) < 1, (i, box)
        asked = game.locator("#mapBox .region:not(.inactive), #mapBox .mk").evaluate_all("e => new Set(e.map(x => x.dataset.i)).size")
        assert asked == total, (i, asked)
        assert game.locator("#mapBox .tile:not([transform]) .cutout").count() == len(cuts), i   # (not the copy past 180 deg)
        for name in stand_ins:
            el = game.locator('#mapBox .tile > .region[data-name="%s"]' % name)
            assert el.count() >= 1 and "inactive" not in el.first.get_attribute("class"), (i, name)   # (two on a map across 180 deg)
        if i == len(maps) - 1 and maps is NA_MAPS:
            for name in ("Saint Martin", "Sint Maarten", "Saba", "Sint Eustatius"):
                assert game.locator('#mapBox .tile > .region[data-name="%s"]:not(.inactive)' % name).count() == 1, name
        if i == len(maps) - 1 and maps is SA_MAPS:
            assert game.locator('#mapBox .tile > .region[data-name="Tierra del Fuego"]:not(.inactive)').count() == 1
            assert game.locator('#mapBox .region[data-name^="Tierra del Fuego ("]').count() == 0
        game.locator("#backBtn").click()
        game.locator("#menu .mapCard").first.wait_for()


def check_oceania(game):
    """The Oceania maps cross 180 deg, so the second copy of the world is drawn; each island group has an outline, and a
    click anywhere inside a place's outline counts (Kiribati, on Micronesia)."""
    open_game(game, game.locator("#menu .mapCard").nth(1), "regions")           # Micronesia
    game.locator("#prompt:not(:empty)").wait_for()
    assert game.locator("#mapBox svg > g.tile").count() == 2                          # (the copy past 180 deg)
    assert game.locator('#mapBox .chainhit[data-name="Kiribati"]').count() >= 1
    skip_to(game, "Kiribati")
    game.locator('#mapBox .chainhit[data-name="Kiribati"]').first.dispatch_event("click")
    game.locator("#found:has-text('1')").wait_for()
    game.locator("#backBtn").click()
    game.locator("#menu .mapCard").first.wait_for()


def skip_to(game, name, tries=80):
    """Skip prompts until the one asking for name comes up (a name in its own script after it, in brackets, is left out)."""
    for _ in range(tries):
        text = game.locator("#prompt").inner_text().strip()
        if text == name or text.startswith(name + " ("):
            return
        game.locator("#skipNext").click()
    raise AssertionError("%s was never asked for" % name)


def check_east_asia(game):
    """Japan, Korea, and Taiwan: two cards, Countries (practice) and Regions (the final review, which finishes the set).
    Countries: six, the South Kurils part of Russia. Regions: a region of Honshu clicked for Honshu is not a mistake, but
    Honshu's outline clicked for one of its regions is. Major cities: the four national capitals have a star."""
    cards = game.locator("#menu .mapCard")
    assert cards.count() == 2
    assert game.locator("#menu .mapGroup h3").all_inner_texts() == ["Entraînement", "Révision finale"]   # (in French by now)
    assert game.locator("#menu .cardFlag").count() == 2                                 # the set's flag on each card
    assert [t.strip() for t in cards.nth(1).locator(".optional .modeBtn b").all_inner_texts()] == ["Grandes villes"]
    assert cards.nth(1).locator(".need").count() == 1 and cards.nth(0).locator(".need").count() == 0   # only Regions finishes it
    open_game(game, cards.nth(0), "regions")                                        # Countries
    game.locator("#prompt:not(:empty)").wait_for()
    assert game.locator("#total").inner_text() == "6"
    assert game.locator('#mapBox .region[data-name="Northern Territories/South Kurils"]').count() == 0   # merged into Russia
    assert game.locator("#prompt .native").count() == 1                               # every country has its own name too
    game.locator("#backBtn").click()
    cards.first.wait_for()

    open_game(game, cards.nth(1), "regions")                                        # Regions
    game.locator("#prompt:not(:empty)").wait_for()
    assert game.locator("#total").inner_text() == "26"
    assert game.locator('#mapBox .chainhit[data-name="Honshu"]').count() >= 1
    skip_to(game, "Honshu")
    game.locator('#mapBox .region[data-name="Kantō"]').first.dispatch_event("click")
    text = game.locator("#feedback").inner_text()
    assert "Kantō" in text and "Honshu" in text, text
    assert game.locator("#found").inner_text() == "0"
    game.locator('#mapBox .chainhit[data-name="Honshu"]').first.dispatch_event("click")
    game.locator("#found:has-text('1')").wait_for()
    skip_to(game, "Kansai")
    game.locator('#mapBox .chainhit[data-name="Ryukyu Islands"]').first.dispatch_event("click")    # wrong
    assert game.locator("#found").inner_text() == "1"
    assert game.locator('#mapBox .region.wrong, #mapBox .chain.wrong').count() >= 1
    game.locator("#backBtn").click()
    cards.first.wait_for()

    open_game(game, cards.nth(1), "capitals")                                       # Major cities
    game.locator("#prompt:not(:empty)").wait_for()
    assert game.locator("#total").inner_text() == "25"
    assert game.locator("#mapBox .cap.national").count() == 4
    assert game.locator("#mapBox .cap.national .star").count() == 4
    game.locator("#backBtn").click()
    cards.first.wait_for()


def check_guianas(game):
    """The Guianas: one card with no group heading, its flag, Guianas (which finishes the set) and "More": Capitals,
    Flags, and Languages. Learn's Languages page writes each place's language on it; the game asks for a language."""
    card = game.locator("#menu .mapCard")
    assert card.count() == 1 and game.locator("#menu .mapGroup h3").count() == 0
    assert game.locator("#menu .optionalLabel").inner_text() == "Plus"
    assert game.locator(".finish").inner_text().strip().endswith("Atteins 80 % dans Guyanes.")
    assert [t.strip() for t in card.locator(".optional .modeBtn b").all_inner_texts()] == ["Capitales", "Drapeaux", "Langues"]
    assert card.locator('.modeBtn[data-mode="languages"] svg').count() == 1          # its speech bubble
    card.locator('.modeBtn[data-mode="languages"]').click()                         # not played yet: its Learn page
    game.locator('#views [data-learn="languages"][aria-pressed="true"]').wait_for()
    labels = game.locator("#mapBox .llang text").evaluate_all("ts => ts.map(t => t.textContent)")
    assert sorted(labels) == ["anglais", "espagnol", "français", "néerlandais", "portugais"], labels
    assert "Beaucoup d'autres langues" in game.locator("#prompt").inner_text()
    game.locator("#playBtn").click()
    game.locator("#prompt:not(:empty)").wait_for()
    assert game.locator("#total").inner_text() == "5"
    text = game.locator("#prompt").inner_text()
    assert any(lang in text for lang in ("espagnol", "anglais", "néerlandais", "français", "portugais")), text
    game.locator("#backBtn").click()
    card.first.wait_for()


def check_claimed(game):
    """A disputed place clicked for one of the countries that claim it is not a mistake: the Falklands for Argentina."""
    open_game(game, game.locator("#menu .mapCard").nth(4), "regions")           # South America "all"
    game.locator("#prompt:not(:empty)").wait_for()
    skip_to(game, "Argentine")                                                       # (the game is in French by now)
    game.locator('#mapBox .tile > .region[data-name="Falkland Islands"]').first.dispatch_event("click")
    text = game.locator("#feedback").inner_text()
    assert "revendiqué par deux pays" in text and "Argentine" in text, text
    assert game.locator("#found").inner_text() == "0"
    game.locator("#backBtn").click()
    game.locator("#menu .mapCard").first.wait_for()


def check_twin_capitals(game):
    """Capitals mode: Vatican City and Rome share one circle (Vatican City has none of its own), and it answers both."""
    open_game(game, game.locator("#menu .mapCard").nth(3), "capitals")           # Southern Europe
    game.locator("#prompt:not(:empty)").wait_for()
    italy = game.locator('#mapBox .tile > .region[data-name="Italy"]').first.get_attribute("data-i")
    total = int(game.locator("#total").inner_text())
    assert game.locator("#mapBox .tile > .cap").count() == total - 1          # (Vatican City has no circle of its own)
    for name in ("Cité du Vatican", "Rome"):                                         # (the game is in French by now)
        skip_to(game, name)
        found = int(game.locator("#found").inner_text())
        game.locator('#mapBox .cap[data-c="%s"] .hit' % italy).first.dispatch_event("click")
        game.locator("#found:has-text('%d')" % (found + 1)).wait_for()
    game.locator("#backBtn").click()
    game.locator("#menu .mapCard").first.wait_for()


def check_africa(game):
    """Each Africa map asks about the right number of places, and Somaliland is part of Somalia except on the last."""
    for i, total in enumerate(AFRICA_TOTALS):
        open_game(game, game.locator("#menu .mapCard").nth(i), "regions")
        game.locator("#prompt:not(:empty)").wait_for()
        assert game.locator("#total").inner_text() == str(total), (i, game.locator("#total").inner_text())
        somaliland = game.locator('.region[data-name="Somaliland"]')
        if i == 6:
            assert somaliland.count() == 1 and "inactive" not in somaliland.get_attribute("class")
        else:
            assert somaliland.count() == 0                                # merged into Somalia
        if i in (0, 5):                                                   # Spain's islands: one place, named with the country
            asked = set()
            for _ in range(total):
                asked.add(game.locator("#prompt").inner_text().strip())
                game.locator("#skipNext").click()
            assert len(asked) == total and [a for a in asked if "Espagne" in a] == ["Espagne (Îles Canaries et villes autonomes)"], asked
            assert not i or [a for a in asked if "France" in a] == ["France (La Réunion et Mayotte)"], asked
            canaries = game.locator('#mapBox .region[data-name="Canary Islands"]')
            assert canaries.count() == 1 and "inactive" not in canaries.get_attribute("class"), i
        north = i == 0 and game.locator('.region[data-name="Western Sahara"]').get_attribute("class")
        assert not north or "off" in north                               # grey on North Africa
        game.locator("#backBtn").click()
        game.locator("#menu .mapCard").first.wait_for()


# Plays a globe map's round with no mistakes: the places of a model are numbered in the order its pieces first
# name them (js/game.js, playMap), so the right place for each prompt can be worked out from its settings.
PLAY_GLOBE = """async ([mapId, modelId]) => {
  const s = window.GeoMapSettings.find(x => x.id === mapId), m = s.models.find(x => x.id === modelId).m;
  const order = [];
  Object.keys(m).forEach(p => { if (m[p] !== false && order.indexOf(m[p]) < 0) order.push(m[p]); });   // (false: not drawn)
  const game = document.getElementById('game');
  for (let n = 0; n < 60 && !game.classList.contains('hidden'); n++) {
    const want = document.getElementById('prompt').textContent, i = order.indexOf(want);
    const el = document.querySelector('#mapBox .region[data-i="' + i + '"]');
    if (!el) return 'no ' + want;
    el.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    await new Promise(r => setTimeout(r, 0));
  }
  return order.filter(x => x).length;
}"""


def check_globe_basics(game, page, shots):
    """Globe basics: Continents (Learn first, the Learn page, a round, then the slider on the menu), Oceans, and Lines on
    the globe's three boxes. The set is finished by seven continents (or either six), five oceans, and every box of Lines."""
    assert "five oceans" in game.locator(".finish").inner_text() and game.locator(".finish.ok").count() == 0
    cont = game.locator(".mapCard").nth(0)
    assert cont.locator(".gBtn").count() == 1 and cont.locator(".gslider").count() == 0     # not played: only Play
    cont.locator(".gBtn").click()                                                            # ... which opens Learn
    game.locator("#learn:not(.hidden)").wait_for()
    assert game.locator("#learnTitle").inner_text() == "Choose the continents"
    assert game.locator("#learnSliderBox .gnode").count() == 14
    assert game.locator("#learnPlay").inner_text() == "Play: seven continents"
    assert game.locator("#learnKey .keyItem").count() == 7
    assert game.locator("#learnInfoTitle").inner_text() == "Both paths meet"
    assert game.locator("#learnGlobe path.gp").count() > 0 and game.locator("#learnDrag").inner_text()
    game.locator("#learnSliderBox .gnode[data-model='10']").click()                          # + Arabia
    assert game.locator("#learnInfoTitle").inner_text() == "New: Arabia"
    assert game.locator("#learnKey .keyItem.sel").inner_text().strip() == "Arabia"
    assert game.locator("#learnKey .keyItem").count() == 10
    game.locator("#learnKey .keyItem", has_text="Africa").click()                            # a place's own information
    assert game.locator("#learnInfoTitle").inner_text() == "Africa"
    assert "Sahara" in game.locator("#learnInfoList").inner_text()
    game.locator("#learnMore summary").click()
    assert game.locator("#learnMoreList dt").count() == 4 and "Arctic" in game.locator("#learnMoreList").inner_text()
    if shots:
        page.screenshot(path=os.path.join(shots, "world-learn.png"))
    game.locator("#learnSliderBox .gnode[data-model='7']").click()
    game.locator("#learnPlay").click()                                                       # seven continents
    game.locator("#prompt:not(:empty)").wait_for()
    assert game.locator("#total").inner_text() == "7"
    frame = page.frames[1]
    assert frame.evaluate(PLAY_GLOBE, ["continents", "7"]) == 7
    game.locator("#results:not(.hidden)").wait_for()
    assert game.locator("#resAcc").inner_text() == "100%"
    assert "Seven continents" in game.locator("#resMap").inner_text()
    game.locator("#menuBtn").click()
    cont = game.locator(".mapCard").nth(0)
    assert cont.locator(".gBtn").count() == 2                                                # played: Learn and Play
    assert cont.locator(".gnode").count() == 14 and cont.locator(".gnode.cur").get_attribute("data-model") == "7"
    assert cont.locator(".gnode.ok").count() == 1 and cont.locator(".gnode.ok.cur").count() == 1   # its goal reached (ticked)
    assert "Played 1 time" in cont.locator(".gStatus").inner_text()
    assert game.locator("#menuDone").inner_text() == "1 of 5 done"                           # 100%: the Continents goal
    if shots:
        page.screenshot(path=os.path.join(shots, "world-menu-played.png"))
    cont.locator(".gnode[data-model='5o']").click()                                          # a circle plays that model
    game.locator("#prompt:not(:empty)").wait_for()
    assert game.locator("#total").inner_text() == "5"
    assert game.locator("#mapBox .region.off").count() > 0                                   # Antarctica: grey
    game.locator("#backBtn").click()
    game.locator("#menu .mapCard").first.wait_for()
    # Oceans: three oceans reach the board's goal, but only five finish the map
    oceans = game.locator(".mapCard").nth(1)
    oceans.locator(".gBtn").click()
    game.locator("#learnTitle:has-text('Choose the oceans')").wait_for()
    assert game.locator("#learnSliderBox .gnode").count() == 4
    assert game.locator("#learnKey .keyItem").count() == 5                                   # five oceans, at first
    game.locator("#learnSliderBox .gnode[data-model='3']").click()
    assert game.locator("#learnKey .keyItem").count() == 3
    game.locator("#learnPlay").click()
    game.locator("#prompt:not(:empty)").wait_for()
    assert game.locator("#total").inner_text() == "3"
    assert page.frames[1].evaluate(PLAY_GLOBE, ["oceans", "3"]) == 3
    game.locator("#results:not(.hidden)").wait_for()
    assert game.locator("#resAcc").inner_text() == "100%"
    game.locator("#menuBtn").click()
    # Lines on the globe: three boxes, each played to the end
    for box, model, total in [(0, "lines", 9), (1, "hemispheres", 4), (2, "latlong", 14)]:
        b = game.locator(".mapCard").nth(2).locator(".gBox").nth(box)
        b.locator(".modeBtn").click()                                                        # not played: opens Learn
        game.locator("#learnPlay").click()
        game.locator("#prompt:not(:empty)").wait_for()
        assert game.locator("#total").inner_text() == str(total), (model, game.locator("#total").inner_text())
        if model == "hemispheres":
            assert game.locator("#mapBox .region.quarter").count() == 4
        if model != "lines":
            assert game.locator("#mapBox .region.off.gline.gridline").count() >= 3          # the guides: dashed, not asked
            assert game.locator("#mapBox .region.gpoint").count() == 0                     # (the poles are the first box's)
        if shots:
            page.screenshot(path=os.path.join(shots, "globe-lines-%s.png" % model))
        assert page.frames[1].evaluate(PLAY_GLOBE, ["lines", model]) == total
        game.locator("#results:not(.hidden)").wait_for()
        game.locator("#menuBtn").click()
        game.locator("#menu .mapCard").first.wait_for()
    assert game.locator(".finish.ok").count() == 0                                           # not yet: three oceans only
    game.locator(".mapCard").nth(1).locator(".gnode[data-model='5']").click()                # five oceans
    game.locator("#prompt:not(:empty)").wait_for()
    assert page.frames[1].evaluate(PLAY_GLOBE, ["oceans", "5"]) == 5
    game.locator("#results:not(.hidden)").wait_for()
    game.locator("#menuBtn").click()
    game.locator(".finish.ok").wait_for()                                                     # the set is finished
    assert game.locator("#menuDone").inner_text() == "5 of 5 done"


def check_globe(game, page, shots):
    """Physical world's globe maps: Tectonic plates as boxes, each with its own board."""
    # Tectonic plates: two boxes, each with its own board
    plates = game.locator(".mapCard").nth(0)
    assert plates.locator(".gBox").count() == 2 and plates.locator(".gslider").count() == 0
    assert plates.locator(".gBox").nth(0).locator("b").inner_text() == "Major plates"
    plates.locator(".gBox").nth(1).locator(".modeBtn").click()                               # not played: opens Learn
    game.locator("#learnTitle:has-text('Choose the plates')").wait_for()
    assert game.locator("#learnSliderBox .gChoice").count() == 2
    assert game.locator("#learnSliderBox .gChoice.cur").get_attribute("data-model") == "all"
    assert game.locator("#learnKey .keyItem").count() == 17
    game.locator("#learnPlay").click()
    game.locator("#prompt:not(:empty)").wait_for()
    assert game.locator("#total").inner_text() == "17"
    if shots:
        page.screenshot(path=os.path.join(shots, "world-plates.png"))
    game.locator("#backBtn").click()
    game.locator("#menu .mapCard").first.wait_for()
    check_oceans_seas(game, page, shots)


def check_oceans_seas(game, page, shots):
    """The Seas map (boxes, each with its own goal, and a Learn button once played)."""
    seas = game.locator(".mapCard").nth(1)
    assert seas.locator(".gBox").count() == 8 and seas.locator(".gBoxLearn").count() == 0    # not played: no Learn buttons
    assert "Goal: 100%" in seas.locator(".gBox").nth(2).inner_text()                         # the Indian seas: 4 places
    seas.locator(".gBox").nth(2).locator(".modeBtn").click()                                 # not played: opens Learn
    game.locator("#learnTitle:has-text('Choose the seas')").wait_for()
    assert game.locator("#learnSliderBox .gChoice").count() == 8
    assert game.locator("#learnSliderBox .gChoice.cur").get_attribute("data-model") == "indian"
    assert game.locator("#learnKey .keyItem").count() == 4
    game.locator("#learnKey .keyItem", has_text="Red Sea").click()
    assert "Bab-el-Mandeb" in game.locator("#learnInfoList").inner_text()
    if shots:
        page.screenshot(path=os.path.join(shots, "world-seas-learn.png"))
    game.locator("#learnPlay").click()
    game.locator("#prompt:not(:empty)").wait_for()
    assert game.locator("#total").inner_text() == "4"
    assert game.locator("#mapBox .gcover:not(.glake)").count() == 1                          # the land over the water
    assert game.locator("#mapBox .gcover.glake").count() == 1                                # and the Caspian Sea, a lake
    assert game.locator("#mapBox .region.water.off.other").count() >= 1                      # the other seas (the Yellow Sea)
    assert page.frames[1].evaluate(PLAY_GLOBE, ["seas", "indian"]) == 4
    game.locator("#results:not(.hidden)").wait_for()
    game.locator("#menuBtn").click()
    seas = game.locator(".mapCard").nth(1)
    box = seas.locator(".gBox").nth(2)
    assert box.locator(".gBoxLearn").count() == 1 and "met" in box.locator(".modeBtn").get_attribute("class")
    assert seas.locator(".gBoxLearn").count() == 1                                           # only the box that was played
    assert game.locator("#menuDone").inner_text() == "1 of 23 done"
    if shots:
        page.screenshot(path=os.path.join(shots, "world-seas-menu.png"))
    box.locator(".gBoxLearn").click()                                                        # its Learn button
    game.locator("#learnTitle:has-text('Choose the seas')").wait_for()
    game.locator("#learnBack").click()
    game.locator("#menu .mapCard").first.wait_for()
    check_physical(game, page, shots)


# The physical maps (tools/physical.py): map card, box, the places it asks about, and what it draws.
PHYSICAL = [(1, 4, "seas", "straits", 12), (1, 5, "seas", "islands", 28), (1, 6, "seas", "peninsulas", 13),
            (2, 0, "rivers", "rivers", 27), (2, 3, "rivers", "all", 62), (3, 0, "mountains", "ranges", 25),
            (3, 3, "mountains", "rifts", 15), (4, 0, "biomes", "biomes", 14), (4, 3, "biomes", "all", 32)]


def check_physical(game, page, shots):
    """The physical maps: each box asks about the right number of places; places that are lines (rivers, trenches, the
    Equator) and points (capes, peaks, the poles) are drawn and can be clicked; the Lines on the globe map is played to
    the end."""
    frame = page.frames[1]
    for card, box, map_id, model, total in PHYSICAL:
        b = game.locator(".mapCard").nth(card).locator(".gBox").nth(box)
        b.locator(".modeBtn").click()                                                        # not played: opens Learn
        game.locator("#learnPlay").click()
        game.locator("#prompt:not(:empty)").wait_for()
        assert game.locator("#total").inner_text() == str(total), (map_id, model, game.locator("#total").inner_text())
        if map_id in ("rivers", "lines") or model == "rifts":
            assert game.locator("#mapBox .region.gline").count() > 0 and game.locator("#mapBox .region.ghit").count() > 0
        if model in ("straits", "peninsulas") or map_id == "lines":
            assert game.locator("#mapBox .region.gpoint").count() > 0
        if model == "biomes":
            assert game.locator("#mapBox .region.biome.bio-1").count() == 1                 # striped until found
            assert game.locator("#mapBox .region.desert").count() == 0                     # (another box's layer: not drawn)
        if model == "rivers":
            assert game.locator("#mapBox .region.lakeplace.off").count() > 0               # the lakes: drawn, not asked about
        if shots:
            page.screenshot(path=os.path.join(shots, "physical-%s-%s.png" % (map_id, model)))
        if map_id == "lines":
            assert frame.evaluate(PLAY_GLOBE, [map_id, model]) == total
            game.locator("#results:not(.hidden)").wait_for()
            assert game.locator("#resAcc").inner_text() == "100%"
            game.locator("#menuBtn").click()
        else:
            game.locator("#backBtn").click()
        game.locator("#menu .mapCard").first.wait_for()
    assert game.locator("#menuDone").inner_text() == "1 of 23 done"


def check_coast(game, page, shots):
    """Sierra Leone's coast, rivers, and lakes: estuaries and a bay, rivers, and lakes (water), shores, islands, and capes
    (circles); and its land and mountains: regions, ranges, and peaks (circles)."""
    cards = game.locator(".mapCard")
    assert cards.locator(".cardFlag").count() == 2                                           # Sierra Leone's flag on both
    assert cards.locator(".need").count() == 2                                               # both maps finish the set
    assert game.locator(".finish").inner_text().strip().endswith("sur chaque carte.")        # (in French by now)
    card = game.locator(".mapCard").nth(0)
    open_game(game, card, "practice")                                                        # Learn
    game.locator("#mapBox svg").wait_for()
    assert game.locator("#views").is_hidden()                                               # (one game: no page buttons)
    assert game.locator("#mapBox .region.water:not(.inactive)").count() == 18              # 4 estuaries, 10 rivers, 4 lakes
    assert game.locator("#mapBox .region.river:not(.inactive)").count() == 10
    assert game.locator("#mapBox .region.river[data-name='Meli River']").count() == 1     # the border rivers
    assert game.locator("#mapBox .region.river[data-name='Morro River']").count() == 1
    assert game.locator("#mapBox .region.lakeplace").count() == 4
    assert game.locator("#mapBox .region.river.off").count() >= 7                           # the tributaries: faint
    assert game.locator("#mapBox .mk").count() >= 5                                          # the capes and two lakes, at least
    assert game.locator("#mapBox .mk[data-name='Bumbuna reservoir']").count() == 1
    game.locator("#mapBox .mk[data-name='Cape Sierra Leone']").dispatch_event("click")
    game.locator("#infoBack:not(.hidden)").wait_for()
    assert game.locator("#infoTitle").inner_text() == "Cap Sierra Leone"                    # (in French by now)
    game.locator("#infoClose").click()
    if shots:
        page.screenshot(path=os.path.join(shots, "sierra-leone-coast.png"))
    game.locator("#playBtn").click()                                                         # Places
    game.locator("#prompt:not(:empty)").wait_for()
    assert game.locator("#total").inner_text() == "32"
    game.locator("#backBtn").click()
    game.locator("#menu .mapCard").first.wait_for()
    # the land and mountains map: 4 regions, 9 ranges, 3 peaks (circles)
    card = game.locator(".mapCard").nth(1)
    open_game(game, card, "practice")                                                        # Learn
    game.locator("#mapBox svg").wait_for()
    assert game.locator("#mapBox .mk").count() == 3
    for name, tone in [("Coastal swamps", "coast"), ("Interior plateau", "plateau"), ("Loma Mountains", "mountains"),
                       ("Kangari Hills", "hills")]:                                         # land colours until answered
        assert "tone-" + tone in game.locator("#mapBox .region[data-name='%s']" % name).get_attribute("class")
    fills = {game.locator("#mapBox .region[data-name='%s']" % n).evaluate("e => getComputedStyle(e).fill")
             for n in ("Coastal swamps", "Interior plains", "Interior plateau", "Loma Mountains")}
    assert len(fills) == 4
    game.locator("#mapBox .mk[data-name='Bintumani']").dispatch_event("click")
    game.locator("#infoBack:not(.hidden)").wait_for()
    assert "1 945 m" in game.locator("#infoText").inner_text() or "1,945 m" in game.locator("#infoText").inner_text()
    game.locator("#infoClose").click()
    if shots:
        page.screenshot(path=os.path.join(shots, "sierra-leone-land.png"))
    game.locator("#playBtn").click()                                                         # Places
    game.locator("#prompt:not(:empty)").wait_for()
    assert game.locator("#total").inner_text() == "16"
    game.locator("#backBtn").click()
    game.locator("#menu .mapCard").first.wait_for()


def check_drafts(context):
    """The draft languages (docs/LANGUAGES.md): each can be chosen, names the maps, and plays."""
    server = cli.make_preview_server(ROOT, 0, package="sierra-leone")
    threading.Thread(target=server.serve_forever, daemon=True).start()
    base = "http://127.0.0.1:%d/" % server.server_address[1]
    try:
        for code, first, back in [("es", "Sierra Leona: distritos", "Volver"), ("pt", "Serra Leoa: distritos", "Voltar"),
                                  ("pt-BR", "Serra Leoa: distritos", "Voltar"),
                                  ("sw", "Sierra Leone: wilaya", "Rudi"), ("id", "Sierra Leone: distrik", "Kembali")]:
            page = context.new_page()
            game = open_local(page, base)
            game.locator(".mapCard").first.wait_for()
            game.locator(".eg-options-button").click()
            game.locator(".eg-card label[lang=%s]" % code).click()
            game.locator(".eg-card .eg-primary").click()
            game.locator(".mapCard h4", has_text=first).wait_for()
            if code.startswith("pt"):       # pt-BR: only what Brazil writes differently ("Encontre"), the rest from pt
                # (the same map name in both: wait for the words that differ, as the page before was in pt)
                game.locator(".mapCard", has_text="Encontre os 18" if code == "pt-BR" else "Encontra os 18").first.wait_for()
            game.locator('.mapCard .modeBtn[data-mode="regions"]').first.click()          # (its Learn page, not played yet)
            game.locator("#backBtn:has-text('%s')" % back).wait_for()
            page.close()
    finally:
        server.shutdown()


def check_tries_and_label(browser, errors):
    """Wrong tries stay with their prompt through Skip and Back (and so does the hint), and a name label shown at
    the edge of a phone's screen stays on the screen."""
    server = cli.make_preview_server(ROOT, 0, package="sierra-leone")
    threading.Thread(target=server.serve_forever, daemon=True).start()
    base = "http://127.0.0.1:%d/" % server.server_address[1]
    try:
        phone = browser.new_context(viewport={"width": 390, "height": 844}, is_mobile=True, has_touch=True)
        page = phone.new_page()
        testing.watch(page, errors)
        game = open_local(page, base)
        game.locator('.mapCard .modeBtn[data-mode="regions"]').first.evaluate("b => b.click()")   # Sierra Leone, Districts:
        game.locator("#playBtn").evaluate("b => b.click()")                                     # its Learn page, then Play
        game.locator("#row1:not(.learning)").wait_for(state="attached")
        game.locator("#prompt:not(:empty)").wait_for(state="attached")
        frame = page.frames[1]
        asked = lambda: frame.locator("#prompt").inner_text()
        def click(name, x=None):
            # (dispatched: on a phone held upright a "turn your phone" note covers the map)
            frame.evaluate("""([n, x]) => { const e = [...document.querySelectorAll('#mapBox .region')]
                .find(p => p.getAttribute('data-name') === n); const r = e.getBoundingClientRect();
                e.dispatchEvent(new MouseEvent('click', { bubbles: true, clientX: x === null ? r.x + r.width / 2 : x,
                clientY: r.y + r.height / 2 })); }""", [name, x])
        names = frame.evaluate("[...document.querySelectorAll('#mapBox .region')].map(p => p.getAttribute('data-name'))")
        target = asked()
        other = [n for n in names if n != target][0]
        click(other)
        first = frame.locator("#feedback").inner_text()
        assert first, "no retry message"
        frame.evaluate("document.getElementById('skipNext').click()")
        assert asked() != target
        frame.evaluate("document.getElementById('skipPrev').click()")
        assert asked() == target and frame.locator("#feedback").inner_text() == first, "Back wiped the wrong try"
        click(other); click(other)                                                  # out of tries: the hint shows
        hint = frame.locator("#feedback").inner_text()
        frame.evaluate("document.getElementById('skipNext').click()")
        frame.evaluate("document.getElementById('skipPrev').click()")
        assert frame.locator("#feedback").inner_text() == hint
        assert frame.locator("#mapBox .region.hint[data-name='%s']" % target).count() > 0, "the hint went away"
        click(target)                                                               # answered (with the hint)
        click(target, 350)                                                          # tap it at the right edge
        frame.locator("#tip:not(.hidden)").wait_for()
        left, right, width = frame.evaluate("""() => { const r = document.getElementById('tip').getBoundingClientRect();
            return [r.left, r.right, document.documentElement.clientWidth]; }""")
        assert left >= 0 and right <= width, (left, right, width)
        phone.close()
    finally:
        server.shutdown()


def check_keyboard(browser, errors, shots):
    """The map has the keyboard: Tab and the arrows move a highlight, Enter answers, . and , skip and go back,
    + - Page Up Page Down Home zoom, ? lists the keys, Escape closes a panel and then goes back to the menu.
    The place pointed at gets an outline drawn on top of the map."""
    server = cli.make_preview_server(ROOT, 0, package="sierra-leone")
    threading.Thread(target=server.serve_forever, daemon=True).start()
    base = "http://127.0.0.1:%d/" % server.server_address[1]
    try:
        context = browser.new_context(viewport={"width": 1200, "height": 900})
        page = context.new_page()
        testing.watch(page, errors)
        game = open_local(page, base)
        open_game(game, game.locator(".mapCard").first, "regions")                 # Sierra Leone, Districts
        game.locator("#prompt:not(:empty)").wait_for()
        frame = page.frames[1]
        assert frame.evaluate("document.activeElement.id") == "mapBox"
        lit = lambda: frame.evaluate("[...new Set([...document.querySelectorAll('#mapBox .kbd')].map(e => e.getAttribute('data-name')))]")
        said = lambda: frame.evaluate("(document.querySelector('.eg-say[aria-live=polite]') || {}).textContent || ''")   # the kit's EduGame.say
        page.keyboard.press("Tab")
        first = lit()
        assert len(first) == 1, first
        # never the answer (said together with the prompt when Tab comes straight after the round starts)
        frame.wait_for_function("((document.querySelector('.eg-say[aria-live=polite]') || {}).textContent || '').endsWith(\"A place you haven't found yet\")")
        assert frame.locator(".eg-key-hint:has-text('Tab or Arrows')").is_visible()  # the kit's first-key hint
        assert frame.locator("#mapBox .ptr-band").count() >= 1                       # the outline on top
        page.keyboard.press("Tab")
        assert lit() != first
        page.keyboard.press("Shift+Tab")
        assert lit() == first
        page.keyboard.press("ArrowDown")
        assert lit() != first and len(lit()) == 1
        asked = frame.locator("#prompt").inner_text()
        page.keyboard.press(".")                                                    # skip
        assert frame.locator("#prompt").inner_text() != asked
        page.keyboard.press(",")                                                    # back
        assert frame.locator("#prompt").inner_text() == asked
        page.keyboard.press(";")                                                    # ; skips too (French keyboards)
        assert frame.locator("#prompt").inner_text() != asked
        page.keyboard.press("<")
        assert frame.locator("#prompt").inner_text() == asked
        # Answer: walk to the place asked for with Tab, then Enter.
        target = asked
        for _ in range(40):
            if lit() == [target]:
                break
            page.keyboard.press("Tab")
        page.keyboard.press("Enter")
        frame.locator("#found:has-text('1')").wait_for()
        page.wait_for_timeout(100)
        assert target in said(), said()                                            # found: now its name may be said
        for _ in range(20):                                                         # Tab passes over answered places
            page.keyboard.press("Tab")
            assert lit() != [target], "Tab went to a place already answered"
        full = frame.evaluate("document.querySelector('#mapBox svg').getAttribute('viewBox')")
        page.keyboard.press("PageUp")
        assert frame.evaluate("document.querySelector('#mapBox svg').getAttribute('viewBox')") != full
        page.keyboard.press("Home")
        assert frame.evaluate("document.querySelector('#mapBox svg').getAttribute('viewBox')") == full
        # ? and / open the kit's list of keys (/ also keeps Firefox's Quick Find away); in a game only the map's keys
        rows = testing.check_keys_list(page, where=frame)
        assert rows[0] == ("Tab, Shift+Tab", "Move to the next or previous place") and ("F", "Show the flag bigger (F again or Escape: close it)") not in rows, rows
        assert ("? /", "This panel") in rows and rows[-1] == ("Escape", "Close a panel, or go back to the menu"), rows
        if shots:
            frame.evaluate("EduGame.openKeys()")
            page.screenshot(path=os.path.join(shots, "keyboard-keys.png"))
            frame.evaluate("EduGame.closeKeys()")
        assert frame.locator(".eg-header .eg-keys-button + .eg-about-button + .eg-options-button").count() == 1   # ⌨ ⓘ ⚙
        assert not frame.locator("#game").get_attribute("class")
        page.keyboard.press("Escape")                                               # ...then back to the menu
        frame.locator("#menu:not(.hidden)").wait_for()
        # the keyboard is back on the button of the game just left; arrows move round the buttons; ? lists the keys
        focused = lambda: frame.evaluate("(document.activeElement.getAttribute('data-map') || '') + ':' + (document.activeElement.getAttribute('data-mode') || '')")
        here = focused()
        assert here.endswith(":regions"), here
        page.keyboard.press("ArrowDown")                                           # Districts' big button, then Capitals under it
        assert focused() == here.split(":")[0] + ":capitals", focused()
        page.keyboard.press("ArrowUp")                                             # (Sierra Leone is the set's only map)
        assert focused() == here, focused()
        page.keyboard.press("End")
        assert focused().endswith(":capitals"), focused()
        page.keyboard.press("Home")
        assert focused() == here, focused()
        rows = testing.check_keys_list(page, where=frame, keys=("?",))             # on the menu: its keys, then the map's
        assert rows[0] == ("On the menu", None) and ("On a map", None) in rows, rows
        assert focused() == here, focused()
        context.close()
    finally:
        server.shutdown()


# The site menu's cards (the kit's menu/menu.js makes them in #egMenuCards, in pages.menu.groups' order)
MENU_GLOBE, MENU_WORLD, MENU_PHYSICAL, MENU_COUNTRIES = ("#egMenuCards > .eg-menu-card:nth-child(%d)" % n for n in (1, 2, 3, 4))

def check_site(browser, shots):
    """The website, as GitHub Pages gets it: the kit's menu page and a page for each set of maps."""
    out = tempfile.mkdtemp()
    site = os.path.join(out, "site")
    subprocess.run([sys.executable, "-m", "edugame", "pages", ROOT, "-o", site, "--repo", "togetherings-org/singe"],
                   check=True)
    class Quiet(http.server.SimpleHTTPRequestHandler):
        def log_message(self, *args):
            pass
    handler = functools.partial(Quiet, directory=site)
    server = http.server.ThreadingHTTPServer(("127.0.0.1", 0), handler)
    threading.Thread(target=server.serve_forever, daemon=True).start()
    base = "http://127.0.0.1:%d/" % server.server_address[1]
    try:
        page = browser.new_page()
        page.goto(base + "en/")
        page.locator(".eg-menu-item").first.wait_for()
        names = [t.strip() for t in page.locator(".eg-menu-name").all_inner_texts()]
        assert names[0].startswith("Globe basics") and "Next" in names[0], names                # (the short names: no "Singe Maps:")
        assert names[1:] == ["European countries", "Asian countries", "African countries", "Oceanian countries", "North American countries",
                             "South American countries", "World countries",
                             "Physical world", "British Isles", "France", "Japan, Korea, and Taiwan", "Sierra Leone",
                             "United States", "The Guianas", "Sierra Leone"], names    # (the country maps by continent; then physical)
        # The kit's menu (menu/menu.js): five cards, from pages.menu.groups in edugame.json
        world_card, physical, countries = page.locator(MENU_WORLD), page.locator(MENU_PHYSICAL), page.locator(MENU_COUNTRIES)
        assert page.locator("#egMenuCards > .eg-menu-card").count() == 5
        globe = page.locator(MENU_GLOBE)                                                          # Globe and map skills, first
        assert globe.locator("h2").inner_text() == "Globe and map skills"
        assert [t.strip() for t in globe.locator(".eg-menu-name").all_inner_texts()][0].startswith("Globe basics")
        assert globe.locator(".eg-menu-mark").inner_text() == "1" and globe.locator("li.wide").count() == 1
        physical_countries = page.locator("#egMenuCards > .eg-menu-card").nth(4)               # Physical country maps
        assert physical_countries.locator("h2").inner_text() == "Physical country maps"
        assert [t.strip() for t in physical_countries.locator(".eg-menu-heading").all_inner_texts()] == ["Africa"]
        assert physical_countries.locator(".eg-menu-picture img").count() == 1 and physical_countries.locator(".eg-menu-done").count() == 0
        assert world_card.locator("h2").inner_text() == "Countries of the world"
        assert countries.locator("h2").inner_text() == "Country maps"
        assert physical.locator("h2").inner_text() == "Physical geography"
        assert world_card.locator(".eg-menu-done").inner_text() == "0 of 7 done"
        assert physical.locator(".eg-menu-done").inner_text() == "0 of 1 done"
        assert countries.locator(".eg-menu-done").count() == 0               # (no count of the country maps)
        assert [t.strip() for t in countries.locator(".eg-menu-heading").all_inner_texts()] == [
            "Europe", "Asia", "Africa", "North America", "South America"]
        assert countries.locator(".eg-menu-picture img").count() == 6       # a flag, not a number
        assert countries.locator(".eg-menu-mark").count() == 0
        wide = [t.split("\n")[0].strip() for t in countries.locator("li.wide .eg-menu-name").all_inner_texts()]
        assert wide == ["Japan, Korea, and Taiwan", "Sierra Leone", "United States", "The Guianas"], wide   # alone on its continent
        page.wait_for_function("[...document.querySelectorAll('%s .eg-menu-picture img')].every(i => i.naturalWidth > 0)" % MENU_COUNTRIES)
        assert [t.strip() for t in physical.locator(".eg-menu-name").all_inner_texts()] == ["Physical world"]
        assert physical.locator(".eg-menu-mark").inner_text() == "9"        # numbers run on from the first card
        world = world_card.locator("li.wide")                             # the World takes both columns
        assert world.count() == 1 and "World countries" in world.inner_text()
        assert page.locator(".eg-menu-get").is_visible()                 # "Use it in your school"
        assert "singe-standalone-" in page.locator(".eg-menu-get").inner_text()
        assert page.locator(".eg-menu-link").count() == 0                # no link to the menu on the menu
        if shots:
            page.screenshot(path=os.path.join(shots, "site-menu.png"), full_page=True)
        page.keyboard.press("ArrowDown")                                  # from nowhere: "Next"
        assert "next" in page.evaluate("document.activeElement.className")
        rows = testing.check_keys_list(page)                              # the kit's list of keys: ? and /
        assert ("1–9", "Open the set of maps with that number") in rows, rows
        assert any(r[1] == "The first or last set of maps" for r in rows), rows      # Singe Maps' words for the kit's rows
        assert "next" in page.evaluate("document.activeElement.className")   # the keyboard went back

        sierra_leone = countries.locator(".eg-menu-item", has_text="Sierra Leone")
        sierra_leone.click()                                              # Sierra Leone: Singe Maps' own map menu
        page.locator("#menu .mapCard").first.wait_for()
        assert page.locator(".eg-menu-link").inner_text().endswith("Sets of maps")
        page.locator('#menu .mapCard .modeBtn[data-mode="regions"]').first.click()   # Districts, which finishes the set:
        page.locator("#playBtn").click()                                  # its Learn page, then the game
        page.locator("#row1:not(.learning)").wait_for(state="attached")
        page.evaluate(PLAY_RIGHT)                                         # every answer right
        page.locator("#results:not(.hidden)").wait_for()
        page.wait_for_timeout(500)                                        # the save is written

        page.locator(".eg-menu-link").click()                             # back to the sets of maps
        countries.locator(".eg-menu-item.done").wait_for()
        assert world_card.locator(".eg-menu-done").inner_text() == "0 of 7 done"
        assert "done" in sierra_leone.get_attribute("class")
        assert "next" in page.locator(".eg-menu-item").first.get_attribute("class")      # (Globe basics: the first set for beginners)
        if shots:
            page.screenshot(path=os.path.join(shots, "site-menu-done.png"), full_page=True)

        page.goto(base + "fr/")                                           # the same save, in French
        countries.locator(".eg-menu-item.done").wait_for()
        assert countries.locator(".eg-menu-heading").first.inner_text() == "Europe"
        assert world_card.locator("h2").inner_text() == "Pays du monde"
        assert countries.locator("h2").inner_text() == "Cartes de pays"
        assert physical.locator("h2").inner_text() == "Géographie physique"
        page.close()
    finally:
        server.shutdown()
        shutil.rmtree(out, ignore_errors=True)


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--screenshots")
    args = parser.parse_args()
    if args.screenshots:
        os.makedirs(args.screenshots, exist_ok=True)
    errors = []
    with sync_playwright() as p:
        browser = p.chromium.launch()
        context = browser.new_context(viewport={"width": 1200, "height": 900})
        testing.watch(context, errors)      # page errors, console errors and warnings (not the test page's sandbox one)
        for package in PACKAGES:
            check(context, package, args.screenshots)
        check_drafts(context)
        check_tries_and_label(browser, errors)
        check_keyboard(browser, errors, args.screenshots)
        check_groups(browser, errors, args.screenshots)
        check_site(context, args.screenshots)
        browser.close()
    if errors:
        print("\n".join(errors))
        sys.exit("Browser errors (see above).")
    print("Singe Maps browser test passed.")


if __name__ == "__main__":
    main()
