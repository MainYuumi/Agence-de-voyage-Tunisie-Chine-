"""Coordonnées des lieux depuis Wikidata (P625) : recherche par nom, filtre Tunisie (boîte englobante), affichage des candidats."""
import json, urllib.request, urllib.parse, sys
UA = {"User-Agent": "JasminSecretGeo/1.0 (verification des coordonnees)"}
import time
def get(url):
    for k in range(8):
        try:
            time.sleep(1.2)
            return json.load(urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=30))
        except urllib.error.HTTPError as e:
            if e.code != 429: raise
            time.sleep(10 * (k + 1))
    raise RuntimeError("429")
def search(name):
    out = []
    for lang in ("fr", "en"):
        u = "https://www.wikidata.org/w/api.php?" + urllib.parse.urlencode({"action": "wbsearchentities", "search": name, "language": lang, "limit": 7, "format": "json"})
        out += get(u).get("search", [])
    seen = {}
    for r in out: seen[r["id"]] = r
    return list(seen.values())
def entity(ids):
    u = "https://www.wikidata.org/w/api.php?" + urllib.parse.urlencode({"action": "wbgetentities", "ids": "|".join(ids), "props": "claims|labels|descriptions", "languages": "fr|en", "format": "json"})
    return get(u)["entities"]
res = {}
ONLY = set(sys.argv[1:])
for slug, name, area in json.load(open("places-list.json", encoding="utf8")):
    if ONLY and slug not in ONLY: continue
    cands = search(name)
    ents = entity([c["id"] for c in cands]) if cands else {}
    best = []
    for cid, e in ents.items():
        cl = e.get("claims", {}).get("P625")
        if not cl: continue
        v = cl[0]["mainsnak"]["datavalue"]["value"]
        lat, lng = v["latitude"], v["longitude"]
        if not (30.0 <= lat <= 37.6 and 7.4 <= lng <= 11.7): continue
        best.append({"id": cid, "label": e["labels"].get("fr", e["labels"].get("en", {})).get("value"), "desc": (e["descriptions"].get("fr") or e["descriptions"].get("en") or {}).get("value"), "lat": round(lat, 5), "lng": round(lng, 5)})
    res[slug] = {"name": name, "area": area, "candidates": best}
    print(slug, "|", name, "->", [(b["id"], b["label"], b["desc"], b["lat"], b["lng"]) for b in best[:3]], flush=True)
json.dump(res, open("places-wikidata.json", "w", encoding="utf8"), ensure_ascii=False, indent=1)
