"""Prépare les images du rapport : captures PNG -> JPEG (largeur <= 1800 px), logos de la page de garde (alpha fusionné).
Usage : python docs/rapport/latex/scripts/prepare-images.py <dossier-captures-en-ligne> <dossier-captures-locales>"""
import sys, os
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__)); IMG = os.path.join(HERE, "..", "img")
live, local = sys.argv[1], sys.argv[2]
LIVE = "home-fr home-zh trois-tunisie catalogue catalogue-neige fiche fiche-programme fiche-dormir fiche-carte fiche-devis sur-mesure recherche-photo experiences journal connexion porte mobile-home mobile-catalogue mobile-fiche".split()
LOCAL = "composeur compte recapitulatif paiement-konnect confirmation admin-2fa admin-tableau admin-clients admin-equipe admin-reservations admin-editeur admin-carnet admin-demandes admin-audit email-code-admin email-agence-contact email-confirmation-client".split()
os.makedirs(os.path.join(IMG, "shots"), exist_ok=True)
for src, names in ((live, LIVE), (local, LOCAL)):
    for n in names:
        im = Image.open(os.path.join(src, n + ".png")).convert("RGB")
        if im.width > 1800: im = im.resize((1800, round(im.height * 1800 / im.width)), Image.LANCZOS)
        im.save(os.path.join(IMG, "shots", n + ".jpg"), quality=84, optimize=True)
lg = os.path.join(IMG, "logos")
for name, rgb, mask in (("um", "raw-000.png", "raw-001.png"),):
    a = Image.open(os.path.join(lg, rgb)).convert("RGB"); m = Image.open(os.path.join(lg, mask)).convert("L"); a.putalpha(m); a.save(os.path.join(lg, "universite-monastir.png"))
Image.open(os.path.join(lg, "raw-002.png")).convert("RGB").save(os.path.join(lg, "fsm.png"))
for f in ("raw-000.png", "raw-001.png", "raw-002.png"):
    p = os.path.join(lg, f)
    if os.path.exists(p): os.remove(p)
print("ok")
