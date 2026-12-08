"""Télécharge des photos Wikimedia Commons (1800 px max), les redimensionne en 640 / 1080 / 1800 px WebP dans public/photos
et écrit photos-meta.json (auteur, licence, page source). Usage : python fetch-photos.py [clé ...]"""
import io, json, os, re, sys, time, urllib.parse, urllib.request
from PIL import Image
UA = {"User-Agent": "JasminSecretGeo/1.0 (photos libres, contact via le site)"}
OUT = os.path.join(os.path.dirname(__file__), "..", "..", "public", "photos")
META = os.path.join(os.path.dirname(__file__), "photos-meta.json")
PHOTOS = {
 "zitounaMosque": ("zitouna-mosque", "Mosquee Zitouna - Tunis.jpg"),
 "carthagePunicPorts": ("carthage-punic-ports", "Ports puniques de Carthage 34.jpg"),
 "tunisMedinaStreet": ("tunis-medina-street", "Médina de Tunis 31102020.jpg"),
 "carthageByrsa": ("carthage-byrsa", "Ruines puniques et romaines colline de Byrsa, Carthage.jpg"),
 "kelibiaFort": ("kelibia-fort", "Fort de Kélibia 016.jpg"),
 "hammametRamparts": ("hammamet-ramparts", "Remparts de la médina arabe d'Hammamet, septembre 2013, 01.jpg"),
 "kerkouaneRuins": ("kerkouane-ruins", "Punic Town of Kerkuane and its Necropolis-130314.jpg"),
 "nabeulSouk": ("nabeul-souk", "Souk de Nabeul.jpg"),
 "elHaouaria": ("el-haouaria", "El Haouaria landscape.jpg"),
 "bizerteOldPort": ("bizerte-old-port", "Le vieux port de BIZERTE-Tunisie.jpg"),
 "gharElMelhLagoon": ("ghar-el-melh-lagoon", "Lagune de Gher El melh.jpg"),
 "ichkeulLake": ("ichkeul-lake", "Lac Ichkeul 2022 03.jpg"),
 "gharElMelhBeach": ("ghar-el-melh-beach", "Plage Ghar el Melh.jpg"),
 "kefKasbahSnow": ("kef-kasbah-snow", "LA KASBA DU KEF UNDER SNOW.jpg"),
 "kefForestSnow": ("kef-forest-snow", "Le kef, a forest under snow.jpg"),
 "jugurthaCliffs": ("jugurtha-cliffs", "Falaises de la Table de Jugurtha.jpg"),
 "jugurthaTable": ("jugurtha-table", "Table de Jughurta.JPG"),
 "chaambiPark": ("chaambi-park", "Parc national chaambi 01.jpg"),
 "chaambiPark2": ("chaambi-park-2", "Parc national chaambi 02.jpg"),
 "chambiMassif": ("chambi-massif", "Chambi1.JPG"),
 "drahamDec1": ("draham-dec-1", "Aïn Draham, décembre 2014 (01).jpg"),
 "drahamDec3": ("draham-dec-3", "Aïn Draham, décembre 2014 (03).jpg"),
 "drahamDec5": ("draham-dec-5", "Aïn Draham, décembre 2014 (05).jpg"),
 "drahamFog": ("draham-fog", "Ain Draham s brouillard.JPG"),
 "kerkennahBoat2": ("kerkennah-fisherman-boat", "Pécheur sur son bateau à Kerkennah.jpg"),
 "kerkennahIsland": ("kerkennah-island", "Kerkennah Island.jpg"),
 "kerkennahHarbour": ("kerkennah-harbour-dawn", "Un pecheur rentre au port au lever du jour à kerkennah - vue large - tunisie.jpg"),
 "sfaxRamparts": ("sfax-ramparts", "Remparts de Medina Sfax.jpg"),
 "kairouanCourt": ("kairouan-mosque-court", "Grande mosquee de Kairouan - vue cours.jpg"),
 "kairouanSundial": ("kairouan-sundial-stairs", "Escalier du cadran solaire, cour de la Grande Mosquée de Kairouan.jpg"),
 "mahdiaCemetery": ("mahdia-sea-cemetery", "Cementerio marino, Mahdia, Túnez, 2016-09-03, DD 12.jpg"),
 "mahdiaCemeteryLight": ("mahdia-sea-cemetery-lighthouse", "Cementerio marino y faro, Mahdia, Túnez, 2016-09-03, DD 28.jpg"),
 "gabesOasis": ("gabes-oasis", "Oasis de Gabès (15881).jpg"),
 "gabesPalms": ("gabes-palms", "Palmier pour le legmi oasis Gabès.JPG"),
 "matmataHouse": ("matmata-house", "Maison troglodytique, Matmata.jpg"),
 "gabesHenna": ("gabes-henna-souk", "Feuilles de hénné Gabès Tunisie souk Jara 01.jpg"),
 "zaghouanTemple": ("zaghouan-water-temple", "Temple des eaux (Zaghouan), 8 février 2024, ZVE04486.jpg"),
 "zaghouanAqueduct": ("zaghouan-aqueduct", "Aqueduc de Zaghouan vue depuis la route.jpg"),
 "makthar": ("makthar-amphitheatre", "Makthar amphithéâtre.jpg"),
 "maktharSite": ("makthar-site", "Site archeologique de Makthar.jpg"),
 "tunisTerraces": ("tunis-medina-terraces", "Terrasses de la médina de Tunis.jpg"),
 "gafsaOasis": ("gafsa-oasis-kasbah", "Vue sur l'oasis, prise depuis la casbah - A65S.jpg"),
 "byrsaPanorama": ("byrsa-panorama", "Byrsa panorama.jpg"),
 "accountBanner": ("account-banner", "Sidi Bou Said panoramic.JPG"),
 "postcardGhilane": ("postcard-ghilane", "Ksar Ghilane, Tunisia (Unsplash).jpg"),
 "postcardSbeitla": ("postcard-sbeitla", "Trois temples de Sbeitla.jpg"),
 "postcardHammamet": ("postcard-hammamet", "Plage de Hammamet, septembre 2013.jpg"),
 "launcherAlley": ("launcher-alley", "Ruelle Sidi Bou Said.JPG"),
}
strip = lambda s: re.sub(r"\s+", " ", re.sub(r"<[^>]+>", "", s or "")).strip()
def fetch(url, tries=6):
    for k in range(tries):
        time.sleep(2 + 6 * k)
        try:
            return urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=90).read()
        except urllib.error.HTTPError as e:
            if e.code not in (429, 503): raise
    raise RuntimeError("429 " + url)
meta = json.load(open(META, encoding="utf8")) if os.path.exists(META) else {}
for key, (slug, title) in PHOTOS.items():
    if sys.argv[1:] and key not in sys.argv[1:]: continue
    if key in meta and os.path.exists(os.path.join(OUT, slug + "-w1800.webp")): continue
    q = urllib.parse.urlencode({"action": "query", "titles": "File:" + title, "prop": "imageinfo", "iiprop": "url|size|extmetadata", "iiurlwidth": 1800, "format": "json"})
    r = json.loads(fetch("https://commons.wikimedia.org/w/api.php?" + q))
    ii = list(r["query"]["pages"].values())[0]["imageinfo"][0]
    m = ii["extmetadata"]
    img = Image.open(io.BytesIO(fetch(ii["thumburl"]))).convert("RGB")
    for w in (640, 1080, 1800):
        im = img if img.width <= w and w == 1800 else img.resize((w, round(img.height * w / img.width)), Image.LANCZOS)
        im.save(os.path.join(OUT, f"{slug}-w{w}.webp"), "WEBP", quality=78, method=6)
    meta[key] = {"slug": slug, "title": title, "page": "https://commons.wikimedia.org/wiki/File:" + urllib.parse.quote(title.replace(" ", "_")), "author": strip(m.get("Artist", {}).get("value")),
                 "license": strip(m.get("LicenseShortName", {}).get("value")), "width": min(1800, img.width), "height": round(img.height * min(1800, img.width) / img.width), "orig": f"{ii['width']}x{ii['height']}"}
    json.dump(meta, open(META, "w", encoding="utf8"), ensure_ascii=False, indent=1)
    print("ok", key, meta[key]["license"], meta[key]["author"][:40], flush=True)
