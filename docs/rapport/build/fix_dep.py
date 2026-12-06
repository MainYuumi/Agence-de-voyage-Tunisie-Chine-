s=open("svgdiag.py",encoding="utf8").read()
a=s.index("def poly(")
b=s.index("def render_all():")
new=r'''def poly(pts, label=None, lp=None, dashed=False):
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


'''
open("svgdiag.py","w",encoding="utf8").write(s[:a]+new+s[b:])
