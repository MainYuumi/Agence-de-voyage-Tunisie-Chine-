"""Contours des gouvernorats (geoBoundaries ADM1 simplifié, ODbL, d'après OpenStreetMap) -> chemins SVG dans lib/map/tunisia-shapes.generated.ts.
Projection équirectangulaire corrigée de cos(35°). Usage : python scripts/geo/build-map.py"""
import json, math, os
HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, "..", "..", "lib", "map", "tunisia-shapes.generated.ts")
LON0, LAT0, K = 7.35, 37.65, 106.0           # coin nord-ouest, pixels par degré de latitude
KX = K * math.cos(math.radians(35.0))
REGION = {"11": "NORD", "12": "NORD", "13": "NORD", "14": "NORD", "21": "NORD", "22": "NORD", "23": "NORD", "31": "NORD", "32": "NORD", "33": "NORD", "34": "NORD", "42": "NORD",
          "41": "SAHEL", "43": "SAHEL", "51": "SAHEL", "52": "SAHEL", "53": "SAHEL", "61": "SAHEL",
          "71": "SUD", "72": "SUD", "73": "SUD", "81": "SUD", "82": "SUD", "83": "SUD"}
TOL = 1.0  # pixels
def proj(lon, lat): return ((lon - LON0) * KX, (LAT0 - lat) * K)
def dp(pts, tol):
    if len(pts) < 3: return pts
    (x1, y1), (x2, y2) = pts[0], pts[-1]
    dx, dy = x2 - x1, y2 - y1; n = math.hypot(dx, dy) or 1e-9
    best, idx = 0, 0
    for i in range(1, len(pts) - 1):
        d = abs(dy * pts[i][0] - dx * pts[i][1] + x2 * y1 - y2 * x1) / n
        if d > best: best, idx = d, i
    if best > tol: return dp(pts[:idx + 1], tol)[:-1] + dp(pts[idx:], tol)
    return [pts[0], pts[-1]]
def ring(r):
    raw = [proj(lon, lat) for lon, lat in r]
    if raw[0] == raw[-1]: raw = raw[:-1]
    # A closed ring has the same first and last point: split it at the farthest vertex first.
    far = max(range(len(raw)), key=lambda i: math.hypot(raw[i][0] - raw[0][0], raw[i][1] - raw[0][1]))
    pts = dp(raw[:far + 1], TOL)[:-1] + dp(raw[far:] + [raw[0]], TOL)[:-1]
    if len(pts) < 3: return ""
    return "M" + "L".join(f"{x:.1f} {y:.1f}" for x, y in pts) + "Z"
g = json.load(open(os.path.join(HERE, "tun-adm1.geojson"), encoding="utf8"))
shapes, W, H = [], 0, 0
for f in g["features"]:
    iso = f["properties"]["shapeISO"].split("-")[1]
    geo = f["geometry"]; polys = geo["coordinates"] if geo["type"] == "MultiPolygon" else [geo["coordinates"]]
    d = "".join(ring(poly[0]) for poly in polys)
    for poly in polys:
        for lon, lat in poly[0]:
            x, y = proj(lon, lat); W, H = max(W, x), max(H, y)
    shapes.append((iso, REGION[iso], d))
shapes.sort(key=lambda s: s[0])
W, H = math.ceil(W + 4), math.ceil(H + 4)
body = ",\n".join(f'  {{ iso: "{i}", region: "{r}", d: "{d}" }}' for i, r, d in shapes)
open(OUT, "w", encoding="utf8").write(f'''// Généré par scripts/geo/build-map.py : ne pas modifier à la main.
// Contours des 24 gouvernorats : geoBoundaries ADM1 (d'après OpenStreetMap, licence ODbL 1.0), simplifiés.
export const MAP_SIZE = {{ width: {W}, height: {H} }} as const;
/** Projection : x = (lon - lon0) * kx ; y = (lat0 - lat) * ky (équirectangulaire, x corrigé de cos 35°). */
export const MAP_PROJECTION = {{ lon0: {LON0}, lat0: {LAT0}, kx: {KX:.4f}, ky: {K} }} as const;
export type MapRegion = "NORD" | "SAHEL" | "SUD";
export const MAP_SHAPES: readonly {{ iso: string; region: MapRegion; d: string }}[] = [
{body},
];
''')
print(W, H, sum(len(d) for _, _, d in shapes), "octets de chemins")
