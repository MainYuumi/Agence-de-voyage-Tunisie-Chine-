"""Give the Manrope instances clean names: family "Manrope" (Regular / Bold) and
"Manrope SemiBold" (Regular), so PowerPoint lists and embeds them properly."""
from fontTools.ttLib import TTFont

D = r"C:/Users/USER/AppData/Local/Temp/claude/67fd1dbafdd2c806/4c4134ec-579d-4755-a099-4054b8e13ce0/scratchpad/deck2/fonts/"

SPEC = {
    "Manrope-Regular.ttf": ("Manrope", "Regular", "Manrope Regular", "Manrope-Regular", 0x40, 400),
    "Manrope-Bold.ttf": ("Manrope", "Bold", "Manrope Bold", "Manrope-Bold", 0x20, 700),
    "Manrope-SemiBold.ttf": ("Manrope SemiBold", "Regular", "Manrope SemiBold", "Manrope-SemiBold", 0x40, 600),
}

for fname, (family, sub, full, ps, fs_sel, weight) in SPEC.items():
    f = TTFont(D + fname)
    name = f["name"]
    for rec in list(name.names):
        if rec.nameID in (1, 2, 3, 4, 6, 16, 17):
            name.removeNames(nameID=rec.nameID)
    for pid, eid, lid in ((3, 1, 0x409), (1, 0, 0)):
        name.setName(family, 1, pid, eid, lid)
        name.setName(sub, 2, pid, eid, lid)
        name.setName(f"{full};Jasmin", 3, pid, eid, lid)
        name.setName(full, 4, pid, eid, lid)
        name.setName(ps, 6, pid, eid, lid)
    os2 = f["OS/2"]
    os2.usWeightClass = weight
    os2.fsSelection = (os2.fsSelection & ~0x61) | fs_sel  # regular / bold bits only
    f["head"].macStyle = 1 if sub == "Bold" else 0
    f.save(D + fname)
    print(fname, "->", family, sub)
