"""Hand-laid-out use case and deployment diagrams (clean straight lines), rendered to PNG with Edge via Playwright."""
import os, subprocess, json
from html import escape

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, "uml")
INK, BLUE, LIGHT, SOFT, NOTE = "#0B3D6E", "#0F5BA7", "#EAF2FB", "#FFFBF5", "#FFF8E1"
FONT = "Arial, Helvetica, sans-serif"


def head(w, h):
    return (f'<svg xmlns="http://www.w3.org/2000/svg" width="{w}" height="{h}" viewBox="0 0 {w} {h}" font-family="{FONT}" font-size="15" fill="{INK}">'
            f'<defs><marker id="a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="9" markerHeight="9" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill="{INK}"/></marker>'
            f'<marker id="o" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="9" markerHeight="9" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10" fill="none" stroke="{INK}" stroke-width="1.4"/></marker>'
            f'<marker id="t" viewBox="0 0 12 12" refX="11" refY="6" markerWidth="12" markerHeight="12" orient="auto"><path d="M0,0 L12,6 L0,12 z" fill="white" stroke="{INK}" stroke-width="1.3"/></marker></defs>'
            f'<rect width="{w}" height="{h}" fill="white"/>')


def text_lines(x, y, s, size=15, anchor="middle", weight="normal", italic=False, fill=INK):
    lines = s.split("\n")
    out = []
    y0 = y - (len(lines) - 1) * size * 0.6
    for i, l in enumerate(lines):
        out.append(f'<text x="{x}" y="{y0 + i * size * 1.2 + size * 0.35:.1f}" text-anchor="{anchor}" font-size="{size}" font-weight="{weight}" font-style="{"italic" if italic else "normal"}" fill="{fill}">{escape(l)}</text>')
    return "".join(out)


def actor(x, y, name, stereotype=None):
    s = (f'<circle cx="{x}" cy="{y-30}" r="11" fill="#FBF1E6" stroke="{INK}" stroke-width="1.6"/>'
         f'<path d="M{x},{y-19} L{x},{y+14} M{x-18},{y-8} L{x+18},{y-8} M{x},{y+14} L{x-15},{y+38} M{x},{y+14} L{x+15},{y+38}" stroke="{INK}" stroke-width="1.6" fill="none"/>')
    s += text_lines(x, y + 58, name, 14, weight="bold")
    if stereotype: s += text_lines(x, y + 76, f"«{stereotype}»", 12, italic=True)
    return s


def usecase_diagram(name, title, ovals, left, right, rels, gens=(), width=1500, oval_w=330, oval_h=58, gap=16):
    """ovals: [(key, label)]; left/right: [(actor name, [oval keys], stereotype)]; rels: [(from, to, 'include'|'extend')];
    gens: [(child actor name, parent actor name)]."""
    n = len(ovals)
    top = 90
    pitch = oval_h + gap
    H = top + n * pitch + 40
    cx = width / 2
    pos = {k: (cx, top + i * pitch + oval_h / 2) for i, (k, _) in enumerate(ovals)}
    s = head(width, H)
    bx0, bx1 = cx - oval_w / 2 - 120, cx + oval_w / 2 + 160
    s += f'<rect x="{bx0}" y="30" width="{bx1-bx0}" height="{H-50}" rx="10" fill="none" stroke="#8FA8C2" stroke-width="1.6"/>'
    s += text_lines(cx, 52, title, 17, weight="bold")
    # lines from actors
    def place(actors, side):
        ys = []
        for a in actors:
            yy = sum(pos[k][1] for k in a[1]) / len(a[1])
            ys.append(yy)
        # keep actors apart
        for i in range(1, len(ys)):
            if ys[i] - ys[i-1] < 130: ys[i] = ys[i-1] + 130
        return ys
    ay = {}
    lines = ""
    for side, actors in (("L", left), ("R", right)):
        ys = place(actors, side)
        for a, yy in zip(actors, ys):
            ax = 150 + (len(actors) - 1 - actors.index(a)) * 0 if side == "L" else width - 130
            if side == "L": ax = 130 + 0
            ay[a[0]] = (ax, yy)
            for k in a[1]:
                ox, oy = pos[k]
                if side == "L":
                    x0, x1 = ax + 20, ox - oval_w / 2
                else:
                    x0, x1 = ax - 20, ox + oval_w / 2
                lines += f'<line x1="{x0}" y1="{yy-8}" x2="{x1}" y2="{oy}" stroke="{INK}" stroke-width="1.3"/>'
    s += lines
    for i, (k, label) in enumerate(ovals):
        x, y = pos[k]
        s += f'<ellipse cx="{x}" cy="{y}" rx="{oval_w/2}" ry="{oval_h/2}" fill="{LIGHT}" stroke="{BLUE}" stroke-width="1.6"/>' + text_lines(x, y, label, 14.5)
    # include / extend arcs on the right
    for a, b, kind in rels:
        (x1, y1), (x2, y2) = pos[a], pos[b]
        dx = 70 + abs(y2 - y1) * 0.18
        sx = x1 + oval_w / 2 * 0.86
        ex = x2 + oval_w / 2 * 0.86
        if kind == "extend": sx, ex = ex, sx; y1, y2 = y2, y1  # arrow points from the extension to the extended case
        mid = (y1 + y2) / 2
        s += f'<path d="M{sx},{y1+ (oval_h/2*0.5 if y2>y1 else -oval_h/2*0.5)} C{sx+dx},{y1} {ex+dx},{y2} {ex},{y2+(-oval_h/2*0.5 if y2>y1 else oval_h/2*0.5)}" fill="none" stroke="{INK}" stroke-width="1.3" stroke-dasharray="7 5" marker-end="url(#a)"/>'
        s += text_lines(max(sx, ex) + dx * 0.78 + 28, mid, f"«{kind}»", 12.5, italic=True)
    for name_, (ax, yy) in ay.items():
        stereo = next((a[2] for a in left + right if a[0] == name_), None)
        s += actor(ax, yy, name_, stereo)
    for child, parent in gens:
        (cx_, cy_), (px, py) = ay[child], ay[parent]
        s += f'<line x1="{cx_}" y1="{cy_-44}" x2="{px}" y2="{py+86}" stroke="{INK}" stroke-width="1.3" marker-end="url(#t)"/>'
    s += "</svg>"
    return s, width, H


def box(x, y, w, h, title, fill=SOFT, stroke=INK, dash=False, title_size=15):
    d = ' stroke-dasharray="6 4"' if dash else ""
    return f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="9" fill="{fill}" stroke="{stroke}" stroke-width="1.6"{d}/>' + text_lines(x + w / 2, y + 20, title, title_size, weight="bold")


def item(x, y, w, h, label, fill=LIGHT):
    return f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="6" fill="{fill}" stroke="{BLUE}" stroke-width="1.4"/>' + text_lines(x + w / 2, y + h / 2, label, 13.5)


def arrow(x1, y1, x2, y2, label=None, dashed=False, lx=None, ly=None, curve=None):
    d = ' stroke-dasharray="7 5"' if dashed else ""
    if curve:
        path = f'<path d="M{x1},{y1} Q{curve[0]},{curve[1]} {x2},{y2}" fill="none" stroke="{INK}" stroke-width="1.4"{d} marker-end="url(#a)"/>'
    else:
        path = f'<line x1="{x1}" y1="{y1}" x2="{x2}" y2="{y2}" stroke="{INK}" stroke-width="1.4"{d} marker-end="url(#a)"/>'
    if label:
        lx = lx if lx is not None else (x1 + x2) / 2
        ly = ly if ly is not None else (y1 + y2) / 2
        w = len(label) * 7 + 8
        path += f'<rect x="{lx-w/2}" y="{ly-10}" width="{w}" height="19" fill="white" opacity="0.92"/>' + text_lines(lx, ly, label, 12.5)
    return path


def poly(pts, label=None, lp=None, dashed=False):
    d = ' stroke-dasharray="7 5"' if dashed else ""
    out = f'<polyline points="{" ".join(f"{x},{y}" for x, y in pts)}" fill="none" stroke="{INK}" stroke-width="1.4"{d} marker-end="url(#a)"/>'
    if label:
        lx, ly = lp
        w = len(label) * 7 + 10
        out += f'<rect x="{lx-w/2}" y="{ly-10}" width="{w}" height="20" fill="white"/>' + text_lines(lx, ly, label, 12.5)
    return out


def deployment():
    W, H = 1500, 800
    s = head(W, H)
    s += box(40, 30, 330, 130, "Poste du visiteur") + item(70, 70, 270, 70, "Navigateur\n(Chrome, Edge, Safari)")
    s += box(1130, 30, 330, 130, "GitHub") + item(1160, 70, 270, 70, "Dépôt et GitHub Actions (CI)")
    s += box(380, 250, 700, 190, "Vercel (région iad1, Washington D.C.)")
    s += item(410, 295, 290, 110, "Pages statiques\n(réseau de diffusion,\nrégénération toutes les heures)") + item(740, 295, 310, 110, "Fonctions serverless\n(Server Actions, routes API,\nmiddleware)")
    s += box(40, 600, 330, 170, "Neon (AWS US East 2, Ohio)") + item(80, 645, 250, 100, "PostgreSQL 18\n16 tables\n(connexion poolée)")
    s += box(410, 600, 330, 170, "Google") + item(440, 635, 270, 50, "Gmail SMTP (port 465)") + item(440, 700, 270, 50, "API Gemini")
    s += box(780, 600, 280, 170, "Cloudflare") + item(810, 645, 220, 100, "Turnstile\n(script chargé par le navigateur,\nvérification côté serveur)")
    s += box(1100, 600, 360, 170, "Konnect (Tunisie)") + item(1130, 645, 300, 100, "API de paiement\n(environnement d'essai)")
    s += poly([(160, 160), (160, 205), (450, 205), (450, 250)], "HTTPS, pages", (305, 205))
    s += poly([(250, 160), (250, 180), (1010, 180), (1010, 250)], "HTTPS, actions et API", (630, 180))
    s += poly([(1295, 160), (1295, 300), (1080, 300)], "déploiement à chaque push", (1295, 230))
    s += poly([(770, 405), (770, 470), (205, 470), (205, 600)], "TLS (base de données)", (480, 470))
    s += poly([(800, 405), (800, 500), (500, 500), (500, 600)], "SMTP", (650, 500))
    s += poly([(830, 405), (830, 530), (640, 530), (640, 600)], "HTTPS", (735, 530))
    s += poly([(880, 405), (880, 530), (920, 530), (920, 600)])
    s += poly([(1000, 405), (1000, 470), (1240, 470), (1240, 600)], "init-payment, GET /payments", (1120, 470))
    s += poly([(1380, 600), (1380, 395), (1080, 395)], "webhook (GET)", (1380, 520), dashed=True)
    s += "</svg>"
    return s, W, H


def render_all():
    jobs = []
    specs = {}
    # Global use case
    ov = [("U1", "Consulter circuits, expériences, journal"), ("U2", "Changer de langue (zh, fr, en)"), ("U3", "Demander un devis / voyage sur-mesure"),
          ("U4", "Écrire à l'agence"), ("U5", "Composer un voyage par la description"), ("U6", "Rechercher par photo"), ("U7", "S'inscrire, confirmer son email"),
          ("U8", "S'authentifier"), ("U9", "Réserver un circuit"), ("U10", "Payer en ligne"), ("U11", "Gérer son compte, favoris, réservations"),
          ("U12", "Gérer le catalogue et le journal"), ("U13", "Traiter réservations, demandes, messages"), ("U14", "Envoyer un carnet de voyage"), ("U15", "Tableau de bord et journal d'audit")]
    specs["usecase-global"] = usecase_diagram("g", "Jasmin Secret", ov,
        left=[("Visiteur", ["U1", "U2", "U3", "U4", "U5", "U6", "U7"], None), ("Client", ["U8", "U9", "U10", "U11"], None), ("Administrateur", ["U12", "U13", "U14", "U15"], None)],
        right=[("Fournisseur d'IA", ["U5", "U6"], "système"), ("Konnect", ["U10"], "système")],
        rels=[("U9", "U8", "include"), ("U10", "U9", "include")], gens=[("Client", "Visiteur"), ("Administrateur", "Client")], width=1500)
    specs["usecase-visiteur"] = usecase_diagram("v", "Espace public", [
        ("A1", "Parcourir le catalogue (région, durée, budget, thème, tri)"), ("A2", "Voir la fiche d'un circuit (programme, carte, prix)"), ("A3", "Lire expériences et journal"),
        ("A4", "Demander un devis"), ("A5", "Voyage sur-mesure en cinq étapes"), ("A9", "Résoudre la vérification anti-robot"), ("A6", "Écrire à l'agence"),
        ("A7", "Composer un voyage"), ("A8", "Rechercher par photo"), ("A10", "S'inscrire")],
        left=[("Visiteur", ["A1", "A2", "A3", "A4", "A5", "A6", "A7", "A8", "A10"], None)], right=[("Fournisseur d'IA", ["A7", "A8"], "système")],
        rels=[("A2", "A1", "extend"), ("A4", "A5", "include"), ("A5", "A9", "include"), ("A6", "A9", "include")], width=1300, oval_w=380)
    specs["usecase-client"] = usecase_diagram("c", "Espace client", [
        ("B1", "Se connecter (5 essais, Turnstile)"), ("B2", "Choisir date, voyageurs, options"), ("B3", "Valider le récapitulatif (CGV)"), ("B4", "Payer sur Konnect"),
        ("B5", "Consulter ses réservations"), ("B6", "Annuler en ligne (plus de 30 jours avant le départ)"), ("B7", "Gérer ses favoris"), ("B8", "Modifier son profil"),
        ("B9", "Suivre ses demandes"), ("B10", "Réinitialiser son mot de passe")],
        left=[("Client", ["B1", "B2", "B3", "B4", "B5", "B6", "B7", "B8", "B9", "B10"], None)], right=[("Konnect", ["B4"], "système")],
        rels=[("B3", "B2", "include"), ("B4", "B3", "include"), ("B6", "B5", "extend")], width=1300, oval_w=400)
    specs["usecase-admin"] = usecase_diagram("a", "Back-office", [
        ("D1", "Se connecter (mot de passe et code par email)"), ("D2", "Tableau de bord (graphiques)"), ("D3", "Gérer circuits, expériences, articles (3 langues)"), ("D4", "Publier ou dépublier"),
        ("D5", "Changer le statut d'une réservation"), ("D6", "Exporter en CSV"), ("D7", "Répondre aux demandes et messages"), ("D8", "Prévisualiser puis envoyer un carnet (PDF)"),
        ("D9", "Gérer codes de secours et méthode 2FA"), ("D10", "Consulter le journal d'audit")],
        left=[("Administrateur", ["D1", "D2", "D3", "D5", "D6", "D7", "D8", "D9", "D10"], None)], right=[],
        rels=[("D3", "D4", "include"), ("D2", "D1", "include"), ("D5", "D1", "include")], width=1300, oval_w=420)
    specs["deployment"] = deployment()
    for name, (svg, w, h) in specs.items():
        p = os.path.join(OUT, name + ".svg")
        open(p, "w", encoding="utf8").write(svg)
        jobs.append({"svg": p, "png": os.path.join(OUT, name + ".png"), "w": w, "h": h})
    json.dump(jobs, open(os.path.join(HERE, "svgjobs.json"), "w"))
    subprocess.run(["node", os.path.join(HERE, "svg2png.mjs"), os.path.join(HERE, "svgjobs.json")], check=True)


if __name__ == "__main__":
    render_all()
