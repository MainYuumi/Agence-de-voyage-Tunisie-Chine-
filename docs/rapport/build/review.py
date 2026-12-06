import fitz, sys, os
from PIL import Image
pdf = sys.argv[1]; out = sys.argv[2]; dpi = int(sys.argv[3]) if len(sys.argv) > 3 else 60
os.makedirs(out, exist_ok=True)
doc = fitz.open(pdf)
pages = []
for i, p in enumerate(doc):
    pix = p.get_pixmap(dpi=dpi)
    im = Image.frombytes("RGB", (pix.width, pix.height), pix.samples)
    im.save(os.path.join(out, f"p{i+1:03d}.png"))
    pages.append(im)
# contact sheets of 8 pages (4 x 2)
per = 8
for s in range(0, len(pages), per):
    chunk = pages[s:s+per]
    w = max(i.width for i in chunk); h = max(i.height for i in chunk)
    sheet = Image.new("RGB", (w*4, h*2), "white")
    for k, im in enumerate(chunk):
        sheet.paste(im, ((k % 4) * w, (k // 4) * h))
    sheet.save(os.path.join(out, f"sheet{s//per+1:02d}.png"))
print(len(pages), "pages")
