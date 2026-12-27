"""
Makes the shapes of the physical World maps (the globe maps of the Physical world set):

    maps/seas/shapes.js        Seas and coasts: the Oceans map's water, plus straits, canals, islands, reefs,
                               peninsulas, and capes
    maps/rivers/shapes.js      Rivers and lakes
    maps/mountains/shapes.js   Mountains and landforms
    maps/biomes/shapes.js      Deserts, forests, and biomes
    maps/lines/shapes.js       Lines on the globe

    python3 tools/physical.py        (from the repository's top folder; needs shapely, pyshp, and pyproj)

Run tools/globe.py first: the land, the lakes, and the water of the seas come from maps/oceans/shapes.js. The other
sources are in data/ (each folder's README says where they come from and their licence): Natural Earth's physical
layers (data/natural_earth/), the RESOLVE biomes and ecoregions (data/resolve/, made by tools/resolve_extract.py),
Bird's PB2002 plate boundaries (data/pb2002/), NSIDC's sea ice edges (data/nsidc/), and the IHO's limits of the seas
(data/iho/). docs/PHYSICAL_WORLD.md says which places are on each map, and why.

The shapes file of a globe map can have, besides "pieces" (areas, as tools/globe.py writes them):
  "linepieces": { id: [flat line, ...] }     a place that is a line (a river, a trench, the Equator)
  "points":     { id: [lon, lat, radius] }   a place that is a point, drawn as a circle that size (in degrees)
  "cls":        { id: "class ..." }          the classes it is drawn with (lake, river, range, bio-3 ...)
  "over":       [id, ...]                    on a water map: pieces drawn over the land (islands, capes)
  "base":       "land"                       the land is drawn first, under the pieces (maps of land features)
  "background": [{"cls": ..., "lines": [...]}]   lines drawn under the pieces, never clicked (borders, plate edges)
  "order":      [id, ...]                    the order the pieces are drawn in (later ones on top)
"""
import io
import json
import math
import os
import re
import sys
import zipfile

import pyproj
import shapefile
from shapely.geometry import shape, Point, Polygon, MultiPolygon, LineString, MultiLineString, box
from shapely.geometry.polygon import orient
from shapely.ops import unary_union, linemerge, transform

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
DATA = os.path.join(ROOT, 'data')
sys.path.insert(0, HERE)
import globe as G          # noqa: E402  (iho_areas, js)


# ---- Reading the sources ----
def zipped_geojson(path, name=None):
    with zipfile.ZipFile(path) as z:
        n = name or [x for x in z.namelist() if x.endswith('json')][0]
        return json.loads(z.read(n))['features']


_ne = {}
def ne(layer):
    if layer not in _ne:
        _ne[layer] = zipped_geojson(os.path.join(DATA, 'natural_earth', layer + '.geojson.zip'))
    return _ne[layer]


def prop(f, k):
    p = f['properties']
    return p.get(k, p.get(k.upper(), p.get(k.lower())))


def shapes_file(path):
    s = open(os.path.join(ROOT, path), encoding='utf-8').read()
    return json.loads(s[s.index('{'):s.rindex('}') + 1])


def poly_from_flat(polys):
    out = []
    for p in polys:
        rings = [[(r[k], r[k + 1]) for k in range(0, len(r), 2)] for r in p]
        if len(rings[0]) >= 3:
            out.append(Polygon(rings[0], [h for h in rings[1:] if len(h) >= 3]).buffer(0))
    return unary_union(out)


OCEANS = shapes_file('maps/oceans/shapes.js')
LAND_RINGS = OCEANS['land']                       # the land as every globe map draws it
LAND = poly_from_flat(LAND_RINGS)
_land10 = None
def land10():
    """The land at Natural Earth's 1:10m scale (all the countries joined), for islands and peninsulas."""
    global _land10
    if _land10 is None:
        cs = zipped_geojson(os.path.join(DATA, 'natural_earth', 'ne_10m_admin_0_countries.geojson.zip'))
        _land10 = unary_union([shape(f['geometry']).buffer(0) for f in cs])
    return _land10


def region(name, cls=None):
    gs = [shape(f['geometry']).buffer(0) for f in ne('ne_10m_geography_regions_polys')
          if (prop(f, 'NAME') or '').strip().lower() == name.lower() and (cls is None or prop(f, 'FEATURECLA') == cls)]
    if not gs:
        raise SystemExit('no Natural Earth region named ' + name)
    return unary_union(gs)


def ne_point(name, layer):
    for f in ne(layer):
        if (prop(f, 'name') or '') == name:
            return shape(f['geometry'])
    raise SystemExit('no Natural Earth point named ' + name)


_eco = None
def eco(test):
    global _eco
    if _eco is None:
        _eco = [(f['properties'], shape(f['geometry']).buffer(0))
                for f in zipped_geojson(os.path.join(DATA, 'resolve', 'ecoregions.geojson.zip'))]
    gs = [g for p, g in _eco if test(p, g)]
    if not gs:
        raise SystemExit('no ecoregion found')
    return unary_union(gs)


def eco_names(*names):
    return eco(lambda p, g: p['name'] in names)


def inbox(g, bb):
    c = g.representative_point()
    return bb[0] <= c.x <= bb[2] and bb[1] <= c.y <= bb[3]


# ---- Writing ----
def flat(coords):
    v = []
    for x, y in coords:
        v += [round(x, 2), round(y, 2)]
    return v


def area_rings(g, tol=0.05, min_area=0.01, densify=1.0):
    """An area as the shapes file writes it: polygons of flat rings, clockwise, simplified."""
    import shapely
    g = g.buffer(0).simplify(tol, preserve_topology=True)
    if densify:
        g = shapely.segmentize(g, densify)
    out = []
    parts = [p for p in getattr(g, 'geoms', [g]) if p.geom_type == 'Polygon' and not p.is_empty]
    biggest = max((p.area for p in parts), default=0)
    for p in parts:
        if p.area < min_area and p.area < biggest:
            continue
        p = orient(p, -1.0)
        rings = [flat(list(p.exterior.coords)[:-1])] + [flat(list(h.coords)[:-1]) for h in p.interiors
                                                        if Polygon(h).area > min_area]
        # (a shape round a pole: its corners at the pole left out, as tools/globe.py does)
        rings = [[v for i in range(0, len(r), 2) if not (abs(r[i]) >= 179.99 and abs(r[i + 1]) >= 89.99)
                  for v in (r[i], r[i + 1])] for r in rings]
        out.append(rings)
    if not out:
        raise SystemExit('an empty area')
    return out


def line_list(g, tol=0.03, min_len=0.05):
    if g.geom_type == 'GeometryCollection':
        g = unary_union([x for x in g.geoms if 'Line' in x.geom_type])
    g = linemerge(g) if g.geom_type == 'MultiLineString' else g
    import shapely
    # (simplified, then with a point at least every degree: the globe draws each step as the shortest way round the
    # Earth, so a parallel, the Equator say, needs its points)
    g = shapely.segmentize(g.simplify(tol), 1.0)
    out = []
    for ln in getattr(g, 'geoms', [g]):
        if ln.length >= min_len:
            out.append(flat(ln.coords))
    if not out:
        raise SystemExit('an empty line')
    return out


def unwrap(g):
    """Lines that jump from 180 to -180 are cut there (each part drawn on its own)."""
    parts = []
    for ln in getattr(g, 'geoms', [g]):
        cur = []
        for x, y in ln.coords:
            if cur and abs(x - cur[-1][0]) > 180:
                if len(cur) > 1:
                    parts.append(cur)
                cur = []
            cur.append((x, y))
        if len(cur) > 1:
            parts.append(cur)
    return MultiLineString(parts)


def write(mid, title, sources, data):
    path = os.path.join(ROOT, 'maps', mid, 'shapes.js')
    head = ('/* Map SHAPES file for the %s map (a globe), generated by tools/physical.py - do not edit by hand.\n'
            '   %s\n'
            '   pieces: areas (polygons of flat rings of longitude, latitude); linepieces: lines; points: [lon, lat, radius];\n'
            '   tools/physical.py explains the other keys. js/globe.js draws them on a turning globe with d3-geo. */\n'
            % (title, sources))
    os.makedirs(os.path.dirname(path), exist_ok=True)
    with open(path, 'w', encoding='utf-8') as f:
        f.write(head)
        f.write('(window.GeoMapShapes = window.GeoMapShapes || []).push(' + G.js(data) + ');\n')
    print(path, os.path.getsize(path) // 1024, 'KB')


class Map:
    def __init__(self, mid):
        self.d = {'id': mid, 'globe': True, 'pieces': {}, 'linepieces': {}, 'points': {}, 'cls': {}, 'order': []}

    def area(self, pid, g, cls, **kw):
        self.d['pieces'][pid] = area_rings(g, **kw)
        self.d['cls'][pid] = cls
        self.d['order'].append(pid)

    def line(self, pid, g, cls, **kw):
        self.d['linepieces'][pid] = line_list(g, **kw)
        self.d['cls'][pid] = cls
        self.d['order'].append(pid)

    def point(self, pid, p, cls, r=1.0):
        self.d['points'][pid] = [round(p.x, 2), round(p.y, 2), r]
        self.d['cls'][pid] = cls
        self.d['order'].append(pid)


def borders_background(tol=0.08):
    lines = [shape(f['geometry']) for f in ne('ne_50m_admin_0_boundary_lines_land')]
    return {'cls': 'gcountry', 'lines': line_list(unary_union(lines), tol=tol, min_len=0.3)}


NE_RIVERS = None
def river(names, bb):
    global NE_RIVERS
    if NE_RIVERS is None:
        NE_RIVERS = ne('ne_10m_rivers_lake_centerlines')
    # Natural Earth draws the Paraguay River and the lower Paraná as one line named Paraná (its river number 36):
    # it is cut where they meet, at about 27.3 S.
    if names == ['Paraguay']:
        g = unary_union([shape(f['geometry']) for f in NE_RIVERS if prop(f, 'rivernum') == 36]).intersection(box(*bb))
        return g
    gs = [shape(f['geometry']) for f in NE_RIVERS if (prop(f, 'name') or '') in names and
          not (names[0] == 'Paraná' and prop(f, 'rivernum') == 36)]
    if names[0] == 'Paraná':
        gs.append(unary_union([shape(f['geometry']) for f in NE_RIVERS if prop(f, 'rivernum') == 36]).intersection(box(-61, -35, -44, -27.3)))
    g = unary_union(gs).intersection(box(*bb))
    if g.is_empty:
        raise SystemExit('no river ' + str(names))
    return g


def lake(names):
    gs = [shape(f['geometry']).buffer(0)
          for f in zipped_geojson(os.path.join(DATA, 'natural_earth', 'ne_10m_lakes.geojson.zip'))
          if (prop(f, 'name') or '') in names]
    if not gs:
        raise SystemExit('no lake ' + str(names))
    return unary_union(gs)


def circle_piece(lon, lat, r):
    return Point(lon, lat).buffer(r, 32)


# ======================================================================================================================
# Seas and coasts
# ======================================================================================================================
def seas_map():
    m = Map('seas')
    d = m.d
    d.update({'water': True, 'borders': OCEANS['borders'], 'land': LAND_RINGS, 'lakes': OCEANS['lakes'],
              'other': OCEANS['other'], 'over': []})
    for k, v in OCEANS['pieces'].items():              # the oceans and the seas, as on the Oceans map
        d['pieces'][k] = v
        d['order'].append(k)
    majors = poly_from_flat([p for k in ('SCS', 'PHI', 'COR', 'JPN', 'ECS') for p in OCEANS['pieces'][k]])
    iho = G.iho_areas(os.path.join(DATA, 'iho', 'Limits_of_oceans_and_seas.tab'))
    mar = {prop(f, 'name'): shape(f['geometry']).buffer(0) for f in ne('ne_10m_geography_marine_polys')}

    def iho_poly(n):
        return iho[n][0]

    def band(lon, lat, r):
        return Point(lon, lat).buffer(r, 24)
    # Straits: the water (the IHO's limits, else Natural Earth's; a band where both only have a line between two
    # seas), and a click circle drawn over the land.
    straits = [
        ('ST_BOS', unary_union([mar['Bosporus'], mar['Dardanelles']]), (27.9, 40.6)),
        ('ST_DAN', unary_union([iho_poly('The Sound'), mar['Øresund'], band(10.9, 55.4, 0.45), band(9.8, 55.3, 0.25)]), (11.0, 55.7)),
        ('ST_GIB', iho_poly('Strait of Gibraltar'), (-5.6, 35.95)),
        ('ST_HOR', band(56.45, 26.45, 0.5), (56.45, 26.45)),
        ('ST_BAB', mar['Bab el Mandeb'], (43.35, 12.6)),
        ('ST_MAL', unary_union([iho_poly('Malacca Strait'), iho_poly('Singapore Strait')]), (99.5, 4.0)),
        ('ST_DOV', band(1.45, 51.0, 0.4), (1.45, 51.0)),
        ('ST_BER', band(-168.9, 65.9, 0.8), (-168.9, 65.9)),
        ('ST_DRA', iho_poly('Drake Passage'), (-63.0, -58.5)),
        ('ST_MAG', mar['Estrecho de Magellanes'], (-71.5, -53.3)),
    ]
    for pid, g, (x, y) in straits:
        m.area(pid, g, 'water strait', tol=0.01, min_area=0.0005)
        m.point(pid + '_C', Point(x, y), 'water ring', 1.3)
        d['over'].append(pid + '_C')
    canals_src = {prop(f, 'name'): shape(f['geometry']) for f in ne('ne_10m_rivers_lake_centerlines')
                  if prop(f, 'name') in ('Suez Canal', 'Panama Canal')}
    for pid, n, (x, y) in [('CA_SUE', 'Suez Canal', (32.35, 30.5)), ('CA_PAN', 'Panama Canal', (-79.7, 9.1))]:
        m.line(pid, canals_src[n], 'water canal', tol=0.005, min_len=0.0)
        m.point(pid + '_C', Point(x, y), 'water ring', 1.3)
        d['over'] += [pid, pid + '_C']
    # Reefs: the water around Natural Earth's reefs, and the Coral Triangle: the water inside its usual outline that
    # isn't one of the major seas (the Celebes, Sulu, Banda, and Molucca Seas, and the seas around New Guinea).
    reefs_all = unary_union([shape(f['geometry']) for f in ne('ne_10m_reefs')])

    def reef(bb, buf=0.3):
        return reefs_all.intersection(box(*bb)).buffer(buf).difference(land10())
    triangle = Polygon([(116, 7), (119, 20), (127, 20), (127.5, 5), (135, 1), (148, -2), (157, -5), (163, -9),
                        (161, -12), (150, -11.5), (141, -9.5), (128, -10.5), (120, -10.5), (113, -7.5), (117, 0)])
    reefs = [('RF_GBR', reef((142, -24.6, 154, -9.5))), ('RF_MES', reef((-89.5, 15.5, -86.5, 21.8))),
             ('RF_NCL', reef((163, -23.2, 168.6, -18.5))), ('RF_RED', reef((32, 12.5, 44, 30), 0.25)),
             ('RF_MDV', reef((72.4, -1, 74, 7.3), 0.35)),
             ('RF_CTR', triangle.difference(majors).difference(land10()))]
    for pid, g in reefs:
        m.area(pid, g, 'water reef', tol=0.03, min_area=0.002)
    # Islands (the land parts inside Natural Earth's label outlines)
    land_parts = list(getattr(land10(), 'geoms', [land10()]))
    from shapely.prepared import prep

    def island(label):
        reg = region(label)
        rb, bb = prep(reg.buffer(0.2)), reg.bounds
        parts = [g for g in land_parts if g.bounds[0] < bb[2] + 1 and g.bounds[2] > bb[0] - 1 and g.bounds[1] < bb[3] + 1
                 and g.bounds[3] > bb[1] - 1 and rb.contains(g.representative_point())]
        return unary_union(parts)
    islands = [('IS_SUM', 'SUMATRA'), ('IS_HON', 'HONSHÜ'), ('IS_JAV', 'JAVA'), ('IS_MAD', 'MADAGASCAR'), ('IS_BOR', 'BORNEO'),
               ('IS_GBR', 'GREAT BRITAIN'), ('IS_NGU', 'NEW GUINEA'), ('IS_LUZ', 'LUZON'), ('IS_SUL', 'SULAWESI'),
               ('IS_MIN', 'MINDANAO'), ('IS_HIS', 'HISPANIOLA'), ('IS_SRI', 'SRI LANKA'), ('IS_CUB', 'CUBA'), ('IS_TWN', 'TAIWAN'),
               ('IS_IRL', 'IRELAND'), ('IS_KYU', 'KYÜSHÜ'), ('IS_NZN', 'NORTH ISLAND'), ('IS_HOK', 'HOKKAIDÖ'),
               ('IS_HAI', 'HAINAN'), ('IS_NZS', 'SOUTH ISLAND'), ('IS_SIC', 'Sicilia'), ('IS_GRL', 'GREENLAND')]
    for pid, label in islands:
        m.area(pid, island(label).buffer(0.02), 'island', tol=0.03, min_area=0.05)
        d['over'].append(pid)
    # Peninsulas (Natural Earth's outlines on the land; the Labrador Peninsula by hand: Natural Earth's only covers
    # the coast)
    pens = [('PE_ARA', region('ARABIAN PENINSULA')), ('PE_IND', region('INDIA', 'Pen/cape')),
            ('PE_ICH', region('INDOCHINA PENINSULA')), ('PE_SCA', region('SCANDINAVIA')),
            ('PE_IBE', region('PENÍNSULA IBÉRICA')),
            ('PE_LAB', Polygon([(-80, 51), (-75, 50.0), (-70, 48.3), (-66, 49.2), (-59, 50.4), (-55, 51.5), (-54, 61),
                                (-65, 61), (-72, 63), (-79, 62.8), (-80, 58)])),
            ('PE_KAM', region('KAMCHATKA PENINSULA')), ('PE_ANT', region('Antarctic Peninsula'))]
    for pid, g in pens:
        m.area(pid, g.intersection(LAND), 'peninsula', tol=0.05, min_area=0.05)
        d['over'].append(pid)
    capes = [('CP_HOR', ne_point('Cabo de Hornos', 'ne_10m_geography_regions_points')),
             ('CP_GHO', ne_point('Cape of Good Hope', 'ne_10m_geography_regions_points')),
             ('CP_AGU', ne_point('Cape Agulhas', 'ne_10m_geography_regions_points')),
             ('CP_NOR', Point(25.78, 71.17)), ('CP_YOR', ne_point('Cape York', 'ne_10m_geography_regions_points'))]
    for pid, p in capes:
        m.point(pid, p, 'cape', 0.9)
        d['over'].append(pid)
    # Draw order: the water (oceans, seas, reefs, straits), then (over the land) the peninsulas, islands, canals, and
    # circles.
    order = d['order']
    first = [k for k in order if k not in d['over']]
    over = [k for k in order if k.startswith('PE_')] + [k for k in order if k.startswith('IS_')] + \
           [k for k in order if k.startswith('CA_') and not k.endswith('_C')] + [k for k in order if k.endswith('_C')] + \
           [k for k in order if k.startswith('CP_')]
    d['order'] = first + over
    write('seas', 'Seas and coasts',
          'Sources: the water and the land as maps/oceans/shapes.js (IHO 1953 limits, digitized by R. Sieger, PANGAEA, CC BY 3.0;\n'
          '   Natural Earth); the straits, canals, reefs, islands, peninsulas, and capes: Natural Earth 5.1.2 (public domain)\n'
          '   and the IHO\'s limits.', d)


# ======================================================================================================================
# Rivers and lakes
# ======================================================================================================================
RIVERS = [
    ('RV_AMA', ['Amazonas', 'Ucayali'], (-80, -16, -48, 3)),
    ('RV_YAN', ['Yangtze', 'Chang Jiang', 'Jinsha', 'Tongtian', 'Tuotuo'], (88, 23, 123, 36)),
    ('RV_CON', ['Congo', 'Lualaba'], (11, -13, 30, 6)),
    ('RV_GAN', ['Ganges', 'Brahmaputra', 'Yarlung', 'Dihang'], (77, 21, 96, 32)),
    ('RV_MIS', ['Mississippi', 'Missouri', 'Madison'], (-115, 28, -88, 50)),
    ('RV_PAR', ['Paraná', 'Paranaíba', 'Grande'], (-61, -35, -44, -15)),
    ('RV_YEN', ['Yenisey', 'Verkhniy Yenisey', 'Angara', 'Selenga', 'Ideriyn'], (90, 46, 106, 74)),
    ('RV_ORI', ['Orinoco'], (-72, 2, -60, 10)),
    ('RV_OBI', ['Ob', 'Irtysh', 'Ertis', 'Ertix'], (60, 46, 90, 68)),
    ('RV_MEK', ['Mekong', 'Lancang'], (93, 8, 108, 34)),
    ('RV_MAC', ['Mackenzie', 'Slave', 'Peace', 'Finlay'], (-130, 54, -110, 70)),
    ('RV_STL', ['St. Lawrence', 'Niagara', 'St. Clair'], (-84, 41, -64, 50)),
    ('RV_NIG', ['Niger'], (-12, 4, 10, 18)),
    ('RV_VOL', ['Volga'], (32, 45, 52, 59)),
    ('RV_PEA', ['Xi', 'Hongshui', 'Nanpan'], (102, 21, 114, 26)),
    ('RV_DAN', ['Danube', 'Donau'], (8, 42, 30, 50)),
    ('RV_IND', ['Indus', 'Shiquan'], (66, 23, 82, 36)),
    ('RV_NIL', ['Nile', 'El Bahr el Abyad', 'Bahr el Jebel', 'Albert Nile', 'Victoria Nile', 'Kagera'], (28, -4, 34, 32)),
    ('RV_YEL', ['Huang'], (95, 32, 120, 42)),
    ('RV_ZAM', ['Zambezi'], (21, -19, 37, -11)),
    ('RV_TIG', ['Euphrates', 'Al Furat', 'Firat', 'Tigris', 'Dicle', 'Shatt al Arab'], (37, 29, 49, 40)),
    ('RV_RHI', ['Rhine', 'Rhein', 'Rhin'], (4, 46.5, 10, 52.5)),
    ('RV_COL', ['Colorado'], (-116, 31, -105, 41.5)),
    ('RV_MUR', ['Murray', 'Darling', 'Culgoa', 'Balonne', 'Condamine'], (138, -36.5, 152, -26)),
    ('RV_OKA', ['Okavango', 'Cubango'], (15, -21, 24, -12)),
    ('RV_PGY', ['Paraguay'], (-61, -27.3, -54, -14)),
    ('RV_VLT', ['Volta', 'Black Volta', 'White Volta'], (-5, 5, 1.5, 13)),
]


def rivers_map():
    m = Map('rivers')
    d = m.d
    d.update({'base': 'land', 'land': LAND_RINGS, 'background': [borders_background()]})
    # Deltas and wetlands first (under the rivers and lakes)
    zam = eco_names('Zambezian flooded grasslands')
    wet = [('DW_GAN', region('Ganges Delta')), ('DW_NIL', region('Nile Delta')), ('DW_MEK', region('Mekong Delta')),
           ('DW_MIS', region('Mississippi Delta')), ('DW_NIG', region('Niger Delta')), ('DW_AMA', region('Amazon Delta')),
           ('DW_OKA', zam.intersection(box(21.6, -20.6, 24.2, -18.2))),
           ('WL_PAN', region('PANTANAL')), ('WL_SUN', region('Sundarbans')), ('WL_SUD', region('SUDD')),
           ('WL_EVE', eco_names('Everglades flooded grasslands')), ('WL_MES', eco_names('Tigris-Euphrates alluvial salt marsh'))]
    for pid, g in wet:
        m.area(pid, g.intersection(land10()), 'wetland', tol=0.03, min_area=0.01)
    for pid, names, bb in RIVERS:
        m.line(pid, river(names, bb), 'river')
    caspian = poly_from_flat(OCEANS['lakes'])
    lakes = [('LK_CAS', caspian), ('LK_GRL', lake(['Lake Superior', 'Lake Huron', 'Lake Michigan', 'Lake Erie', 'Lake Ontario'])),
             ('LK_BAI', lake(['Lake Baikal'])), ('LK_TAN', lake(['Lake Tanganyika'])), ('LK_MAL', lake(['Lake Malawi'])),
             ('LK_VIC', lake(['Lake Victoria'])), ('LK_GBE', lake(['Great Bear Lake'])), ('LK_LAD', lake(['Lake Ladoga'])),
             ('LK_ISS', lake(['Issyk-Kul'])), ('LK_TIT', lake(['Lago Titicaca'])), ('LK_CHA', lake(['Lake Chad'])),
             ('LK_ARA', lake(['North Aral Sea', 'South Aral Sea'])), ('LK_DEA', lake(['Dead Sea'])),
             ('LK_EYR', lake(['Lake Eyre North', 'Lake Eyre South'])),
             # Lake Vostok: about 250 km long and up to 50 km wide, under the ice near 77.5 S 106 E (an outline)
             ('LK_VOS', Polygon([(106.0 + 1.1 * math.sin(t / 20 * 2 * math.pi) / math.cos(math.radians(77.5)) * 0.45,
                                   -77.3 + 1.15 * math.cos(t / 20 * 2 * math.pi)) for t in range(20)]))]
    reservoirs = [('RS_VOL', lake(['Lake Volta'])), ('RS_KAR', lake(['Lake Kariba'])), ('RS_NAS', lake(['Lake Nasser'])),
                  ('RS_KUY', lake(['Samara Reservoir']))]
    small = {'LK_DEA', 'LK_CHA', 'LK_ARA', 'LK_EYR', 'LK_ISS', 'LK_TIT'}
    for pid, g in lakes + reservoirs:
        cls = 'lakeplace' + (' reservoir' if pid.startswith('RS_') else '') + (' subglacial' if pid == 'LK_VOS' else '')
        m.area(pid, g, cls, tol=0.02, min_area=0.002)
    for pid, g in lakes + reservoirs:                 # small lakes also get a ring, so they can be found and clicked
        if pid in small or pid.startswith('RS_') or pid == 'LK_VOS':
            c = g.centroid
            m.point(pid + '_C', c, 'lakering', 1.1)
    falls = [('WF_IGU', 'Iguazu Falls'), ('WF_NIA', 'Niagara Falls'), ('WF_ANG', 'Salto Angel'), ('WF_VIC', 'Victoria Falls')]
    for pid, n in falls:
        m.point(pid, ne_point(n, 'ne_10m_geography_regions_points'), 'fall', 0.9)
    write('rivers', 'Rivers and lakes',
          'Sources: rivers, lakes, reservoirs, deltas, the Pantanal, the Sundarbans, the Sudd, waterfalls, and the land: Natural Earth\n'
          '   5.1.2 (public domain); the Okavango Delta, the Everglades, and the Mesopotamian Marshes: RESOLVE Ecoregions 2017\n'
          '   (Dinerstein et al., CC BY 4.0); the Caspian Sea: as maps/oceans/shapes.js.', d)


# ======================================================================================================================
# Mountains and landforms
# ======================================================================================================================
TYPES = {'OSR': 'ridge', 'OTF': 'transform', 'CTF': 'transform', 'SUB': 'subduction', 'CRB': 'rift',
         'OCB': 'collision', 'CCB': 'collision'}


def pb_steps():
    with zipfile.ZipFile(os.path.join(DATA, 'pb2002', 'PB2002_steps.dat.zip')) as z:
        text = z.read('PB2002_steps.dat').decode('latin-1')
    out = []
    for line in text.splitlines():
        t = line.split()
        if len(t) < 14:
            continue
        pair = t[1].lstrip(':')
        a, b = re.split(r'[-/\\]', pair)
        lon1, lat1, lon2, lat2 = map(float, t[2:6])
        lon1 = lon1 - 360 if lon1 > 180 else lon1
        lon2 = lon2 - 360 if lon2 > 180 else lon2
        cls = t[-1].lstrip(':').rstrip('*')
        out.append({'a': a, 'b': b, 'line': ((lon1, lat1), (lon2, lat2)), 'type': TYPES[cls], 'cls': cls})
    return out


def mountains_map():
    m = Map('mountains')
    d = m.d
    steps = pb_steps()
    # The plate edges, by type, as background lines (the 17 plates of the Tectonic plates map: tools/globe.py MERGE)
    bg = {}
    for s in steps:
        if plate_of(s['a']) != plate_of(s['b']) and abs(s['line'][0][0] - s['line'][1][0]) < 90:
            bg.setdefault(s['type'], []).append(s['line'])
    d.update({'base': 'land', 'land': LAND_RINGS,
              'background': [borders_background()] + [{'cls': 'gplate ' + t, 'lines': line_list(MultiLineString(v), tol=0.02)}
                                                      for t, v in sorted(bg.items())]})

    def sel(ca, cb, types, bb):
        segs = [s['line'] for s in steps if ((s['a'] in ca and s['b'] in cb) or (s['a'] in cb and s['b'] in ca))
                and s['cls'] in types and bb[0] <= s['line'][0][0] <= bb[2] and bb[1] <= s['line'][0][1] <= bb[3]]
        if not segs:
            raise SystemExit('no plate edge for ' + str((ca, cb, bb)))
        return linemerge(MultiLineString(segs))
    SUB, RID, ANY = {'SUB'}, {'OSR', 'OTF'}, set(TYPES)
    # The Ring of Fire: the subduction edges round the Pacific, as a band (drawn first, under everything)
    fire = [s['line'] for s in steps if s['cls'] == 'SUB' and (s['line'][0][0] > 120 or s['line'][0][0] < -60)
            and not (-70 < s['line'][0][0] < -55 and s['line'][0][1] > 10) and not (-80 < s['line'][0][0] < -60 and s['line'][0][1] < -50)]
    m.area('RG_FIRE', MultiLineString(fire).buffer(2.0).simplify(0.2), 'ringfire', tol=0.1, min_area=0.5)
    plains = [('PL_TIB', 'PLATEAU OF TIBET'), ('PL_DEC', 'DECCAN PLATEAU'), ('PL_BRA', 'BRAZILIAN HIGHLANDS'),
              ('PL_MON', 'MONGOLIAN PLATEAU'), ('PL_ALT', 'ALTIPLANO'), ('PL_COL', 'COLORADO PLATEAU'),
              ('PL_CSI', 'CENTRAL SIBERIAN PLATEAU'), ('PN_GRE', 'GREAT PLAINS'), ('PN_NEU', 'NORTHERN EUROPEAN PLAIN'),
              ('PN_WSI', 'WESTERN SIBERIAN PLAIN'), ('PN_PAM', 'PAMPAS'), ('PN_LLA', 'LLANOS'), ('PN_IGA', 'GANGES PLAIN'),
              ('PN_NCH', 'NORTH CHINA PLAIN'), ('PN_KAZ', 'KAZAKH STEPPE'), ('BA_AMA', 'AMAZON BASIN'), ('BA_CON', 'CONGO BASIN'),
              ('BA_GRE', 'GREAT BASIN'), ('BA_TAR', 'TARIM BASIN'), ('BA_ART', 'GREAT ARTESIAN BASIN')]
    for pid, n in plains:
        m.area(pid, region(n).intersection(LAND), 'landform', tol=0.05, min_area=0.05)
    ranges = [('RA_HIM', 'HIMALAYAS'), ('RA_AND', 'ANDES'), ('RA_ROC', 'ROCKY MOUNTAINS'), ('RA_ALP', 'ALPS'),
              ('RA_URA', 'URAL MOUNTAINS'), ('RA_ATL', 'ATLAS MOUNTAINS'), ('RA_APP', 'APPALACHIAN MTS.'),
              ('RA_GDR', 'GREAT DIVIDING RANGE'), ('RA_ETH', 'ETHIOPIAN HIGHLANDS'), ('RA_TRA', 'Transantarctic Mountains'),
              ('RA_KAR', 'KARAKORAM RA.'), ('RA_HKU', 'HINDU KUSH'), ('RA_TIA', 'TIAN SHAN'), ('RA_CAU', 'CAUCASUS MTS.'),
              ('RA_ZAG', 'ZAGROS MOUNTAINS'), ('RA_PAM', 'PAMIRS'), ('RA_KUN', 'KUNLUN MOUNTAINS'), ('RA_SCA', 'KJØLEN MOUNTAINS'),
              ('RA_CAR', 'CARPATHIAN MOUNTAINS'), ('RA_PYR', 'PYRENEES'), ('RA_DRA', 'DRAKENSBERG'),
              ('RA_SMO', 'SIERRA MADRE OCCIDENTAL'), ('RA_SMR', 'SIERRA MADRE ORIENTAL'), ('RA_SAL', 'SOUTHERN ALPS'),
              ('RA_ALA', 'ALASKA RANGE')]
    for pid, n in ranges:
        m.area(pid, region(n, 'Range/mtn').intersection(LAND.buffer(0.1)), 'range', tol=0.04, min_area=0.02)
    lines = [
        ('TR_MAR', sel({'MA'}, {'PA'}, SUB, (140, 10, 150, 25)), 'trench'),
        ('TR_TON', sel({'TO'}, {'PA'}, SUB, (-180, -27, -170, -14)), 'trench'),
        ('TR_KUR', sel({'OK'}, {'PA'}, SUB, (140, 40, 165, 57)), 'trench'),
        ('TR_PHI', sel({'PS'}, {'SU', 'MS', 'PH'}, SUB, (124, 5, 129, 15)), 'trench'),
        ('TR_PER', sel({'NZ', 'AN'}, {'SA', 'ND', 'AP'}, SUB, (-80, -46, -69, 3)), 'trench'),
        ('TR_JAV', sel({'AU'}, {'SU', 'BU', 'TI', 'BS'}, SUB, (90, -14, 122, 6)), 'trench'),
        ('TR_ALE', sel({'PA'}, {'NA'}, SUB, (-190, 49, -148, 60)), 'trench'),
        ('TR_PUE', sel({'CA'}, {'NA'}, ANY, (-70, 17, -60, 21)), 'trench'),
        ('RI_GRV', sel({'SO'}, {'AF'}, ANY, (28, -16, 42, 16)), 'rift'),
        ('RI_BAI', sel({'AM'}, {'EU'}, ANY, (100, 50, 116, 57)), 'rift'),
        ('RI_RED', sel({'AR'}, {'AF'}, ANY, (32, 12.5, 43.5, 28)), 'rift'),
        ('RI_JOR', sel({'AR', 'AT', 'AS'}, {'AF', 'EU'}, ANY, (34.3, 29, 36.8, 33.5)), 'rift'),
        ('RD_MAR', linemerge(MultiLineString([s['line'] for s in steps if {plate_of(s['a']), plate_of(s['b'])} in
                                              ({'NA', 'EU'}, {'NA', 'AF'}, {'SA', 'AF'}, {'NA', 'SA'}) and s['cls'] in RID
                                              and -45 < s['line'][0][0] < 0 and -56 < s['line'][0][1] < 72])), 'ridge'),
        ('RD_EPR', linemerge(MultiLineString([s['line'] for s in steps if plate_of(s['a']) in ('PA', 'NZ', 'CO')
                                              and plate_of(s['b']) in ('PA', 'NZ', 'CO') and plate_of(s['a']) != plate_of(s['b'])
                                              and s['cls'] in RID and -56 < s['line'][0][1] < 23 and s['line'][0][0] < -90])), 'ridge'),
    ]
    for pid, g, cls in lines:
        m.line(pid, g, cls, tol=0.02)
    ep = 'ne_10m_geography_regions_elevation_points'
    peaks = [('PK_EVE', ne_point('Mount Everest', ep)), ('PK_K2', ne_point('K2', ep)), ('PK_ACO', ne_point('Cerro Aconcagua', ep)),
             ('PK_DEN', ne_point('Denali', ep)), ('PK_KIL', ne_point('Mount Kilimanjaro', ep)), ('PK_ELB', ne_point('Gora Elbrus', ep)),
             ('PK_VIN', ne_point('Vinson Massif', ep)), ('PK_JAY', ne_point('Puncak Jaya', ep)), ('PK_KOS', ne_point('Mount Kosciuszko', ep)),
             ('PK_BLA', ne_point('Mont Blanc', ep)), ('PK_MAT', ne_point('Matterhorn', ep))]
    volcs = [('VO_FUJ', ne_point('Fuji', ep)), ('VO_VES', ne_point('Vesuvio', ep)), ('VO_ETN', ne_point('Monte Etna', ep)),
             ('VO_KRA', ne_point('Krakatau', ep)), ('VO_STH', Point(-122.19, 46.19)), ('VO_MAU', Point(-155.59, 19.47)),
             ('VO_PIN', ne_point('Mount Pinatubo', ep)), ('VO_POP', ne_point('Volcán Popocatépetl', ep)),
             ('VO_COT', Point(-78.44, -0.68)), ('VO_TAM', ne_point('Gunung Tambora', ep)), ('VO_EYJ', Point(-19.62, 63.63)),
             ('VO_ERE', ne_point('Mount Erebus', ep))]
    for pid, p in peaks:
        m.point(pid, p, 'peak' + (' volcano' if pid == 'PK_KIL' else ''), 0.8)
    for pid, p in volcs:
        m.point(pid, p, 'peak volcano', 0.8)
    write('mountains', 'Mountains and landforms',
          'Sources: ranges, plateaus, plains, basins, peaks, volcanoes, and the land: Natural Earth 5.1.2 (public domain);\n'
          '   plate edges, trenches, rifts, ridges, and the Ring of Fire: Bird (2003), PB2002 (Open Data Commons Attribution).', d)


def plate_of(code):
    return G.plate_of(code) if hasattr(G, 'plate_of') else code


# ======================================================================================================================
# Deserts, forests, and biomes
# ======================================================================================================================
def sea_ice(month):
    zpath = os.path.join(DATA, 'nsidc', 'median_extent_N_%s_1981-2010_polyline_v4.0.zip' % month)
    with zipfile.ZipFile(zpath) as z:
        base = 'median_extent_N_%s_1981-2010_polyline_v4.0' % month
        r = shapefile.Reader(shp=io.BytesIO(z.read(base + '.shp')), dbf=io.BytesIO(z.read(base + '.dbf')),
                             shx=io.BytesIO(z.read(base + '.shx')))
        prj = z.read(base + '.prj').decode()
    s = r.shapes()[0]
    parts = list(s.parts) + [len(s.points)]
    lines = MultiLineString([s.points[parts[i]:parts[i + 1]] for i in range(len(parts) - 1)])
    crs = pyproj.CRS.from_wkt(prj)
    fwd = pyproj.Transformer.from_crs('EPSG:4326', crs, always_xy=True).transform
    inv = pyproj.Transformer.from_crs(crs, 'EPSG:4326', always_xy=True).transform
    return lines, fwd, inv


def arctic_ice():
    """The September median ice edge, as an area: the water inside the edge, round the North Pole. The edge runs from
    coast to coast, so the area is the sea (inside a big circle, less the land) cut along the edge: the piece with
    the pole. Then cut into wedges between meridians, so each part can be turned back into longitude and latitude."""
    lines, fwd, inv = sea_ice('09')
    land = transform(fwd, land10().intersection(box(-180, 35, 180, 90))).buffer(0)
    sea = Point(0, 0).buffer(7.5e6, 64).difference(land.buffer(30000))
    pieces = sea.difference(lines.buffer(12000))
    ice = [p for p in getattr(pieces, 'geoms', [pieces]) if p.contains(Point(0, 0))][0]
    full = ice.buffer(42000).difference(land)
    import shapely
    full = shapely.segmentize(full, 20000)
    parts = []
    for k in range(8):
        a, b = -180 + 45 * k, -135 + 45 * k
        ray = [fwd(x, 20) for x in [a + i * (b - a) / 8 for i in range(9)]]
        piece = full.intersection(Polygon([(0, 0)] + ray).buffer(0)).difference(Point(0, 0).buffer(60000))
        if not piece.is_empty:
            def back(x, y, z=None, a=a, b=b):
                lon, lat = inv(x, y)
                if a == -180 and lon > 179:      # (a point on the wedge's edge at 180 degrees: keep it on this side)
                    lon = -180.0
                if b == 180 and lon < -179:
                    lon = 180.0
                return max(a, min(b, lon)), lat
            parts.append(transform(back, piece).buffer(0))
    parts.append(box(-180, 89.4, 180, 90))
    return unary_union(parts)


def march_edge():
    lines, fwd, inv = sea_ice('03')
    return unwrap(transform(inv, lines))


BIOME_CLS = {1: 'bio-1', 2: 'bio-2', 3: 'bio-3', 4: 'bio-4', 5: 'bio-5', 6: 'bio-6', 7: 'bio-7', 8: 'bio-8',
             9: 'bio-9', 10: 'bio-10', 11: 'bio-11', 12: 'bio-12', 13: 'bio-13', 14: 'bio-14'}


def biomes_map():
    m = Map('biomes')
    d = m.d
    d.update({'base': 'land', 'land': LAND_RINGS,
              'background': [borders_background(), {'cls': 'gice-march', 'lines': line_list(march_edge(), tol=0.05)}]})
    for f in zipped_geojson(os.path.join(DATA, 'resolve', 'biomes.geojson.zip')):
        n = f['properties']['biome']
        g = shape(f['geometry']).buffer(0)
        if f['properties']['name'] != 'N/A':          # ("N/A": rock and ice, which RESOLVE numbers 11, like tundra)
            m.area('BI_%02d' % n, g, 'biome ' + BIOME_CLS[n], tol=0.15, min_area=0.03 if n == 14 else 0.6, densify=3.0)
        else:
            m.area('BI_ICE', g, 'biome rockice', tol=0.15, min_area=0.6, densify=3.0)
    antarctica = LAND.intersection(box(-180, -90, 180, -60))
    deserts = [('DE_SAH', region('SAHARA')),
               ('DE_ARA', eco_names('Arabian desert', 'Arabian sand desert', 'North Arabian desert',
                                    'South Arabian plains and plateau desert', 'East Arabian fog shrublands and sand desert',
                                    'Arabian-Persian Gulf coastal plain desert')),
               ('DE_GOB', region('GOBI DESERT')), ('DE_KAL', region('KALAHARI DESERT')), ('DE_NAM', region('NAMIB DESERT')),
               ('DE_ATA', region('DESIERTO DE ATACAMA')), ('DE_PAT', eco_names('Patagonian steppe')),
               ('DE_GVI', region('GREAT VICTORIA DESERT')), ('DE_GSA', region('GREAT SANDY DESERT')),
               ('DE_THA', region('THAR DESERT')), ('DE_TAK', region('TAKLIMAKAN DESERT')), ('DE_SYR', region('SYRIAN DESERT')),
               ('DE_KAR', region('GARAGUM DESERT')), ('DE_MOJ', eco_names('Mojave desert')), ('DE_SON', region('SONORAN DESERT')),
               ('DE_CHI', region('CHIHUAHUAN DESERT')),
               ('DE_ARC', eco_names('Russian Arctic desert', 'Novosibirsk Islands Arctic desert', 'Wrangel Island Arctic desert',
                                    'Canadian High Arctic tundra', 'Kalaallit Nunaat High Arctic tundra')),
               ('DE_ANT', antarctica)]
    forests = [('FO_AMA', eco(lambda p, g: p['biome'] == 1 and p['realm'] == 'Neotropic' and inbox(g, (-79, -15, -46, 6)))),
               ('FO_CON', eco(lambda p, g: p['biome'] == 1 and 'Congolian' in p['name'])),
               ('FO_BOR', eco(lambda p, g: p['biome'] == 1 and 'Borneo' in p['name'])),
               ('FO_NGU', eco(lambda p, g: p['biome'] == 1 and 'New Guinea' in p['name'])),
               ('FO_ATL', eco_names('Bahia coastal forests', 'Bahia interior forests', 'Serra do Mar coastal forests',
                                    'Alto Paraná Atlantic forests', 'Araucaria moist forests', 'Pernambuco coastal forests',
                                    'Pernambuco interior forests', 'Atlantic Coast restingas')),
               ('FO_MAD', eco_names('Madagascar humid forests')), ('FO_VAL', eco_names('Valdivian temperate forests')),
               ('FO_PAC', eco_names('Northern Pacific Alaskan coastal forests', 'Central Pacific Northwest coastal forests')),
               ('FO_SIB', eco(lambda p, g: p['biome'] == 6 and p['realm'] == 'Palearctic' and g.representative_point().x > 60)),
               ('FO_CAN', eco(lambda p, g: p['biome'] == 6 and p['realm'] == 'Nearctic'))]
    gla = {prop(f, 'name'): shape(f['geometry']).buffer(0) for f in ne('ne_10m_glaciated_areas') if prop(f, 'name')}
    ice = [('IC_ANT', antarctica), ('IC_GRL', gla['Greenland Ice Sheet']),
           ('IC_PAT', gla['Southern Patagonian Ice Field']), ('IC_VAT', gla['Vatnajökull'])]
    for pid, g in deserts:
        m.area(pid, g.intersection(LAND.buffer(0.05)), 'desert', tol=0.05, min_area=0.05)
    for pid, g in forests:
        m.area(pid, g.intersection(LAND.buffer(0.05)), 'forest' + (' boreal' if pid in ('FO_SIB', 'FO_CAN') else ''),
               tol=0.06, min_area=0.1)
    for pid, g in ice:
        m.area(pid, g, 'ice', tol=0.03, min_area=0.01)
    m.area('IC_SEA', arctic_ice(), 'seaice', tol=0.05, min_area=0.05, densify=1.0)
    for pid in ('IC_PAT', 'IC_VAT'):              # small ice fields also get a ring
        g = poly_from_flat(d['pieces'][pid])
        m.point(pid + '_C', g.centroid, 'icering', 1.0)
    write('biomes', 'Deserts, forests, and biomes',
          'Sources: biomes, the Arabian, Patagonian, Mojave, and Arctic deserts, and the forests: RESOLVE Ecoregions 2017 (Dinerstein\n'
          '   et al., CC BY 4.0); the other deserts, the ice sheets and fields, and the land: Natural Earth 5.1.2 (public domain); Arctic\n'
          '   sea ice: NSIDC Sea Ice Index, version 4 (Fetterer et al.), the 1981-2010 median edges of September and March.', d)


# ======================================================================================================================
# Lines on the globe
# ======================================================================================================================
def lines_map():
    m = Map('lines')
    d = m.d
    d.update({'base': 'land', 'land': LAND_RINGS, 'background': [borders_background()]})

    def parallel(lat):
        return LineString([(x, lat) for x in range(-180, 181)])
    idl = [shape(f['geometry']) for f in ne('ne_10m_geographic_lines') if prop(f, 'name') == 'International Date Line'][0]
    lines = [('LN_EQU', parallel(0)), ('LN_TCN', parallel(23.436)), ('LN_TCP', parallel(-23.436)),
             ('LN_ARC', parallel(66.563)), ('LN_ANT', parallel(-66.563)),
             ('LN_PRM', LineString([(0, y) for y in range(-90, 91)])), ('LN_IDL', unwrap(idl))]
    # The Hemispheres box: the globe in four quarters, split by the Equator, the Prime Meridian, and the 180th meridian
    # (drawn under the lines, so a line is clicked before the quarter it lies on)
    for pid, b in [('HE_NE', (0, 0, 180, 90)), ('HE_NW', (-180, 0, 0, 90)), ('HE_SE', (0, -90, 180, 0)), ('HE_SW', (-180, -90, 0, 0))]:
        m.area(pid, box(*b), 'quarter', tol=0.0, min_area=0.0, densify=2.0)
    meridian = lambda lon: LineString([(lon, y) for y in range(-90, 91)])
    for pid, g in lines:
        m.line(pid, g, 'gridline', tol=0.0, min_len=0.0)
    m.line('LN_180', meridian(180), 'gridline', tol=0.0, min_len=0.0)
    # The Latitude and longitude box: every 30 degrees (the Equator and the Prime Meridian are the first box's)
    for lat in (30, 60, -30, -60):
        m.line('LA_%d%s' % (abs(lat), 'N' if lat > 0 else 'S'), parallel(lat), 'gridline grid30', tol=0.0, min_len=0.0)
    for lon in (30, 60, 90, 120, 150, -30, -60, -90, -120, -150):
        m.line('LO_%d%s' % (abs(lon), 'E' if lon > 0 else 'W'), meridian(lon), 'gridline grid30', tol=0.0, min_len=0.0)
    m.point('PO_N', Point(0, 90), 'pole', 1.5)
    m.point('PO_S', Point(0, -90), 'pole', 1.5)
    write('lines', 'Lines on the globe',
          'Sources: the International Date Line and the land: Natural Earth 5.1.2 (public domain); the parallels, the\n'
          '   meridians, and the four quarters (the hemispheres) are drawn from their latitudes and longitudes (the tropics and\n'
          '   polar circles for 2025).', d)


if __name__ == '__main__':
    which = sys.argv[1:] or ['seas', 'rivers', 'mountains', 'biomes', 'lines']
    for w in which:
        globals()[w + '_map']()
