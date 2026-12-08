# Jasmin Secret · 茉莉秘境

Site d’une agence de voyage privée conçu pour une clientèle chinoise, autour du concept « Trois Tunisie, un seul voyage » : le Nord (forêts de Kroumirie, Aïn Draham, Tabarka, Dougga, Bulla Regia, El Kef), le Sahel (Monastir, Sousse, Mahdia, El Jem) et le Sud (Douz, Tozeur, Chebika, Tataouine, Matmata, Djerba), avec 10 circuits. Chinois par défaut, français et anglais, guide mandarinophone et cuisine chinoise en option, paiement en ligne par Konnect (carte bancaire, e-DINAR, portefeuille Konnect ; sandbox) ou, en mode démo sans clés, paiement simulé WeChat Pay / Alipay / UnionPay / carte, contact WeChat.

**Site professionnel de l’agence Jasmin Secret**, fondée par Yasmine Dhaou. Le site public ne contient aucune mention de démonstration : l’identité légale de l’entreprise (nom, adresse, téléphone, RNE, matricule fiscal, licence ONTT, déclaration INPDP) vient uniquement de variables d’environnement, rien n’est inventé, et le build de production échoue s’il manque le nom, l’adresse ou le téléphone, ou, avec `KONNECT_MODE=production`, l’un des quatre identifiants (voir [Identité de l’entreprise](#identité-de-lentreprise)). Il ne contient aucun faux avis.

![Accueil](docs/screenshots/home-1440.png)

## Installation

Prérequis : Node.js 20 ou plus récent (testé avec Node 24 et npm 11) et Docker Desktop démarré (PostgreSQL 18 tourne dans un conteneur).

```bash
npm install
cp .env.example .env          # puis renseigner AUTH_SECRET (voir ci-dessous) ; chaque variable y est documentée
npm run db:up                 # PostgreSQL 18 dans Docker, port 5433 (bases jasmin_dev et jasmin_test)
npx prisma migrate dev        # applique les migrations de prisma/migrations à jasmin_dev
npx prisma db seed            # contenus seulement (circuits, expériences, articles) ; avec DEMO_MODE=true, base de test vidée puis recréée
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

## Identité de l’entreprise

Mentions légales, CGV, pied de page, page Contact, emails et carnet de voyage affichent les informations de l’entreprise, lues dans l’environnement (`lib/company.ts`) :

| Variable | Rôle |
|---|---|
| `COMPANY_NAME`, `COMPANY_ADDRESS`, `COMPANY_PHONE` | raison sociale, siège, téléphone (obligatoires en production) |
| `RNE`, `MATRICULE_FISCAL`, `LICENCE_ONTT`, `INPDP_DECLARATION` | registre des entreprises, matricule fiscal, licence d’agence de voyages, référence INPDP (obligatoires seulement avec `KONNECT_MODE=production` ; en sandbox, les pages légales n’affichent que ce qui est renseigné) |
| `COMPANY_EMAIL` | email public (par défaut `AGENCY_INBOX`) |
| `COMPANY_WECHAT` | facultatif : l’identifiant WeChat n’est affiché que s’il est renseigné (aucun QR code n’est fabriqué) |
| `COMPANY_LAT`, `COMPANY_LNG` | facultatif, ensemble : carte de la page Contact et lien de carte du pied de page |

Si une variable obligatoire manque (ou n’est que des espaces), `next build` et le démarrage échouent avec la liste complète. Aucune valeur par défaut n’existe : hors production, une valeur absente s’affiche « — ». Les documents légaux (`lib/content/legal.ts`, `buildLegal`) citent aussi l’hébergeur (Vercel) et la base (Neon) comme sous-traitants, ce que la loi 2004-63 impose de dire.

## Modes et configuration

**`DEMO_MODE`** (`lib/demo-mode.ts`) est **coupé partout par défaut, même sur `localhost`** : seule la valeur explicite `true` l’active. Il ne sert qu’aux tests automatisés (CI, `npm run db:test:reset`, `npm run build:e2e`, Vitest, Playwright) et ne change rien de visible pour les visiteurs : plus de bandeau, plus de compte ni de bouton de démonstration. Sur le déploiement Vercel de production, `DEMO_MODE=true` est refusé.

| | `DEMO_MODE=true` (tests) | sinon |
|---|---|---|
| `npx prisma db seed` | base de test vidée, puis contenus + comptes, réservations et messages de test | contenus seulement, rien n’est supprimé |
| Clés Konnect vides | paiement de remplacement (carte, QR) pour les parcours de test | réservation et paiement en ligne fermés : le build passe, le module de réservation devient « Demander un devis » (formulaire sur-mesure prérempli, voir [Paiement (Konnect)](#paiement-konnect)) ; les clés ajoutées dans Vercel, puis un redéploiement, rouvrent tout |
| Emails sans `SMTP_USER` | boîte d’envoi de test (`MAIL_OUTBOX`) ou compte de test | non envoyés (échec journalisé) ; en production : SMTP obligatoire |
| Clés Turnstile vides | clés de test Cloudflare | clés de test en développement ; refusées en production |
| `TOTP_ENCRYPTION_KEY` vide | clé dérivée de `AUTH_SECRET` | idem en développement ; refusé en production |
| Identité de l’entreprise | non exigée | exigée en production |

Les comptes de test (administrateur `admin@jasminsecret.tn`, client `client@demo.cn`) n’existent que dans la base de test (`jasmin_test`, seed `prisma/seed-demo.ts`). En production, le premier administrateur se crée avec `npm run admin:create`.

**Konnect est le seul moyen de paiement en production, et ses clés sont facultatives pour le build.** Sans `KONNECT_API_KEY` ni `KONNECT_WALLET_ID` (`paymentMode()` = `unavailable`), la réservation en ligne et le paiement sont fermés : le module de la fiche circuit devient « Demander un devis » (mêmes date, voyageurs et options, mais le bouton ouvre `/sur-mesure?tour=…&date=…&travelers=…` dont le formulaire est prérempli avec le circuit, les dates de départ et de retour et le nombre de voyageurs ; Turnstile, limite de 3 envois par heure, email à `AGENCY_INBOX` avec le circuit dans le message), `/reservation` renvoie vers ce formulaire et l’action `createBooking` refuse. Les deux clés vont toujours ensemble. Les pages publiques étant construites au build, ajouter les clés dans Vercel puis redéployer rouvre la réservation et le paiement. Le paiement de remplacement n’existe que si `DEMO_MODE=true` sans clés Konnect, et l’action qui le validait refuse de confirmer une réservation dès que le mode ne l’autorise pas.

**Validation des variables d’environnement** (`lib/env.ts`, zod). Elle tourne au `next build` (dans `next.config.ts`) et au démarrage du serveur (`instrumentation.ts`, qui affiche `[env] OK · production · mode démo coupé`). En production, `AUTH_SECRET` doit faire 32 caractères au moins et ne pas être `change-me` ; hors mode démo, `NEXT_PUBLIC_SITE_URL` doit être une adresse publique en `https://`, `DATABASE_URL` / `DIRECT_URL` ne peuvent pas désigner une base sur `localhost`, et `TOTP_ENCRYPTION_KEY` (32 octets aléatoires en base 64, générés comme `AUTH_SECRET`) sont obligatoires ; `KONNECT_API_KEY` et `KONNECT_WALLET_ID` sont facultatifs (sans eux, la réservation en ligne est fermée et remplacée par une demande de devis). Partout, les deux clés Konnect vont ensemble et `KONNECT_MODE` vaut `sandbox` (défaut) ou `production`. `COMPANY_NAME`, `COMPANY_ADDRESS` et `COMPANY_PHONE` sont obligatoires en production ; `RNE`, `MATRICULE_FISCAL`, `LICENCE_ONTT` et `INPDP_DECLARATION` le sont seulement avec `KONNECT_MODE=production` (pas d’argent réel encaissé sans eux). Partout, ces deux URL doivent être des URL PostgreSQL (`postgresql://…`). Sinon, le build échoue et le serveur répond 500 sur toutes les pages, avec la liste de tous les problèmes dans les journaux :

```
Configuration invalide, l'application ne démarre pas :
  - AUTH_SECRET : 32 caractères aléatoires au moins en production (voir README)
  - DATABASE_URL : base locale refusée en production
```

Chaque variable est documentée dans `.env.example`.

**Seeds.** Les contenus (circuits, expériences, articles) sont dans `prisma/seed-content.ts`, partagés par les deux seeds. Ils sont retrouvés par leur slug ; les contenus déjà en base sont conservés (ils ont pu être modifiés dans l’administration).

```bash
npx prisma db seed              # contenus seulement ; avec DEMO_MODE=true (tests) : base de test complète
npm run db:seed:prod            # production, quel que soit DEMO_MODE : contenus manquants seulement
npx tsx prisma/seed.ts --production --overwrite   # réécrit aussi les contenus existants depuis les fichiers du seed
```

Le seed de test (`prisma/seed-demo.ts`) vide la base : il ne tourne que si `DEMO_MODE=true`, jamais en production.

**Premier administrateur** (`scripts/create-admin.ts`). Le seed de production ne crée aucun compte :

```bash
ADMIN_EMAIL="vous@exemple.com" ADMIN_PASSWORD="…" npm run admin:create
```

Le mot de passe fait 12 caractères au moins, avec minuscule, majuscule, chiffre et symbole. `ADMIN_NAME` est facultatif (« Yasmine Dhaou » par défaut). Si l’adresse existe déjà, le script remplace son mot de passe, lui donne le rôle `ADMIN`, réinitialise sa double authentification (à reconfigurer à la connexion suivante) et lève le blocage de connexion de l’adresse : c’est aussi le recours d’un administrateur qui a perdu son téléphone et ses codes de secours. Chaque passage est inscrit au journal d’audit. Il n’existe aucun autre moyen de créer un administrateur : l’inscription publique crée toujours un compte client. Les valeurs sont lues dans l’environnement (ou dans `.env`), jamais en argument, pour ne pas rester dans l’historique du terminal ; retirer `ADMIN_PASSWORD` une fois le compte créé.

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

## Administration : utilisateurs et équipe

`/admin/utilisateurs` a deux onglets.
- **Clients** : chiffres clés (total, nouveaux ce mois-ci, avec réservation, répartition 中文 / FR / EN), recherche (nom, email), filtres (langue, date d'inscription, avec / sans réservation), tri, pagination (20), export CSV (`/api/admin/users`, audité), panneau latéral de détail (`?client=<id>` : contact, réservations, demandes sur-mesure, messages). Plus de menu de rôle.
- **Équipe** (`/admin/utilisateurs/equipe`) : nom, email, dernière connexion, état de la double authentification, date d'ajout. « Inviter un administrateur » envoie un lien par email (48 h, usage unique, jeton haché en base, `/admin/invitation/<jeton>` public) ; la personne choisit nom et mot de passe, puis configure la double authentification à la première connexion. Retrait : saisie de l'email de la personne ; le compte redevient `CLIENT`, ses codes sont supprimés ; impossible de se retirer soi-même.
- Chaque action d'équipe redemande un code (email ou application) si la dernière vérification date de plus de 10 minutes (`User.mfaVerifiedAt`). Tout est inscrit au journal d'audit (`team.*`, `client.export`).
- Style de tout `/admin` : bandeau bleu profond, cartes blanches, pastilles de statut colorées, icônes Lucide, état actif visible.
- Tests : `tests/unit/admin-team.test.ts`, `tests/e2e/admin-team.spec.ts`.

## Sécurité

**Connexion** (`auth.ts`). Toutes les protections sont dans `authorize` d’Auth.js, et non dans le formulaire : la route `/api/auth/callback/credentials` peut être appelée directement. Dans l’ordre :
1. 20 tentatives par adresse IP par quart d’heure (« Trop de tentatives depuis cette connexion ») ;
2. Cloudflare Turnstile, comme sur les formulaires publics ;
3. **blocage temporaire après 5 échecs** pour une même adresse email en 15 minutes : même le bon mot de passe est refusé pendant le blocage (« Trop d’essais pour cette adresse… »). Une adresse sans compte est bloquée de la même façon, pour ne pas révéler quels comptes existent ; le mot de passe est comparé à une empreinte factice dans ce cas, pour un temps de réponse identique ;
4. mot de passe (bcrypt) ;
5. adresse email confirmée.

Inscription : 5 par IP et par heure, Turnstile. Mot de passe oublié et renvoi du lien de confirmation : Turnstile, 5 par IP et 3 par adresse email et par heure, réponse identique qu’un compte existe ou non. Toutes ces limites utilisent la table `RateLimitHit` (empreintes HMAC, jamais l’IP ni l’email en clair).

**Vérification de l’email à l’inscription** (`lib/email-verification.ts`). L’inscription crée le compte sans connecter le visiteur et envoie un lien de confirmation valable 24 heures (jeton signé HMAC-SHA256, sans table, `lib/signed-token.ts`) ; la page affiche « Vérifiez votre boîte mail ». Tant que l’adresse n’est pas confirmée, la connexion est refusée avec un bouton « Renvoyer le lien de confirmation ». Le lien mène à `/verifier-email`, puis à la connexion avec un message de confirmation. Réinitialiser son mot de passe confirme aussi l’adresse (le lien a été reçu dans la boîte).

**Administration**
- **Double authentification obligatoire**, deux méthodes au choix avec `ADMIN_2FA_METHOD` (`email` par défaut, ou `totp`) ; celle qui n’est pas choisie est désactivée, son code est conservé.
  - **`email`** (`lib/admin-otp.ts`) : après le mot de passe, l’administrateur arrive sur `/admin/2fa` et reçoit par email (SMTP) un code à 6 chiffres tiré avec `crypto.randomInt`, **stocké haché** (HMAC-SHA256 avec `AUTH_SECRET`, lié au compte) dans `AdminLoginCode`, jamais en clair. Valable **10 minutes**, **usage unique**, **5 essais au plus** puis invalidé (la ligne est supprimée ; chaque essai est compté avant la comparaison, par mise à jour conditionnelle). **« Renvoyer le code »** : 1 envoi par minute au plus et 5 par heure (compteurs `mfa:otp:minute` et `mfa:otp:hour`, table `RateLimitHit`) ; un nouvel envoi remplace l’ancien code. L’email est sobre, aux couleurs du site : le code, « valable 10 minutes », « Si ce n’est pas vous, changez votre mot de passe. ». Recharger la page n’envoie rien tant qu’un code valable attend. Les **codes de secours** restent acceptés (lien « Email inaccessible ? ») ; sans application, on les génère depuis la page Sécurité en confirmant avec le mot de passe. Journal d’audit : code envoyé, code renvoyé, second facteur refusé (avec la raison), connexion réussie (`method: email`).
  - **`totp`** (RFC 6238, `lib/totp.ts`) : Après le mot de passe, un administrateur arrive sur `/admin/2fa`. La première fois, il scanne un QR code (ou saisit la clé), confirme avec un code de l’application, puis reçoit **10 codes de secours** (affichés une fois, téléchargeables en `.txt`, chacun utilisable une fois, conservés en empreinte SHA-256). Ensuite, chaque connexion demande un code de l’application ou un code de secours. Un code déjà utilisé est refusé (pas de rejeu), 5 codes faux par quart d’heure au plus. Le secret TOTP est chiffré en base (AES-256-GCM, clé `TOTP_ENCRYPTION_KEY`, obligatoire en production).
  - Dans les deux cas : 5 codes faux par quart d’heure et par compte au plus, session d’administration limitée à 8 heures et 30 minutes d’inactivité (voir « Session courte »).
- La preuve du second facteur est un jeton signé valable une minute, vérifié par le callback `jwt` d’Auth.js : la route `/api/auth/session` étant accessible depuis le navigateur, une mise à jour de session falsifiée (`mfaPending: false`) est ignorée.
- Tant que le second facteur manque, le middleware renvoie toute page `/admin` vers `/admin/2fa`, et chaque page, action et l’export CSV le revérifient en base (`lib/admin.ts`). Une session sans second facteur n’est connectée **nulle part ailleurs** : `auth()` (`auth.ts`) la renvoie vide (comptes, réservations, actions, IA), le middleware renvoie `/compte` et `/reservation` vers `/admin/2fa`, l’en-tête n’affiche ni « Administration » ni « Mon compte », et `/connexion` garde son formulaire ; seuls les gardes admin utilisent `authAnyStep`. Test : `admin-email.spec.ts`.
- **Session courte** : pour un administrateur, fermeture après **30 minutes sans activité** et au bout de **8 heures** au plus, même en travaillant ; « Se souvenir de moi » est ignoré et le cookie de session n’a pas de durée (il disparaît à la fermeture du navigateur : `lib/admin-session.ts` le réécrit sans `Expires` après la connexion et après chaque mise à jour de session). Deux minutes avant la fin de l’inactivité, une fenêtre « Vous allez être déconnectée dans 2 minutes » propose « Rester connectée » (`components/admin/AdminSessionGuard.tsx`). L’activité est signalée au serveur au plus une fois par minute (`touchAdminSession`, preuve signée `activity` valable une minute, lue par le callback `jwt` qui met à jour `lastActiveAt`) ; une session expirée ne se ranime pas. Après expiration : mot de passe, puis code OTP. Les clients gardent 12 heures, ou 30 jours avec « Se souvenir de moi ».
- Page **Sécurité** (`/admin/securite`) : état de la double authentification, codes de secours restants, génération de nouveaux codes (les anciens cessent de fonctionner).
- **Journal d’audit** (`/admin/audit`, table `AuditLog`) : qui, quoi, quand, sur quel élément. Connexions (mot de passe accepté ou refusé, second facteur accepté ou refusé, activation), circuits, expériences et articles (création, modification, publication, suppression), statut des réservations, export CSV, demandes, messages, rôles, passages de `npm run admin:create`. Pages de 100 entrées, de la plus récente à la plus ancienne, filtrables par action. Filtres (lus dans l’adresse, validés et appliqués par la requête : l’adresse se partage) : action, personne (email, sans tenir compte de la casse) et période (du / au, jours de Tunis) ; sans entrée : « Aucune entrée pour ce filtre » et « Tout afficher », jamais la liste complète. Test : `admin-email.spec.ts`.

**En-têtes HTTP**
- `Content-Security-Policy` (`lib/csp.ts`, posée par `middleware.ts`), en deux versions. **Espace d’administration** (rendu à chaque requête) : un **nonce** différent à chaque requête, seuls les scripts qui le portent s’exécutent, ainsi que ceux qu’ils chargent (`'strict-dynamic'`). **Pages publiques** (construites une fois et servies depuis le cache : aucun nonce par requête n’est possible) : `script-src 'self' 'unsafe-inline' https://challenges.cloudflare.com` (fichiers du site, données que Next.js écrit dans la page, script Turnstile). C’est le prix du rendu statique : une injection de script dans une page publique ne serait plus bloquée par la CSP, d’où le soin pris ailleurs (React échappe tout, JSON-LD échappé par `jsonLdString`, aucune donnée visiteur n’est affichée sur ces pages). Images : le site, Unsplash et les tuiles OpenStreetMap ; cadre et connexions : `challenges.cloudflare.com` (Turnstile) ; `frame-ancestors 'none'`, `object-src 'none'`, `form-action 'self'` ; `upgrade-insecure-requests` quand le site est en `https://`. Les styles restent `'unsafe-inline'` (Leaflet et Recharts écrivent des attributs `style`). Les blocs JSON-LD échappent `<` pour qu’un texte saisi dans l’administration ne puisse pas fermer la balise.
- `next.config.ts` : `Strict-Transport-Security` (2 ans, sous-domaines, en production), `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy` (caméra, micro, géolocalisation, paiement… coupés) ; plus d’en-tête `X-Powered-By`.

**Cookies et secrets.** Cookie de session Auth.js `httpOnly`, `SameSite=Lax`, `Secure` en https (préfixe `__Secure-`). Aucun secret n’est envoyé au navigateur : seules les variables `NEXT_PUBLIC_SITE_URL` et la clé publique Turnstile y arrivent, et les identifiants de démo seulement en mode démo.

**Dépendances.** `npm audit` : 0 vulnérabilité. Pour y arriver : Auth.js `5.0.0-beta.32`, Nodemailer 10, zod 4, et des `overrides` dans `package.json` pour les dépendances internes (`nodemailer` aligné sur la version du projet pour Auth.js, `deepmerge-ts` et `effect` pour Prisma, `postcss` pour Next.js).

## Paiement (Konnect)

**Prix en dinars.** Les prix restent affichés en euros, avec la conversion indicative en yuans. Chaque circuit a aussi son prix et son supplément single en **dinars tunisiens, stockés en millimes** (`priceTnd`, `singleSupplementTnd`, 1 TND = 1000 millimes) : c’est le montant débité par Konnect. Le seed les calcule au taux fixe de `lib/pricing.ts` (`TND_PER_EUR = 3,4`, arrondi au dinar) ; l’administration peut les modifier (champs « Prix par personne (TND) » et « Supplément single (TND) », avec le montant au taux fixe en aide). Les options (guide mandarinophone, transfert, cuisine chinoise) suivent le même taux. À la création d’une réservation, le serveur calcule les deux décomptes avec les mêmes règles (`computePrice` / `computePriceTnd`) et enregistre les montants en euros **et** en millimes (réservation, lignes d’options, paiement) : un changement de prix ou de taux ne modifie pas une réservation existante. La migration `konnect_tnd` a converti les données existantes au même taux.

**Parcours** (`lib/konnect.ts`, `lib/payments.ts`, `app/api/konnect/webhook`) :
1. Sur la page de paiement, le client voit le montant en euros et le **montant débité en dinars**, puis clique « Payer … sur Konnect ».
2. Le serveur (action `startKonnectPayment`) crée le paiement chez Konnect : `POST /payments/init-payment` avec la clé `x-api-key`, le wallet, le montant en millimes stocké avec la réservation, `token: "TND"`, la référence `JS-…` en `orderId`, une durée de validité de 30 minutes et l’adresse du webhook. Il enregistre le `paymentRef` et l’adresse de la page Konnect, puis le navigateur y est envoyé. Un lien encore valide est réutilisé ; un lien expiré est d’abord revérifié (il a pu être payé à la dernière minute) puis remplacé.
3. Konnect appelle le **webhook** `GET /api/konnect/webhook/<langue>?payment_ref=…` à chaque changement de statut, et y renvoie aussi le navigateur du client après la page de paiement. Le webhook n’est pas signé : il ne fait confiance à rien dans la requête. Il cherche le `paymentRef` parmi ceux que le site a créés (une référence inconnue est ignorée sans appeler Konnect), puis **redemande le statut à Konnect** (`GET /payments/:paymentRef`). La réservation n’est confirmée que si Konnect répond `completed`, en `TND`, pour le montant attendu et la bonne référence ; sinon, rien ne change (`konnect.mismatch` dans les journaux si le montant, la devise ou la référence diffèrent).
4. **Idempotent** : la confirmation est une mise à jour conditionnelle (`PENDING` → `CONFIRMED`) ; un webhook livré deux fois, ou en même temps que le retour du navigateur, ne confirme qu’une fois et n’envoie qu’un seul jeu d’emails (notification à l’agence et confirmation au client, dans la langue de la page de paiement, avec le montant débité en dinars). Un webhook rejoué plus tard répond `paid` sans rien modifier.
5. Le navigateur arrive sur la page de paiement avec `?retour=1` : « Nous vérifions votre paiement auprès de Konnect ». Cette page redemande elle aussi le statut **à Konnect** (jamais sur la seule foi de l’adresse de retour) et se met à jour toutes les 4 secondes pendant une demi-minute ; si le webhook n’est jamais arrivé, c’est ce contrôle qui confirme. Sans paiement, elle propose de réessayer.

Si Konnect est injoignable, le client voit « Le paiement en ligne est momentanément indisponible » et la réservation reste en attente (`konnect.init.error` dans les journaux). Un paiement reçu pour une réservation annulée entre-temps est enregistré (`SUCCEEDED`) sans réactiver la réservation, et signalé (`konnect.paid_after_cancelled`) : l’agence le rembourse depuis le tableau de bord Konnect. L’administration affiche pour chaque réservation le moyen (« Konnect » ou « … (simulé) »), le montant en dinars et le `paymentRef` ; l’export CSV ajoute `total_tnd`, `statut_paiement` et `ref_konnect`.

**Configuration** : `KONNECT_API_KEY` (profil de l’organisation dans le tableau de bord Konnect, affichée une seule fois), `KONNECT_WALLET_ID` (tableau de bord), `KONNECT_MODE=sandbox` (API `https://api.sandbox.konnect.network/api/v2`) ou `production` (`https://api.konnect.network/api/v2`). Rien à déclarer chez Konnect pour le webhook : son adresse est envoyée avec chaque paiement, à partir de `NEXT_PUBLIC_SITE_URL`. En local, Konnect ne peut pas joindre `localhost` : le retour sur la page de paiement suffit à confirmer (contrôle auprès de Konnect). Cartes de test de la sandbox (documentation Konnect) : Visa `4509 2111 1111 1119`, 12/26, CVC 748 ; Mastercard `5440 2127 1111 1110`, 12/26, CVC 665.



## Bouton flottant du composeur

Il remplace la section « Composeur de voyage » de l’accueil. `components/ai/ComposerLauncher.tsx`, monté dans le layout `[locale]` seulement si `AI_API_KEY` est renseignée (comme le lien d’en-tête).
- **Bouton** : une arche bleu profond comme la porte de l’intro, liseré de clous blancs, fleur de jasmin, nom en Instrument Serif et sous-titre dessous (zh : 一句话，定制您的旅程 ; fr et en : le même sous-titre traduit). Au survol (ou au focus clavier) les deux battants s’entrouvrent sur une lumière chaude. Halo lent toutes les 8 s. Sous 640 px : arche compacte de 64 px avec la fleur seule (nom accessible conservé).
- **Carte d’invitation** : « Une phrase suffit. Nous composons votre voyage. », 6 s après l’arrivée, une seule fois par visite (`sessionStorage`), jamais plus une fois fermée (`localStorage`, clé `composer-launcher:card-closed`).
- **Panneau** (refonte, sobre : un seul effet, la carte postale du résultat photo) : sur ordinateur une carte flottante de 460 px (coins de 28 px, ombre douce, arrière-plan flouté), sur téléphone une feuille du bas à 92 % de la hauteur avec poignée ; fond sable uni. En tête, la photo en arche (statique) avec le titre en Instrument Serif ; le crédit n’est plus écrit sur la photo : une petite icône « i » (16 px, blanche à 70 %) dans le coin bas droit de l’arche affiche « Photo : Cimoi · CC BY-SA 3.0 / Wikimedia Commons » au survol, au focus clavier et au toucher (le crédit figure aussi dans les mentions légales). L’étape photo n’a plus de lien « Retour » : les onglets suffisent. Onglets « Écrire · Parler · Photo » (indicateur qui glisse, flèches du clavier ; « Parler » n’existe que si le navigateur propose la dictée). **Écrire** : rangée défilante de trois pastilles avec une mini photo ronde (`SUGGESTION_PHOTOS`, `lib/composer-postcards.ts`, réservées au panneau dans `getPhotoUsage` : jamais ailleurs) ; barre de saisie en pilule sans bordure, collée en bas, qui grandit avec le texte, micro et photo à l’intérieur, bouton d’envoi rond bleu avec une flèche (atténué tant que le texte est court, avec « Encore quelques mots… » ; trois points calmes pendant l’envoi). **Parler** : grande pastille micro avec anneaux pendant l’écoute, texte reconnu écrit en direct (même phrase que la barre). **Photo** : cadre de polaroïd légèrement incliné ; pendant l’analyse trois points ; le résultat retourne la carte comme une carte postale (transition `transform` de 0,9 s, une fois) et montre le lieu avec un tampon « nom · 中文名 », puis « Voir les circuits ». Composants : `LauncherPanel.tsx`, `LauncherPhotoSearch.tsx`. Pas de texte qui s’écrit seul, pas de zoom sur la photo, pas de porte à l’ouverture, pas de carte qui se dessine.
- Fermeture : croix, Échap ou clic à l’extérieur ; focus piégé, défilement bloqué, focus rendu au bouton. `prefers-reduced-motion` : aucune animation (halo, battants, carte, anneaux).
- La phrase (ou la dictée) passe par `sessionStorage` vers `/composer`, où restent l’IA, Turnstile et la limite de 10 compositions par heure. Absent de `/composer`, `/compte`, `/reservation`, connexion, inscription, mots de passe, vérification d’email (`lib/composer-launcher.ts`) ; sur une fiche circuit, il devient une arche compacte de 64 px qui ne recouvre jamais le formulaire de réservation : dans le coin gauche à partir de 1024 px (le formulaire est une colonne collante à droite), au-dessus de la barre de réservation en dessous, où il s’efface tant que le formulaire est à l’écran.
- Les caractères chinois du bouton et du panneau ont été ajoutés au sous-ensemble des titres (`NotoSerifSC-titles.chars.txt`).
- Tests : `tests/unit/composer-launcher.test.ts`, `tests/e2e/launcher.spec.ts` ; captures : `docs/screenshots/launcher/` (`scripts/shoot-launcher.mjs`).

## IA générative (composeur de voyage, recherche par photo, carnet de voyage)

Pas de chatbot : l’IA ne fait que **comprendre** une demande. Elle ne génère ni lieu ni prix : un algorithme serveur assemble l’itinéraire à partir des circuits, des étapes (`TourDay`) et des expériences réels de la base, et calcule le prix avec `lib/pricing`.

**Configuration** (facultative, voir `.env.example`) : `AI_PROVIDER` (`anthropic` par défaut, `openai` ou `gemini` ; `AI_BASE_URL` pour un serveur compatible avec le format OpenAI), `AI_API_KEY` (côté serveur seulement ; pour Gemini, `GEMINI_API_KEY` est lue en premier), `AI_MODEL` (par défaut `claude-sonnet-5-5`, `gpt-4o-mini` ou `gemini-3.1-flash-lite`, un modèle qui accepte les images). **Gemini (Google AI Studio, offre gratuite)** : `AI_PROVIDER=gemini` et `GEMINI_API_KEY` ; l’appel est `models/<modèle>:generateContent` (clé dans l’en-tête `x-goog-api-key`, jamais dans l’URL). Les noms de modèles viennent de la liste de l’API (`GET /v1beta/models`) : `gemini-3.8-flash` existe mais a mis 25 à 45 s à répondre à un essai, `gemini-3.1-flash-lite` répond en 1 à 2 s, d’où ce défaut ; `AI_MODEL` le change. **Quota ou surcharge** (HTTP 429 ou 503, délai dépassé) : « Service momentanément indisponible, réessayez plus tard », sans erreur ni plantage (`AiBusyError`). **Sans clé, tout est masqué** : pas de lien « Composer » dans l’en-tête, pas de section sur l’accueil, `/composer`, `/recherche-photo` et `/api/ai/photo` répondent 404, rien dans le sitemap. `AI_PROVIDER=fake` est un faux fournisseur local sans clé (mots-clés), réservé aux tests automatisés ; il est refusé en production.

**1. Composeur de voyage** (`/composer`, et un bouton flottant « Composer mon voyage » en bas à droite de toutes les pages publiques, 3 langues)
  Les mots de la phrase sont aussi lus sans IA (`lib/ai/keywords.ts` : régions, durée, mois, rythme, centres d’intérêt, neige = Nord en hiver) : ils complètent la réponse du fournisseur et le remplacent s’il est lent, hors quota ou en erreur, si bien qu’une phrase courte comme « Neige 10 jours calme » donne toujours un voyage.
- Un champ « Décrivez le voyage dont vous rêvez » et un bouton de **dictée vocale** (Web Speech API du navigateur : `zh-CN`, `fr-FR`, `en-US` ; le bouton n’apparaît que si le navigateur la propose). Depuis l’accueil, la phrase passe par `sessionStorage` (jamais par l’adresse).
- L’IA renvoie des critères structurés (régions, durée 3 à 14 jours, mois, rythme, style culture / nature, centres d’intérêt, budget, voyageurs), **validés par zod** (`lib/ai/criteria.ts`) : un enum ou un nombre borné partout, aucun texte libre. Réponse invalide : « Je n’ai pas bien compris ».
- `lib/ai/compose.ts` (pur, déterministe) assemble le voyage : jours répartis entre les régions du nord au sud, circuit le mieux adapté par région (le grand tour est découpé par latitude), jours jamais répétés, expériences ajoutées selon l’appétit d’aventure et les centres d’intérêt, retirées une à une si le budget l’exige. Prix : part de chaque circuit prise + expériences, passés dans `computePrice`, sans le chiffre 4 (`avoidFour`, le nombre voisin le plus proche).
- Rendu (refonte visuelle, logique inchangée : IA → critères → algorithme → circuits réels) : en haut une **lettre** (zone d'écriture de 900 px au plus sur papier réglé, amorce « Je rêve de… », micro intégré, bouton toujours actif : une lettre vide reçoit un message, jamais un bouton grisé) et trois **cartes postales** cliquables (photo + phrase ; photos Wikimedia Commons réservées à cette page, `lib/composer-postcards.ts`). Sans réponse : aucun itinéraire, carte stylisée vide « Votre voyage apparaîtra ici ». Résultat en **carnet de voyage** : carte SVG de l'accueil sans frontières ni libellés de gouvernorats (`components/map/JourneyMap.tsx`), recadrée sur le trajet, étapes numérotées par le jour d'arrivée, trajet dessiné leg par leg en courbes douces qui restent sur la terre (`lib/map/route.ts` : masque de terre, A*, Catmull-Rom ; une île sans liaison terrestre, comme Kerkennah, n'a pas de ligne) ; frise verticale des jours (photo en arche, nuit, adresse recommandée, circuit d'origine, apparition au défilement) ; **billet** collant sur grand écran (régions, durée, voyageurs, prix par personne et total, yuans, « Recevoir ce voyage »), sur téléphone billet compact fixé en bas tant que le billet complet est hors de vue ; curseurs et filtres dans le panneau repliable « Affiner mon voyage ». Le tracé utilise `stroke-dashoffset` sur un seul chemin par étape (seule animation hors transform / opacity), coupé si `prefers-reduced-motion`.
- **Curseurs** calme ↔ aventure, culture ↔ nature, durée, budget (et régions, voyageurs, mois, centres d’intérêt) : la page embarque le catalogue (circuits, jours, expériences dans la langue du visiteur) et exécute la même fonction `composeTrip` dans le navigateur, **sans rappeler l’IA** et sans compter dans la limite.
- **« Recevoir ce voyage »** : nom, email, Turnstile, champ piège, puis `submitComposedTrip` (`lib/actions/ai.ts`) : le serveur **recompose** le voyage à partir des paramètres (rien d’autre n’est cru), crée une demande sur-mesure (`CustomRequest`) dont le message reprend le programme jour par jour et l’estimation, avec la limite d’envoi existante (3 par heure et par IP, partagée avec le formulaire sur-mesure) et les mêmes emails (notification à l’agence, accusé au client).

**2. Recherche par photo** (`/recherche-photo`, `POST /api/ai/photo`) : une image JPEG, PNG ou WebP de 5 Mo au plus. Le navigateur la réduit à 1600 px (ce qui retire aussi ses métadonnées), le serveur vérifie les premiers octets (pas le nom ni le type déclaré), la décode avec `sharp`, la ramène à 1024 px sans métadonnées (position GPS comprise), l’envoie une fois au fournisseur et l’oublie : **jamais écrite sur disque ni en base**. L’IA choisit au plus trois photos de la photothèque (liste fermée d’identifiants : un identifiant inconnu est écarté) et un type de lieu ; le serveur affiche « Lieu probable » (jamais une certitude, avec « peu sûr / assez probable / très probable ») et propose les circuits qui montrent ces photos, puis ceux du même type de lieu.

**Recherche par photo dans le panneau du bouton flottant** (`components/ai/LauncherPhotoSearch.tsx`) : zone de dépôt (glisser-déposer ou fichier ; « Prendre une photo » n’apparaît que sur écran tactile), JPEG, PNG ou WebP de 8 Mo au plus (réduite à 1600 px dans le navigateur avant l’envoi, donc bien sous les 5 Mo du serveur), aperçu en arche, « Trouver ce lieu », puis la photo reste affichée (légère pulsation d’opacité, coupée si mouvement réduit) avec « Nous cherchons où elle a été prise… ». Résultat : lieu probable, région, niveau de confiance et jusqu’à deux autres lieux cliquables. « Voir les circuits qui passent par X » ouvre la fiche s’il n’y en a qu’un, sinon le catalogue limité à ces circuits (`/circuits?circuits=a,b&lieu=X`, bandeau « Circuits qui passent par X » et lien « Voir tous les circuits », lu par `parseTourFilters`). « Passe par » = le nom du lieu figure dans le programme du circuit (`TourDay.place`) ou une étape est à moins de 15 km du lieu (`toursThroughPlace`, `lib/map/stops.ts`, coordonnées de la carte), et non plus seulement si le circuit en montre une photo (`through` dans la réponse de `/api/ai/photo`) ; sans circuit, le panneau le dit et propose les plus proches de la même région (`nearby`). Même requête que la page (`components/ai/photo-upload.ts`, `POST /api/ai/photo`) : mêmes contrôles et même limite de 10 recherches par heure ; il n’y a pas de Turnstile sur cette route (comme sur la page). La photo n’est jamais conservée (une ligne le dit sous la zone de dépôt). Erreurs (format, poids, lieu non reconnu, service occupé ou indisponible) : message dans le panneau et « Réessayer ». La page `/recherche-photo` reste accessible par son adresse.

**3. Carnet de voyage** (`/admin/reservations` → « Générer le carnet », n’utilise pas l’IA) : PDF dans la langue du client (par défaut celle de son compte, modifiable), fait avec `pdf-lib` à partir de la réservation et du programme réel du circuit : couverture, dates du séjour, voyageurs, options, mot de bienvenue de l’administrateur (facultatif), programme jour par jour daté, hébergements, inclus / non inclus, informations pratiques, contact. Une seule police pour les trois langues : Noto Sans SC allégée (`assets/fonts`, voir `docs/credits.md`). **Relecture avant l’envoi** : « Générer l’aperçu » ouvre le PDF ; « Envoyer » ne se débloque qu’après avoir coché « J’ai relu ce carnet », et le serveur refuse d’envoyer un contenu qui n’est pas celui de l’aperçu (preuve signée liée à la réservation, la langue et le mot de bienvenue, valable 30 minutes). Le PDF part en pièce jointe (`MailInput.attachments`). Aperçu et envoi sont inscrits au journal d’audit.

**Sécurité**
- **10 compositions par visiteur et par heure** (empreinte HMAC de l’IP, `lib/rate-limit.ts`, étendue `ai:compose`) et 10 recherches par photo (`ai:photo`) ; la tentative est comptée avant l’appel au fournisseur, donc aussi quand il échoue.
- **Aucune donnée personnelle envoyée au fournisseur** : seules les consignes et la phrase nettoyée (`sanitizeDescription` : adresses email, numéros de téléphone, liens, longues suites de chiffres et caractères de contrôle retirés, 600 caractères au plus), ou une image réduite sans métadonnées, partent. Jamais un nom, un email, une IP ni un compte.
- **Sorties de l’IA validées** (zod, enums, bornes ; identifiants de photo contrôlés contre la photothèque) : rien de libre n’atteint la page ou la base.
- **Injection de prompt** : la phrase du visiteur est passée entre marqueurs `<wish>…</wish>` et déclarée « donnée » (les marqueurs insérés par le visiteur sont neutralisés), l’image aussi ; le modèle ne peut répondre que par un objet JSON fermé ; une réponse hors format est rejetée. Une consigne cachée dans la phrase ou dans l’image ne peut donc modifier que les critères, tous bornés.
- La clé reste côté serveur ; les erreurs du fournisseur sont journalisées sans le contenu (statut seulement).
- Page de confidentialité mise à jour (3 langues) : fournisseur d’IA parmi les sous-traitants, ce qui lui est transmis, rien conservé, dictée vocale du navigateur.

**Recherche par photo** : le type de lieu (plage, désert, montagne, médina, site romain, oasis, ksar, forêt, île) décide des circuits proposés (`PLACE_THEMES`, `lib/ai/photo.ts` : une plage mène aux circuits côte puis île, un désert aux circuits du Sud) ; le nom du lieu ne fait qu’ordonner. Quand l’IA est peu sûre (aucune correspondance, ou seulement « peu sûr »), la page propose 2 ou 3 lieux cliquables et les circuits suivent le lieu choisi. Essai réel avec Gemini (`gemini-3.1-flash-lite`) sur des photos de la photothèque : plage de Mahdia → `sahel-ribats-et-rivages`, `djerba-secrete` ; dunes de Douz → `grand-sud-absolu`, `sahara-prive-douz`, `ksour-et-etoiles-du-sud` ; le composeur a lu « huit jours calmes entre désert et oasis, en octobre, avec de la photo » correctement (Sud, 8 jours, octobre, rythme calme, désert et photographie). Ces photos étant celles de la photothèque, elles se reconnaissent plus facilement que celles d’un visiteur.

**Limites** : sans clé réelle, le dialogue avec Anthropic et OpenAI n’a été testé que par des requêtes simulées (les formats des API sont ceux de leur documentation) ; la qualité de la reconnaissance de lieux dépend du modèle choisi ; la photothèque ne contient que les lieux de la Tunisie du site ; la dictée vocale n’existe pas dans tous les navigateurs (Firefox, notamment) ; l’estimation de prix n’inclut ni vols ni options et l’agence confirme le prix définitif ; le carnet n’intègre pas encore de plan ni de photo.

## Performance

Mesures Lighthouse (build de production, `npm start`, Chrome sans extension, base locale), avant puis après :

| Page | Mobile avant | Mobile après | Ordinateur avant | Ordinateur après |
|---|---|---|---|---|
| Accueil | 47 · LCP 6,1 s · TBT 1 840 ms | 47 · LCP 5,8 s · TBT 2 200 ms | 87 · LCP 1,4 s | 89 · LCP 1,6 s |
| /circuits | 47 · LCP 7,6 s · TBT 1 790 ms | 45 · LCP 7,3 s · TBT 1 960 ms | 67 · LCP 1,1 s | 94 · LCP 1,4 s |
| Fiche circuit | 55 · LCP 5,5 s · TBT 1 070 ms | 48 · LCP 5,5 s · TBT 1 810 ms | 77 · LCP 1,4 s | 92 · LCP 1,3 s |
| /contact | 49 · LCP 7,0 s · TBT 1 690 ms | 50 · LCP 6,9 s · TBT 1 210 ms | 92 · LCP 1,7 s | 93 · LCP 1,6 s |

TTFB : 70 à 165 ms avant, 10 à 30 ms après (hors accueil mobile, bruité). CLS : 0 partout. INP n’est pas mesurable en laboratoire (Lighthouse donne le TBT à la place). Les scores mobiles varient de ±10 points d’un passage à l’autre sur la machine de test : lire les ordres de grandeur, pas l’unité.

**Deuxième passe (jasmins pré-composés, police chinoise sur mesure)**, mêmes conditions de mesure :

| Page | Mobile avant → après | Ordinateur avant → après |
|---|---|---|
| Accueil | 47 → 67 · LCP 6,1 → 3,8 s · TBT 1 840 → 870 ms | 87 → 93 · LCP 1,4 → 1,3 s |
| /circuits | 47 → 65 · LCP 7,6 → 4,9 s · TBT 1 790 → 610 ms | 67 → 97 · LCP 1,1 → 1,1 s |
| Fiche circuit | 55 → 65 · LCP 5,5 → 3,8 s · TBT 1 070 → 1 040 ms | 77 → 83 · LCP 1,4 → 1,5 s |
| /contact | 49 → 80 · LCP 7,0 → 3,5 s · TBT 1 690 → 410 ms | 92 → 96 · LCP 1,7 → 1,1 s |

**Objectif mobile (≥ 80, LCP < 3 s) atteint sur une page sur quatre** (contact : 80, LCP 3,5 s) ; les autres sont à 65 ou 67 et 3,8 à 4,9 s. Même bruit de ±10 points d’un passage à l’autre. Ce qui reste : le calcul des styles et de la mise en page de la première image (le plus grand élément peint est désormais l’image des lianes de la porte, peinte environ 1 s après son chargement), ~900 nœuds SVG dans la porte (clous), le JavaScript de React, Next.js et next-intl, et l’hydratation de la page.

Ce qui a été fait :
- Pages publiques statiques (voir « Choix techniques ») ; requêtes Prisma limitées aux colonnes utiles (cartes de circuits sans les longs textes, journal sans le corps des articles) ; index `(published, sortOrder)` sur `Tour` et `Experience`, `(published, publishedAt)` sur `Article` (migration `perf_indexes`).
- Hero de l’accueil sans Framer Motion (parallaxe en `requestAnimationFrame`, transformations seulement) : ~50 ko de JavaScript en moins sur la page d’entrée. Framer Motion ne reste que dans le composeur.
- Jasmins pré-composés (`scripts/compose-decor.ts`) : les ~570 images des lianes de la porte sont une seule image WebP transparente (deux tailles, 104 et 198 ko, `public/decor/composite/door-vines-*.webp`, choisie par `srcset`) ; dans la couronne du héros, la partie en demi-cercle et la base sont deux images (`wreath-arc-*`, `wreath-base-*`, 38 à 125 ko). Les côtés droits de la couronne (32 fleurs, leur espacement suit la hauteur du cadre) et les 6 fleurs qui se balancent restent des images séparées : une seule image déformerait les fleurs quand le cadre change de proportions. Le placement n’a pas bougé (mêmes modules, mêmes graines) ; la porte et le héros ont été comparés à l’image près avant / après (`docs/perf/`, écart : bords des découpes ré-échantillonnés, 0,6 à 2,5 % des pixels, aucun déplacement). Après un changement de placement ou de découpe : `PW_CHANNEL=msedge npx tsx scripts/compose-decor.ts`.
- Police chinoise des titres : sous-ensemble de Noto Serif SC de 461 caractères (`assets/fonts/NotoSerifSC-Regular-titles.woff2`, 80 ko, `next/font/local`) au lieu de ~18 fichiers de ~40 ko par page. Les caractères sont ceux réellement affichés en police à empattement sur les 32 pages publiques (`NotoSerifSC-titles.chars.txt`) ; un autre caractère (titre saisi plus tard dans l’administration) s’affiche en police système (Songti, Noto Serif CJK, SimSun). Pour le refaire : télécharger `NotoSerifSC-Regular.otf` (dépôt notofonts/noto-cjk), puis `python -m fontTools.subset NotoSerifSC-Regular.otf --unicodes=… --flavor=woff2 --layout-features=kern,vert,locl --no-hinting --desubroutinize`. Le texte courant reste en polices système. Le mur de la porte ne dépasse plus l’écran que de 60 % au lieu de 100 % de la plus grande dimension (couche masquée plus petite).
- Les blocs `.reveal` du premier écran sont visibles dès le premier affichage (avant, le plus grand élément texte attendait l’exécution du JavaScript, de l’ordre de 1 s sur ordinateur et plusieurs secondes sur mobile).
- Déjà en place et vérifié : images `next/image` en 3 largeurs (640 / 1080 / 1800) avec `priority` sur la seule image du héros, polices via `next/font` en `display: swap` (Noto Serif SC seulement sur les pages chinoises), Leaflet, Recharts et la recherche de lieu chargés à la demande, liens du menu préchargés par Next.js (et pages entières au survol, par l’intro).
- `loading.tsx` : seulement sous `/compte`. Pas à la racine de `[locale]` ni sous `/reservation` : une page diffusée en flux ne peut plus répondre 404 (voir les pièges dans `CLAUDE.md`).

## Tests

Les tests sont versionnés dans `tests/` et tournent à chaque push sur GitHub (voir [Intégration continue](#intégration-continue)).

```bash
npm run test:unit             # tests unitaires (Vitest), quelques secondes, sans base ni serveur
npm run db:up                 # PostgreSQL local (bases jasmin_dev et jasmin_test)
npm run build:e2e             # build de test (voir ci-dessous)
npm run test:e2e              # parcours dans un navigateur (Playwright), environ 3 minutes
npm run build                 # ensuite, rebuild normal avant npm start
```

**Tests unitaires** (`tests/unit`, Vitest, 191 tests) : calcul des prix en euros et en millimes (options, supplément single, taux fixe, arrondi, euros et dinars identiques à la migration) ; éditeur du back-office (markdown restreint et sa sécurité, barre d’outils, slug, complétude des langues, recherche de photos, règles brouillon / publication) ; règles de réservation (`lib/booking-rules.ts` : départ entre demain et 730 jours, annulation en ligne jusqu’à 31 jours avant le départ) ; expiration des sessions (12 heures, 30 jours avec « Se souvenir de moi », 30 minutes d’inactivité et 8 heures pour un administrateur, preuve d’activité et du second facteur valables une minute) et des liens (jetons signés, réinitialisation du mot de passe en 1 heure et invalidée par un changement de mot de passe, confirmation d’email en 24 heures), avec une **fausse horloge** (`vi.useFakeTimers`) : on avance le temps au lieu de l’attendre ; TOTP (vecteurs de la RFC 6238, fenêtre de ±30 secondes, code rejoué refusé, chiffrement du secret, codes de secours) ; validation des variables d’environnement ; confirmation Konnect idempotente (API Konnect et base simulées) ; IA générative avec un **faux fournisseur** (`lib/ai/fake.ts` ou un objet de test) : nettoyage des données personnelles, critères validés (enums, bornes, réponse en prose ou injectée rejetée), assemblage du voyage (régions du nord au sud, jours réels et jamais répétés, grand tour découpé, budget, prix par `lib/pricing` sans le chiffre 4, déterminisme, saison), limite de 10 par heure refusée avant l’appel au fournisseur, aucune donnée personnelle envoyée, photos (identifiants inconnus écartés, octets vérifiés, métadonnées retirées, circuits associés), carnet PDF dans les trois langues (retour à la ligne chinois, caractères absents de la police).

**Parcours** (`tests/e2e`, Playwright, 29 tests) sur le build de production, contre la base `jasmin_test` remise à zéro au début (`npm run db:test:reset` : migrations + données de démo) :
- aucune mention de démonstration, de simulation ou d’outil technique dans 14 pages publiques en chinois, français et anglais, ni bandeau ni bouton de compte de test (`public-site.spec.ts`) ;
- double authentification de l’administrateur par email (`admin-email.spec.ts`) : rien d’accessible avant le code, code lu dans l’email de la boîte d’envoi de test, mauvais code refusé, usage unique, renvoi (compte à rebours de 60 s, horloge du navigateur avancée) qui annule l’ancien code, cinq essais ratés, codes de secours générés avec le mot de passe puis utilisés, entrées du journal d’audit ;
- connexion du client de test (cookie `httpOnly`, `SameSite=Lax`) ; inscription, connexion refusée avant confirmation, lien modifié refusé, lien de l’email, connexion ; blocage après 5 mots de passe faux, même pour une adresse sans compte ; un client n’entre pas dans l’administration ;
- contact : message enregistré, notification à l’agence (`Reply-To` = client, lien vers la fiche) et accusé de réception ; champs obligatoires ;
- devis (réservation fermée) : lien du module → formulaire sur-mesure prérempli (circuit, dates, voyageurs), demande reçue par l’agence avec le circuit (`ai.spec.ts`) ; règles de préremplissage `tests/unit/quote.test.ts`, bascule selon les clés `tests/unit/payment-mode.test.ts` ;
- réservation : CGV obligatoires, montants en millimes enregistrés, paiement simulé par carte, confirmation, emails ; dates hors limites refusées ; renvoi vers la connexion ;
- administration : configuration du second facteur (mauvais code refusé, 10 codes de secours), nouvelle connexion avec un code TOTP, changement de statut d’une réservation, export CSV (`total_tnd`), journal d’audit ;
- éditeur du back-office (`editor.spec.ts`) : un article, une expérience et un circuit créés dans les trois langues avec une photo de la galerie, enregistrés (Ctrl+S), publiés, modifiés puis supprimés ; publication refusée tant qu’une langue est vide ;
- IA (`ai.spec.ts`, faux fournisseur sur le serveur 3100) : une phrase devient un itinéraire de 8 jours aux étapes réelles, un curseur recompose sans appel à l’IA, « Recevoir ce voyage » crée la demande sur-mesure et la notification ; onzième composition de l’heure refusée ; phrase tapée dans le panneau du bouton flottant reprise par le composeur ; recherche par photo (lieu probable, circuits, fichier invalide et fichier de plus de 5 Mo refusés) ; recherche par photo dans le panneau (`launcher.spec.ts` : photo connue puis circuits du lieu, autre lieu proposé, onglet « Écrire » à la place de « Retour », aucun circuit pour le lieu, photo non reconnue, format refusé, fichier de plus de 8 Mo, image illisible avec « Réessayer ») ; carnet de voyage dans le test d’administration (aperçu, envoi bloqué avant relecture et après modification, e-mail avec le PDF, journal d’audit) ; sans clé d’IA (serveur 3101), pages en 404 et aucun lien ;
- téléphone (`mobile.spec.ts`, écran émulé de 375 px) : aucune page publique, dans les 3 langues, n’est plus large que l’écran (sinon Chrome sur Android dézoome), et le résultat du composeur (carte, frise des jours qui défile au doigt, prix) tient dans l’écran ;
- Konnect, contre un simulateur local de son API (`tests/support/konnect-mock.ts`) : échec puis succès, lien réutilisé, une seule confirmation et un seul jeu d’emails malgré les webhooks répétés, références inconnues, montant ou devise différents, paiement en attente, confirmation par la page de retour sans webhook, Konnect en panne.

**Turnstile dans les tests** : les tests n'utilisent jamais le vrai Turnstile. `npm run build:e2e` (`scripts/build-e2e.ts`), les serveurs de `playwright.config.ts` et la CI (`.github/workflows/ci.yml`) posent les clés de test officielles de Cloudflare (`TURNSTILE_TEST_KEYS`, `tests/support/constants.ts`), quelles que soient celles du `.env` (une vraie clé inscrite dans le build bloquait par exemple le test « devis » de `ai.spec.ts`). Trois serveurs tournent sur le même build : `localhost:3100` (paiement de remplacement, faux fournisseur d’IA) et `localhost:3102` (double authentification par application, `ADMIN_2FA_METHOD=totp`, parcours `admin.spec.ts`) et `localhost:3101` (Konnect branché sur le simulateur, port 3199, sans IA). `npm run build:e2e` construit le site avec l’adresse `http://localhost:3101` (l’adresse du webhook envoyée à Konnect est inscrite au build). Les emails ne partent pas : avec `MAIL_OUTBOX` (accepté en mode démo seulement), chaque email est écrit en JSON dans `test-results/outbox`, où les tests le lisent. Turnstile utilise les clés de test de Cloudflare, et `prefers-reduced-motion` est activé (pas d’intro de la porte). En local, `PW_CHANNEL=msedge` (ou `chrome`) utilise un navigateur déjà installé au lieu de télécharger Chromium (`npx playwright install chromium`).

## Intégration continue

`.github/workflows/ci.yml` (GitHub Actions), à chaque push et à chaque pull request, sur Ubuntu avec Node 24 et un service **PostgreSQL 18** : `npm ci`, lint, types, tests unitaires, migrations (base `jasmin_ci`) et données de démo (base `jasmin_test`), `npm run build:e2e`, installation de Chromium, parcours Playwright (une relance autorisée). En cas d’échec, le rapport Playwright et les traces sont joints à l’exécution (7 jours). Aucun secret n’est nécessaire : la CI tourne en mode démo, avec les clés de test de Turnstile et le simulateur Konnect.

## Suivi des erreurs (Sentry)

Actif seulement si `SENTRY_DSN` est renseigné (offre gratuite de sentry.io) ; vide, rien de Sentry n’est chargé, ni sur le serveur ni dans les pages. Côté serveur, `instrumentation.ts` initialise Sentry et lui transmet les erreurs de rendu, des Server Actions et des routes (`onRequestError`) ; côté navigateur, `instrumentation-client.ts` charge le SDK à la demande (le DSN est inscrit au build : redéployer après l’avoir changé) et les pages d’erreur signalent les erreurs du navigateur (celles du serveur ne sont pas envoyées deux fois). L’origine du DSN est ajoutée à la CSP (`connect-src`). Données personnelles : pas de suivi des performances, `sendDefaultPii` coupé, et `lib/sentry-options.ts` retire de chaque événement les cookies, les en-têtes, le corps des requêtes, l’utilisateur et les paramètres d’URL (ils peuvent contenir un lien de confirmation ou de réinitialisation). `SENTRY_ENVIRONMENT` nomme l’environnement (`production` par défaut).

## Mise en ligne (Vercel + Neon)

Les comptes nécessaires sont listés à l’étape 1 ; chaque variable est décrite dans `.env.example`.

**1. Comptes.** GitHub, Vercel (offre Hobby), Neon (offre gratuite), un compte Google avec la validation en deux étapes (pour Gmail), Cloudflare (Turnstile, gratuit), Konnect sandbox (`dashboard.sandbox.konnect.network`), Sentry (facultatif, offre gratuite).

**2. GitHub.** Créer un dépôt privé, puis depuis le projet :

```bash
git remote add origin https://github.com/<compte>/<depot>.git
git push -u origin master
```

L’onglet *Actions* du dépôt lance la CI à chaque push. `.env` n’est jamais poussé (`.gitignore`).

**3. Base Neon.** Créer un projet (région Europe, par exemple Frankfurt, au plus près de la Tunisie ; PostgreSQL 17 ou 18). Dans *Connect*, copier deux chaînes de connexion : avec *Connection pooling* activé → `DATABASE_URL` (hôte en `-pooler`) ; désactivé → `DIRECT_URL`. Toutes deux finissent par `?sslmode=require`.

**4. Clés à générer** (une fois, à garder dans un gestionnaire de mots de passe) :

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"   # AUTH_SECRET
node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"   # TOTP_ENCRYPTION_KEY (ne plus la changer)
```

**5. Gmail.** Compte Google > Sécurité > Validation en deux étapes > *Mots de passe des applications* : créer un mot de passe pour « Jasmin Secret » → `SMTP_PASS` ; `SMTP_USER` = l’adresse Gmail. `AGENCY_INBOX` reçoit les notifications (contact, sur-mesure, réservations confirmées). `MAIL_FROM` facultatif (l’adresse Gmail ou un alias vérifié).

**6. Turnstile.** Cloudflare > Turnstile > *Add widget* : mode *Managed*, noms d’hôte = le domaine du site (par exemple `jasminsecret.vercel.app`, plus le domaine personnalisé s’il y en a un) → `TURNSTILE_SITE_KEY` et `TURNSTILE_SECRET_KEY`. Sans le bon nom d’hôte, les formulaires et la connexion échouent avec « vérification anti-robot ».

**7. Konnect.** Dans la sandbox, copier la clé API (profil de l’organisation, affichée une seule fois) → `KONNECT_API_KEY`, et l’identifiant du portefeuille → `KONNECT_WALLET_ID`, avec `KONNECT_MODE=sandbox` (facultatif pour le build : tant que ces deux variables sont vides, les fiches circuits proposent « Demander un devis » ; une fois ajoutées, redéployer pour rouvrir la réservation et le paiement). **Webhook** : rien à déclarer chez Konnect. Le site envoie avec chaque paiement l’adresse `https://<domaine>/api/konnect/webhook/<langue>` (`zh`, `fr` ou `en`), construite à partir de `NEXT_PUBLIC_SITE_URL` : cette variable doit donc être l’adresse publique définitive du site. Vérification après le déploiement : `https://<domaine>/api/konnect/webhook?payment_ref=test` répond `{"state":"unknown"}`. Dans la sandbox, `RNE`, `MATRICULE_FISCAL`, `LICENCE_ONTT` et `INPDP_DECLARATION` peuvent rester vides : le site se construit, la réservation et le paiement sandbox fonctionnent, et les mentions légales, les CGV et la confidentialité n’affichent que les informations renseignées (la phrase concernée disparaît, sans tiret ni valeur inventée). Pour passer en paiements réels : compte Konnect de production, nouvelles clés, `KONNECT_MODE=production` **et** les quatre identifiants renseignés, sinon le build échoue.

**8. Sentry** (facultatif). Créer un projet *Next.js* → *Client Keys (DSN)* → `SENTRY_DSN` ; `SENTRY_ENVIRONMENT=production`.

**9. Vercel.** *Add New > Project*, importer le dépôt GitHub (framework Next.js détecté ; commande de build `npm run build`, le client Prisma est généré par `npm install`). Dans *Settings > Functions*, choisir une région proche de Neon (base en US East 2, Ohio : Washington D.C., `iad1`). Variables d’environnement (*Production*) :

| Variable | Valeur |
|---|---|
| `NEXT_PUBLIC_SITE_URL` | `https://<domaine>` (sans `/` final) |
| `DEMO_MODE` | `false` |
| `AUTH_SECRET`, `TOTP_ENCRYPTION_KEY` | générées à l’étape 4 |
| `AUTH_TRUST_HOST` | `true` |
| `ADMIN_2FA_METHOD` | `email` (code à 6 chiffres envoyé par email ; c’est aussi la valeur par défaut) |
| `DATABASE_URL`, `DIRECT_URL` | Neon, étape 3 |
| `SMTP_HOST`, `SMTP_PORT` | `smtp.gmail.com`, `465` |
| `SMTP_USER`, `SMTP_PASS`, `AGENCY_INBOX`, `MAIL_FROM` | étape 5 |
| `TURNSTILE_SITE_KEY`, `TURNSTILE_SECRET_KEY` | étape 6 |
| `KONNECT_API_KEY`, `KONNECT_WALLET_ID`, `KONNECT_MODE` | étape 7 |
| `SENTRY_DSN`, `SENTRY_ENVIRONMENT` | étape 8 (facultatif) |

Le build refuse de se terminer tant qu’une valeur obligatoire manque ou reste un exemple (liste des problèmes dans le journal de build). Le premier déploiement peut se faire avant la base : il échouera seulement si la configuration est invalide.

**10. Migrations, contenus, administrateur.** Depuis le projet, avec les adresses Neon dans l’environnement du terminal (et non dans `.env`, qui pointe sur la base locale). PowerShell :

```powershell
$env:DATABASE_URL="<DATABASE_URL Neon>"; $env:DIRECT_URL="<DIRECT_URL Neon>"; $env:DEMO_MODE="false"
npm run db:deploy             # prisma migrate deploy : crée les tables, n’efface jamais rien
npm run db:seed:prod          # circuits, expériences, articles ; aucun compte, aucune réservation
$env:ADMIN_EMAIL="<adresse>"; $env:ADMIN_PASSWORD="<12 caractères ou plus>"; npm run admin:create
Remove-Item Env:ADMIN_PASSWORD
```

(bash : `DATABASE_URL=… DIRECT_URL=… DEMO_MODE=false npm run db:deploy`, etc.) Chaque nouvelle migration commitée plus tard s’applique de la même façon avec `npm run db:deploy`, avant ou juste après le déploiement qui l’utilise.

**11. Domaine.** L’adresse `<projet>.vercel.app` suffit ; pour un domaine personnalisé : *Settings > Domains*, puis mettre à jour `NEXT_PUBLIC_SITE_URL` et les noms d’hôte Turnstile, et **redéployer** (`NEXT_PUBLIC_SITE_URL` et le DSN Sentry sont inscrits au build).

**12. Vérifications.** Pages légales (variables `COMPANY_*` renseignées ; `RNE`… obligatoires avec `KONNECT_MODE=production`, sinon leurs phrases sont absentes), journal Vercel avec `[env] OK · production · mode démo coupé` ; connexion de l’administrateur, configuration du second facteur (garder les 10 codes de secours) ; message de contact reçu sur `AGENCY_INBOX` avec l’accusé au client ; inscription d’un client et email de confirmation ; réservation payée avec une carte de test de la sandbox (voir [Paiement (Konnect)](#paiement-konnect)), réservation `CONFIRMED` et emails ; si Sentry est actif, une erreur apparaît dans le projet (par exemple en consultant une page avec la base momentanément inaccessible).

## Parcours à tester

1. Ouvrir un circuit, choisir une date, le nombre de voyageurs et des options : le prix se met à jour en direct.
2. « Continuer » : connexion (ou création de compte), puis retour automatique au récapitulatif avec la sélection conservée.
3. Accepter les CGV. « Payer … sur Konnect », puis la carte sur la page Konnect (voir [Paiement (Konnect)](#paiement-konnect)).
4. Page de confirmation avec la référence (`JS-2026-XXXXXX`). La réservation passe de `PENDING` à `CONFIRMED`.
5. L’email de confirmation part au client et une notification à l’agence (voir [Emails et anti-spam](#emails-et-anti-spam)).

6. Avec `AI_PROVIDER=fake` (ou une vraie clé) : `/composer`, « 8 jours calmes dans le désert, en octobre » (ou le micro), puis les curseurs ; « Recevoir ce voyage » crée la demande. `/recherche-photo` : déposer une image.

| Récapitulatif | Paiement | Confirmation |
|---|---|---|
| ![](docs/screenshots/flow-summary.png) | ![](docs/screenshots/flow-payment.png) | ![](docs/screenshots/flow-confirmation.png) |

## Fonctionnalités

**Site public** (`/` en chinois, `/fr/…`, `/en/…`)
- Intro : une porte bleue cloutée sur un mur blanchi, encadrée de deux jasmins grimpants, s’ouvre en 3D sur la page à la première arrivée seulement (une fois par session de navigateur : ni rechargement, ni changement de page ; désactivée si `prefers-reduced-motion`). « Passer » ferme seulement la porte. Cause du bug corrigé : la porte interceptait chaque clic sur un lien interne (`preventDefault` puis `router.push` derrière l’overlay) ; un clic sur « Passer » pendant cette navigation la laissait inachevée et on restait sur l’ancienne page. Test : `tests/e2e/intro.spec.ts`.
- Accueil, dans l’ordre : hero « Trois Tunisie, un seul voyage » (fenêtre en arche couronnée de jasmin, parallaxe), les trois régions (panneaux en arche et carte de la Tunisie), mosaïque de photos, manifeste, trois circuits phares en arches, « La Tunisie que l’on ne montre pas », bande d’expériences qui défile, « Nos engagements » (voyages privés, guide mandarinophone, équipe locale à Monastir), appel au sur-mesure avec WeChat.
- Circuits : filtres région, saison (neige, printemps, été, automne, hiver, désert), durée, budget et thème, tri, état vide. Les filtres fonctionnent aussi sans JavaScript (formulaire GET).
- Détail circuit : programme jour par jour en accordéon, carte Leaflet de l’itinéraire, galerie, inclus / non inclus, hébergements, bloc vertical « Pourquoi les voyageurs l’adorent » pensé pour Xiaohongshu, formulaire de réservation latéral collant (et barre de réservation fixe sur mobile), favoris.
- Composeur de voyage et recherche par photo, si `AI_API_KEY` est renseignée (voir [IA générative](#ia-générative-composeur-de-voyage-recherche-par-photo-carnet-de-voyage)).
- Expériences, sur-mesure (formulaire en 5 étapes, enregistré en base), journal (articles en base), agence, FAQ, contact (formulaire, WeChat, carte), mentions légales, CGV, données personnelles (loi organique n° 2004-63, INPDP : responsable, finalités, sous-traitants, transferts, durées, droits), pages 404 et erreur.
- Prix en euros avec conversion indicative en yuans (1 € = 7,8 ¥) ; prix en dinars stockés pour le paiement Konnect, affichés sur la page de paiement. Les tarifs en euros évitent le chiffre 4 et privilégient le 8.
- Connexion, inscription, mot de passe oublié et nouveau mot de passe, dans le même style : une carte blanche centrée (440 px au plus) dont le sommet est une arche de porte de Sidi Bou Saïd, fin contour bleu profond et ombre très douce, sur le fond crème du site avec la ferronnerie à très faible opacité ; en haut de la carte, la fleur de jasmin du favicon, le titre et un sous-titre d’une ligne ; une fine frise de céramique bleue sous la carte. Pas de photo. Œil pour afficher le mot de passe, « Se souvenir de moi », « Mot de passe oublié ? », bouton de chargement ; à l’inscription, indicateur de robustesse et case CGV + confidentialité obligatoire, puis lien de confirmation envoyé par email (voir [Sécurité](#sécurité)).
- Mot de passe oublié (`/mot-de-passe-oublie`) : la page explique la démarche en trois étapes, puis envoie un lien par email (SMTP), valable une heure et utilisable une seule fois ; il mène à `/mot-de-passe-oublie/nouveau`, puis retour à la connexion avec un message de confirmation. La réponse est la même qu’un compte existe ou non.

**Espace client** `/compte` (refonte « Sidi Bou Saïd », mêmes données et même logique) : bannière en arche pleine largeur (panorama de Sidi Bou Saïd, Wikimedia Commons, crédit visible, brins de jasmin), « Bonjour <prénom> » en serif (nom mis en forme : majuscule initiale, jamais tout en capitales, `lib/person-name.ts`), quatre onglets en pastilles qui sont de vraies pages (`/compte`, `/compte/demandes`, `/compte/favoris`, `/compte/profil` : l'onglet est dans l'adresse, accessible au clavier). Réservations : « Votre prochain voyage » en carte d'embarquement (photo en arche, dates, voyageurs, statut, compte à rebours J-x, mini-carte SVG du trajet construite côté serveur par `TourMiniMap`, bouton « Voir le détail » ; sans voyage, état vide avec « Composer mon voyage »), trois chiffres clés (réservations, demandes en cours, favoris), billets avec frise de statut demande → confirmée → voyage → terminé (`BookingTimeline`, annulation en ligne si le départ est à plus de 30 jours). Demandes : la réponse de l'agence est mise en avant. Favoris : galerie en arches, retrait d'un clic. Profil : avatar aux initiales dans une couronne de jasmin, « profil complété à X % » (nom, email, téléphone, WeChat), champs sur deux colonnes, langue en pastilles 中文 / Français / English, message après enregistrement.

**Administration** `/admin` (rôle `ADMIN`, interface en français)
- Tableau de bord : chiffre d’affaires confirmé, réservations, taux de conversion, panier moyen, CA par mois et circuits les plus vendus (Recharts), avec les données en tableau.
- Éditeur de contenu commun aux circuits, expériences et articles (fond crème uni, sans motif) :
  - **Onglets 中文 / FR / EN** : un seul onglet à la fois, pleine largeur, avec une pastille « complet / incomplet » par langue (tous les champs traduisibles, jours et images d’un circuit compris).
  - **Brouillon ou publié** : un brouillon peut être incomplet (seuls le slug et le titre FR sont obligatoires) ; la publication est refusée tant qu’une langue ou la photo est vide (même règle côté serveur, `lib/admin-validators.ts`).
  - **Photo** : bouton « Choisir une photo » (galerie de la photothèque avec vignettes, recherche par lieu en 3 langues, photos déjà utilisées ailleurs grisées avec le nom de l’élément) ; crédit et texte alternatif remplis automatiquement. Pas de téléversement pour l’instant (il demande une modification du schéma).
  - **Texte** : éditeur simple (titres, gras, italique, listes, liens) avec aperçu, stocké en markdown restreint (`lib/markdown.ts`, rendu par `components/ui/RichText.tsx`, jamais de HTML ; les anciens textes en paragraphes restent valides). Utilisé pour le texte des articles et les descriptions des circuits et des expériences.
  - **Slug** généré depuis le titre FR (modifiable, vérification d’unicité en direct) ; **auteur** choisi dans une liste (administrateurs et auteurs existants).
  - **Barre d’actions collante** en haut du formulaire (elle ne recouvre pas le contenu) : statut, « Modifications non enregistrées », Aperçu, Enregistrer (Ctrl+S), Supprimer avec confirmation ; avertissement en quittant la page ou en cliquant un lien interne avec des modifications non enregistrées.
- Circuits (prix en euros et en dinars, textes en 3 langues, jours du programme avec coordonnées, galerie, publié / brouillon, mise en avant). Un circuit qui a des réservations ne peut pas être supprimé : on le repasse en brouillon.
- Réservations : recherche, filtres (statut, circuit, dates), changement de statut, export CSV (UTF-8 avec BOM pour Excel) avec les mêmes filtres, « Générer le carnet » (PDF dans la langue du client, relu puis envoyé par email).
- Demandes sur-mesure et messages : traité / non traité, réponse enregistrée et envoyée par email.
- Utilisateurs : changement de rôle. On ne peut pas retirer son propre rôle d’administrateur.
- Double authentification obligatoire (code par email ou application), page Sécurité (codes de secours) et journal d’audit (voir [Sécurité](#sécurité)).

![Tableau de bord](docs/screenshots/admin-1440.png)

## Stack

Next.js 15 (App Router) · TypeScript strict · Tailwind CSS 4 · Prisma 6 + PostgreSQL 18 (Docker en local, Neon en production) · Auth.js v5 (`5.0.0-beta.32` ; identifiants, bcrypt, sessions JWT, TOTP maison) · next-intl 4 · react-hook-form + zod 4 · Leaflet / react-leaflet (tuiles OpenStreetMap) · Recharts · pdf-lib (carnets PDF) · sharp (images de la recherche par photo) · Nodemailer 10 (SMTP Gmail, Ethereal en mode démo) · Cloudflare Turnstile · qrcode (QR code de la double authentification) · lucide-react · Sentry (facultatif) · Vitest et Playwright (tests) · GitHub Actions (CI).

```
app/
  [locale]/            pages publiques, espace client et parcours de réservation
  admin/               back-office (layout racine distinct, en français)
    2fa/               second facteur (configuration ou code), hors de l’espace protégé
    (espace)/          pages protégées par le second facteur, dont securite/ et audit/
  api/auth/            route Auth.js
  api/admin/reservations/  export CSV
  api/konnect/webhook/     webhook Konnect (revérifie le statut auprès de Konnect)
  sitemap.ts, robots.ts, icon.svg
components/            layout, ui, tours, booking, forms, account, admin, map, legal
lib/
  actions/             Server Actions (auth, réservation, compte, formulaires, admin)
  content/             FAQ et pages légales (3 langues)
  validators.ts        schémas zod partagés client / serveur
  pricing.ts           calcul du prix en euros et en millimes (aperçu client et montant serveur)
  konnect.ts, payments.ts   API Konnect ; mode de paiement, confirmation idempotente, revérification
  images.ts            photothèque vérifiée
  mail.ts, emails.ts   envoi (SMTP) et modèles d’emails
  notifications.ts     notification à l’agence + accusé de réception au client
  turnstile.ts, rate-limit.ts   anti-spam des formulaires publics, limites de connexion
  totp.ts, audit.ts, csp.ts     double authentification, journal d’audit, Content-Security-Policy
  signed-token.ts, email-verification.ts, password-reset.ts   liens et preuves signés, sans table
messages/              chaînes d’interface zh / fr / en
  env.ts               validation des variables d’environnement (zod)
  demo-mode.ts         DEMO_MODE
prisma/                schéma, migrations/ ; seed.ts (aiguillage), seed-content.ts, seed-demo.ts, seed-data/
docker-compose.yml     PostgreSQL 18 local (port 5433) ; docker/postgres-init crée jasmin_test
scripts/               create-admin.ts (npm run admin:create), test-db.ts (npm run db:test:reset), build-e2e.ts, load-env.ts
tests/                 unit/ (Vitest, dont l’éditeur du back-office), e2e/ (Playwright), support/ (simulateur Konnect, aides)
.github/workflows/     ci.yml (lint, types, tests, build, parcours)
instrumentation.ts     contrôle de la configuration au démarrage du serveur ; Sentry côté serveur (si SENTRY_DSN)
instrumentation-client.ts  Sentry dans le navigateur (si SENTRY_DSN)
middleware.ts          langues, CSP (nonce pour /admin), protection /compte, /reservation et /admin (second facteur)
```

## Choix techniques

- **Prix calculé côté serveur.** Le widget affiche un aperçu avec la même fonction (`lib/pricing.ts`), mais le montant enregistré est toujours recalculé à partir de la base, en euros et en millimes ; le montant envoyé à Konnect est celui enregistré avec la réservation, jamais une valeur venue du navigateur.
- **Sécurité.** Toutes les entrées passent par zod. Les routes `/admin` sont protégées par le middleware (JWT) **et** chaque page, action et l’export CSV revérifient le rôle et la double authentification en base : un retrait du rôle administrateur est immédiat. Les URL de retour après connexion sont limitées aux chemins relatifs du site. Détails : [Sécurité](#sécurité) et [Emails et anti-spam](#emails-et-anti-spam).
- **Langues.** Chinois sans préfixe d’URL, `/fr` et `/en` sinon ; pas de redirection automatique selon le navigateur, le sélecteur 中文 / FR / EN garde la page courante. Champs traduisibles en base : `titleZh`, `titleFr`, `titleEn`, etc. Métadonnées, `hreflang`, Open Graph et sitemap par langue ; JSON-LD pour les circuits, les articles et la FAQ.
- **Images.** `next/image` avec un loader personnalisé (`lib/image-loader.ts`) : pour Unsplash, il demande au CDN la largeur exacte (format AVIF/WebP automatique) ; pour les photos locales de `public/photos`, il choisit la variante 640, 1080 ou 1800 px. Aucun original de plusieurs mégaoctets n’est téléchargé côté serveur.
- **Sessions.** JWT signés avec `AUTH_SECRET` : 30 jours avec « Se souvenir de moi », 12 heures sans, 30 minutes d’inactivité et 8 heures au plus pour un administrateur (le jeton porte l’heure de connexion ; au-delà, le callback `jwt` renvoie `null` et la session est supprimée).
- **Réinitialisation du mot de passe sans table** (`lib/password-reset.ts`) : le lien contient l’identifiant du compte et une expiration, signés (HMAC-SHA256) avec `AUTH_SECRET` et l’empreinte actuelle du mot de passe. Dès que le mot de passe change, l’empreinte change et tous les liens émis avant cessent de fonctionner.
- **Polices** via `next/font` : Instrument Serif et Manrope pour le latin, Noto Serif SC et Noto Sans SC pour le chinois (découpées par plages Unicode, non préchargées).
- **Pages publiques statiques** (accueil, circuits, fiches, expériences, journal, à propos, FAQ, contact, sur-mesure, pages légales, 3 langues) : construites au `next build` (`generateStaticParams`), servies depuis le cache, sans requête à la base à chaque visite. Chaque enregistrement dans l’administration appelle `revalidateSite` (`lib/actions/admin.ts`) qui les reconstruit ; filet de sécurité : au plus une heure après la dernière construction (`revalidate = 3600` dans `app/[locale]/layout.tsx`, aussi pour que la date minimale de réservation suive le calendrier). Ce qui dépend du visiteur est réglé dans le navigateur : l’en-tête lit la session (`components/layout/VisitorProvider.tsx`, `/api/auth/session`), les formulaires contact et sur-mesure se préremplissent et le cœur d’une fiche s’allume (`lib/actions/prefill.ts`), et les filtres du catalogue s’appliquent à la liste complète (`components/tours/TourCatalogue.tsx`, `lib/tour-filters.ts`, l’adresse `?region=…` reste partageable). Restent rendus à chaque requête : `/compte`, `/reservation`, connexion, inscription, mots de passe, `/admin` et l’API. **Conséquence : le build lit la base** (migrations appliquées et contenus semés avant `next build`).
- **Enums** PostgreSQL natifs pour le rôle (`Role`), les statuts de réservation, de paiement (`PENDING`, `SUCCEEDED`, `FAILED`, `REFUNDED` pour une réservation confirmée puis annulée en ligne) et de demande, le moyen de paiement et le prestataire (`PaymentProvider` : `SIMULATED`, `KONNECT`). `lib/constants.ts` garde les mêmes listes pour zod et l’interface ; une vérification de types (`ENUMS_MATCH_SCHEMA`) échoue si elles divergent du schéma. La région et le thème restent des chaînes validées par zod.
- **Recherche** : PostgreSQL compare en respectant la casse ; la recherche des réservations de l’administration utilise `mode: "insensitive"`.

## Offre : toute la Tunisie

- **21 circuits en base, 20 en vente** : les 10 d'origine, 11 nouveaux (Nord-Ouest, Cap Bon, Tunis et Carthage, Sfax et Kerkennah, Gabès et Matmata, trois circuits de neige, grand tour Nord-Sud de 14 jours). « Tunisie romaine et Kairouan », doublon de « Tunisie romaine du Nord », est dépublié (il reste en base : une réservation de test s'y rattache). Programmes en 3 langues, prix en euros avec des 8 et jamais de 4. Chaque région compte au moins 2 circuits. Les textes sont dans `prisma/seed-data/tours*.ts`.
- **Neige** : les trois circuits d'hiver (Kroumirie, Le Kef / Table de Jugurtha, Chaambi / Thala) disent partout « neige certains hivers, non garantie » (test `tests/unit/seed-tours.test.ts`). Le Chaambi dépend d'une autorisation d'entrée dans le parc national (zone militaire) : le texte le dit et prévoit une solution de remplacement.
- **Région et saison** : `Tour.region` (`NORD | SAHEL | SUD | TROIS`) et `Tour.seasons` (liste séparée par des virgules : `snow, spring, summer, autumn, winter, desert`). Filtres de `/circuits` (`lib/tour-filters.ts`), combinables, lien partageable `?region=SAHEL&season=snow`. Un circuit `TROIS` apparaît sous chaque région.
- **Fiche circuit** (`/circuits/[slug]`, refonte contrastée, couleurs du site inchangées) : sections de texte sur des panneaux unis `#FBF8F3` avec filet et ombre légère (`.tour-panel`), titres de section en serif avec filet bleu ; programme jour par jour en frise verticale pointillée bleue avec un repère par jour, grand numéro en Instrument Serif (48 à 56 px, bleu Sidi Bou Saïd) sous « Jour », lieu avec icône de repère, jour ouvert plus clair, texte en encre ; photo du lieu dans le jour déplié seulement si une photo de la photothèque correspond au lieu et n’est utilisée nulle part ailleurs (`getDayPhotos`, `lib/photo-usage.ts` : attribuée une seule fois pour tous les circuits, sinon pas de photo) ; carte de réservation / devis avec le prix « à partir de … par personne » en tête, champs aux bordures plus marquées et libellés en encre, barre fixe mobile avec le prix. Styles : `app/[locale]/circuits/[slug]/tour-detail.css`. Tests : `tests/e2e/tour-page.spec.ts` (3 langues, bouton flottant à 1440 et 375 px, captures avec `SHOTS=1`), `tests/unit/day-photos.test.ts`.
- **Où dormir** : modèle `Lodging` (nom, ville, région, type, site officiel, coordonnées, description en 3 langues, source) relié aux jours d'un circuit (`TourDay.lodgingId`). 8 adresses réelles et vérifiées, sans prix ni avis ; la fiche circuit les liste une fois avec les jours concernés, sous « Où dormir : nos adresses recommandées ». Sources et réserves : [docs/hebergements.md](docs/hebergements.md). Une région sans adresse vérifiée n'en affiche pas.
- **Carte de la Tunisie** (`components/map/TunisiaMap.tsx`, accueil) : vrais contours du pays et des 24 gouvernorats (geoBoundaries, ODbL), colorés par région avec la palette du site, une quarantaine de lieux dont les coordonnées viennent de Wikidata (`lib/map/places.ts`). Survol, toucher ou clavier (Tab, Entrée, Échap) : nom du lieu et circuits qui y passent (`lib/map/stops.ts`, distance entre le lieu et les étapes). Chaque région est un lien vers ses circuits. SVG d'environ 60 Ko, aucune bibliothèque de carte. Régénération des tracés : `python scripts/geo/build-map.py` (réécrit `lib/map/tunisia-shapes.generated.ts`).
- **Photos** : 42 nouvelles photos Wikimedia Commons (640 / 1080 / 1800 px), une par lieu et un seul propriétaire chacune ; crédits dans [docs/credits.md](docs/credits.md).
- **Mise à jour d'une base existante** : `npx prisma migrate deploy`, puis `npm run db:seed:prod` (idempotent : crée ce qui manque, conserve le reste, dépublie le doublon). `-- --refresh=slug,slug` réécrit seulement ces circuits, `-- --overwrite` tout.
- **Tests** : `tests/e2e/offer.spec.ts` (filtres, neige, « Où dormir », carte au clavier, tous les circuits en 3 langues sans photo cassée), `tests/e2e/mobile.spec.ts` (aucun débordement à 375 et 360 px sur toutes les fiches), `tests/unit/map.test.ts`, `tests/unit/seed-tours.test.ts`.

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
- Paiement Konnect (phase 5), `next start` avec un simulateur local de l’API Konnect (mêmes routes, en-tête `x-api-key`, webhook en GET) dans Edge, 29 vérifications : montants en millimes enregistrés avec la réservation (base = prix TND × voyageurs, options = somme des lignes), page de paiement (montant débité en dinars, mention sandbox, pas de paiement simulé), lien créé côté serveur (montant, `TND`, `orderId`, webhook dans la langue de la page), échec puis retour par le webhook sur la page en français, « nous vérifions », réessai avec le même lien, succès, `CONFIRMED` / `SUCCEEDED` / `KONNECT`, deux webhooks simultanés plus le retour du navigateur pour un seul jeu d’emails, webhook rejoué sans effet, email client avec le montant en dinars et sans mention de simulation, références inconnues ignorées, montant ou devise différents refusés, statut `pending` sans effet, confirmation par la page de retour quand le webhook manque, Konnect en panne. Validation de la configuration sur 6 cas. Sans clés, en mode démo : paiement simulé toujours fonctionnel. Page de paiement à 1280 et 375 px en français et en chinois, sans défilement horizontal. Champs en dinars de l’administration : enregistrement en millimes et entrée au journal d’audit. Corrigé au passage : un circuit dont la galerie contient des photos du site (`/photos/….webp`, les circuits du Nord et du Sahel) ne pouvait plus être enregistré dans l’administration (le validateur n’acceptait que les clés de la photothèque et Unsplash).
- Sécurité (phase 4), `next start` en mode démo dans Edge, 41 vérifications : CSP avec nonce et `strict-dynamic`, script de l’intro qui porte le nonce, autres en-têtes, pas de `X-Powered-By`, carte Leaflet chargée et aucune violation CSP sur 5 pages ; inscription, connexion refusée avant confirmation, renvoi du lien, lien modifié refusé, confirmation puis connexion ; cookie `httpOnly` et `SameSite=Lax` ; 4 échecs puis blocage au 5e, bon mot de passe refusé pendant le blocage, adresse sans compte bloquée de la même façon ; appel direct de `/api/auth/callback/credentials` sans Turnstile refusé ; administrateur : renvoi vers `/admin/2fa`, pages et export CSV refusés sans second facteur, mise à jour de session falsifiée ignorée, mauvais code refusé, 10 codes de secours, code TOTP accepté, même code rejoué refusé, code de secours accepté (en minuscules) puis refusé à la deuxième utilisation, 6 types d’entrées dans le journal d’audit, page Sécurité (8 codes restants) ; client renvoyé depuis `/admin/2fa`. Limite de 20 tentatives par IP atteinte en relançant le scénario. TOTP vérifié avec les vecteurs de la RFC 6238. Non-régression des formulaires (phase 3) avec zod 4 et Nodemailer 10. `npm audit` : 0 vulnérabilité.
- Qualité et mise en ligne (phase 6) : 57 tests unitaires et 13 parcours Playwright verts en local (Edge), contre la base `jasmin_test` ; workflow GitHub Actions validé (YAML) et ses commandes lancées en local (sauf `npm ci` et l’installation de Chromium, remplacé par Edge). Sentry contre un récepteur local (DSN `http://public@localhost:3299/1`, base volontairement injoignable) : erreurs serveur (Prisma) et erreur du navigateur reçues, environnement transmis, aucun paramètre d’URL (`?secret=…`, `?token=…`) dans les événements, aucune violation de CSP ; sans DSN, aucun fichier de Sentry dans les pages (103 ko de JS partagé, comme avant). `npm audit` : 0 vulnérabilité.
- Parcours complet de réservation testé dans un navigateur réel (Edge piloté par Playwright) : prix identique entre le widget et le serveur, retour au récapitulatif après connexion, CGV obligatoires, paiement simulé, confirmation, email Ethereal.
- 42 scénarios fonctionnels : inscription et validation, favoris, profil, sur-mesure en 5 étapes, contact, règles d’annulation, refus d’accès admin et CSV pour un client, pages admin, filtres et export CSV, changement de statut, édition et dépublication d’un circuit, protection contre la suppression, réponses aux messages.
- Connexion, inscription, mot de passe oublié et nouveau mot de passe à 375, 1024 et 1920 px, en français, chinois et anglais : 18 vérifications (ordre de tabulation, focus visible, œil, erreurs sous les champs, bouton de démonstration, robustesse, CGV, inscription, envoi du lien, email Ethereal, nouveau mot de passe, lien refusé à la deuxième utilisation, même réponse pour une adresse inconnue).
- Éditeur du back-office, après fusion avec la sécurité (double authentification, audit) : `npm run build`, 74 tests unitaires et 16 parcours Playwright (Edge) au vert. Trois parcours de sauvegarde complets (`tests/e2e/editor.spec.ts`) : article (brouillon à Ctrl+S, badges de langue, publication refusée tant qu’une langue est vide, photo choisie dans la galerie, rendu public du markdown, langue vidée = enregistrement bloqué, garde de sortie, suppression), expérience (création publiée, modification, suppression), circuit (textes en 3 langues, jour du programme, photo, prix en dinars, modification, suppression).
- Audit des photos (une photo, un seul endroit) : 27 pages (le sitemap plus la connexion et l’inscription, qui n’ont plus de photo), 127 photos, aucune répétition.
- Toutes les pages publiques dans les 3 langues à 375, 768, 1280 et 1920 px : code HTTP, absence de défilement horizontal, `alt` sur toutes les images, aucune image cassée, un seul `h1` par page, aucune erreur console.

## Limites connues

- Les coordonnées et numéros légaux ne sont pas dans le code : ils viennent des variables `COMPANY_*`, `RNE`, `MATRICULE_FISCAL`, `LICENCE_ONTT`, `INPDP_DECLARATION` ; une valeur absente n’est jamais remplacée (la phrase est omise). Le site n’a aucun avis de voyageurs.
- Konnect n’a été testé que contre un simulateur local de son API (le compte sandbox est à créer par l’agence) ; la documentation ne précise pas ce que reçoivent `successUrl` / `failUrl` (dépréciées), d’où le retour par le webhook. Les champs lus dans la réponse de Konnect (`status`, `amount`, `token`, `orderId`) sont ceux de la documentation : à vérifier au premier paiement sandbox.
- Konnect ne propose ni WeChat Pay ni Alipay : le site ne les propose donc pas en production.
- Les remboursements (annulation en ligne d’une réservation payée, statut `REFUNDED`) se font à la main depuis le tableau de bord Konnect.
- Le taux euro → dinar est fixe (3,4) : il sert à proposer les prix en dinars, pas à suivre le cours.
- Les parcours Playwright et les tests unitaires sont versionnés ; les vérifications plus anciennes listées ci-dessus (captures, mesures de performance, audit des photos, pages à 4 largeurs) ont été faites avec des scripts ponctuels, non versionnés.
- La CI GitHub Actions n’a pas encore tourné sur GitHub (dépôt pas encore poussé) : ses commandes ont été lancées en local et le YAML validé.
- Prisma refuse `prisma migrate reset` lancé par un assistant IA ; pour repartir d’une base vide en local, le lancer soi-même ou `docker compose down -v` puis `npm run db:up`.
- L’interface d’administration n’existe qu’en français. IA générative : voir « Limites » dans la section dédiée.
- Éditeur : l’avertissement « modifications non enregistrées » couvre la fermeture de l’onglet, le rechargement et les liens internes ; le bouton Précédent du navigateur n’est pas intercepté. Pas de téléversement de photos (photothèque seulement).
- La promotion d’un utilisateur au rôle administrateur prend effet à sa prochaine connexion (le retrait est immédiat).
- Neige : jamais garantie, par nature ; les circuits d'hiver sont vendus comme des circuits de montagne qui ont une chance de neige. Chaambi : l'entrée dans le parc dépend d'une autorisation militaire.
- Adresses : 8 seulement, uniquement celles confirmées par une source en ligne ; Cap Bon, Bizerte, Nord-Ouest, Dorsale et Sud-Est n'en ont pas. Dar Souleiman (Douz) repose sur une fiche Lonely Planet lue dans les résultats de recherche seulement.
- Carte : contours geoBoundaries de 2017 simplifiés (précision de l'ordre du kilomètre), pas un outil de navigation ; un point regroupe des lieux voisins (rayon dans `places.ts`).
- Les tuiles OpenStreetMap affichent les noms de lieux dans leur langue locale.
- Pages publiques en cache : un contenu semé ou modifié directement dans la base (hors administration) apparaît au plus une heure plus tard, ou après un nouveau déploiement. Sans JavaScript, les filtres du catalogue ne s’appliquent pas (la liste complète s’affiche). L’en-tête met un instant à passer de « Se connecter » à « Mon compte » (lecture de la session dans le navigateur). Score Lighthouse mobile : voir « Performance » (objectif de 90 non atteint).
- L’expiration des sessions (12 heures, 30 minutes d’inactivité et 8 heures pour un administrateur) est vérifiée par des tests unitaires avec une fausse horloge ; la fenêtre d’avertissement et le cookie sans date d’expiration ne sont pas vérifiés dans un navigateur. Un appel direct à `/api/auth/callback/credentials` donne un cookie daté à un administrateur : les limites ci-dessus restent appliquées côté serveur.
- Les limites par IP lisent la première adresse de `X-Forwarded-For` : fiable derrière Vercel, qui écrit cet en-tête lui-même, mais falsifiable sur un serveur exposé sans proxy.
- Après le second facteur, l’administrateur arrive sur le tableau de bord, et non sur la page `/admin/…` demandée avant la connexion.

## Rapport et soutenance

`docs/rapport/` contient le rapport de projet (`Rapport_Jasmin_Secret.pdf`, refait en LaTeX selon les trois énoncés Exigences et Spécifications : 55 pages, pages liminaires comprises ; les listes complètes d'exigences et de spécifications, les diagrammes de classes détaillés, la séquence détaillée du paiement et les crédits d'images sont en annexes A à E ; le chapitre 3 comprend un diagramme de composants en notation UML (interfaces fournies et requises) et un diagramme d'activités), la soutenance de 12 diapositives en noir et blanc (`Soutenance_Jasmin_Secret.pptx` et `.pdf`) et le discours de dix minutes (`Discours_10_minutes.pdf`, repris des notes des diapositives).

- **Rapport** : sources dans `docs/rapport/latex/` (`main.tex`, `chapters/`, schémas TikZ dans `diagrams/`, séquences PlantUML dans `uml/`, captures dans `img/shots/`). Compilation : `docs/rapport/latex/scripts/build-report.ps1` (xelatex, MiKTeX ; trois passes). Schémas : `build-diagrams.ps1` et `build-uml.ps1` (PlantUML, `plantuml.jar` dans `docs/rapport/build/`, non versionné).
- **Soutenance** : `python docs/rapport/latex/scripts/build-deck.py <dossier>` écrit le `.pptx` et `discours.txt` ; `build-speech.py` en tire le discours (xelatex) ; l’export PDF passe par PowerPoint (`docs/rapport/build/deck_pdf.ps1 -Pptx … -Pdf …`).
- Les chiffres du rapport viennent du code et des tests (44 commits, 225 tests unitaires, 56 exécutions de parcours, 51 exigences). Les interviews sont simulées ; les captures des pages publiques viennent du site en ligne, celles du compte, de l’administration, du paiement et du composeur d’un environnement de test local (paiement simulé) ; la CI sur GitHub et le paiement réel Konnect restent des points ouverts. L’ancien pipeline (`docs/rapport/build/`, `.docx`) n’est plus la référence.
- Le PDF de référence de style (`docs/rapport/reference/`) est ignoré par git et ne doit pas être commité.

## Captures

| Circuits | Détail d’un circuit | Mobile |
|---|---|---|
| ![](docs/screenshots/fr_circuits-1440.png) | ![](docs/screenshots/fr_circuits_ksour-et-etoiles-du-sud-1440.png) | ![](docs/screenshots/home-375.png) |

| Sur-mesure | Espace client | Admin · circuits |
|---|---|---|
| ![](docs/screenshots/fr_sur-mesure-1440.png) | ![](docs/screenshots/fr_compte-1440.png) | ![](docs/screenshots/admin_circuits-1440.png) |
