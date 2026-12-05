"""UML diagrams of the Jasmin Secret report, written as standalone SVG files."""
import os
from html import escape

OUT = os.path.join(os.path.dirname(__file__), "diag")
os.makedirs(OUT, exist_ok=True)

INK = "#1F3A5F"
HEAD = "#DCE8F5"
SOFT = "#F4F8FC"
NOTE = "#FFF8E1"
FONT = "Arial, Helvetica, sans-serif"


def svg(w, h, body):
    defs = f"""<defs>
<marker id="arr" viewBox="0 0 10 10" refX="10" refY="5" markerWidth="8" markerHeight="8" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill="{INK}"/></marker>
<marker id="open" viewBox="0 0 10 10" refX="10" refY="5" markerWidth="9" markerHeight="9" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10" fill="none" stroke="{INK}" stroke-width="1.2"/></marker>
<marker id="tri" viewBox="0 0 12 12" refX="12" refY="6" markerWidth="12" markerHeight="12" orient="auto"><path d="M0,0 L12,6 L0,12 z" fill="white" stroke="{INK}" stroke-width="1.2"/></marker>
<marker id="dia" viewBox="0 0 16 10" refX="0" refY="5" markerWidth="16" markerHeight="10" orient="auto"><path d="M0,5 L8,0 L16,5 L8,10 z" fill="{INK}"/></marker>
</defs>"""
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" width="{w}" height="{h}" font-family="{FONT}" font-size="12" fill="{INK}">{defs}{body}</svg>'


def text(x, y, s, size=12, anchor="middle", weight="normal", style="normal", fill=INK):
    return f'<text x="{x}" y="{y}" font-size="{size}" text-anchor="{anchor}" font-weight="{weight}" font-style="{style}" fill="{fill}">{escape(s)}</text>'


def line(pts, dash=False, end="arr", start=None, width=1.2):
    d = " ".join(f"{x},{y}" for x, y in pts)
    da = ' stroke-dasharray="6 4"' if dash else ""
    me = f' marker-end="url(#{end})"' if end else ""
    ms = f' marker-start="url(#{start})"' if start else ""
    return f'<polyline points="{d}" fill="none" stroke="{INK}" stroke-width="{width}"{da}{me}{ms}/>'


def save(name, content):
    with open(os.path.join(OUT, name), "w", encoding="utf-8") as f:
        f.write(content)


# ---------------------------------------------------------------- use cases
def actor(x, y, label, sub=None):
    s = f'<g stroke="{INK}" stroke-width="1.6" fill="none"><circle cx="{x}" cy="{y-34}" r="10" fill="white"/><line x1="{x}" y1="{y-24}" x2="{x}" y2="{y+4}"/><line x1="{x-16}" y1="{y-14}" x2="{x+16}" y2="{y-14}"/><line x1="{x}" y1="{y+4}" x2="{x-13}" y2="{y+26}"/><line x1="{x}" y1="{y+4}" x2="{x+13}" y2="{y+26}"/></g>'
    s += text(x, y + 44, label, 13, weight="bold")
    if sub:
        s += text(x, y + 59, sub, 10.5, style="italic")
    return s


def uc(x, y, label, w=250, h=40):
    return f'<ellipse cx="{x}" cy="{y}" rx="{w/2}" ry="{h/2}" fill="{SOFT}" stroke="{INK}" stroke-width="1.3"/>' + text(x, y + 4, label, 12)


def use_cases():
    b = []
    b.append(f'<rect x="170" y="14" width="660" height="604" rx="6" fill="white" stroke="{INK}" stroke-width="1.6"/>')
    b.append(text(500, 36, "Système « Jasmin Secret »", 14, weight="bold"))
    L, R = 345, 665
    left = [
        (70, "Consulter les circuits (filtres, tri)"),
        (118, "Consulter le détail d'un circuit"),
        (166, "Choisir la langue (zh / fr / en)"),
        (214, "Demander un voyage sur-mesure"),
        (262, "Envoyer un message de contact"),
        (318, "S'authentifier / créer un compte"),
        (392, "Réserver un circuit"),
        (452, "Payer la réservation (simulé)"),
        (500, "Annuler une réservation (> 30 j)"),
        (548, "Gérer favoris et profil"),
        (596, "Suivre ses réservations et demandes"),
    ]
    right = [
        (110, "Consulter le tableau de bord"),
        (170, "Gérer le catalogue (circuits,"),
        (240, "Gérer les réservations"),
        (306, "Traiter demandes et messages"),
        (372, "Gérer les rôles utilisateurs"),
    ]
    for y, s in left:
        b.append(uc(L, y, s, 270, 36))
    for y, s in right:
        b.append(uc(R, y, s, 270, 40 if y != 170 and y != 240 else 46))
    # two-line labels
    b.append(text(R, 186, "expériences, articles)", 12))
    b.append(text(R, 256, "(statut, filtres, export CSV)", 12))
    # actors
    b.append(actor(70, 150, "Visiteur"))
    b.append(actor(70, 470, "Client", "(authentifié)"))
    b.append(actor(930, 220, "Administrateur", "(rôle ADMIN)"))
    b.append(f'<rect x="860" y="430" width="132" height="54" fill="{SOFT}" stroke="{INK}" stroke-width="1.3"/>')
    b.append(text(926, 450, "«système»", 10.5, style="italic"))
    b.append(text(926, 468, "Service email", 12.5, weight="bold"))
    # generalisation Client -> Visiteur
    b.append(line([(70, 420), (70, 222)], end="tri"))
    # visitor associations
    for y, _ in left[:6]:
        b.append(line([(88, 135), (L - 135, y)], end=None, width=1))
    for y, _ in left[6:]:
        b.append(line([(88, 455), (L - 135, y)], end=None, width=1))
    for y, _ in right:
        b.append(line([(912, 205), (R + 135, y)], end=None, width=1))
    # admin authenticates too
    b.append(line([(912, 225), (840, 330), (480, 330), (L + 128, 322)], end=None, width=1))
    # include
    b.append(line([(L, 374), (L, 337)], dash=True, end="open"))
    b.append(text(L + 48, 360, "«include»", 10.5, style="italic"))
    b.append(line([(L, 410), (L, 433)], dash=True, end="open"))
    b.append(text(L + 48, 426, "«include»", 10.5, style="italic"))
    # email links
    b.append(line([(L + 135, 452), (860, 452)], end=None, width=1))
    b.append(line([(R + 70, 323), (R + 120, 440), (860, 440)], end=None, width=1))
    save("usecase.svg", svg(1000, 630, "".join(b)))


# ---------------------------------------------------------------- architecture
def box(x, y, w, h, title, lines=(), fill="white", head=None, size=12.5):
    s = f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="5" fill="{fill}" stroke="{INK}" stroke-width="1.3"/>'
    if head:
        s += f'<rect x="{x}" y="{y}" width="{w}" height="24" rx="5" fill="{head}" stroke="{INK}" stroke-width="1.3"/><rect x="{x+1}" y="{y+18}" width="{w-2}" height="6" fill="{head}"/>'
        s += f'<line x1="{x}" y1="{y+24}" x2="{x+w}" y2="{y+24}" stroke="{INK}" stroke-width="1.3"/>'
        s += text(x + w / 2, y + 17, title, size, weight="bold")
        ty = y + 42
    else:
        s += text(x + w / 2, y + 20, title, size, weight="bold")
        ty = y + 38
    for ln in lines:
        s += text(x + w / 2, ty, ln, 11)
        ty += 15
    return s


def architecture():
    b = []
    # tiers labels
    b.append(f'<rect x="10" y="10" width="980" height="96" rx="8" fill="{SOFT}" stroke="{INK}" stroke-dasharray="5 4"/>')
    b.append(text(24, 28, "Client", 12, anchor="start", weight="bold"))
    b.append(box(300, 30, 400, 66, "Navigateur (React 19 hydraté)", ["Leaflet · Recharts · Framer Motion · react-hook-form + zod"], head=HEAD))
    b.append(f'<rect x="10" y="130" width="740" height="452" rx="8" fill="{SOFT}" stroke="{INK}" stroke-dasharray="5 4"/>')
    b.append(text(24, 148, "Serveur Node.js — Next.js 15 (App Router)", 12, anchor="start", weight="bold"))
    b.append(box(40, 160, 680, 56, "middleware.ts", ["next-intl (zh sans préfixe, /fr, /en)  ·  Auth.js : lecture du JWT, protection /compte, /reservation, /admin"], head=HEAD))
    b.append(box(40, 240, 210, 112, "Server Components", ["pages app/[locale]/*", "back-office app/admin/*", "métadonnées, sitemap,", "JSON-LD"], head=HEAD))
    b.append(box(275, 240, 210, 112, "Server Actions", ["lib/actions/*", "auth, booking, account,", "forms, wishlist, admin"], head=HEAD))
    b.append(box(510, 240, 210, 112, "Route Handlers", ["/api/auth/[...nextauth]", "/api/admin/reservations", "(export CSV)"], head=HEAD))
    b.append(box(40, 378, 680, 92, "Couche domaine (lib/)", ["validators.ts (zod)  ·  pricing.ts (prix)  ·  booking.ts (règles de réservation)  ·  queries.ts", "admin.ts (rôle revérifié en base)  ·  mail.ts + emails.ts  ·  reference.ts  ·  images.ts (loader CDN)"], head=HEAD))
    b.append(box(40, 494, 330, 70, "Prisma ORM 6", ["client typé, transactions"], head=HEAD))
    b.append(box(390, 494, 330, 70, "SQLite", ["prisma/dev.db (13 modèles)"], head=HEAD))
    b.append(f'<rect x="770" y="130" width="220" height="452" rx="8" fill="{SOFT}" stroke="{INK}" stroke-dasharray="5 4"/>')
    b.append(text(784, 148, "Services externes", 12, anchor="start", weight="bold"))
    b.append(box(785, 170, 190, 70, "CDN Unsplash", ["images redimensionnées", "(AVIF / WebP)"], head=HEAD))
    b.append(box(785, 268, 190, 70, "OpenStreetMap", ["tuiles de la carte"], head=HEAD))
    b.append(box(785, 366, 190, 70, "SMTP Ethereal", ["emails de test", "(Nodemailer)"], head=HEAD))
    # arrows
    b.append(line([(500, 96), (500, 160)], start="arr"))
    b.append(text(510, 128, "HTTPS (pages RSC, actions)", 10.5, anchor="start", style="italic"))
    for x in (145, 380, 615):
        b.append(line([(x, 216), (x, 240)]))
        b.append(line([(x, 352), (x, 378)]))
    b.append(line([(205, 470), (205, 494)]))
    b.append(line([(370, 529), (390, 529)]))
    b.append(line([(700, 63), (880, 63), (880, 170)]))
    b.append(line([(700, 75), (860, 75), (860, 120), (930, 120), (930, 268)]))
    b.append(line([(720, 424), (750, 424), (750, 401), (785, 401)]))
    save("architecture.svg", svg(1000, 592, "".join(b)))


# ---------------------------------------------------------------- class diagram
def klass(x, y, w, name, attrs, stereo=None):
    lh = 15
    hh = 38 if stereo else 26
    h = hh + 8 + lh * len(attrs)
    s = f'<rect x="{x}" y="{y}" width="{w}" height="{h}" fill="white" stroke="{INK}" stroke-width="1.3"/>'
    s += f'<rect x="{x}" y="{y}" width="{w}" height="{hh}" fill="{HEAD}" stroke="{INK}" stroke-width="1.3"/>'
    if stereo:
        s += text(x + w / 2, y + 14, f"«{stereo}»", 10, style="italic")
        s += text(x + w / 2, y + 30, name, 13, weight="bold")
    else:
        s += text(x + w / 2, y + 18, name, 13, weight="bold")
    ty = y + hh + 16
    for a in attrs:
        s += text(x + 8, ty, a, 10.8, anchor="start")
        ty += lh
    return s, h


def classes():
    b = []
    C = {}

    def add(key, x, y, w, attrs, stereo=None):
        s, h = klass(x, y, w, key, attrs, stereo)
        b.append(s)
        C[key] = (x, y, w, h)

    add("User", 20, 20, 210, ["id : String «PK»", "email : String «unique»", "passwordHash : String", "name : String", "phone, wechatId : String?", "preferredLocale : String", "role : CLIENT | ADMIN", "createdAt : DateTime"])
    add("Booking", 300, 20, 220, ["id : String «PK»", "reference : String «unique»", "startDate : DateTime", "travelers : Int", "status : PENDING | CONFIRMED", "             | CANCELLED", "baseEur, optionsEur : Int", "totalEur : Int", "notes : String?"])
    add("Tour", 600, 20, 230, ["id : String «PK»", "slug : String «unique»", "title / subtitle {Zh,Fr,En}", "description {Zh,Fr,En}", "included / excluded {Zh,Fr,En}", "accommodations {Zh,Fr,En}", "whyLove {Zh,Fr,En}", "region, theme : String", "durationDays : Int", "priceEur : Int", "singleSupplementEur : Int", "heroImage : String", "published, featured : Boolean", "sortOrder : Int"])
    add("TourDay", 880, 20, 170, ["dayNumber : Int", "title {Zh,Fr,En}", "description {Zh,Fr,En}", "place : String", "lat, lng : Float"])
    add("TourImage", 880, 190, 170, ["url : String", "alt {Zh,Fr,En}", "credit : String", "width, height : Int", "sortOrder : Int"])
    add("Testimonial", 880, 360, 170, ["name : String", "city {Zh,Fr,En}", "quote {Zh,Fr,En}", "sortOrder : Int"])
    add("BookingOption", 260, 330, 190, ["code : MANDARIN_GUIDE", "  | SINGLE_ROOM | AIRPORT_", "  TRANSFER | CHINESE_CUISINE", "quantity : Int", "unitEur, totalEur : Int"])
    add("Payment", 470, 330, 175, ["method : WECHAT | ALIPAY", "      | UNIONPAY | CARD", "amountEur : Int", "status : PENDING | SUCCEEDED", "      | FAILED | REFUNDED", "transactionId : String?", "paidAt : DateTime?"])
    add("Wishlist", 680, 330, 160, ["createdAt : DateTime", "«unique» (userId, tourId)"])
    add("CustomRequest", 20, 300, 210, ["name, email : String", "phone, wechatId : String?", "startDate, endDate : DateTime?", "flexibleDates : Boolean", "adults, children : Int", "interests, budget : String", "guideLanguage : zh | fr | both", "message, reply : String?", "status : NEW | HANDLED", "locale : String"])
    # standalone contents
    b.append(f'<rect x="10" y="505" width="1050" height="170" rx="6" fill="none" stroke="{INK}" stroke-dasharray="5 4"/>')
    b.append(text(24, 523, "Contenus éditoriaux indépendants (gérés dans le back-office)", 11.5, anchor="start", weight="bold"))
    add("Experience", 40, 537, 230, ["slug : String «unique»", "title / description / place {Zh,Fr,En}", "durationHours : Float", "priceEur : Int", "image, imageCredit : String", "published : Boolean"])
    add("Article", 410, 537, 230, ["slug : String «unique»", "title / excerpt / body {Zh,Fr,En}", "coverImage, coverCredit : String", "author : String", "published : Boolean", "publishedAt : DateTime"])
    add("ContactMessage", 780, 537, 230, ["name, email : String", "wechatId : String?", "subject, message : String", "locale : String", "status : NEW | HANDLED", "reply : String?"])

    def mult(x, y, s, anchor="middle"):
        return text(x, y, s, 11, anchor=anchor, weight="bold")

    # User 1 -- 0..* Booking
    b.append(line([(230, 70), (300, 70)], end=None)); b.append(mult(240, 64, "1", "start")); b.append(mult(292, 64, "0..*", "end"))
    b.append(text(265, 86, "effectue", 10, style="italic"))
    # Tour 1 -- 0..* Booking
    b.append(line([(520, 70), (600, 70)], end=None)); b.append(mult(528, 64, "0..*", "start")); b.append(mult(592, 64, "1", "end"))
    b.append(text(560, 86, "concerne", 10, style="italic"))
    # Tour <>-- TourDay (composition)
    b.append(line([(830, 70), (880, 70)], end=None, start="dia")); b.append(mult(872, 64, "1..*", "end"))
    # Tour <>-- TourImage
    b.append(line([(830, 230), (880, 230)], end=None, start="dia")); b.append(mult(872, 224, "0..*", "end"))
    # Tour -- Testimonial
    b.append(line([(830, 255), (856, 255), (856, 400), (880, 400)], end=None)); b.append(mult(862, 272, "0..1", "start")); b.append(mult(872, 394, "0..*", "end"))
    # Booking <>-- BookingOption
    bk = C["Booking"]
    b.append(line([(355, bk[1] + bk[3]), (355, 330)], end=None, start="dia")); b.append(mult(362, 322, "0..*", "start"))
    # Booking <>-- Payment
    b.append(line([(500, bk[1] + bk[3]), (500, 330)], end=None, start="dia")); b.append(mult(507, 322, "0..1", "start"))
    # Tour 1 -- Wishlist ; User 1 -- Wishlist
    tr = C["Tour"]
    b.append(line([(760, tr[1] + tr[3]), (760, 330)], end=None)); b.append(mult(767, tr[1] + tr[3] + 14, "1", "start")); b.append(mult(767, 322, "0..*", "start"))
    us = C["User"]
    b.append(line([(200, us[1] + us[3]), (200, 286), (660, 286), (660, 360), (680, 360)], end=None)); b.append(mult(206, us[1] + us[3] + 14, "1", "start")); b.append(mult(674, 354, "0..*", "end"))
    # User 0..1 -- CustomRequest
    b.append(line([(80, us[1] + us[3]), (80, 300)], end=None)); b.append(mult(86, us[1] + us[3] + 14, "0..1", "start")); b.append(mult(86, 294, "0..*", "start"))
    save("classes.svg", svg(1070, 685, "".join(b)))


# ---------------------------------------------------------------- sequence
def sequence(name, lifelines, msgs, w, top=20, step=32, frames=(), extra_h=40):
    xs = {}
    b = []
    for i, (key, label, kind) in enumerate(lifelines):
        x = lifelines_x[name][i]
        xs[key] = x
    h = top + 60 + step * len(msgs) + extra_h
    for key, label, kind in lifelines:
        x = xs[key]
        b.append(f'<line x1="{x}" y1="{top+44}" x2="{x}" y2="{h-10}" stroke="{INK}" stroke-width="1" stroke-dasharray="5 4"/>')
        if kind == "actor":
            b.append(f'<g stroke="{INK}" stroke-width="1.5" fill="none"><circle cx="{x}" cy="{top+6}" r="6" fill="white"/><line x1="{x}" y1="{top+12}" x2="{x}" y2="{top+26}"/><line x1="{x-10}" y1="{top+17}" x2="{x+10}" y2="{top+17}"/><line x1="{x}" y1="{top+26}" x2="{x-8}" y2="{top+36}"/><line x1="{x}" y1="{top+26}" x2="{x+8}" y2="{top+36}"/></g>')
            b.append(text(x, top + 50 - 2, label, 11.5, weight="bold"))
        else:
            bw = max(110, len(label) * 7.2 + 16)
            b.append(f'<rect x="{x-bw/2}" y="{top}" width="{bw}" height="34" rx="3" fill="{HEAD}" stroke="{INK}" stroke-width="1.3"/>')
            b.append(text(x, top + 21, label, 11.5, weight="bold"))
    y0 = top + 70
    ys = []
    for i, m in enumerate(msgs):
        y = y0 + i * step
        ys.append(y)
    for (i1, i2, label, x1, x2) in frames:
        fy1, fy2 = ys[i1] - 12, ys[i2] + 10
        b.append(f'<rect x="{x1}" y="{fy1}" width="{x2-x1}" height="{fy2-fy1}" fill="none" stroke="{INK}" stroke-width="1"/>')
        b.append(f'<path d="M{x1},{fy1} h44 v12 l-6,6 h-38 z" fill="{HEAD}" stroke="{INK}" stroke-width="1"/>')
        b.append(text(x1 + 4, fy1 + 13, "alt", 10.5, anchor="start", weight="bold"))
        b.append(text(x1 + 50, fy1 + 13, label, 10.5, anchor="start", style="italic"))
    n = 0
    for i, (a, c, label, kind) in enumerate(msgs):
        y = ys[i]
        if kind == "gap":
            continue
        n += 1
        xa, xc = xs[a], xs[c]
        if a == c:
            b.append(line([(xa, y - 8), (xa + 34, y - 8), (xa + 34, y + 6), (xa + 3, y + 6)]))
            b.append(text(xa + 40, y + 2, label, 11, anchor="start"))
        else:
            dash = kind == "ret"
            off = 3 if xc > xa else -3
            b.append(line([(xa, y), (xc - off, y)], dash=dash, end="open" if dash else "arr"))
            b.append(f'<rect x="{min(xa, xc) + 6}" y="{y-15}" width="{abs(xc-xa)-12}" height="12" fill="white" opacity="0.85"/>')
            b.append(text((xa + xc) / 2, y - 5, label, 11))
        b.append(text(14, y + 4, str(n), 9.5, anchor="start", fill="#5A6F88"))
    save(name, svg(w, h, "".join(b)))


lifelines_x = {
    "seq-booking.svg": [45, 205, 355, 515, 680, 830, 975],
    "seq-admin.svg": [60, 220, 410, 600, 780],
}


def seq_booking():
    L = [("cl", "Client", "actor"), ("nav", "Navigateur", "box"), ("mw", "Middleware", "box"), ("srv", "Serveur Next.js", "box"), ("dom", "Domaine (lib)", "box"), ("db", "Prisma / SQLite", "box"), ("mail", "Email", "box")]
    M = [
        ("cl", "nav", "date, voyageurs, options", "call"),
        ("nav", "nav", "computePrice() : aperçu", "call"),
        ("nav", "mw", "GET /reservation?…", "call"),
("", "", "", "gap"),
        ("mw", "nav", "302 → /connexion", "ret"),
        ("nav", "mw", "connexion, retour", "call"),
        ("mw", "srv", "requête autorisée (JWT)", "call"),
        ("srv", "dom", "resolveBooking(requête)", "call"),
        ("dom", "db", "circuit publié ? date ≥ J+14", "call"),
        ("db", "dom", "Tour", "ret"),
        ("dom", "dom", "computePrice() : montant de référence", "call"),
        ("srv", "nav", "récapitulatif", "ret"),
        ("cl", "nav", "CGV acceptées", "call"),
        ("nav", "srv", "createBooking(données) [Server Action]", "call"),
        ("srv", "db", "Booking PENDING + options + Payment PENDING", "call"),
        ("srv", "nav", "redirect /reservation/{réf}/paiement", "ret"),
        ("cl", "nav", "moyen de paiement", "call"),
        ("nav", "srv", "confirmPayment(réf, méthode)", "call"),
        ("srv", "db", "transaction : SUCCEEDED + CONFIRMED", "call"),
        ("srv", "mail", "email de confirmation", "call"),
        ("srv", "nav", "page de confirmation", "ret"),
    ]
    sequence("seq-booking.svg", L, M, 1040, step=33, frames=[(3, 5, "[aucune session]", 140, 420)])


def seq_admin():
    L = [("ad", "Utilisateur", "actor"), ("mw", "Middleware", "box"), ("pg", "Page / Action admin", "box"), ("guard", "requireAdmin (lib/admin)", "box"), ("db", "Prisma / SQLite", "box")]
    M = [
        ("ad", "mw", "GET /admin/reservations", "call"),
        ("mw", "mw", "lit le JWT (session, rôle)", "call"),
("", "", "", "gap"),
        ("mw", "ad", "302 /connexion  |  302 /", "ret"),
        ("mw", "pg", "requête transmise", "call"),
        ("pg", "guard", "requireAdminPage()", "call"),
        ("guard", "db", "SELECT role FROM User", "call"),
        ("db", "guard", "role", "ret"),
("", "", "", "gap"),
        ("guard", "ad", "redirect / (page)  |  ForbiddenError (action)", "ret"),
        ("pg", "db", "requête filtrée (statut, circuit, dates)", "call"),
        ("pg", "ad", "page rendue / export CSV", "ret"),
    ]
    sequence("seq-admin.svg", L, M, 880, frames=[(2, 3, "[pas de session | rôle ≠ ADMIN dans le JWT]", 30, 330), (8, 9, "[rôle ≠ ADMIN en base]", 30, 640)], extra_h=30)


# ---------------------------------------------------------------- states
def state(x, y, w, label, fill=SOFT):
    return f'<rect x="{x}" y="{y}" width="{w}" height="38" rx="16" fill="{fill}" stroke="{INK}" stroke-width="1.4"/>' + text(x + w / 2, y + 24, label, 12.5, weight="bold")


def start(x, y):
    return f'<circle cx="{x}" cy="{y}" r="8" fill="{INK}"/>'


def end(x, y):
    return f'<circle cx="{x}" cy="{y}" r="10" fill="white" stroke="{INK}" stroke-width="1.5"/><circle cx="{x}" cy="{y}" r="6" fill="{INK}"/>'


def states():
    b = []
    # Booking
    b.append(f'<rect x="10" y="10" width="560" height="300" rx="8" fill="none" stroke="{INK}" stroke-dasharray="5 4"/>')
    b.append(text(24, 30, "Booking.status", 13, anchor="start", weight="bold"))
    b.append(start(40, 150))
    b.append(state(110, 131, 130, "PENDING"))
    b.append(state(400, 60, 140, "CONFIRMED"))
    b.append(state(400, 220, 140, "CANCELLED"))
    b.append(end(470, 290))
    b.append(line([(48, 150), (110, 150)]))
    b.append(text(78, 140, "createBooking", 10.5, style="italic"))
    b.append(line([(240, 140), (400, 79)]))
    b.append(text(318, 92, "confirmPayment()", 10.5, style="italic"))
    b.append(text(318, 105, "[paiement réussi]", 10.5, style="italic"))
    b.append(line([(240, 160), (400, 239)]))
    b.append(text(300, 222, "annulation client", 10.5, style="italic", anchor="end"))
    b.append(text(300, 235, "[départ > J+30] ou admin", 10.5, style="italic", anchor="end"))
    b.append(line([(470, 98), (470, 220)]))
    b.append(text(478, 150, "annulation client", 10.5, style="italic", anchor="start"))
    b.append(text(478, 163, "[départ > J+30]", 10.5, style="italic", anchor="start"))
    b.append(text(478, 176, "ou admin", 10.5, style="italic", anchor="start"))
    b.append(line([(470, 258), (470, 280)]))
    # Payment
    b.append(f'<rect x="590" y="10" width="400" height="300" rx="8" fill="none" stroke="{INK}" stroke-dasharray="5 4"/>')
    b.append(text(604, 30, "Payment.status", 13, anchor="start", weight="bold"))
    b.append(start(620, 90))
    b.append(state(660, 71, 120, "PENDING"))
    b.append(state(850, 71, 120, "SUCCEEDED"))
    b.append(state(660, 220, 120, "FAILED"))
    b.append(state(850, 220, 120, "REFUNDED"))
    b.append(line([(628, 90), (660, 90)]))
    b.append(line([(780, 90), (850, 90)]))
    b.append(text(815, 80, "payé", 10.5, style="italic"))
    b.append(line([(720, 109), (720, 220)]))
    b.append(text(728, 160, "réservation", 10.5, style="italic", anchor="start"))
    b.append(text(728, 173, "annulée avant", 10.5, style="italic", anchor="start"))
    b.append(text(728, 186, "paiement", 10.5, style="italic", anchor="start"))
    b.append(line([(910, 109), (910, 220)]))
    b.append(text(902, 160, "réservation", 10.5, style="italic", anchor="end"))
    b.append(text(902, 173, "payée annulée", 10.5, style="italic", anchor="end"))
    b.append(text(902, 186, "(client)", 10.5, style="italic", anchor="end"))
    # Requests
    b.append(f'<rect x="10" y="330" width="980" height="90" rx="8" fill="none" stroke="{INK}" stroke-dasharray="5 4"/>')
    b.append(text(24, 350, "CustomRequest.status / ContactMessage.status", 13, anchor="start", weight="bold"))
    b.append(start(360, 385))
    b.append(state(400, 366, 120, "NEW"))
    b.append(state(700, 366, 120, "HANDLED"))
    b.append(line([(368, 385), (400, 385)]))
    b.append(line([(520, 378), (700, 378)]))
    b.append(text(610, 370, "traitée / réponse envoyée", 10.5, style="italic"))
    b.append(line([(700, 394), (520, 394)]))
    b.append(text(610, 410, "rouverte par l'admin", 10.5, style="italic"))
    save("states.svg", svg(1000, 430, "".join(b)))


use_cases()
architecture()
classes()
seq_booking()
seq_admin()
states()
print("ok", sorted(os.listdir(OUT)))
