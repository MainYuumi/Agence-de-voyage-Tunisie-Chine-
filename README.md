# Jasmin Secret · 茉莉秘境

Site d’une agence de voyage privée conçu pour une clientèle chinoise, autour du concept « Trois Tunisie, un seul voyage » : le Nord (forêts de Kroumirie, Aïn Draham, Tabarka, Dougga, Bulla Regia, El Kef), le Sahel (Monastir, Sousse, Mahdia, El Jem) et le Sud (Douz, Tozeur, Chebika, Tataouine, Matmata, Djerba), avec 10 circuits. Chinois par défaut, français et anglais, guide mandarinophone et cuisine chinoise en option, paiement WeChat Pay / Alipay / UnionPay / carte (simulé), contact WeChat.

**Projet universitaire.** L’agence Jasmin Secret, fondée par Yasmine Dhaou et basée avenue Habib Bourguiba à Monastir, est en cours d’immatriculation : aucune réservation ni aucun paiement réel n’est effectué. Le site ne montre aucun faux avis ni aucun faux numéro de licence. En mode démo (`DEMO_MODE`, voir [Modes et configuration](#modes-et-configuration)), il affiche un bandeau discret « Projet universitaire – aucune réservation réelle ».

![Accueil](docs/screenshots/home-1440.png)

## Installation

Prérequis : Node.js 20 ou plus récent (testé avec Node 24 et npm 11) et Docker Desktop démarré (PostgreSQL 18 tourne dans un conteneur).

```bash
npm install
cp .env.example .env          # puis renseigner AUTH_SECRET (voir ci-dessous) ; chaque variable y est documentée
npm run db:up                 # PostgreSQL 18 dans Docker, port 5433 (bases jasmin_dev et jasmin_test)
npx prisma migrate dev        # applique les migrations de prisma/migrations à jasmin_dev
npx prisma db seed            # en mode démo : données de démonstration (relançable : la base est vidée puis recréée)
npm run dev                   # http://localhost:3000
```

**Base de données locale** (`docker-compose.yml`). Le service `db` (image `postgres:18-alpine`, conteneur `jasmin-secret-db`, utilisateur et mot de passe `jasmin`) écoute sur le port **5433**, pour ne pas gêner un PostgreSQL déjà installé sur 5432. Les données sont dans le volume nommé `jasmin-pgdata` : `npm run db:down` arrête le conteneur sans les perdre (`docker compose down -v` efface le volume). Au premier démarrage, `docker/postgres-init/01-test-database.sql` crée la base `jasmin_test`, séparée de `jasmin_dev` ; `npm run db:test:reset` la met à jour (`prisma migrate deploy`) et la remplit avec les données de démonstration, sans toucher à `jasmin_dev`.

**Migrations versionnées** (`prisma/migrations`). Après une modification de `schema.prisma` : `npm run db:migrate -- --name <changement>` crée la migration, l’applique et régénère le client ; la migration est commitée avec le schéma. En production : `npm run db:deploy` (`prisma migrate deploy`) applique les migrations en attente, sans jamais réinitialiser la base. `prisma db push` n’est plus utilisé. `npm run db:setup` enchaîne `migrate deploy` et le seed.

`AUTH_SECRET` signe les sessions ; pour en générer un (32 octets aléatoires, en base 64) :

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"
```

Pour la production : `npm run build` puis `npm start`. `npm run typecheck` vérifie les types sans construire.

`npm run dev` (dossier `.next-dev`) et `npm run build` / `npm start` (dossier `.next`) peuvent tourner en même temps sans se gêner. Le client Prisma est généré par `npm install` et `prisma migrate dev`.

En développement, chaque page est compilée à sa première visite (5 à 10 secondes, une seule fois) : pour juger de la vitesse du site, utiliser `npm run build && npm start`. Le script `npm run dev` lance `next dev` sans Turbopack, volontairement : dans Next 15.5, `next dev --turbopack` ignore le loader d’images personnalisé et casse les pages qui affichent des photos. Ne pas ajouter l’option.

Avec npm 11, les scripts d’installation des paquets sont bloqués par défaut ; ceux qui sont nécessaires (Prisma, esbuild, SWC) sont autorisés dans `allowScripts` du `package.json`.

## Comptes de démonstration

| Rôle | Email | Mot de passe |
|---|---|---|
| Administrateur | `admin@jasminsecret.tn` | `Admin1234!` |
| Client | `client@demo.cn` | `Client1234!` |

Ces comptes n’existent qu’en mode démo : ils sont créés par le seed de démonstration. Le bouton « Remplir avec le compte de démonstration » de la page de connexion complète les champs avec le compte client ; hors mode démo, le bouton n’existe pas et les identifiants ne sont pas envoyés au navigateur.

Le client de démonstration a déjà trois réservations (dont une à moins de 30 jours du départ, donc non annulable en ligne), une demande sur-mesure traitée et deux circuits en favoris. Trois autres clients alimentent le tableau de bord.

## Modes et configuration

**`DEMO_MODE`** (`lib/demo-mode.ts`) : `true` en local, `false` en production. Vide, il suit l’adresse du site : actif pour `localhost`, coupé partout ailleurs.

| | `DEMO_MODE=true` | `DEMO_MODE=false` |
|---|---|---|
| Bandeau « Projet universitaire – aucune réservation réelle » | affiché | absent |
| Bouton « Remplir avec le compte de démonstration » | affiché | absent |
| `npx prisma db seed` | base vidée, puis contenus + comptes, réservations et messages de démo | contenus seulement, rien n’est supprimé |
| Paiement simulé | disponible | disponible tant que Konnect n’est pas branché (phase 5) |
| Emails sans `SMTP_USER` | compte de test Ethereal (aperçu dans la console) | refusé : SMTP obligatoire |
| Clés Turnstile vides | clés de test Cloudflare (toujours valides) | refusé en production : vraies clés obligatoires |
| Configuration de production | souple | stricte (voir ci-dessous) |

**Validation des variables d’environnement** (`lib/env.ts`, zod). Elle tourne au `next build` (dans `next.config.ts`) et au démarrage du serveur (`instrumentation.ts`, qui affiche `[env] OK · production · mode démo coupé`). En production, `AUTH_SECRET` doit faire 32 caractères au moins et ne pas être `change-me` ; hors mode démo, `NEXT_PUBLIC_SITE_URL` doit être une adresse publique en `https://` et `DATABASE_URL` / `DIRECT_URL` ne peuvent pas désigner une base sur `localhost`. Partout, ces deux URL doivent être des URL PostgreSQL (`postgresql://…`). Sinon, le build échoue et le serveur répond 500 sur toutes les pages, avec la liste de tous les problèmes dans les journaux :

```
Configuration invalide, l'application ne démarre pas :
  - AUTH_SECRET : 32 caractères aléatoires au moins en production (voir README)
  - DATABASE_URL : base locale refusée hors mode démo
```

Chaque variable est documentée dans `.env.example`.

**Seeds.** Les contenus (circuits, expériences, articles) sont dans `prisma/seed-content.ts`, partagés par les deux seeds. Ils sont retrouvés par leur slug ; les contenus déjà en base sont conservés (ils ont pu être modifiés dans l’administration).

```bash
npx prisma db seed              # selon DEMO_MODE : démonstration ou production
npm run db:seed:prod            # production, quel que soit DEMO_MODE : contenus manquants seulement
npx tsx prisma/seed.ts --production --overwrite   # réécrit aussi les contenus existants depuis les fichiers du seed
```

Le seed de démonstration (`prisma/seed-demo.ts`) vide la base : il n’est jamais lancé hors mode démo.

**Premier administrateur** (`scripts/create-admin.ts`). Le seed de production ne crée aucun compte :

```bash
ADMIN_EMAIL="vous@exemple.com" ADMIN_PASSWORD="…" npm run admin:create
```

Le mot de passe fait 12 caractères au moins, avec minuscule, majuscule, chiffre et symbole. `ADMIN_NAME` est facultatif (« Yasmine Dhaou » par défaut). Si l’adresse existe déjà, le script remplace son mot de passe et lui donne le rôle `ADMIN`. Les valeurs sont lues dans l’environnement (ou dans `.env`), jamais en argument, pour ne pas rester dans l’historique du terminal ; retirer `ADMIN_PASSWORD` une fois le compte créé.

## Emails et anti-spam

**Envoi** (`lib/mail.ts`, Nodemailer). Avec `SMTP_USER` renseigné, les emails partent par SMTP : Gmail par défaut (`smtp.gmail.com`, port 465 en SSL). `SMTP_PASS` est alors un **mot de passe d’application** Google (compte Google › Sécurité › Validation en deux étapes › Mots de passe des applications), pas le mot de passe du compte. L’expéditeur est `MAIL_FROM`, par défaut `"Jasmin Secret" <SMTP_USER>` : Gmail n’envoie qu’au nom du compte ou de ses alias vérifiés. Sans `SMTP_USER`, un compte de test **Ethereal** prend le relais, en mode démo seulement : rien n’arrive dans une vraie boîte, le lien d’aperçu s’affiche dans la console du serveur (`[mail] Preview: https://ethereal.email/message/...`). Hors mode démo, l’application refuse de démarrer sans `SMTP_USER`, `SMTP_PASS` et `AGENCY_INBOX`.

**Ce qui est envoyé** (`lib/notifications.ts`, modèles dans `lib/emails.ts`) :

| Événement | À l’agence (`AGENCY_INBOX`, en français) | Au client (dans sa langue : zh, fr, en) |
|---|---|---|
| Message de contact | « [Jasmin Secret] Nouveau message – *nom* » | accusé de réception avec la copie du message |
| Demande sur-mesure | « [Jasmin Secret] Nouvelle demande sur-mesure – *nom* » | accusé de réception (réponse sous 48 h) |
| Réservation confirmée (paiement) | « [Jasmin Secret] Nouvelle réservation *JS-…* – *nom* » | confirmation avec le récapitulatif |
| Réponse depuis `/admin` | | la réponse |
| Mot de passe oublié | | le lien (une heure, une seule utilisation) |

Chaque notification contient tous les champs saisis et un bouton vers la fiche dans l’administration (`/admin/messages#m-…`, `/admin/demandes#r-…`, la fiche est mise en évidence ; `/admin/reservations?q=JS-…`). Son `Reply-To` est l’adresse du client : répondre depuis la boîte de l’agence écrit directement au client. Tous les emails envoyés aux clients ont `AGENCY_INBOX` en `Reply-To`. Mise en page sobre aux couleurs du site (fond crème-pêche, carte blanc chaux, filet bleu Sidi Bou Saïd, titre serif bleu profond).

**Si l’envoi échoue**, le message, la demande ou la réservation reste enregistré et le visiteur voit sa confirmation : les emails partent après la réponse (`after()` de Next.js), et l’erreur est journalisée en JSON (`{"event":"mail.failed",…}`, sans l’adresse complète du destinataire, seulement son domaine).

**Anti-spam des formulaires de contact et sur-mesure** :
- **Cloudflare Turnstile** (`components/forms/Turnstile.tsx`, `lib/turnstile.ts`) : le widget, le plus souvent invisible, fournit un jeton à usage unique, vérifié côté serveur auprès de Cloudflare avant tout enregistrement. Sans jeton, jeton refusé ou Cloudflare injoignable, le formulaire affiche « Merci de valider la vérification anti-robot » et rien n’est enregistré. Clés `TURNSTILE_SITE_KEY` / `TURNSTILE_SECRET_KEY` (tableau de bord Cloudflare › Turnstile › Add widget, avec le domaine du site) ; vides, ce sont les clés de test de Cloudflare.
- **3 envois par heure et par adresse IP** et par formulaire (`lib/rate-limit.ts`, table `RateLimitHit`) : au quatrième, le visiteur est invité à réessayer plus tard ou à écrire sur WeChat. La base garde une empreinte HMAC de l’IP (avec `AUTH_SECRET`), jamais l’IP elle-même, et les entrées de plus d’un jour sont effacées.
- Le **champ piège** caché est conservé.

**Tester les vrais emails** : renseigner `SMTP_USER`, `SMTP_PASS` et `AGENCY_INBOX` dans `.env`, relancer le serveur, envoyer un message depuis `/fr/contact` avec une adresse à soi : la notification arrive dans `AGENCY_INBOX`, l’accusé de réception dans la boîte saisie.

## Parcours à tester

1. Ouvrir un circuit, choisir une date, le nombre de voyageurs et des options : le prix se met à jour en direct.
2. « Continuer » : connexion (ou création de compte), puis retour automatique au récapitulatif avec la sélection conservée.
3. Accepter les CGV, choisir WeChat Pay, Alipay, UnionPay ou carte : QR code factice ou formulaire de carte, vérification simulée de 2 secondes.
4. Page de confirmation avec la référence (`JS-2026-XXXXXX`). La réservation passe de `PENDING` à `CONFIRMED`.
5. L’email de confirmation part au client et une notification à l’agence (voir [Emails et anti-spam](#emails-et-anti-spam)) ; sans SMTP configuré, en mode démo, ils passent par Ethereal et leur lien d’aperçu s’affiche dans la console du serveur.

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
- Mot de passe oublié (`/mot-de-passe-oublie`) : la page explique la démarche en trois étapes, puis envoie un lien par email (SMTP, ou Ethereal en mode démo), valable une heure et utilisable une seule fois ; il mène à `/mot-de-passe-oublie/nouveau`, puis retour à la connexion avec un message de confirmation. La réponse est la même qu’un compte existe ou non.

**Espace client** `/compte` : réservations (détail, paiement à finaliser, annulation en ligne si le départ est à plus de 30 jours), demandes sur-mesure et réponses de l’agence, favoris, profil (nom, téléphone, WeChat, langue).

**Administration** `/admin` (rôle `ADMIN`, interface en français)
- Tableau de bord : chiffre d’affaires confirmé, réservations, taux de conversion, panier moyen, CA par mois et circuits les plus vendus (Recharts), avec les données en tableau.
- Éditeur de contenu commun aux circuits, expériences et articles (fond crème uni, sans motif) :
  - **Onglets 中文 / FR / EN** : un seul onglet à la fois, pleine largeur, avec une pastille « complet / incomplet » par langue (tous les champs traduisibles, jours et images d’un circuit compris).
  - **Brouillon ou publié** : un brouillon peut être incomplet (seuls le slug et le titre FR sont obligatoires) ; la publication est refusée tant qu’une langue ou la photo est vide (même règle côté serveur, `lib/admin-validators.ts`).
  - **Photo** : bouton « Choisir une photo » (galerie de la photothèque avec vignettes, recherche par lieu en 3 langues, photos déjà utilisées ailleurs grisées avec le nom de l’élément) ; crédit et texte alternatif remplis automatiquement. Pas de téléversement pour l’instant (il demande une modification du schéma).
  - **Texte** : éditeur simple (titres, gras, italique, listes, liens) avec aperçu, stocké en markdown restreint (`lib/markdown.ts`, rendu par `components/ui/RichText.tsx`, jamais de HTML ; les anciens textes en paragraphes restent valides). Utilisé pour le texte des articles et les descriptions des circuits et des expériences.
  - **Slug** généré depuis le titre FR (modifiable, vérification d’unicité en direct) ; **auteur** choisi dans une liste (administrateurs et auteurs existants).
  - **Barre d’actions collante** en haut du formulaire (elle ne recouvre pas le contenu) : statut, « Modifications non enregistrées », Aperçu, Enregistrer (Ctrl+S), Supprimer avec confirmation ; avertissement en quittant la page ou en cliquant un lien interne avec des modifications non enregistrées.
- Circuits : jours du programme avec coordonnées, galerie, mise en avant. Un circuit qui a des réservations ne peut pas être supprimé : on le repasse en brouillon.
- Réservations : recherche, filtres (statut, circuit, dates), changement de statut, export CSV (UTF-8 avec BOM pour Excel) avec les mêmes filtres.
- Demandes sur-mesure et messages : traité / non traité, réponse enregistrée et envoyée par email.
- Utilisateurs : changement de rôle. On ne peut pas retirer son propre rôle d’administrateur.

![Tableau de bord](docs/screenshots/admin-1440.png)

## Stack

Next.js 15 (App Router) · TypeScript strict · Tailwind CSS 4 · Prisma 6 + PostgreSQL 18 (Docker en local, Neon en production) · Auth.js v5 (identifiants, bcrypt, sessions JWT) · next-intl 4 · react-hook-form + zod · Leaflet / react-leaflet (tuiles OpenStreetMap) · Recharts · Nodemailer (SMTP Gmail, Ethereal en mode démo) · Cloudflare Turnstile · lucide-react.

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
  mail.ts, emails.ts   envoi (SMTP ou Ethereal) et modèles d’emails
  notifications.ts     notification à l’agence + accusé de réception au client
  turnstile.ts, rate-limit.ts   anti-spam des formulaires publics
messages/              chaînes d’interface zh / fr / en
  env.ts               validation des variables d’environnement (zod)
  demo-mode.ts         DEMO_MODE
prisma/                schéma, migrations/ ; seed.ts (aiguillage), seed-content.ts, seed-demo.ts, seed-data/
docker-compose.yml     PostgreSQL 18 local (port 5433) ; docker/postgres-init crée jasmin_test
tests/                 tests unitaires (vitest, `npm test`)
scripts/               create-admin.ts (npm run admin:create), test-db.ts (npm run db:test:reset), load-env.ts
instrumentation.ts     contrôle de la configuration au démarrage du serveur
middleware.ts          langues + protection /compte, /reservation et /admin
```

## Choix techniques

- **Prix calculé côté serveur.** Le widget affiche un aperçu avec la même fonction (`lib/pricing.ts`), mais le montant enregistré est toujours recalculé à partir de la base.
- **Sécurité.** Toutes les entrées passent par zod. Les routes `/admin` sont protégées par le middleware (JWT) **et** chaque page, action et l’export CSV revérifient le rôle en base : un retrait du rôle administrateur est immédiat. Les URL de retour après connexion sont limitées aux chemins relatifs du site. Les formulaires publics ont Cloudflare Turnstile, une limite de 3 envois par heure et par IP et un champ piège (voir [Emails et anti-spam](#emails-et-anti-spam)).
- **Langues.** Chinois sans préfixe d’URL, `/fr` et `/en` sinon ; pas de redirection automatique selon le navigateur, le sélecteur 中文 / FR / EN garde la page courante. Champs traduisibles en base : `titleZh`, `titleFr`, `titleEn`, etc. Métadonnées, `hreflang`, Open Graph et sitemap par langue ; JSON-LD pour les circuits, les articles et la FAQ.
- **Images.** `next/image` avec un loader personnalisé (`lib/image-loader.ts`) : pour Unsplash, il demande au CDN la largeur exacte (format AVIF/WebP automatique) ; pour les photos locales de `public/photos`, il choisit la variante 640, 1080 ou 1800 px. Aucun original de plusieurs mégaoctets n’est téléchargé côté serveur.
- **Sessions.** JWT signés avec `AUTH_SECRET` : 30 jours avec « Se souvenir de moi », 12 heures sans (le jeton porte l’heure de connexion ; au-delà, le callback `jwt` renvoie `null` et la session est supprimée).
- **Réinitialisation du mot de passe sans table** (`lib/password-reset.ts`) : le lien contient l’identifiant du compte et une expiration, signés (HMAC-SHA256) avec `AUTH_SECRET` et l’empreinte actuelle du mot de passe. Dès que le mot de passe change, l’empreinte change et tous les liens émis avant cessent de fonctionner.
- **Polices** via `next/font` : Instrument Serif et Manrope pour le latin, Noto Serif SC et Noto Sans SC pour le chinois (découpées par plages Unicode, non préchargées).
- **Rendu dynamique** pour les pages publiques : contenu modifiable dans l’administration et en-tête dépendant de la session.
- **Enums** PostgreSQL natifs pour le rôle (`Role`), les statuts de réservation, de paiement (`PENDING`, `SUCCEEDED`, `FAILED`, `REFUNDED` pour une réservation confirmée puis annulée en ligne) et de demande, et le moyen de paiement. `lib/constants.ts` garde les mêmes listes pour zod et l’interface ; une vérification de types (`ENUMS_MATCH_SCHEMA`) échoue si elles divergent du schéma. La région et le thème restent des chaînes validées par zod.
- **Recherche** : PostgreSQL compare en respectant la casse ; la recherche des réservations de l’administration utilise `mode: "insensitive"`.

## Photographies

Les photos viennent d’Unsplash (licence Unsplash) et de Wikimedia Commons (CC BY, CC BY-SA ou CC0). Les crédits complets (source, auteur, licence, retouches) sont dans [docs/credits.md](docs/credits.md) ; le photographe est aussi crédité sous chaque image, et l’attribution des images Commons figure dans les mentions légales. Les photos Commons (Nord, Sahel, Matmata, Chenini…) sont hébergées dans `public/photos` en 640, 1080 et 1800 px ; les jasmins détourés dans `public/decor`.

Règle : **une photo, un seul endroit.** Chaque photo appartient à un seul circuit, une seule expérience, un seul article ou une seule section de page, et ne réapparaît qu’en vignette de ce même élément. Elle est vérifiée après chaque ajout de photo (propriétaires lus en base, puis parcours de toutes les pages du sitemap).

## Contenu vérifié

Visa (FAQ, vérifié en novembre 2026) : les passeports chinois ordinaires sont exemptés de visa pour un séjour touristique de 90 jours maximum. L’exemption s’applique aux groupes depuis 2017 et a été étendue aux voyageurs individuels en 2023 ; la réservation d’hôtel et le billet retour sont exigés à la frontière.

## Vérifications effectuées

- `npm run build` (types et ESLint) sans erreur.
- Configuration (phase 1) : validation des variables sur 7 cas (local, build local en mode démo, secret factice, secret et base manquants, adresse locale et SQLite hors mode démo, configuration de production correcte, `DEMO_MODE` invalide) ; build refusé et serveur qui répond 500 avec la liste des problèmes quand la configuration est invalide ; `next start` en mode démo avec bandeau et bouton de démonstration ; seed de démo, seed de production sur la base de démo (rien de supprimé, contenus conservés, puis réécrits avec `--overwrite`), seed de production sur une base vierge (0 compte, 0 réservation) ; `admin:create` avec mot de passe faible, email manquant, création, puis remplacement du mot de passe.
- PostgreSQL (phase 2) : migration initiale (5 enums, 12 tables) appliquée à `jasmin_dev` et `jasmin_test`, seed de démo sur les deux ; `next start` sur PostgreSQL, 21 vérifications dans Edge : pages publiques dans les 3 langues, filtre par région, détail d’un circuit, vraie 404, bandeau, connexion admin, recherche sans tenir compte de la casse (`8kq2ma`, `CLIENT@DEMO`, `张伟`), tableau de bord, pages admin, export CSV filtré, changement de statut d’une réservation (enum écrit puis relu) ; avec `DEMO_MODE=false` et une configuration de production, ni bandeau ni bouton, ni identifiants de démo dans la page.
- Emails et anti-spam (phase 3), avec Ethereal et les clés de test Turnstile, dans Edge : 3 messages de contact acceptés puis le 4e refusé dans l’heure, demande sur-mesure en 5 étapes (en anglais), paiement simulé d’une réservation (en chinois), mot de passe oublié ; 11 emails lus sur Ethereal avec le bon destinataire, la bonne langue et le bon `Reply-To` (le client pour les 5 notifications à l’agence, `AGENCY_INBOX` pour les 6 emails aux clients) ; rendu des emails vérifié. Turnstile refusé côté serveur (clé secrète de test qui échoue toujours) et jeton absent (Cloudflare bloqué) : message d’erreur, rien d’enregistré. SMTP injoignable : message enregistré, confirmation affichée, deux erreurs `mail.failed` journalisées. Validation de la configuration sur 6 cas (SMTP, `AGENCY_INBOX`, clés Turnstile de test refusées hors mode démo).
- Les vrais envois par Gmail restent à tester par l’agence (identifiants SMTP non disponibles ici).
- Parcours complet de réservation testé dans un navigateur réel (Edge piloté par Playwright) : prix identique entre le widget et le serveur, retour au récapitulatif après connexion, CGV obligatoires, paiement simulé, confirmation, email Ethereal.
- 42 scénarios fonctionnels : inscription et validation, favoris, profil, sur-mesure en 5 étapes, contact, règles d’annulation, refus d’accès admin et CSV pour un client, pages admin, filtres et export CSV, changement de statut, édition et dépublication d’un circuit, protection contre la suppression, réponses aux messages.
- Connexion, inscription, mot de passe oublié et nouveau mot de passe à 375, 1024 et 1920 px, en français, chinois et anglais : 18 vérifications (ordre de tabulation, focus visible, œil, erreurs sous les champs, bouton de démonstration, robustesse, CGV, inscription, envoi du lien, email Ethereal, nouveau mot de passe, lien refusé à la deuxième utilisation, même réponse pour une adresse inconnue).
- Éditeur du back-office (`npm test`, 17 tests : markdown, slug, complétude des langues, recherche de photos, règles brouillon / publication) et 14 vérifications dans Edge sur le port 3001 : slug généré et vérifié, onglets et pastilles, galerie (photos utilisées grisées), barre collante après défilement, Ctrl+S, création puis redirection, publication bloquée avec une langue vide, aperçu, rendu public du markdown, avertissement en quittant, suppression avec confirmation, ouverture d’un circuit et d’une expérience.
- Audit des photos (une photo, un seul endroit) : 27 pages (le sitemap plus la connexion et l’inscription, qui n’ont plus de photo), 127 photos, aucune répétition.
- Toutes les pages publiques dans les 3 langues à 375, 768, 1280 et 1920 px : code HTTP, absence de défilement horizontal, `alt` sur toutes les images, aucune image cassée, un seul `h1` par page, aucune erreur console.

## Limites connues

- L’agence est un projet : elle est en cours d’immatriculation et n’a ni licence ni avis de voyageurs ; les coordonnées (adresse, téléphone, email, WeChat) servent à la démonstration.
- Le paiement est une simulation : aucune passerelle n’est appelée et les QR codes ne sont pas scannables.
- Les tests (scénarios fonctionnels, captures, mesures de performance, audit des photos) ont été lancés avec des scripts Playwright qui ne sont pas versionnés dans le dépôt.
- Prisma refuse `prisma migrate reset` lancé par un assistant IA ; pour repartir d’une base vide en local, le lancer soi-même ou `docker compose down -v` puis `npm run db:up`.
- L’interface d’administration n’existe qu’en français.
- Éditeur : l’avertissement « modifications non enregistrées » couvre la fermeture de l’onglet, le rechargement et les liens internes ; le bouton Précédent du navigateur n’est pas intercepté. Pas de téléversement de photos (photothèque seulement).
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
