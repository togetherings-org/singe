#!/usr/bin/env python3
"""
World map: first version of maps/world/settings.js
=================================================
Writes the hand-editable settings file of the world map, with a capital for every region that is a
sovereign state in someone's view. Run it ONCE to create the file (running it again overwrites your edits):

  python3 world_settings.py ../maps/world/shapes.js ne_10m_populated_places_simple.shp --out ../maps/world/settings.js

Capitals come from Natural Earth's populated places (public domain). Rules:
  - Only UN members, the two UN observers (Vatican City, Palestine) and the places other states recognise as
    sovereign (Taiwan, Kosovo, Western Sahara, Northern Cyprus) get a capital. Territories and parts do not.
  - When Natural Earth lists more than one capital for a country (South Africa, Benin, Bolivia, Netherlands...),
    the MOST POPULATED city is used, unless OVERRIDE names the capital (South Africa -> Pretoria, Netherlands ->
    Amsterdam...). Countries with more than one capital mention the others in their info (in maps/world/settings.js).
"""
import argparse, collections, json, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from map_generation import read_features
from world import UN_MEMBERS, UN_OBSERVERS, PARTLY_RECOGNISED

ALIAS = {'SDS': 'SSD'}                     # the countries file and the cities file spell South Sudan differently
MANUAL = {                                 # capitals missing from the cities file: code -> (name, lat, lon)
    'NRU': ('Yaren', -0.5477, 166.9209),
    'CYN': ('North Nicosia', 35.1856, 33.3823),
}
OVERRIDE = {                               # capitals chosen by hand where the "most populated" rule picks wrong: code -> (name, lat, lon)
    'NGA': ('Abuja', 9.0833, 7.5333),      # the cities file also marks Lagos (bigger), which hasn't been the capital since 1991
    # the most populated city was wrong, the capital moved, or the name is in another language (see maps/world/settings.js)
    'AND': ('Andorra la Vella', 42.5108, 1.5266),
    'BDI': ('Gitega', -3.4271, 29.9246),
    'BEN': ('Porto-Novo', 6.4969, 2.6289),
    'CIV': ('Yamoussoukro', 6.8276, -5.2893),
    'COL': ('Bogotá', 4.5984, -74.0853),
    'DNK': ('Copenhagen', 55.6805, 12.5615),
    'GNQ': ('Ciudad de la Paz', 1.5889, 10.8225),
    'KAZ': ('Astana', 51.1694, 71.4491),
    'LKA': ('Sri Jayawardenepura Kotte', 6.9108, 79.8878),
    'MMR': ('Naypyidaw', 19.7450, 96.1297),
    'NLD': ('Amsterdam', 52.3676, 4.9041),
    'PLW': ('Ngerulmud', 7.5006, 134.6242),
    'PSX': ('Ramallah', 31.9038, 35.2034),
    'SAH': ('Tifariti', 26.1581, -10.5669),
    'TZA': ('Dodoma', -6.1630, 35.7516),
    'USA': ('Washington, D.C.', 38.9015, -77.0114),
    'ZAF': ('Pretoria', -25.7461, 28.1881),
}


NO_CAPITAL = {'VAT'}                        # Vatican City is a region only: no capital circle in the Capitals mode
# Places that are not countries but get a capital because the game combines them in pairs (see COMBINE in world.py):
# region name -> (capital, lat, lon). They only exist in the 'all' scope.
CAPITAL_EXTRA = {
    'Saint Martin': ('Marigot', 18.0675, -63.0829),
    'Sint Maarten': ('Philipsburg', 18.0237, -63.0458),
    'Sint Eustatius': ('Oranjestad', 17.4838, -62.9840),
    'Saba': ('The Bottom', 17.6340, -63.2467),
}
INFO = {                                    # the note shown for the combined places (Practice mode: click the circle)
    'Saint Martin': 'The northern part of the island of Saint Martin, a French overseas collectivity. The island is shared with Sint Maarten (the Netherlands), so on this map the two are ONE region and ONE circle. In the games, click that circle to answer for either of them.',
    'Sint Maarten': 'The southern part of the island of Saint Martin, a country within the Kingdom of the Netherlands. The island is shared with Saint Martin (France), so on this map the two are ONE region and ONE circle. In the games, click that circle to answer for either of them.',
    'Sint Eustatius': 'A Dutch special municipality in the Caribbean, right next to Saba. The two islands are close together and are administered the same way by the Netherlands, so on this map they are ONE region and ONE circle. In the games, click that circle to answer for either of them.',
    'Saba': 'A Dutch special municipality in the Caribbean, right next to Sint Eustatius. The two islands are close together and are administered the same way by the Netherlands, so on this map they are ONE region and ONE circle. In the games, click that circle to answer for either of them.',
}
# places whose flag file is not named after their own ISO code (parts of countries that have a flag of their own)
FLAG_FILE = {'Bonaire': 'bq', 'Christmas Island': 'cx', 'Cocos (Keeling) Islands': 'cc', 'Tokelau': 'tk',
             'French Guiana': 'gf', 'Guadeloupe': 'gp', 'Martinique': 'mq', 'Réunion': 're', 'Mayotte': 'yt', 'Saint Helena': 'sh'}
# places left out of the Flags game: their only flag is their country's (France's, Norway's)
NO_FLAG = {'Saint Martin', 'Svalbard'}


def js(s):
    return "'" + s.replace('\\', '\\\\').replace("'", "\\'") + "'"


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('shapes')
    ap.add_argument('places')
    ap.add_argument('--out', required=True)
    ap.add_argument('--flags', help='folder with the flag files (<2-letter code>.svg): they are copied to maps/world/flags/ next to the maps')
    args = ap.parse_args()

    text = open(args.shapes, encoding='utf-8').read()
    shapes = json.loads(text[text.index('.push(') + 6:text.rindex(');')])
    cities = read_features(args.places)
    cands = collections.defaultdict(list)
    for f in cities:
        p = f['properties']
        fc = p['featurecla']
        if fc in ('Admin-0 capital', 'Admin-0 capital alt', 'Admin-0 region capital'):
            lon, lat = f['geometry']['coordinates']
            cands[p['adm0_a3']].append((fc, p['name'], int(float(p['pop_max'])), lat, lon))

    eligible = UN_MEMBERS | UN_OBSERVERS | PARTLY_RECOGNISED
    caps, report = {}, []                      # region name -> (capital, region it shares a circle with, moved position)
    for r in shapes['regions']:
        code = r['code']
        if r['name'] in CAPITAL_EXTRA:
            caps[r['name']] = (CAPITAL_EXTRA[r['name']], None, None)
            report.append('%-26s %-18s (added by hand: the game combines it with a neighbour)' % (r['name'], CAPITAL_EXTRA[r['name']][0]))
            continue
        if r.get('part_of') or code not in eligible or code in NO_CAPITAL:
            continue
        lst = cands.get(ALIAS.get(code, code), []) or cands.get(code, [])
        main_caps = [c for c in lst if c[0] != 'Admin-0 region capital']
        pool = main_caps or lst
        if code in OVERRIDE:
            cap = OVERRIDE[code]
            report.append('%-26s %-18s (chosen by hand)' % (r['name'], cap[0]))
        elif pool:
            best = max(pool, key=lambda c: c[2])
            cap = (best[1], round(best[3], 4), round(best[4], 4))
            if len(pool) > 1:
                report.append('%-26s %-18s (of: %s)' % (r['name'], best[1], ', '.join('%s %d' % (c[1], c[2]) for c in sorted(pool, key=lambda c: -c[2]))))
        elif code in MANUAL:
            cap = MANUAL[code]
            report.append('%-26s %-18s (added by hand: not in the cities file)' % (r['name'], cap[0]))
        else:
            print('  NO CAPITAL for', r['name'], code)
            continue
        caps[r['name']] = cap

    # flags: <iso2>.svg in the flags folder; a few places use another place's file
    flags, missing, used = {}, [], set()
    if args.flags:
        have = set(f[:-4] for f in os.listdir(args.flags) if f.endswith('.svg'))
        for r in shapes['regions']:
            if r.get('decor') or r['name'] in NO_FLAG:
                continue
            iso = FLAG_FILE.get(r['name'], (r.get('iso2') or '').lower())
            if iso and iso in have:
                flags[r['name']] = 'maps/world/flags/%s.svg' % iso
                used.add(iso)
            elif r['d'] or r['name'] in caps:
                missing.append(r)
    rows = [(r['name'], caps.get(r['name']), flags.get(r['name'], ''))
            for r in shapes['regions'] if r['name'] in caps or r['name'] in flags]

    out = ["""/* ==========================================================================
   MAP SETTINGS: World   (hand-edited - the map SHAPES are in maps/world/shapes.js)
   --------------------------------------------------------------------------
   See maps/sierra_leone/settings.js for an explanation of the settings every map has.
   Settings that are specific to this map:
     scope             'un'  the 193 UN member states, plus Vatican City and Palestine, are the regions of the
                             game. Everything else is drawn in grey and is not asked about, and parts of a
                             country (Alaska, French Guiana, Svalbard...) belong to that country.
                       'all' every country AND territory is a region of its own, and the far-away parts of a
                             country are separate regions too (Alaska, Hawaii, French Guiana, Kaliningrad...).
                       (a different scope is a different game, so its scores are saved separately)
     infinite_scroll   true: dragging the map sideways goes round the world without end. false: the map has edges.
                       (config.js has the default.)
     max_map_height   (optional) the map is never drawn taller than this many pixels. Not set here: the map is as big as
                       the window allows
     marker_px         a country smaller than this many screen pixels gets a circle, so it can be found and clicked
                       (it disappears as you zoom in and the shape gets bigger)
     insets            the fixed boxes under the map, which do not scroll or zoom: title of each box
   Region settings: only regions with a capital are listed. A capital is { name, lat, lon, info }.
   Capitals are Natural Earth populated places. Where a country has several capitals, the most populated
   city was used, except where it was wrong or the capital moved (South Africa -> Pretoria, not Johannesburg); a
   country's info names its other capitals. Change any of them here. Territories have no capital unless another state recognises them as sovereign.
   Capitals are real latitude/longitude. Anything left empty ('') is not shown.
   Combined places: Saint Martin + Sint Maarten and Sint Eustatius + Saba are ONE region and ONE circle on the
   map (they are next to each other), but each keeps its own entry here (capital, info, flag) and its own question
   in every game mode: either can be answered by clicking the shared circle. Their capitals are added by hand.
   Vatican City has no capital (it is only a region).
   ========================================================================== */
(window.GeoMapSettings = window.GeoMapSettings || []).push({
  id: 'world',
  name: 'World',
  blurb: 'Find the countries of the world',
  credit: 'Boundaries and capitals: Natural Earth (public domain, naturalearthdata.com). Borders follow Natural Earth\\'s de facto lines. Small countries are marked with circles, and the Caribbean and the Pacific Islands are shown enlarged in the boxes below the map.',
  orientation: 'horizontal',
  scope: 'all',
  infinite_scroll: true,
  marker_px: 16,
  zoom_levels: 5,
  insets: { caribbean: { title: 'Caribbean Islands' }, pacific: { title: 'Pacific Islands' } },
  pass_accuracy: { regions: 80, capitals: 0, flags: 0 },
  skip: true,
  modes: { practice: true, regions: true, capitals: true, flags: true },

  regions: {"""]
    for i, (name, cap, flag) in enumerate(rows):
        if cap:
            cn, lat, lon = cap
            cline = "      capital: { name: %s, lat: %s, lon: %s, info: '' },\n" % (js(cn), lat, lon)
        else:
            cline = ''
        out.append("    %s: {\n%s      info: %s,\n      flag: %s\n    }%s" % (
            js(name), cline, js(INFO.get(name, '')), js(flag), ',' if i < len(rows) - 1 else ''))
    out.append('  }\n});\n')
    open(args.out, 'w', encoding='utf-8').write('\n'.join(out))
    print('wrote %s with %d capitals and %d flags' % (args.out, len([r for r in rows if r[1]]), len(flags)))
    if args.flags:
        import shutil
        dest = os.path.join(os.path.dirname(os.path.abspath(args.out)), 'flags')   # maps/world/flags/, next to settings.js
        os.makedirs(dest, exist_ok=True)
        for iso in sorted(used):
            shutil.copy(os.path.join(args.flags, iso + '.svg'), os.path.join(dest, iso + '.svg'))
        print('\nNo flag file for (these are left out of the Flags game):')
        for r in missing:
            print('  %-42s %s' % (r['name'], 'part of ' + r['part_of'] if r.get('part_of') else r['kind']))
    print('\nCountries where more than one capital was possible (the most populated was used):')
    for line in report:
        print('  ' + line)


if __name__ == '__main__':
    main()
