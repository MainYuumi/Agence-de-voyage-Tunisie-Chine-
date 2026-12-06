import os, hashlib
from PIL import Image
HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
IMG = os.path.join(HERE, "img")
os.makedirs(IMG, exist_ok=True)

def uml(name):
    return os.path.join(HERE, "uml", name + ".png")

def shot(name, maxw=1800, crop=None):
    """Screenshot -> JPEG (quality 86) in img/, optionally cropped (l, t, r, b in px of the original)."""
    src = os.path.join(HERE, "shots", name + ".png")
    out = os.path.join(IMG, name + ".jpg")
    im = Image.open(src).convert("RGB")
    if crop: im = im.crop(crop)
    if im.width > maxw:
        im = im.resize((maxw, round(im.height * maxw / im.width)), Image.LANCZOS)
    im.save(out, quality=86, optimize=True)
    return out
