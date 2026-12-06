from content.common import uml, shot
import os

def maybe(R, name, caption, width=16.0, crop=None, max_h=None):
    path = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "shots", name + ".png")
    if os.path.exists(path):
        R.figure(shot(name, crop=crop), caption, width_cm=width, max_h_cm=max_h)
    else:
        print("MISSING SHOT", name)

def build(R):
    R.h1("Réalisation")
    R.p("Ce chapitre présente l’environnement technique et sa justification, l’organisation du code, l’internationalisation, la direction artistique, puis les interfaces principales. Les captures d’écran sont prises sur le build de production du dépôt, avec le même jeu de données que celui du déploiement ; elles sont signalées comme telles lorsqu’elles proviennent d’un environnement local.")

    R.h2("Environnement et technologies")
    R.table("Technologies retenues et justification", ["Élément", "Choix", "Pourquoi, alternative, compromis"], [
        ["Framework", "Next.js 15 (App Router), React 19", "Rendu statique des pages publiques, Server Actions pour les mutations, une seule base de code front et back. Alternative : une API séparée (Express) plus un front ; plus de pièces à déployer et à sécuriser."],
        ["Langage", "TypeScript en mode strict", "Les erreurs de type sont des bugs détectés avant l’exécution ; indispensable avec des montants et des statuts. Aucun `any` toléré."],
        ["Style", "Tailwind CSS 4", "Direction artistique cohérente par jetons (couleurs, espacements), CSS livré réduit. Alternative : composants prêts à l’emploi, qui imposeraient leur esthétique."],
        ["Base de données", "PostgreSQL 18 (Docker en local, Neon en production)", "Transactions, énumérations natives, index, types fiables pour l’argent. Alternative : SQLite, abandonnée car peu adaptée à un déploiement serverless."],
        ["Accès aux données", "Prisma 6", "Schéma déclaratif, migrations versionnées, types générés. Alternative : requêtes SQL à la main, plus de code et plus de risques."],
        ["Authentification", "Auth.js (NextAuth 5.0.0-beta.32), mots de passe hachés avec bcryptjs, sessions JWT", "Intégré à Next.js. Version bêta, donc épinglée à la version exacte pour éviter une rupture. Double authentification écrite pour le projet (code par email, TOTP)."],
        ["Validation", "zod 4 et react-hook-form", "Un seul schéma pour le client et le serveur, donc les mêmes règles des deux côtés."],
        ["Internationalisation", "next-intl 4", "Chinois sans préfixe, `/fr`, `/en`, messages typés, métadonnées et `hreflang` par langue."],
        ["Cartes et graphiques", "Leaflet et react-leaflet, tuiles OpenStreetMap ; Recharts", "Sans clé d’API ni coût ; chargés seulement quand la page les utilise."],
        ["Animations", "Framer Motion (composeur) ; CSS et `requestAnimationFrame` ailleurs", "Le héros n’utilise plus Framer Motion : environ 50 ko de JavaScript en moins sur la page d’entrée. Animations limitées à `transform` et `opacity`."],
        ["Emails", "Nodemailer 10, SMTP Gmail", "Gratuit et suffisant à ce volume. Limite : plafond d’envoi de Gmail."],
        ["Anti-robot", "Cloudflare Turnstile", "Gratuit, moins intrusif qu’un captcha à images. Échoue fermé : sans jeton valide, rien n’est enregistré."],
        ["Paiement", "Konnect", "Passerelle tunisienne, débit en dinars, API simple. Limite : pas de WeChat Pay ni d’Alipay."],
        ["IA", "Fournisseur configurable (Anthropic, OpenAI, Gemini) ; Gemini utilisé en développement", "Pas de dépendance à un seul fournisseur. Un fournisseur de remplacement (`fake`) rend les tests déterministes."],
        ["PDF et images", "pdf-lib, sharp", "Carnet de voyage PDF ; réduction et nettoyage des images de la recherche par photo."],
        ["Qualité", "Vitest, Playwright, GitHub Actions, ESLint", "Tests rapides sans navigateur, et parcours dans un vrai navigateur sur le build de production."],
        ["Erreurs", "Sentry (facultatif)", "Actif seulement si `SENTRY_DSN` est renseigné ; aucune donnée personnelle, aucun paramètre d’URL."],
    ], widths=[2.8, 4.4, 8.8], size=8.8)
    R.p("Le projet compte environ 25 000 lignes de TypeScript, de TSX, de JSON et de schéma Prisma versionnées (hors dépendances), dont 4 281 dans `app`, 8 387 dans `components`, 6 905 dans `lib`, 2 877 dans `tests` et 2 067 dans les fichiers de messages. Le dépôt compte 206 fichiers TypeScript ou TSX d’application.")

    R.h2("Organisation du code")
    R.code("""app/
  [locale]/        pages publiques, espace client, parcours de réservation
  admin/           back-office (layout distinct, en français) ; 2fa/ et (espace)/
  api/             auth, konnect/webhook, ai/photo, admin/reservations (CSV)
components/        layout, ui, tours, booking, forms, account, admin, map
lib/               actions/, ai/, content/, pricing, payments, konnect, quote, csp...
messages/          zh.json, fr.json, en.json (623 clés chacun)
prisma/            schema.prisma, migrations/ (6), seed, seed-content, seed-demo
scripts/           create-admin.ts, test-db.ts, build-e2e.ts, compose-decor.ts
tests/             unit/ (Vitest), e2e/ (Playwright), support/ (simulateur Konnect)
.github/workflows/ ci.yml""")
    R.p("Deux règles structurent l’organisation. D’abord, la logique serveur vit dans `lib/` et dans les Server Actions, jamais dans les composants. Ensuite, l’identité légale de l’entreprise n’existe qu’à un endroit (`lib/company.ts`), alimenté par des variables d’environnement, et les variables sont validées par zod au build et au démarrage (`lib/env.ts`) : en production, une configuration invalide fait échouer le déploiement avec la liste de tous les problèmes, plutôt que de laisser tourner un site à moitié configuré.")

    R.h2("Internationalisation")
    R.p("Le chinois est la langue par défaut et n’a pas de préfixe d’adresse. Ce choix de produit place la langue de la cible à l’adresse la plus courte, mais impose une vigilance : aucune détection automatique n’est faite, pour ne pas surprendre un visiteur francophone qui arrive depuis un lien. Le contenu éditorial est saisi dans les trois langues ; l’éditeur du back-office affiche un onglet par langue avec un badge d’état, et refuse la publication tant qu’une langue est vide. Seul Noto Serif SC est chargé, uniquement pour les titres des pages chinoises, sous la forme d’un sous-ensemble de 461 caractères (80 ko) au lieu d’une police complète découpée en une vingtaine de fichiers ; un caractère absent retombe sur la police système. Le texte courant chinois utilise les polices du système (PingFang SC, Microsoft YaHei).")

    R.h2("Direction artistique « Sidi Bou Saïd »")
    R.p("L’idée directrice est que le visiteur pousse une porte bleue cloutée et entre en Tunisie. Le thème s’inspire de Sidi Bou Saïd : murs blanchis à la chaux, portes bleues, moucharabiehs, jasmin, céramique de Nabeul. Le thème est clair, coloré, haut de gamme.")
    R.table("Palette du site", ["Rôle", "Valeur"], [
        ["Fond « foulard »", "Crème-pêche `#FBF1E6` et jaune très pâle `#FBF5DC`, alternés par section"],
        ["Cartes et champs", "Blanc chaux tiède `#FFFBF5`"],
        ["Bleu Sidi Bou Saïd, bleu profond", "`#0F5BA7` ; `#0B3D6E` (texte et traits)"],
        ["Bleu ciel, jaune céramique", "`#6FB3E8` ; `#F2B33D` : couleurs de décor, jamais pour du petit texte"],
        ["Jasmin (dessin des fleurs)", "Blanc `#FFFFFF`, liseré `#B9C8D8`, cœur `#F3E6A6`, feuilles `#2E5A3A`"],
    ], widths=[5.0, 11.0], size=9.2)
    R.p("Typographie : Instrument Serif pour les titres latins, Noto Serif SC pour les titres chinois, Manrope pour le texte latin. Les jasmins sont de vraies photographies détourées, non des dessins ; leurs sources et leurs licences figurent dans `docs/credits.md`. L’intro à la porte (une porte bleue cloutée en SVG qui s’ouvre) est jouée à chaque chargement complet et entre deux pages, sauf si le visiteur demande de réduire les animations. Ce choix coûte en performance (chapitre 5), mais porte l’identité du site ; il a été optimisé plutôt que supprimé. Des règles de qualité complètent la direction artistique : pas d’emojis, pas de dégradés violets ni d’effet verre dépoli, contrastes AA, focus visible, navigation au clavier.")

    R.h2("Interfaces principales")
    R.p("Les captures suivantes sont en français pour la lisibilité du rapport ; chaque page existe aussi en chinois et en anglais.")
    R.h3("Accueil, porte d’entrée et « Trois Tunisie »")
    maybe(R, "porte-intro", "Intro de la porte bleue cloutée, jouée au chargement", 14.5)
    maybe(R, "home-fr", "Accueil, premier écran, version française", 16)
    maybe(R, "home-zh", "Accueil, version chinoise (langue par défaut, sans préfixe d’adresse)", 16)
    maybe(R, "trois-tunisie", "Section « Trois Tunisie » : trois panneaux en arche et carte", 16)
    R.h3("Catalogue et fiche circuit")
    maybe(R, "catalogue", "Catalogue : filtres et tri (région, durée, budget, thème)", 16)
    maybe(R, "fiche-circuit", "Fiche circuit : galerie, présentation et module de réservation", 16)
    maybe(R, "fiche-carte", "Fiche circuit : programme jour par jour et carte Leaflet", 16)
    maybe(R, "module-reservation", "Module de réservation avec prix calculé en temps réel", 16)
    R.h3("Demande de devis")
    maybe(R, "devis-prerempli", "Formulaire sur-mesure prérempli depuis une fiche (circuit, dates, voyageurs)", 16)
    R.h3("IA : composeur et recherche par photo")
    maybe(R, "composeur", "Composeur : une phrase devient un itinéraire de circuits réels (fournisseur d’IA de remplacement)", 16)
    maybe(R, "recherche-photo", "Recherche par photo", 16)
    R.h3("Connexion, espace client et paiement")
    maybe(R, "connexion", "Page de connexion : carte en arche, sans photo", 14)
    maybe(R, "recapitulatif", "Récapitulatif de réservation", 16)
    maybe(R, "paiement-konnect", "Page de paiement en mode Konnect (API simulée localement)", 16)
    maybe(R, "confirmation", "Confirmation de réservation", 16)
    maybe(R, "compte", "Espace client", 16)
    R.h3("Back-office")
    maybe(R, "admin-tableau", "Tableau de bord de l’administration", 16)
    maybe(R, "admin-reservations", "Liste des réservations et statuts", 16)
    maybe(R, "admin-editeur", "Éditeur de circuit : onglets de langue, galerie de photos, barre collante", 16)
    maybe(R, "admin-carnet", "Carnet de voyage : aperçu avant envoi", 16)
    maybe(R, "admin-audit", "Journal d’audit", 16)
    R.h3("Emails reçus")
    maybe(R, "email-agence-contact", "Notification à l’agence pour un message de contact", 13)
    maybe(R, "email-confirmation-client", "Email de confirmation de réservation au client", 13)
    maybe(R, "email-code-admin", "Email du code de connexion de l’administrateur", 13)
    R.h3("Mobile")
    maybe(R, "mobile-home", "Accueil à 390 pixels de large", 6.5)
