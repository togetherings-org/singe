#!/usr/bin/env python3
"""Make the game's title font (fonts/singe-title.woff2): Lilita One, the font the name's letters were drawn from
(docs/PICTURES.md), cut to the letters the game's languages use, with a few accented letters added that it doesn't have
(the ō of Kantō, the ș of Bucharest's own name), and named "Singe Title" (its licence keeps the name "Lilita One" for
the original). It's used for headings, the big buttons, and the question.

    pip install fonttools brotli
    python3 tools/title_font.py LilitaOne-Regular.ttf

LilitaOne-Regular.ttf is Lilita One by Juan Montoreano (SIL Open Font License 1.1: fonts/OFL-title.txt), from
github.com/google/fonts, folder ofl/lilitaone. Run it again if a new language needs more letters: it says which letters
of the game's words the font doesn't have (other scripts, like Russian names, use the device's own fonts).
"""
import glob
import json
import os
import re
import sys

from fontTools import subset
from fontTools.pens.recordingPen import DecomposingRecordingPen
from fontTools.pens.ttGlyphPen import TTGlyphPen
from fontTools.pens.transformPen import TransformPen
from fontTools.ttLib import TTFont

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'fonts', 'singe-title.woff2')

# letter: (its base letter, the mark)
ADDED = {'ā': ('a', 'macron'), 'ē': ('e', 'macron'), 'ī': ('ı', 'macron'), 'ō': ('o', 'macron'), 'ū': ('u', 'macron'),
         'Ā': ('A', 'macron'), 'Ō': ('O', 'macron'), 'č': ('c', 'ˇ'), 'ă': ('a', 'ˇ'), 'ș': ('s', ','), 'ț': ('t', ',')}


def words():
    """Every letter of the game's words: lang/, the maps' lang/, and the maps' settings."""
    chars = set()

    def take(v):
        if isinstance(v, dict):
            for k, x in v.items():
                if not str(k).startswith('_'):
                    take(x)
        elif isinstance(v, list):
            for x in v:
                take(x)
        elif isinstance(v, str):
            chars.update(v)

    for f in glob.glob(os.path.join(ROOT, 'lang', '*.json')) + glob.glob(os.path.join(ROOT, 'maps', '*', 'lang', '*.json')):
        take(json.load(open(f, encoding='utf-8')))
    for f in glob.glob(os.path.join(ROOT, 'maps', '*', 'settings.js')) + [os.path.join(ROOT, 'maps', 'places', 'places.js')]:
        for text in re.findall(r"'((?:[^'\\]|\\.)*)'", open(f, encoding='utf-8').read()):
            chars.update(text)
    return chars


def add_letters(font):
    cmap, glyf, hmtx, glyphs = font.getBestCmap(), font['glyf'], font['hmtx'], font.getGlyphSet()

    def box(name):
        g = glyf[name]
        g.recalcBounds(glyf)
        return g.xMin, g.yMin, g.xMax, g.yMax

    def draw(name, pen, dx=0, dy=0):
        rec = DecomposingRecordingPen(glyphs)
        glyphs[name].draw(rec)
        rec.replay(TransformPen(pen, (1, 0, 0, 1, dx, dy)))

    # how high a mark sits over a small letter: where ê and ö have theirs
    top = box(cmap[ord('ö')])[3]
    new = {}
    for letter, (base, mark) in ADDED.items():
        if ord(letter) in cmap:
            continue
        b, pen = cmap[ord(base)], TTGlyphPen(None)
        x0, y0, x1, y1 = box(b)
        draw(b, pen)
        if mark == 'macron':
            w, h = min(300, (x1 - x0) * 0.62), 88
            y = max(top - h, y1 + 40)
            xa, xb = (x0 + x1 - w) / 2, (x0 + x1 + w) / 2
            pen.moveTo((round(xa), round(y)))
            for p in ((xa + 6, y + h), (xb - 6, y + h), (xb, y)):
                pen.lineTo((round(p[0]), round(p[1])))
            pen.closePath()
        else:
            m = cmap[ord(mark)]
            mx0, my0, mx1, my1 = box(m)
            dx = (x0 + x1) / 2 - (mx0 + mx1) / 2
            dy = -my1 - 25 if mark == ',' else max(top - my1, y1 + 25 - my0)
            draw(m, pen, round(dx), round(dy))
        new[letter] = (pen.glyph(), hmtx[b][0])
    order = font.getGlyphOrder()
    for letter, (glyph, width) in new.items():
        name = 'uni%04X' % ord(letter)
        order.append(name)
        glyf.glyphs[name] = glyph
        glyph.recalcBounds(glyf)
        hmtx.metrics[name] = (width, glyph.xMin)
        for table in font['cmap'].tables:
            if table.isUnicode():
                table.cmap[ord(letter)] = name
    font.setGlyphOrder(order)
    glyf.glyphOrder = order
    for table in font['cmap'].tables:
        if table.isUnicode() and 0x20 in table.cmap:
            table.cmap.setdefault(0xA0, table.cmap[0x20])       # a no-break space


def main():
    if len(sys.argv) != 2:
        sys.exit(__doc__)
    font = TTFont(sys.argv[1])
    add_letters(font)
    for record in font['name'].names:
        if record.nameID in (1, 3, 4, 6, 16):
            text = 'SingeTitle' if record.nameID == 6 else 'Singe Title'
            record.string = text.encode(record.getEncoding())
    want = {c for c in words() if ord(c) < 0x2E80} | {chr(c) for c in range(0x20, 0x180)} | set('–—’‘“”…·')
    have = {chr(c) for c in font.getBestCmap()}
    opts = subset.Options()
    opts.flavor = 'woff2'
    opts.layout_features = ['kern', 'liga', 'mark', 'mkmk', 'ccmp', 'locl']
    opts.name_IDs = [0, 1, 2, 4, 5, 6, 13, 14]            # (the copyright and licence lines stay in the font)
    opts.notdef_outline = True
    sub = subset.Subsetter(opts)
    sub.populate(text=''.join(want & have))
    sub.subset(font)
    font.flavor = 'woff2'
    font.save(OUT)
    print('%s: %.1f KB' % (os.path.relpath(OUT, ROOT), os.path.getsize(OUT) / 1024))
    lacks = sorted(c for c in words() - have if 0x20 < ord(c) < 0x2E80)
    print('Letters of the game it does not have: ' + (' '.join(lacks) or 'none'))


if __name__ == '__main__':
    main()
