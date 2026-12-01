# Jasmin Secret · 茉莉秘境

Site d’une agence de voyage privée conçu pour une clientèle chinoise, autour du concept « Trois Tunisie, un seul voyage » : le Nord (forêts de Kroumirie, Aïn Draham, Tabarka, Dougga, Bulla Regia, El Kef), le Sahel (Monastir, Sousse, Mahdia, El Jem) et le Sud (Douz, Tozeur, Chebika, Tataouine, Matmata, Djerba), avec 10 circuits. Chinois par défaut, français et anglais, guide mandarinophone et cuisine chinoise en option, paiement WeChat Pay / Alipay / UnionPay / carte (simulé), contact WeChat.

**Projet universitaire.** L’agence Jasmin Secret, fondée par Yasmine Dhaou et basée avenue Habib Bourguiba à Monastir, est en cours d’immatriculation : aucune réservation ni aucun paiement réel n’est effectué. Le site ne montre aucun faux avis ni aucun faux numéro de licence. Une fois déployé (`NEXT_PUBLIC_SITE_URL` autre que `localhost`), il affiche un bandeau discret « Projet universitaire – aucune réservation réelle ».

![Accueil](docs/screenshots/home-1440.png)

## Installation

Prérequis : Node.js 20 ou plus récent (testé avec Node 24 et npm 11).

```bash
npm install
cp .env.example .env          # puis renseigner AUTH_SECRET (voir ci-dessous)
npx prisma db push            # crée la base SQLite prisma/dev.db
npx prisma db seed            # données de démonstration (relançable : la base est vidée puis recréée)
npm run dev                   # http://localhost:3000
```

`AUTH_SECRET` signe les sessions ; pour en générer un (32 octets aléatoires, en base 64) :

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"
```

`npm run db:setup` enchaîne les deux commandes Prisma. Pour la production : `npm run build` puis `npm start`.

`npm run dev` (dossier `.next-dev`) et `npm run build` / `npm start` (dossier `.next`) peuvent tourner en même temps sans se gêner. Le client Prisma est généré par `npm install` et `prisma db push` ; après une modification de `schema.prisma`, relancer `npx prisma db push`.

En développement, chaque page est compilée à sa première visite (5 à 10 secondes, une seule fois) : pour juger de la vitesse du site, utiliser `npm run build && npm start`. Le script `npm run dev` lance `next dev` sans Turbopack, volontairement : dans Next 15.5, `next dev --turbopack` ignore le loader d’images personnalisé et casse les pages qui affichent des photos. Ne pas ajouter l’option.

Avec npm 11, les scripts d’installation des paquets sont bloqués par défaut ; ceux qui sont nécessaires (Prisma, esbuild, SWC) sont autorisés dans `allowScripts` du `package.json`.

## Comptes de démonstration

| Rôle | Email | Mot de passe |
|---|---|---|
| Administrateur | `admin@jasminsecret.tn` | `Admin1234!` |
| Client | `client@demo.cn` | `Client1234!` |

En mode démo, le bouton « Remplir avec le compte de démonstration » de la page de connexion complète les champs avec le compte client. Le mode démo (`DEMO_MODE` dans `lib/site.ts`) est actif par défaut sur cette machine, se coupe avec `DEMO_MODE="false"` dans `.env` et n’est jamais actif sur un site déployé (`NEXT_PUBLIC_SITE_URL` hors `localhost`) : le bouton n’existe pas et les identifiants ne sont pas envoyés au navigateur.

Le client de démonstration a déjà trois réservations (dont une à moins de 30 jours du départ, donc non annulable en ligne), une demande sur-mesure traitée et deux circuits en favoris. Trois autres clients alimentent le tableau de bord.

## Parcours à tester

1. Ouvrir un circuit, choisir une date, le nombre de voyageurs et des options : le prix se met à jour en direct.
2. « Continuer » : connexion (ou création de compte), puis retour automatique au récapitulatif avec la sélection conservée.
3. Accepter les CGV, choisir WeChat Pay, Alipay, UnionPay ou carte : QR code factice ou formulaire de carte, vérification simulée de 2 secondes.
4. Page de confirmation avec la référence (`JS-2026-XXXXXX`). La réservation passe de `PENDING` à `CONFIRMED`.
5. L’email de confirmation est envoyé via un compte de test Ethereal créé automatiquement : le lien d’aperçu s’affiche dans la console du serveur (`[mail] Preview: https://ethereal.email/message/...`). Même chose pour l’accusé de réception sur-mesure et les réponses envoyées depuis l’administration.

| Récapitulatif | Paiement | Confirmation |
|---|---|---|
| ![](docs/screenshots/flow-summary.png) | ![](docs/screenshots/flow-payment.png) | ![](docs/screenshots/flow-confirmation.png) |

## Fonctionnalités

**Site public** (`/` en chinois, `/fr/…`, `/en/…`)
- Intro : une porte bleue cloutée sur un mur blanchi, encadrée de deux jasmins grimpants, s’ouvre en 3D sur la page à chaque chargement complet ; la même porte, en version courte, accompagne chaque changement de page (désactivée si `prefers-reduced-motion`).
- Accueil, dans l’ordre : hero « Trois Tunisie, un seul voyage » (fenêtre en arche couronnée de jasmin, parallaxe), les trois régions (panneaux en arche et carte de la Tunisie), mosaïque de photos, manifeste, trois circuits phares en arches, « La Tunisie que l’on ne montre pas », bande d’expériences qui défile, « Nos engagements » (voyages privés, guide mandarinophone, équipe locale à Monastir), appel au sur-mesure avec WeChat.
- Circuits : filtres région, durée, budget et thème, tri, état vide. Les filtres fonctionnent aussi sans JavaScript (formulaire GET).
- Détail circuit : programme jour par jour en accordéon, carte Leaflet de l’itinéraire, galerie, inclus / non inclus, hébergements, bloc vertical « Pourquoi les voyageurs l’adorent » pensé pour Xiaohongshu, formulaire de réservation latéral collant (et barre de réservation fixe sur mobile), favoris.
- Expériences, sur-mesure (formulaire en 5 étapes, enregistré en base), journal (articles en base), agence, FAQ, contact (formulaire, WeChat, carte), mentions légales, CGV, confidentialité, pages 404 et erreur.
- Prix en euros avec conversion indicative en yuans (1 € = 7,8 ¥). Les tarifs évitent le chiffre 4 et privilégient le 8.
- Connexion, inscription, mot de passe oublié et nouveau mot de passe, dans le même style : une carte blanche centrée (440 px au plus) dont le sommet est une arche de porte de Sidi Bou Saïd, fin contour bleu profond et ombre très douce, sur le fond crème du site avec la ferronnerie à très faible opacité ; en haut de la carte, la fleur de jasmin du favicon, le titre et un sous-titre d’une ligne ; une fine frise de céramique bleue sous la carte. Pas de photo. Œil pour afficher le mot de passe, « Se souvenir de moi », « Mot de passe oublié ? », bouton de chargement ; à l’inscription, indicateur de robustesse et case CGV + confidentialité obligatoire.
- Mot de passe oublié (`/mot-de-passe-oublie`) : la page explique la démarche en trois étapes, puis envoie un lien (email Ethereal, lien d’aperçu dans la console du serveur), valable une heure et utilisable une seule fois ; il mène à `/mot-de-passe-oublie/nouveau`, puis retour à la connexion avec un message de confirmation. La réponse est la même qu’un compte existe ou non.

**Espace client** `/compte` : réservations (détail, paiement à finaliser, annulation en ligne si le départ est à plus de 30 jours), demandes sur-mesure et réponses de l’agence, favoris, profil (nom, téléphone, WeChat, langue).

**Administration** `/admin` (rôle `ADMIN`, interface en français)
- Tableau de bord : chiffre d’affaires confirmé, réservations, taux de conversion, panier moyen, CA par mois et circuits les plus vendus (Recharts), avec les données en tableau.
- CRUD circuits (textes en 3 langues, jours du programme avec coordonnées, galerie, publié / brouillon, mise en avant). Un circuit qui a des réservations ne peut pas être supprimé : on le repasse en brouillon.
- CRUD expériences et articles.
- Réservations : recherche, filtres (statut, circuit, dates), changement de statut, export CSV (UTF-8 avec BOM pour Excel) avec les mêmes filtres.
- Demandes sur-mesure et messages : traité / non traité, réponse enregistrée et envoyée par email.
- Utilisateurs : changement de rôle. On ne peut pas retirer son propre rôle d’administrateur.

![Tableau de bord](docs/screenshots/admin-1440.png)

## Stack

Next.js 15 (App Router) · TypeScript strict · Tailwind CSS 4 · Prisma 6 + SQLite · Auth.js v5 (identifiants, bcrypt, sessions JWT) · next-intl 4 · react-hook-form + zod · Leaflet / react-leaflet (tuiles OpenStreetMap) · Recharts · Nodemailer + Ethereal · lucide-react.

```
app/
  [locale]/            pages publiques, espace client et parcours de réservation
  admin/               back-office (layout racine distinct, en français)
  api/auth/            route Auth.js
  api/admin/reservations/  export CSV
  sitemap.ts, robots.ts, icon.svg
components/            layout, ui, tours, booking, forms, account, admin, map, legal
lib/
  actions/             Server Actions (auth, réservation, compte, formulaires, admin)
  content/             FAQ et pages légales (3 langues)
  validators.ts        schémas zod partagés client / serveur
  pricing.ts           calcul du prix (aperçu client et montant serveur)
  images.ts            photothèque vérifiée
messages/              chaînes d’interface zh / fr / en
prisma/                schéma, seed et contenus du seed
middleware.ts          langues + protection /compte, /reservation et /admin
```

## Choix techniques

- **Prix calculé côté serveur.** Le widget affiche un aperçu avec la même fonction (`lib/pricing.ts`), mais le montant enregistré est toujours recalculé à partir de la base.
- **Sécurité.** Toutes les entrées passent par zod. Les routes `/admin` sont protégées par le middleware (JWT) **et** chaque page, action et l’export CSV revérifient le rôle en base : un retrait du rôle administrateur est immédiat. Les URL de retour après connexion sont limitées aux chemins relatifs du site. Les formulaires publics ont un champ piège contre les robots.
- **Langues.** Chinois sans préfixe d’URL, `/fr` et `/en` sinon ; pas de redirection automatique selon le navigateur, le sélecteur 中文 / FR / EN garde la page courante. Champs traduisibles en base : `titleZh`, `titleFr`, `titleEn`, etc. Métadonnées, `hreflang`, Open Graph et sitemap par langue ; JSON-LD pour les circuits, les articles et la FAQ.
- **Images.** `next/image` avec un loader personnalisé (`lib/image-loader.ts`) : pour Unsplash, il demande au CDN la largeur exacte (format AVIF/WebP automatique) ; pour les photos locales de `public/photos`, il choisit la variante 640, 1080 ou 1800 px. Aucun original de plusieurs mégaoctets n’est téléchargé côté serveur.
- **Sessions.** JWT signés avec `AUTH_SECRET` : 30 jours avec « Se souvenir de moi », 12 heures sans (le jeton porte l’heure de connexion ; au-delà, le callback `jwt` renvoie `null` et la session est supprimée).
- **Réinitialisation du mot de passe sans table** (`lib/password-reset.ts`) : le lien contient l’identifiant du compte et une expiration, signés (HMAC-SHA256) avec `AUTH_SECRET` et l’empreinte actuelle du mot de passe. Dès que le mot de passe change, l’empreinte change et tous les liens émis avant cessent de fonctionner.
- **Polices** via `next/font` : Instrument Serif et Manrope pour le latin, Noto Serif SC et Noto Sans SC pour le chinois (découpées par plages Unicode, non préchargées).
- **Rendu dynamique** pour les pages publiques : contenu modifiable dans l’administration et en-tête dépendant de la session.
- **Enums** : SQLite ne les gère pas de façon fiable dans Prisma ; les statuts sont des chaînes typées par les constantes de `lib/constants.ts` et validées par zod.

## Photographies

Les photos viennent d’Unsplash (licence Unsplash) et de Wikimedia Commons (CC BY, CC BY-SA ou CC0). Les crédits complets (source, auteur, licence, retouches) sont dans [docs/credits.md](docs/credits.md) ; le photographe est aussi crédité sous chaque image, et l’attribution des images Commons figure dans les mentions légales. Les photos Commons (Nord, Sahel, Matmata, Chenini…) sont hébergées dans `public/photos` en 640, 1080 et 1800 px ; les jasmins détourés dans `public/decor`.

Règle : **une photo, un seul endroit.** Chaque photo appartient à un seul circuit, une seule expérience, un seul article ou une seule section de page, et ne réapparaît qu’en vignette de ce même élément. Elle est vérifiée après chaque ajout de photo (propriétaires lus en base, puis parcours de toutes les pages du sitemap).

## Contenu vérifié

Visa (FAQ, vérifié en novembre 2026) : les passeports chinois ordinaires sont exemptés de visa pour un séjour touristique de 90 jours maximum. L’exemption s’applique aux groupes depuis 2017 et a été étendue aux voyageurs individuels en 2023 ; la réservation d’hôtel et le billet retour sont exigés à la frontière.

## Vérifications effectuées

- `npm run build` (types et ESLint) sans erreur.
- Parcours complet de réservation testé dans un navigateur réel (Edge piloté par Playwright) : prix identique entre le widget et le serveur, retour au récapitulatif après connexion, CGV obligatoires, paiement simulé, confirmation, email Ethereal.
- 42 scénarios fonctionnels : inscription et validation, favoris, profil, sur-mesure en 5 étapes, contact, règles d’annulation, refus d’accès admin et CSV pour un client, pages admin, filtres et export CSV, changement de statut, édition et dépublication d’un circuit, protection contre la suppression, réponses aux messages.
- Connexion, inscription, mot de passe oublié et nouveau mot de passe à 375, 1024 et 1920 px, en français, chinois et anglais : 18 vérifications (ordre de tabulation, focus visible, œil, erreurs sous les champs, bouton de démonstration, robustesse, CGV, inscription, envoi du lien, email Ethereal, nouveau mot de passe, lien refusé à la deuxième utilisation, même réponse pour une adresse inconnue).
- Audit des photos (une photo, un seul endroit) : 27 pages (le sitemap plus la connexion et l’inscription, qui n’ont plus de photo), 127 photos, aucune répétition.
- Toutes les pages publiques dans les 3 langues à 375, 768, 1280 et 1920 px : code HTTP, absence de défilement horizontal, `alt` sur toutes les images, aucune image cassée, un seul `h1` par page, aucune erreur console.

## Limites connues

- L’agence est un projet : elle est en cours d’immatriculation et n’a ni licence ni avis de voyageurs ; les coordonnées (adresse, téléphone, email, WeChat) servent à la démonstration.
- Le paiement est une simulation : aucune passerelle n’est appelée et les QR codes ne sont pas scannables.
- Les tests (scénarios fonctionnels, captures, mesures de performance, audit des photos) ont été lancés avec des scripts Playwright qui ne sont pas versionnés dans le dépôt.
- SQLite convient au développement et à la démonstration, pas à la production (un seul fichier, écritures concurrentes limitées, pas de sauvegarde ni de réplication) : en production, passer Prisma sur PostgreSQL ou MySQL.
- L’interface d’administration n’existe qu’en français.
- La promotion d’un utilisateur au rôle administrateur prend effet à sa prochaine connexion (le retrait est immédiat).
- Les tuiles OpenStreetMap affichent les noms de lieux dans leur langue locale.
- L’expiration à 12 heures d’une session sans « Se souvenir de moi » est vérifiée par le code, pas par un test (il faudrait attendre 12 heures).

## Captures

| Circuits | Détail d’un circuit | Mobile |
|---|---|---|
| ![](docs/screenshots/fr_circuits-1440.png) | ![](docs/screenshots/fr_circuits_ksour-et-etoiles-du-sud-1440.png) | ![](docs/screenshots/home-375.png) |

| Sur-mesure | Espace client | Admin · circuits |
|---|---|---|
| ![](docs/screenshots/fr_sur-mesure-1440.png) | ![](docs/screenshots/fr_compte-1440.png) | ![](docs/screenshots/admin_circuits-1440.png) |
