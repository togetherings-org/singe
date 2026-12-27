"""
Play steps for Edugame Kit's real-Kolibri test (the "Real Kolibri" job in
.github/workflows/build.yml; on your own computer: edugame kolibri-test .).

The kit sets up a throwaway Kolibri, adds each package's zip (every package in edugame.json) to a channel of
its own and opens it in Learn as a learner. It checks the save reaches Kolibri, fits SCORM 1.2
and comes back next time; these steps play so there's something to save, in each package:

  1. first visit: the package's first map with mode buttons (not a globe map) in Capitals mode (its pass mark is 0, so every finished
     round counts), played to the end like a learner who doesn't know the answers: click a
     circle, and after the wrong tries the game allows, the one it highlights. Then the results
     page, and Kolibri must count the lesson as done (with no score). In the Countries of the world sets, whose menu is in
     groups, Capitals is optional: that round must NOT finish the lesson (it needs Edugame Kit 0.9.1 to be checked),
     and the sets whose first map finishes them (the World, and every country's set) play its main game with every answer
     right, which must; a set where more than one map is needed (Physical Sierra Leone) plays each of them;
  2. second visit: the menu shows that round's best result again.

Not part of the game (edugame.json's exclude has tests/*).
"""

# Plays a whole round in the page, without looking at the game's answers: clicks a capital that
# isn't found yet (going round them in turn) and, once the game highlights the answer, clicks
# that. Returns how many clicks it took.
PLAY_ROUND = """async () => {
  var game = document.getElementById('game'), next = 0;
  function click(el) { el.dispatchEvent(new MouseEvent('click', {bubbles: true, cancelable: true, view: window})); }
  for (var n = 0; n < 50000; n++) {
    await new Promise(function (r) { setTimeout(r, 0); });          // let the game answer, as between real clicks
    if (game.classList.contains('hidden')) return n;                // the results page: the round is over
    var hint = game.querySelector('[data-c].hint');
    if (hint) { click(hint); continue; }
    var open = game.querySelectorAll('[data-c]:not(.found)');
    if (!open.length) return n;
    click(open[next++ % open.length]);
  }
  return -1;
}"""

# Plays a round with every answer right (the map's own names, in English). The parts of a country that isn't on the map
# are one place, "Spain (Canary Islands and Autonomous Cities)": any of them named in the brackets answers it.
PLAY_RIGHT = """async () => {
  const game = document.getElementById('game'), shapes = [...game.querySelectorAll('[data-i][data-name]:not(.inactive)')];
  for (let n = 0; n < 500 && !game.classList.contains('hidden'); n++) {
    const asked = document.getElementById('prompt').textContent;
    const el = shapes.find(e => e.dataset.name === asked) || shapes.find(e => asked.indexOf(e.dataset.name + ' (') === 0) ||
      shapes.find(e => asked.indexOf(' (') > 0 && asked.indexOf(e.dataset.name) > asked.indexOf(' ('));
    el.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    await new Promise(r => setTimeout(r, 0));
  }
}"""

# The first map with mode buttons (a package of globe maps has none: see globe_only).
FIRST = "#menu .mapCard:has(.modes, .gameBox.main)"      # (.gameBox.main: a menu in groups)


# A package of globe maps only (Physical world, Globe basics): its last map's first box (Deserts, forests, and biomes:
# 14 biomes; Lines on the globe: nine places), played with the answers from its settings, so the round reaches its goal.
PLAY_GLOBE = """async () => {
  const boxes = document.querySelectorAll('#menu .mapCard .gBox .modeBtn'), id = boxes[boxes.length - 1].dataset.map;
  const s = window.GeoMapSettings.find(x => x.id === id), order = [];
  const m = s.models[0].m;
  Object.keys(m).forEach(p => { if (m[p] !== false && order.indexOf(m[p]) < 0) order.push(m[p]); });
  const game = document.getElementById('game');
  let n = 0;
  for (; n < 60 && !game.classList.contains('hidden'); n++) {
    const el = document.querySelector('#mapBox .region[data-i="' + order.indexOf(document.getElementById('prompt').textContent) + '"]');
    if (!el) return -1;
    el.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    await new Promise(r => setTimeout(r, 0));
  }
  return n;
}"""


def last_boxes(game):
    return game.frame.locator("#menu .mapCard").last.locator(".gBox")


def grouped(game):
    return game.frame.locator("#menu .mapGroup").count() > 0


def review_first(game):
    """The World set and the country maps' sets: their first map finishes them (or is one of the maps that do)."""
    return game.frame.locator(FIRST).first.locator(".need").count() > 0


# A map with Capitals (or Major cities), for the round of an optional game: in Japan, Korea, and Taiwan, the second.
CAPS = FIRST + ':has(.modeBtn[data-mode="capitals"])'



def globe_only(game):
    return not game.frame.locator(FIRST).count() and last_boxes(game).count() > 0


def first_visit(game):
    game.check(game.wait_for("!!document.querySelector('#menu .mapCard .modes, #menu .mapCard .gameBox.main, #menu .mapCard .gBox')", timeout=60),
               "the menu lists the maps")
    if globe_only(game):
        game.data["map"] = game.frame.locator("#menu .mapCard").last.locator("h3").inner_text()
        last_boxes(game).first.locator(".modeBtn").click()      # not played yet: opens Learn
        game.frame.locator("#learnPlay").click()
        game.check(game.wait_for("!document.getElementById('game').classList.contains('hidden')"),
                   "a round of %s started" % game.data["map"])
        clicks = game.js(PLAY_GLOBE)
        game.check(clicks > 0 and game.wait_for("!document.getElementById('results').classList.contains('hidden')"),
                   "played the round to the end (%s clicks)" % clicks)
        game.data["result"] = game.text("#resMap")
        game.shot("results")
        # (a set whose maps have a "finish", Globe basics, needs more than this round: every map's own goal)
        game.expect_complete = not game.js("() => (window.GeoMapSettings || []).some(s => s.finish)")
        game.page.wait_for_timeout(1000)
        return
    groups, review = grouped(game), review_first(game)
    if review:
        needed = game.frame.locator(FIRST + ":has(.need)")
        game.data["map"] = needed.first.locator("h3, h4").inner_text()
        for k in range(needed.count()):                     # every map that's needed to finish the set
            if k:
                game.frame.locator("#menuBtn").click()
                game.check(game.wait_for("!document.getElementById('menu').classList.contains('hidden')"), "back on the menu")
            needed.nth(k).locator('.modeBtn[data-mode="regions"]').first.click()
            game.frame.locator("#playBtn").click()          # not played yet: Learn first
            game.check(game.wait_for("!document.getElementById('game').classList.contains('hidden')"), "the final review started")
            game.shot("round")
            game.js(PLAY_RIGHT)
            game.check(game.wait_for("!document.getElementById('results').classList.contains('hidden')"), "played the final review to the end")
        game.data["result"] = game.text("#resMap")
        game.shot("results")
        game.expect_complete = True        # the goal reached on every map that's needed: the set is finished
        game.page.wait_for_timeout(1000)
        return
    game.data["map"] = game.frame.locator(CAPS).first.locator("h3, h4").inner_text()
    game.frame.locator(CAPS).first.locator('.modeBtn[data-mode="capitals"]').first.click()
    if groups:                                              # not played yet: Learn first
        game.frame.locator("#playBtn").click()
    game.check(game.wait_for("!document.getElementById('game').classList.contains('hidden') && "
                             "document.querySelectorAll('#game [data-c]').length > 0"),
               "a Capitals round of %s started" % game.data["map"])
    game.shot("round")
    clicks = game.js(PLAY_ROUND)
    game.check(clicks > 0 and game.wait_for("!document.getElementById('results').classList.contains('hidden')"),
               "played the round to the end (%s clicks)" % clicks)
    game.data["result"] = game.text("#resMap")
    game.shot("results")
    game.expect_complete = not groups  # a round that counts: Kolibri gets "passed" (not from an optional game, in a set with a final review)
    game.page.wait_for_timeout(1000)


def came_back(game):
    game.check(game.wait_for("!!document.querySelector('#menu .mapCard .modes, #menu .mapCard .gameBox.main, #menu .mapCard .gBox')", timeout=60),
               "the menu came back")
    if globe_only(game):
        btn = last_boxes(game).first.locator(".modeBtn")
        game.check("met" in (btn.get_attribute("class") or ""), "the menu shows the round's goal reached")
        return
    if review_first(game):
        game.check(game.frame.locator(FIRST).first.locator('.gameBox.met .modeBtn[data-mode="regions"]').count() == 1 and
                   game.frame.locator(".finish.ok").count() == 1, "the menu shows that the set is finished")
        return
    capitals = game.frame.locator(CAPS).first.locator('.modeBtn[data-mode="capitals"]').first
    text = capitals.inner_text()
    game.check(any(ch.isdigit() for ch in text) and "%" in text,
               "the menu shows the Capitals round's best result: %s" % " / ".join(text.split("\n")))
