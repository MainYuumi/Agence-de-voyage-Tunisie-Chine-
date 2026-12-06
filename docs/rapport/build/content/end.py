import os, re
ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "..", ".."))

def extract(path, start_pat, end_pat=None, max_lines=60):
    text = open(os.path.join(ROOT, path), encoding="utf8").read().replace("\r\n", "\n").split("\n")
    i = next(k for k, l in enumerate(text) if re.search(start_pat, l))
    j = i + 1
    if end_pat:
        j = next(k for k in range(i + 1, len(text)) if re.search(end_pat, text[k])) + 1
    return "\n".join(text[i:min(j, i + max_lines)])

def build(R):
    R.h1("Conclusion générale et perspectives", numbered=False)
    R.p("Le projet a atteint son objectif principal : produire un site complet, en trois langues, qui présente la Tunisie en trois régions, permet de réserver un circuit privé avec un prix fiable, donne à l’agence un outil de gestion protégé, et encadre trois fonctions d’intelligence artificielle de façon à ce qu’elles ne puissent ni inventer un lieu ni un prix. Les choix techniques ont été guidés par une contrainte constante : une seule personne développe et exploite le site. Elle explique le monolithe, les pages statiques, les services gérés, et le recours aux tests automatisés comme substitut d’une équipe de relecture.")
    R.p("Le projet assume aussi ses limites. Le paiement Konnect n’a pas encore été éprouvé hors d’un simulateur ; le site fonctionne donc, en attendant les clés, par demande de devis, un mode qui a été conçu comme une fonction à part entière et non comme un pis-aller. L’agence est en cours d’immatriculation, ce qui retarde les identifiants légaux et l’encaissement réel. La performance mobile n’atteint son objectif que sur une page sur quatre, et la dernière exécution de l’intégration continue échoue aux tests de bout en bout : ces deux points sont documentés plutôt que masqués.")
    R.heading(2, "Perspectives", numbered=False)
    R.bullets([
        "**Paiement réel.** Obtenir les clés Konnect, vérifier le comportement réel de l’API lors des premiers paiements en environnement d’essai, puis passer en mode réel une fois les identifiants légaux renseignés. Étudier un prestataire acceptant WeChat Pay et Alipay, pour lever la principale limite commerciale.",
        "**Domaine en `.tn`.** Réserver un nom de domaine national, mettre à jour l’adresse publique et le widget Turnstile, et renforcer la confiance de la clientèle locale.",
        "**Mini-programme WeChat.** Proposer une entrée dans l’écosystème chinois, avec partage direct des circuits.",
        "**Back-office trilingue.** Traduire l’interface d’administration, aujourd’hui en français seulement.",
        "**Avis réels.** Ajouter des témoignages vérifiés lorsque des voyageurs auront effectué un circuit.",
        "**Qualité continue.** Corriger l’échec de la CI, stabiliser le test du jeton Turnstile, mesurer Lighthouse sur le site en ligne, et automatiser les remboursements.",
    ])

    R.h1("Webographie et bibliographie", numbered=False)
    R.p("Les trois premières références sont des articles de presse consultés le 6 décembre 2026 pour la partie « contexte » ; les autres renvoient à la documentation officielle des outils utilisés, sans date de consultation.", align="left")
    refs = [
        "L’Économiste Maghrébin, « Les Chinois n’ont plus besoin de visa pour venir en Tunisie », 10 octobre 2023. https://www.leconomistemaghrebin.com/2023/10/10/les-chinois-nont-plus-besoin-de-visa-pour-venir-en-tunisie/",
        "Global Times, « Tunisia implements visa-free entry for Chinese travelers », octobre 2023. https://globaltimes.cn/page/202310/1299459.shtml",
        "Kapitalis, « Tourisme : les Chinois exonérés de visa en Tunisie », février 2017. https://kapitalis.com/tunisie/?p=83474",
        "Vercel, Next.js, documentation (App Router, Server Actions, rendu statique et régénération incrémentale). https://nextjs.org/docs",
        "Prisma, documentation (schéma, migrations, client). https://www.prisma.io/docs",
        "Auth.js, documentation. https://authjs.dev",
        "Konnect Network, documentation de l’API de paiement. https://docs.konnect.network",
        "Cloudflare, Turnstile, documentation. https://developers.cloudflare.com/turnstile/",
        "OWASP, Application Security Verification Standard. https://owasp.org/www-project-application-security-verification-standard/",
        "W3C, Web Content Accessibility Guidelines (WCAG) 2.1. https://www.w3.org/TR/WCAG21/",
        "IETF, RFC 6238, TOTP : Time-Based One-Time Password Algorithm. https://www.rfc-editor.org/rfc/rfc6238",
        "République tunisienne, loi organique n° 2004-63 du 27 juillet 2004 portant sur la protection des données à caractère personnel ; Instance nationale de protection des données personnelles (INPDP). https://www.inpdp.nat.tn",
        "Google, Web Vitals (LCP, CLS, INP). https://web.dev/articles/vitals",
        "Vercel, documentation de la plateforme. https://vercel.com/docs",
        "Neon, documentation (PostgreSQL géré, branches, pooler). https://neon.tech/docs",
        "Zod, documentation. https://zod.dev",
        "next-intl, documentation. https://next-intl.dev",
        "Playwright, documentation. https://playwright.dev",
        "Vitest, documentation. https://vitest.dev",
        "PlantUML, documentation. https://plantuml.com",
        "Google AI for Developers, documentation de l’API Gemini. https://ai.google.dev/gemini-api/docs",
    ]
    for i, r in enumerate(refs, 1):
        R.p(f"[{i}] {r}", align="left", size=10.5)

    R.h1("Annexes", numbered=False)
    R.h2_ = None
    R.heading(2, "Annexe A – Calcul du prix (extrait de `lib/pricing.ts`)", numbered=False)
    R.p("La fonction `breakdown` est partagée par les versions en euros et en dinars ; elle est utilisée à la fois par le widget et par le serveur.", align="left")
    R.code(extract("lib/pricing.ts", r"^function breakdown", r"^}", 30))
    R.heading(2, "Annexe B – Confirmation unique d’un paiement (extrait de `lib/payments.ts`)", numbered=False)
    R.code(extract("lib/payments.ts", r"^export async function markBookingPaid", r"^}", 30))
    R.heading(2, "Annexe C – Revérification du statut auprès de Konnect (extrait de `lib/payments.ts`)", numbered=False)
    R.code(extract("lib/payments.ts", r"let remote;", r"return \{ state: \"paid\", \.\.\.base \};", 40))
    R.heading(2, "Annexe D – Règles de réservation (`lib/booking-rules.ts`)", numbered=False)
    R.code(extract("lib/booking-rules.ts", r"Furthest departure", None, 16))
    R.heading(2, "Annexe E – Guide d’installation locale", numbered=False)
    R.p("Prérequis : Node.js 20 ou plus récent (testé avec Node 24) et Docker Desktop démarré.", align="left")
    R.code("""npm install
cp .env.example .env     # renseigner AUTH_SECRET ; chaque variable est documentée
npm run db:up            # PostgreSQL 18 dans Docker, port 5433
npx prisma migrate dev   # applique les migrations à jasmin_dev
npx prisma db seed       # contenus (circuits, expériences, articles)
npm run dev              # http://localhost:3000

# Qualité
npm run lint && npm run typecheck && npm run test:unit
npm run build:e2e && npm run test:e2e    # parcours Playwright sur le build de production

# Générer un secret (AUTH_SECRET, TOTP_ENCRYPTION_KEY)
node -e "console.log(require('crypto').randomBytes(32).toString('base64'))\"""")
    R.p("La mise en ligne pas à pas (Neon, Vercel, variables, Turnstile, Konnect) est décrite dans la section « Mise en ligne (Vercel + Neon) » du README du dépôt.", align="left")
