#!/usr/bin/env python3
"""Write the English of the maps for translators: maps/<map>/lang/en.json and maps/places/lang/en.json.

    python3 tools/english_words.py           writes them; then run `edugame review .`
    python3 tools/english_words.py --check   exits with an error if they are out of date

The maps' English is in their settings.js and in maps/places/places.js: change it there, never in these files. The
game doesn't read them, and they aren't in its zips ("exclude" in edugame.json). They're here so `edugame review`
can put the English beside each translation in docs/translations/ (docs/LANGUAGES.md).

A place's name, note, and capital are in the catalogue (places), once for every map. A map lists them again only where
it says something else, in English or in a translation. Standard library only, and Node, to read the settings.
"""
import glob
import json
import os
import subprocess
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
NOTES = {
    'regions': 'A blank name or capital is the same as in English: fill it in only if your language writes it another way. A blank note '
               'shows in English in the game.',
    'models': 'On the menu, for one of the games on this map.',
    'credit': 'Where the map\'s data comes from. Names of organizations stay as they are.',
    'learn': 'On the Learn page of this map.',
}
FIELDS = ('name', 'capital', 'info', 'capital_info', 'language', 'a', 'b', 'c')


def settings_of(folder):
    """A map's settings (or the place catalogue), as Node reads them."""
    if folder == 'places':
        path, expr = os.path.join(ROOT, 'maps', 'places', 'places.js'), 'window.GeoPlaces'
    else:
        path, expr = os.path.join(ROOT, 'maps', folder, 'settings.js'), 'window.GeoMapSettings'
    js = 'global.window = {}; require(%s); console.log(JSON.stringify(%s));' % (json.dumps(path), expr)
    return json.loads(subprocess.check_output(['node', '-e', js]))


def translations(folder):
    """The map's language files, but English: {code: words}."""
    out = {}
    for path in sorted(glob.glob(os.path.join(ROOT, 'maps', folder, 'lang', '*.json'))):
        code = os.path.basename(path)[:-5]
        if code != 'en':
            with open(path, encoding='utf-8') as f:
                out[code] = json.load(f)
    return out


def place(name, r):
    """A place's English words, from its settings."""
    cap = r.get('capital') or {}
    out = {'name': r.get('name') or name, 'capital': cap.get('name'), 'info': r.get('info'),
           'capital_info': cap.get('info') or r.get('capital_info'), 'language': r.get('language')}
    out.update({k: r.get(k) for k in ('a', 'b', 'c')})
    return {k: v for k, v in out.items() if isinstance(v, str) and v}


def english(folder, catalogue):
    """One map's English, laid out like its lang/<code>.json."""
    if folder == 'places':
        return {'regions': {n: place(n, r) for n, r in catalogue.items()}}
    entries = settings_of(folder)
    s, out, others = entries[0], {}, translations(folder)
    for k in ('name', 'blurb', 'credit'):
        if s.get(k):
            out[k] = s[k]

    def used(*path):
        """Does a translation say this itself?"""
        for words in others.values():
            for p in path:
                words = words.get(p) if isinstance(words, dict) else None
            if words is not None:
                return True
        return False
    variants = {}
    for e in entries:
        for i, v in dict({e.get('id'): e} if e is not s else {}, **(e.get('variants') or {})).items():
            words = {k: v.get(k) or s.get(k) for k in ('name', 'blurb', 'credit')
                     if v.get(k) or (s.get(k) and used('variants', i, k))}
            if words:
                variants[i] = words
    for key, value in (('variants', variants),
                       ('insets', {k: v.get('title') for k, v in (s.get('insets') or {}).items()
                                   if isinstance(v, dict) and v.get('title')})):
        if value:
            out[key] = value
    regions = {}
    for e in entries:
        for group in ('regions', 'groups'):
            for n, r in (e.get(group) or {}).items():
                words = place(n, r)
                same = place(n, catalogue[n]) if n in catalogue else {}
                words = {k: v for k, v in words.items()
                         if (k not in same and (k != 'name' or n not in catalogue)) or used('regions', n, k)
                         or (same.get(k) != v and k != 'name')}
                if words:
                    regions.setdefault(n, {}).update(words)
    # A place whose words here come from the catalogue, but that a translation says another way on this map
    for words in others.values():
        for n, r in (words.get('regions') or {}).items():
            for k in r:
                if k in FIELDS and n in catalogue and k not in regions.get(n, {}):
                    text = place(n, catalogue[n]).get(k)
                    if text:
                        regions.setdefault(n, {})[k] = text
        for n in (words.get('part_groups') or {}):
            out.setdefault('part_groups', {})[n] = n
    if regions:
        out['regions'] = regions
    if s.get('learn'):
        learn = {k: v for k, v in s['learn'].items() if words_in(v)}
        if s['learn'].get('lanes'):
            learn.pop('lanes', None)
            learn['lane_names'] = [lane.get('text') for lane in s['learn']['lanes']]
        out['learn'] = {k: v for k, v in learn.items() if used('learn', k)}
    if s.get('models'):
        out['models'] = {m['id']: {k: m[k] for k in ('title', 'short', 'add', 'a', 'b', 'c') if isinstance(m.get(k), str)}
                         for m in s['models']}
    return {k: v for k, v in out.items() if v}


def words_in(v):
    return isinstance(v, str) or isinstance(v, list) and all(isinstance(x, (str, dict)) for x in v) or isinstance(v, dict)


def main():
    catalogue, stale = settings_of('places'), []
    for path in sorted(glob.glob(os.path.join(ROOT, 'maps', '*', 'lang'))):
        folder = os.path.basename(os.path.dirname(path))
        words = {'_about': 'Made by tools/english_words.py for translators: change the English in settings.js or places.js.',
                 '_notes': NOTES}
        words.update(english(folder, catalogue))
        text = json.dumps(words, ensure_ascii=False, indent=2) + '\n'
        file = os.path.join(path, 'en.json')
        old = open(file, encoding='utf-8').read() if os.path.exists(file) else None
        if old != text:
            stale.append(os.path.relpath(file, ROOT))
            if '--check' not in sys.argv:
                with open(file, 'w', encoding='utf-8') as f:
                    f.write(text)
    if '--check' in sys.argv and stale:
        sys.exit('Out of date: %s. Run python3 tools/english_words.py, then edugame review .' % ', '.join(stale))
    print('Wrote %d files.' % len(stale) if stale else 'Up to date.')


if __name__ == '__main__':
    main()
