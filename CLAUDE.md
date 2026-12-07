# Jasmin Secret · 茉莉秘境 — Agence de voyage haut de gamme

Site complet et fonctionnel pour une agence de voyage de luxe sur la Tunisie
profonde, destinée à la nouvelle clientèle chinoise.

## Concept : « Trois Tunisie, un seul voyage »
Le site ne parle plus seulement du Sud. Trois régions, à quelques heures de route :
- **Le Nord** : forêts de Kroumirie, Aïn Draham (neige certains hivers), Tabarka, Dougga, Bulla Regia, El Kef.
- **Le Sahel** : Monastir, médina de Sousse, Mahdia et ses pêcheurs, amphithéâtre d'El Jem.
- **Le Sud** : Sahara à Douz, oasis de Tozeur et Chebika, ksour de Tataouine, Matmata, Djerba.

Données : `region` = `NORD | SAHEL | SUD` sur les circuits et les expériences ; `TROIS` pour un circuit
qui traverse les trois (« Les trois Tunisie »), listé sous chaque région dans le filtre de `/circuits`.
Accueil : hero « Trois Tunisie », section `ThreeTunisias` juste après (trois panneaux en arche + carte SVG
dont le survol met en avant le panneau). Photos du Nord et du Sahel : Wikimedia Commons, hébergées dans
`public/photos` en 640 / 1080 / 1800 px (choisies par `lib/image-loader.ts`), crédits dans `docs/credits.md`.

## Identité de l'agence
- Fondatrice : **Yasmine Dhaou** (雅斯敏·达乌 en chinois), seule fondatrice : directrice de la publication, autrice des
  articles du journal, nom du compte admin du seed. Pas d'autre personne nommée (la cuisinière reste « notre cuisinière »).
- Siège : avenue Habib Bourguiba, 5000 Monastir, Tunisie (`CONTACT.office` : 35.7770, 10.8262 ; carte de la page
  Contact, lien OpenStreetMap dans le pied de page).
- Le site public est un produit professionnel : AUCUNE mention de démo, « projet universitaire », prototype, simulation,
  QR factice, Ethereal, test, ni nom de framework ou d'outil technique visible (hors sous-traitants exigés par la loi
  2004-63 dans la confidentialité). `tests/e2e/public-site.spec.ts` le vérifie en 3 langues.
- Identité légale : uniquement `lib/company.ts` (`COMPANY_NAME`, `COMPANY_ADDRESS`, `COMPANY_PHONE`, `RNE`, `MATRICULE_FISCAL`,
  `LICENCE_ONTT`, `INPDP_DECLARATION` ; facultatifs `COMPANY_EMAIL`, `COMPANY_WECHAT`, `COMPANY_LAT`/`COMPANY_LNG`). Jamais de valeur
  écrite dans le code ni inventée ; une obligatoire absente fait échouer le build de production : nom, adresse, téléphone toujours ; `RNE`, `MATRICULE_FISCAL`,
  `LICENCE_ONTT`, `INPDP_DECLARATION` seulement avec `KONNECT_MODE=production` (en sandbox ils peuvent être vides). Pages légales :
  `buildLegal(COMPANY)` (`lib/content/legal.ts`, jetons `{{name}}`…, segments `[[ … {{rne}} … ]]` supprimés si une valeur manque : jamais de tiret ni de valeur inventée). Pas de faux QR WeChat : identifiant seulement si renseigné.
- Aucun faux avis (pas de témoignages : section « Nos engagements » à la place).

## README
Le README est toujours mis à jour dans le même commit que la modification qu'il décrit (fonctionnalités,
installation, contenus vérifiés, limites). Aucune modification n'est terminée tant que le README ne la reflète pas.

## Stack (ne pas changer sans raison)
- Next.js 15 (App Router) + TypeScript
- Tailwind CSS 4
- Prisma + PostgreSQL 18 (Docker en local via `docker-compose.yml`, port 5433 ; Neon en production), migrations versionnées
- Auth.js (NextAuth `5.0.0-beta.32`, épinglé), connexion email + mot de passe (bcrypt), rôles `CLIENT` / `ADMIN`, TOTP admin maison
- next-intl : langues `zh` (défaut, sans préfixe d’URL), `fr`, `en`
- react-hook-form + zod 4 (validation front et back ; syntaxe zod 4 : `{ error: "…" }`, types `z.input` pour `useForm`)
- Leaflet + react-leaflet (carte des itinéraires, tuiles OpenStreetMap)
- Recharts (graphiques du tableau de bord admin)
- Framer Motion (animations de la direction artistique Sidi Bou Saïd)
- Emails : Nodemailer, SMTP Gmail (`SMTP_*`, `AGENCY_INBOX`) ; sans `SMTP_USER` hors production, les emails ne partent pas (échec journalisé)
- IA générative (facultative) : fournisseur configurable (Anthropic par défaut, OpenAI, Gemini), `AI_API_KEY` / `GEMINI_API_KEY` ; `pdf-lib` + `sharp`
- Anti-spam : Cloudflare Turnstile (`TURNSTILE_SITE_KEY` / `TURNSTILE_SECRET_KEY`, clés de test si vides)

Build local : `next build` applique les règles de production (SMTP, Konnect, `COMPANY_*`…) ; pour le vérifier sans les
vraies valeurs, lancer `DEMO_MODE=true npm run build` (PowerShell : `$env:DEMO_MODE="true"`). `npm run lint` ne les exige pas.

Commandes à garder fonctionnelles : `npm run dev`, `npm run build`, `npx prisma db seed`, `npm run db:seed:prod`,
`npm run admin:create`, `npm run lint`, `npm run typecheck`, `npm run db:up`, `npm run db:down`, `npm run db:migrate`,
`npm run db:deploy`, `npm run db:test:reset`, `npm run test:unit`, `npm run build:e2e`, `npm run test:e2e`.

## Offre : toute la Tunisie (21 circuits en base, 20 publiés)
- Régions `NORD | SAHEL | SUD | TROIS`, plus `Tour.seasons` (virgules : `snow, spring, summer, autumn, winter, desert`, `SEASONS` dans `lib/constants.ts`) : filtre région + saison de `/circuits` (`lib/tour-filters.ts`). Carte : NORD = Grand Tunis, Cap Bon, Bizerte, Nord-Ouest, Dorsale, Kasserine ; SAHEL = Kairouan, Sidi Bouzid, Sousse, Monastir, Mahdia, Sfax ; SUD = le reste.
- Circuits : `prisma/seed-data/tours.ts` (type `TourSeed`, `retired`), `tours-nord-sahel.ts`, `tours-nord-ouest.ts`, `tours-sahel-sud.ts`. Prix avec des 8, jamais de 4. Tout circuit « neige » écrit « neige certains hivers, non garantie » (3 langues, test `seed-tours`). `tunisie-romaine-et-kairouan` est dépublié (doublon), pas supprimé (réservation de test).
- Seed idempotent : `db:seed:prod` crée l'absent, complète `sortOrder` / `seasons` / `lodgingId` vides, dépublie les circuits `retired` ; `--refresh=slug,slug` réécrit ceux-là ; `--overwrite` tout.
- `Lodging` + `TourDay.lodgingId` : uniquement des maisons d'hôtes réelles vérifiées en ligne, une source chacune dans `docs/hebergements.md`, jamais de prix, d'avis ni de photo d'établissement, jamais le mot « partenaires » (« nos adresses recommandées »). Une région sans adresse vérifiée n'en a pas.
- Carte (`components/map/TunisiaMap.tsx`, `lib/map/`) : contours générés par `python scripts/geo/build-map.py` (geoBoundaries ADM1, ODbL) dans `tunisia-shapes.generated.ts` (ne pas éditer à la main) ; lieux dans `places.ts` (Wikidata P625), liaison lieu-circuit par `toursByPlace` (rayon). Points au clavier (`role=button`), régions = liens. Tout nouveau lieu : coordonnées vérifiées, test `tests/unit/map.test.ts`.
- Photos des nouveaux lieux : `lib/images.ts` + `docs/credits.md`, une photo = un propriétaire.
- Anciens débordements : tout texte long sans espace (hashtag du bloc Xiaohongshu) prend `[overflow-wrap:anywhere]`. Tests de largeur : 375 px (toutes les fiches) et 360 px.

## Pages publiques statiques (performance)
- Le layout `[locale]` n'est plus `force-dynamic` : accueil, circuits (+ fiches), expériences, journal (+ articles), à propos, FAQ, contact, sur-mesure,
  pages légales sont construites au build (`generateStaticParams` : langues, slugs publiés) et mises en cache. `revalidateSite()` (`revalidatePath("/", "layout")`)
  dans chaque action admin les reconstruit ; `revalidate = 3600` (layout) est le filet. **Le build lit la base** : migrations et seed avant `next build`.
- Aucune page publique ne doit appeler `auth()`, `cookies()`, `headers()` ni lire `searchParams` : elle redeviendrait dynamique (vérifier la colonne ● / ƒ de `next build`).
  Ce qui dépend du visiteur passe par `useVisitor()` (`components/layout/VisitorProvider.tsx`, lit `/api/auth/session` dans le navigateur) et les actions
  `getProfilePrefill` / `getWishlistState` (`lib/actions/prefill.ts`). Chaque page publique appelle `setRequestLocale(locale)`.
- Pages personnelles (`/compte`, `/reservation`, connexion, inscription, mots de passe, vérification d'email) : `export const dynamic = "force-dynamic"` obligatoire
  (sans lui, elles seraient prérendues avec `generateStaticParams` du layout). Un `loading.tsx` seulement sous `/compte` (jamais plus haut : 404 → 200).
- Catalogue : toute la liste est rendue côté serveur (`getCatalogueTours`), `TourCatalogue` filtre / trie / numérote dans le navigateur avec `lib/tour-filters.ts`
  (mêmes règles que l'ancienne requête ; test `tests/unit/tour-filters.test.ts`). Filtre = `window.history.replaceState`, pas de `searchParams`.
- Hero sans Framer Motion (`HeroLayers`, rAF). Jasmins pré-composés : lianes de la porte = une image (`DoorVinesImage`, `public/decor/composite/door-vines-{s,l}.webp`) ;
  couronne du héros = arc + base en images, côtés droits et fleurs qui se balancent restent des `<img>`. Sources du dessin : `DoorJasmine.tsx` (`DoorVines`) et
  `JasminePhotos.tsx` (`WREATH`), **non utilisées à l'exécution** pour les parties composées : après tout changement de placement ou de découpe, relancer
  `PW_CHANNEL=msedge npx tsx scripts/compose-decor.ts` (réécrit les WebP et `composites.generated.ts`). Titres chinois : sous-ensemble `assets/fonts/NotoSerifSC-Regular-titles.woff2`
  (461 caractères, `next/font/local`) ; un nouveau caractère de titre tombe sur la police système : le rajouter à `NotoSerifSC-titles.chars.txt` et refaire le sous-ensemble (README, « Performance »). `.reveal` n'est masqué qu'une fois
  `html.reveal-armed` posé par `RevealProvider`, et jamais pour le premier écran. Mesures et limites : README, « Performance ».
- Requêtes de listes : `select` des colonnes utiles seulement (`TOUR_CARD`, `getArticles`) ; index `published` + tri sur `Tour`, `Experience`, `Article`.

## Mise en production (Vercel + Neon), par phases
Une phase = un commit, build et tests verts avant la suivante, README et CLAUDE.md à jour à chaque phase.
1. Modes et configuration (fait). 2. PostgreSQL (Neon), enums Prisma, `prisma migrate` (fait). 3. Emails réels (SMTP Gmail,
`AGENCY_INBOX`), Turnstile et 3 envois par heure sur les formulaires publics (fait). 4. Sécurité (limites d'essais, Turnstile, vérification d'email, TOTP admin, audit, en-têtes) (fait).
5. Paiement Konnect (sandbox, webhook re-vérifié, idempotent) (fait). 6. Tests versionnés, GitHub Actions, Sentry, pages
légales (loi 2004-63, INPDP), guide de déploiement (fait).

## Modes et configuration
- `DEMO_MODE` (`lib/demo-mode.ts`) : coupé par défaut PARTOUT, même sur `localhost` ; seule la valeur `true` l'active. Réservé aux
  tests automatisés (CI, `scripts/test-db.ts`, `scripts/build-e2e.ts`, Vitest, Playwright) : seed de test, paiement de remplacement,
  `MAIL_OUTBOX`. Rien de visible pour les visiteurs. Refusé sur `VERCEL_ENV=production`. Lu côté serveur seulement (`lib/site.ts`).
- Variables validées par zod (`lib/env.ts`) au `next build` (`next.config.ts`) et au démarrage (`instrumentation.ts`).
  En production : `AUTH_SECRET` de 32 caractères ; en production (hors tests) : URL `https://` publique, base hors `localhost`, SMTP, Konnect, Turnstile, `COMPANY_*`.
  `DATABASE_URL` et `DIRECT_URL` (connexion directe Neon pour `migrate`) : URL `postgresql://` obligatoires.
  Toute nouvelle variable obligatoire s'ajoute là et dans `.env.example` (documenté).
- Seeds : `prisma/seed.ts` aiguille selon `DEMO_MODE` (`--production` force). Contenus dans `prisma/seed-content.ts`
  (par slug, existants conservés, `--overwrite` pour réécrire) ; `prisma/seed-demo.ts` vide la base puis crée comptes,
  réservations et messages de test, seulement si `DEMO_MODE=true`. Aucun compte en production : `npm run admin:create` (ADMIN_EMAIL,
  ADMIN_PASSWORD 12+ caractères, ADMIN_NAME).
- Scripts tsx hors Next : `import "./load-env"` (charge `.env` s'il existe, sans écraser l'environnement).

## Emails et anti-spam
- `sendMail` (`lib/mail.ts`) ne lève jamais d'erreur : échec journalisé en JSON (domaine du destinataire seulement).
  `replyTo` = `AGENCY_INBOX` par défaut ; notifications à l'agence : `replyTo` = client.
- Contact, sur-mesure, réservation confirmée : enregistrement, puis `after(() => notify…)` (`lib/notifications.ts`) :
  notification à l'agence en français (sujet « [Jasmin Secret] Nouveau… – <nom> », tous les champs, lien vers la fiche
  admin `#m-<id>` / `#r-<id>` / `?q=<référence>`) + accusé au client dans sa langue. Le futur webhook Konnect appelle
  `notifyBookingConfirmed`.
- Formulaires publics : champ piège → zod → Turnstile (`verifyTurnstile`, échoue fermé) → 3 envois / heure / IP / formulaire
  (`lib/rate-limit.ts`, table `RateLimitHit`, HMAC de l'IP, jamais l'IP en clair ; réutilisable pour la connexion).
  Erreurs renvoyées : `captcha`, `rateLimited` (messages `common.captcha` / `common.rateLimited`). Le jeton Turnstile
  sert une fois : `reset()` après chaque envoi. La CSP de la phase 4 doit autoriser `https://challenges.cloudflare.com`
  (script et frame).
- Tests navigateur : la page contact n'atteint jamais `networkidle` (Turnstile) : attendre `load`.

## Sécurité (phase 4)
- Connexion : toutes les protections dans `authorize` (`auth.ts`), jamais seulement dans le formulaire (la route Auth.js est
  appelable directement). Ordre : 20 essais / IP / 15 min → Turnstile → blocage 5 échecs / email / 15 min (adresses sans
  compte comprises) → bcrypt → email confirmé. Refus = `SignInRefused` avec un `code` (`SignInCode`).
- Inscription : compte `CLIENT` seulement, pas de connexion avant confirmation (`lib/email-verification.ts`, lien 24 h).
  Jetons sans table : `lib/signed-token.ts` (`signToken(purpose, data, ttl)` / `readToken`), le `purpose` est signé.
- Admin : `app/admin/2fa` (hors espace protégé) et `app/admin/(espace)/…` (guard + navigation). `ADMIN_2FA_METHOD` = `email`
  (défaut) | `totp` (l'autre est coupé, code conservé ; `admin2faMethod()` dans `lib/env.ts`). Email : `lib/admin-otp.ts`, code à 6 chiffres
  (`randomInt`), haché HMAC en base (`AdminLoginCode`, une ligne par admin), 10 min, usage unique, 5 essais, envoi 1/min et 5/h
  (`OTP_SEND_*_LIMIT`), envoyé par la page `/admin/2fa` si aucun code valable n'attend ; `resendLoginCode`. TOTP `lib/totp.ts`, secret
  chiffré (`TOTP_ENCRYPTION_KEY`), 10 codes de secours (`BackupCode`, valables dans les deux méthodes). Session admin : 8 h au plus (`ADMIN_SESSION_MS`) et 30 min d’inactivité (`ADMIN_IDLE_MS`, `lastActiveAt` dans le JWT, mis à jour par `touchAdminSession` via la preuve signée `activity`), avertissement 2 min avant (`AdminSessionGuard`), cookie temporaire : tout `unstable_update` d’un admin passe par `updateAdminSession` (`lib/admin-session.ts`), jamais directement.
  `mfaPending` dans le JWT ; seul un jeton signé `mfa` (1 min) le lève dans le callback `jwt` (`/api/auth/session` est
  appelable par le navigateur). Gardes : `requireAdminPage` / `requireAdminPasswordStep` / `requireAdminAction` (`lib/admin.ts`, `mode` = `setup` | `verify` | `email`).
  Ne pas appeler `unstable_update` dans une action dont la page doit rester affichée : la page est re-rendue et son guard
  redirige (d'où `finishTotpSetup` séparé, après l'affichage des codes de secours). Après le mot de passe, un admin est
  envoyé directement sur `/admin/2fa` (la redirection d'une action est rendue sans passer par le middleware).
- Audit : `audit(actor, action, target?, details?)` (`lib/audit.ts`, ne lève jamais) sur toute action admin ; libellés dans
  `app/admin/(espace)/audit/page.tsx` (`ACTIONS`). Toute nouvelle action admin s'y ajoute.
- CSP : `lib/csp.ts`, deux versions choisies par `middleware.ts`. `/admin` (rendu à chaque requête) : nonce par requête + `strict-dynamic` (Next.js lit le nonce dans l'en-tête CSP de la requête et le pose sur ses scripts).
  Pages publiques (statiques, donc sans nonce possible) : `script-src 'self' 'unsafe-inline' https://challenges.cloudflare.com`. Ne pas remettre `headers()` / `x-nonce` dans le layout `[locale]` : ce serait
  repasser tout le site en rendu dynamique. Le middleware ne lit la session que pour `/admin`, `/compte`, `/reservation` (`needsSession`).
  Tout nouveau domaine externe (script, image, iframe, fetch) s'ajoute à la CSP. JSON-LD : toujours `jsonLdString`.
  Autres en-têtes dans `next.config.ts`.
- `npm audit` à 0 : `overrides` dans `package.json` (nodemailer, deepmerge-ts, effect, postcss) ; à revoir à chaque mise à jour.
- Tests navigateur : Playwright traverse le shadow DOM, et l'annonceur de route de Next a `role="alert"` : utiliser
  `allTextContents()` (pas `textContent()`, qui échoue en mode strict). Après connexion, quitter la page avant `clearCookies()`
  (les requêtes en cours remettent le cookie de session).

## Paiement Konnect (phase 5)
- Prix : euros affichés (+ yuans indicatifs) ; dinars stockés en millimes (`Tour.priceTnd`, `singleSupplementTnd`,
  `Booking.*Tnd`, `BookingOption.*Tnd`, `Payment.amountTnd`). `computePrice` (EUR) et `computePriceTnd` partagent les mêmes
  règles (`lib/pricing.ts`) ; options en TND au taux fixe `TND_PER_EUR` (`eurToMillimes`, même formule que la migration).
- Mode (`paymentMode()`, `lib/payments.ts`) : `konnect` si `KONNECT_API_KEY` + `KONNECT_WALLET_ID`, sinon `simulated` seulement si
  `DEMO_MODE=true` (tests), sinon `unavailable` : le build passe, la réservation et le paiement sont fermés (`onlineBooking()`), le module de la fiche circuit devient « Demander un devis » (`BookingWidget quote`, `lib/quote.ts` : lien `/sur-mesure?tour=&date=&travelers=…`, `BespokeForm` prérempli, `/reservation` et `createBooking` refusent). Les clés ajoutées + redéploiement (pages statiques) rouvrent tout. Konnect est le seul paiement en production. `confirmPayment` (simulé) refuse hors mode `simulated`.
- Konnect (`lib/konnect.ts`) : `x-api-key`, `POST /payments/init-payment` (millimes, `token: "TND"`, `orderId` = référence,
  webhook `/api/konnect/webhook/<langue>`), `GET /payments/:ref`. Webhook non signé : ne confirmer que via
  `reconcileKonnectPayment` (référence connue → statut redemandé à Konnect → `completed` + montant + devise + orderId).
  Confirmation unique : `markBookingPaid` (updateMany conditionnel `PENDING` → `CONFIRMED`, emails seulement si gagné).
  La page `paiement?retour=1` revérifie aussi auprès de Konnect. `KONNECT_API_URL` : tests seulement (simulateur local).

## IA générative (composeur, recherche par photo, carnet)
Pas de chatbot. L'IA ne fait que **comprendre** (critères structurés, ou lieu probable d'une photo) : jamais de lieu ni de prix inventé.
- Configuration : `lib/ai/config.ts` (`aiSettings()` / `aiEnabled()`), variables `AI_PROVIDER` (`anthropic` | `openai` | `gemini` | `fake`), `AI_API_KEY` (`GEMINI_API_KEY` d'abord pour Gemini),
  `AI_MODEL`, `AI_BASE_URL` (validées dans `lib/env.ts`, documentées dans `.env.example`). **Sans `AI_API_KEY` tout est masqué** : lien d'en-tête,
  section d'accueil, sitemap, `/composer`, `/recherche-photo` et `/api/ai/photo` en 404. `fake` (`lib/ai/fake.ts`) : tests automatisés, refusé en
  production. Fournisseurs : `lib/ai/provider.ts` (interface `AiProvider`, `getProvider()`), erreurs journalisées sans contenu.
- Lanceur flottant `components/ai/ComposerLauncher.tsx` (layout `[locale]`, seulement si `aiEnabled()`) : remplace la section d'accueil ; pages exclues et décalage au-dessus de la barre mobile des fiches dans `lib/composer-launcher.ts` ; arche (deux battants qui s'entrouvrent), carte d'invitation (6 s, `localStorage` à la fermeture), panneau 480 px / feuille du bas, photo réservée `LAUNCHER_PHOTO`, la phrase part via `HANDOFF_KEY` vers `/composer` (rien d'IA dans le champ texte). La carte photo ouvre l'étape `LauncherPhotoSearch` dans le même panneau : mêmes requête et limite que `/recherche-photo` (`components/ai/photo-upload.ts` → `POST /api/ai/photo`, pas de Turnstile sur cette route), 8 Mo côté navigateur (réduite avant l'envoi), « passe par » = `through` (photo du lieu précis), sinon `nearby` ; le catalogue lit `?circuits=a,b&lieu=X` (`parseTourFilters`, `TourFacts.slug`). Le faux fournisseur reconnaît des images de largeur 600 (Douz), 601 (Sidi Bou Saïd, aucun circuit) et 602 (rien). Toute nouvelle barre fixe en bas d'écran doit être ajoutée à `hasBottomBar`.
- Page `/composer` (refonte « lettre → carnet ») : `components/ai/Letter.tsx` (lettre + cartes postales, bouton jamais `disabled`), `TripComposer.tsx` (carnet : `JourneyMap`, billet `.ticket-top/.ticket-bottom` collant, panneau `<details>` « Affiner mon voyage », frise verticale `ol[aria-label]`, barre `data-testid="ticket-bar"` sur téléphone). Carte : `components/map/JourneyMap.tsx` + `lib/map/route.ts` (trajet toujours sur la terre, test `tests/unit/route.test.ts`) ; plus de Leaflet dans le composeur. Photos des cartes postales réservées (`lib/composer-postcards.ts`, `lib/photo-usage.ts`). `HANDOFF_KEY` vit dans `components/ai/handoff.ts` (l'accueil n'importe pas tout le composeur).
- Composeur : `understandWish` (`lib/actions/ai.ts`) → `sanitizeDescription` → fournisseur → `parseCriteria` (zod, `lib/ai/criteria.ts`) →
  `paramsFromCriteria`. Assemblage dans `lib/ai/compose.ts` (`composeTrip`, **pur et déterministe**, importé aussi par le navigateur : les curseurs
  recomposent sans rappeler l'IA ; prix par `computePrice` + `avoidFour`). Catalogue réel : `lib/ai/catalogue.ts`. « Recevoir ce voyage » :
  `submitComposedTrip` **recompose côté serveur** (jamais le plan du navigateur), honeypot + Turnstile + limite `form:bespoke` partagée.
- Gemini (`lib/ai/provider.ts`) : `generateContent`, clé dans `x-goog-api-key`, modèle par défaut `gemini-3.1-flash-lite` (3.8 trop lent en offre gratuite ; vérifier les noms avec `GET /v1beta/models`). HTTP 429 / 503 / délai dépassé = `AiBusyError` → code `busy` →
  « Service momentanément indisponible, réessayez plus tard ». Toute erreur de fournisseur reste un message calme, jamais une exception visible.
- Recherche par photo : le type de lieu pèse plus que le nom (`PLACE_THEMES`, `matchTours`) ; IA peu sûre (`isUncertain`) = 2 ou 3 lieux cliquables.
- Sécurité : 10 compositions / visiteur / heure (`AI_COMPOSE_LIMIT`, comptée avant l'appel) et 10 recherches par photo (`AI_PHOTO_LIMIT`) ;
  **aucune donnée personnelle envoyée** (phrase nettoyée, jamais de nom, email, IP, compte ; image réduite sans métadonnées) ; **toute sortie de l'IA
  validée** (enums, bornes, identifiants de photo contre la photothèque) ; **injection de prompt** : phrase entre `<wish>`, déclarée donnée, réponse JSON
  fermée. Toute nouvelle fonction d'IA suit ces quatre règles et ajoute ses cas au test avec faux fournisseur (`tests/unit/ai-*.test.ts`).
- Photo : `POST /api/ai/photo` (`lib/ai/photo.ts`), 5 Mo, octets vérifiés (`sniffImage`), `sharp`, **jamais conservée** (ni disque ni base).
- Carnet de voyage (admin, sans IA) : `lib/carnet.ts` (`pdf-lib`), `lib/actions/carnet.ts` (aperçu puis envoi : l'envoi exige la preuve signée de
  l'aperçu, même contenu), page `/admin/reservations/[id]/carnet`. Police `assets/fonts/NotoSansSC-Regular-subset.ttf` **sans GSUB/GPOS et intégrée
  entière** (`subset: false`) : le sous-ensemble de pdf-lib perd des glyphes et fontkit remplaçait les chiffres par des chiffres pleine chasse.
- Vie privée : `privacy` (`lib/content/legal.ts`) décrit le fournisseur d'IA, ce qui lui est transmis et la dictée du navigateur ; à tenir à jour.

## Tests, CI et Sentry (phase 6)
- Unitaires : `tests/unit` (Vitest, `vitest.config.ts` : alias `@/`, `server-only` neutralisé). Horloge : `vi.useFakeTimers()` +
  `vi.setSystemTime`, jamais d'attente réelle. Règles de réservation partagées dans `lib/booking-rules.ts` (`isBookableStart`,
  `canCancelOnline`), à réutiliser plutôt que de recopier les seuils.
- Parcours : `tests/e2e` (Playwright, `playwright.config.ts`) sur le build de production : `npm run build:e2e` (adresse
  `http://localhost:3101` inscrite au build, pour le webhook Konnect) puis `npm run test:e2e`. Le build e2e vit dans `.next-e2e` (`NEXT_DIST_DIR`) : il ne gêne pas `npm run build` ni `npm run dev`. Les pages `/composer` et `/recherche-photo` sont `force-dynamic` (clé IA lue à chaque requête) ; la section d'accueil et le lien d'en-tête suivent la clé présente au build.
  Serveurs 3100 (paiement simulé, `AI_PROVIDER=fake`, 2FA par email), 3102 (`ADMIN_2FA_METHOD=totp`, `admin.spec.ts`) et 3101 (Konnect → simulateur `tests/support/konnect-mock.ts`, port 3199, sans IA), base
  `DATABASE_URL_TEST` remise à zéro par `global-setup`. Emails : `MAIL_OUTBOX` (`DEMO_MODE=true` seulement) écrit un JSON par email dans
  `test-results/outbox` (`mails()` dans `tests/support/e2e.ts`). `resetLimits()` vide `RateLimitHit` avant chaque test
  (20 connexions / IP / 15 min). `reducedMotion: "reduce"` saute l'intro. En local : `PW_CHANNEL=msedge`.
  Tout nouveau parcours ou changement de comportement visible ajoute ou adapte un test.
- CI : `.github/workflows/ci.yml` (Node 24, service PostgreSQL 18, bases `jasmin_ci` et `jasmin_test`, `DEMO_MODE=true`, aucun secret).
- Sentry : seulement si `SENTRY_DSN` (`instrumentation.ts` serveur + `onRequestError`, `instrumentation-client.ts` navigateur,
  DSN inscrit au build via `next.config.ts` → `NEXT_PUBLIC_SENTRY_DSN`), import dynamique (rien dans les pages sans DSN).
  `lib/sentry-options.ts` : pas de PII, pas de traces, cookies / en-têtes / corps / utilisateur / paramètres d'URL retirés.
  Origine du DSN dans la CSP (`connect-src`). Pages d'erreur : `reportClientError` (les erreurs avec `digest` viennent du serveur).
- Données personnelles : `privacy` dans `lib/content/legal.ts` (loi organique 2004-63, INPDP, sous-traitants Vercel, Neon, Gmail,
  Turnstile, Konnect, Sentry). Tout nouveau sous-traitant ou nouvelle donnée collectée s'y ajoute, dans les 3 langues ; aucun
  numéro de déclaration ou d'autorisation INPDP inventé.
- Guide de mise en ligne pas à pas : README, « Mise en ligne (Vercel + Neon) ».

## Direction artistique — Sidi Bou Saïd

Idée directrice : le visiteur pousse une porte bleue cloutée et entre dans la
Tunisie. Chaque section est une nouvelle porte, une ruelle, un patio.

Thème : Sidi Bou Saïd. Murs blanchis à la chaux, portes bleues cloutées,
moucharabiehs et cages à oiseaux bleues, jasmin tunisien, céramique de Nabeul.
Thème clair, plus coloré et vivant, toujours haut de gamme.

Végétal : jasmin tunisien en vraies photos détourées (`public/decor/*.webp`,
`components/sbs/JasminePhotos.tsx`), pas de dessins SVG, pas de bougainvillier.
Sources Wikimedia Commons, licences et retouches dans `docs/credits.md`
(attribution publique dans les mentions légales). Couronne dense autour de
l'arche du hero (`JasmineWreath`, placements calculés une fois avec une graine
fixe et arrondis, unités `cqw`), pas de machmoum dans le hero (retirés à la demande de
l'utilisatrice), `MachmoumDivider` entre deux sections et dans le pied
de page, `JasmineSpray` dans les coins et l'intro, une seule fleur en accent
au bout du titre. Logo : « Jasmin Secret ✿ 茉莉秘境 » (fleur à liseré bleu ;
à 375 px seul le nom dans l'écriture de la page reste).

Palette :
- fond « foulard de Sidi Bou Saïd » : crème-pêche `#FBF1E6` (fond par défaut, `--color-peche`)
  et jaune très pâle `#FBF5DC` (`--color-jaune`), alternés selon les sections
  (`bg-scarf-peche`, `bg-scarf-jaune`, passages doux `bg-scarf-peche-jaune` / `bg-scarf-jaune-peche`)
- arabesques de ferronnerie (grilles de fenêtres) en fond : SVG répétable `--arabesque`,
  trait bleu `#0F5BA7` à 8 % d'opacité ; le texte `muted` y garde 4,9:1 au pire (AA)
- blanc chaux tiède `#FFFBF5` pour les cartes et champs (`--color-surface`)
- blanc chaux `#FBFCFD` (mur de l'intro, émail des carreaux)
- bleu Sidi Bou Saïd `#0F5BA7`
- bleu profond `#0B3D6E`
- bleu ciel `#6FB3E8`
- jaune céramique `#F2B33D` (accents rares)
- couleurs du jasmin, réservées au dessin des fleurs : blanc `#FFFFFF`, liseré `#B9C8D8`,
  cœur `#F3E6A6`, boutons rosés `#E9B7C6`, feuilles `#2E5A3A`

Expérience 3D (CSS 3D transforms + Framer Motion, Three.js seulement si nécessaire) :
- Intro (`DoorIntro`, dans le layout `[locale]`) : une grande porte bleue cloutée en SVG détaillé
  (arc, clous en motifs, heurtoir) sur un mur blanchi à la chaux texturé (grain + enduit irrégulier
  en `feTurbulence`, découpé autour de l'embrasure par un masque), sol de terrasse, deux jasmins
  grimpants sortant de pots en terre cuite (`DoorJasmine.tsx` : tiges SVG + photos détourées, placements
  à graine fixe arrondis) et quelques fleurs qui tombent. Une seule fois par session
  de navigateur (`sessionStorage` « door-seen », posé par `INTRO_BOOT_SCRIPT`) : à la première arrivée, jamais sur un rechargement ni une navigation interne, en overlay sur la page déjà rendue. La porte reste
  immobile ~1 s puis s'ouvre seule (clic, scroll ou clavier l'ouvrent plus tôt) : battants
  rotateY ±105°, perspective 1600px, 1,6 s cubic-bezier(0.65, 0, 0.35, 1), lumière chaude dans
  l'embrasure, puis fondu de 0,8 s pendant que `#main` passe de scale 1.04 à 1. L'ouverture attend
  aussi un fil principal calme (aucune tâche longue depuis 300 ms, plafond 6 s après le premier
  rendu) pour ne pas croiser l'hydratation. Bouton « Passer ». Désactivée si `prefers-reduced-motion`.
- Aucune porte entre deux pages : `DoorIntro` n'intercepte aucun lien et n'appelle jamais `router.push/replace`
  (l'ancienne porte de navigation annulait parfois la navigation quand on cliquait « Passer »). « Passer » ferme
  seulement la porte. Pas de battants bleus unis (refusés). Entre deux passages l'overlay est `display: none` ; le mur
  passe au-dessus des battants et masque ce qui dépasse du cadre (pas de clip arrondi sur du contenu 3D) ;
  l'anneau de focus est dessiné au-dessus du mur. Test : `tests/e2e/intro.spec.ts`.
- Cartes de circuits : photo dans une arche de Sidi Bou Saïd (`ArchPhoto` / `ArchCard`),
  passe-partout = trait `#0B3D6E` de 1 px décalé de 8 px, même hauteur pour toutes, alignées en
  haut. Survol : zoom lent (1.06, 800 ms), voile sombre en bas avec « Découvrir le circuit → ».
  Couleurs des photos naturelles, aucun filtre.
- Hero et sections avec parallaxe en plusieurs couches (mur, jasmin,
  ciel) qui suit la souris et le scroll.
- Séparateurs de sections : frises de céramique bleue SVG (`TileBand` : carreaux de Nabeul
  entre deux bordures de dents bleues).
- Brins de jasmin et petites fleurs bleues dans quelques coins (`CornerSprig`), sans surcharger.
- Quelques fleurs se balancent très lentement (`.jasmine-sway`), coupé si `prefers-reduced-motion`.
  Ombre douce : un seul `filter` par groupe (`.decor-shadow`), pas un par fleur.
  Images décoratives en `loading="lazy"`, sauf celles du hero et de l'intro.
- Favicon : fleur de jasmin (`app/icon.svg`, contour bleu), `app/apple-icon.png` 180 px généré depuis le SVG.
- Une cage à oiseaux de Sidi Bou Saïd en SVG animé comme élément signature
  (loader, 404, pied de page).

Images : plus grandes, en pleine largeur, zoom au survol, galerie plein écran
avec glisser et clavier, section de défilement horizontal pour les expériences.
Photos : aucune photo répétée sur le site. Chacune appartient à un seul circuit, une seule expérience,
un seul article ou une seule section de page ; elle ne réapparaît qu'en vignette de ce même élément.
Vérifier après tout ajout (script d'audit : propriétaires depuis la base, puis parcours du sitemap).

À garder :
- Pas d’emojis, nulle part.
- Pas de dégradés violets, pas de glassmorphism.
- Performances : animations sur `transform` / `opacity` uniquement.
- Accessibilité (contrastes AA, focus visible, clavier, `prefers-reduced-motion`), 3 langues.
- Le bleu ciel et le jaune céramique sont des couleurs de décor : pas de petit texte
  dans ces couleurs (contraste insuffisant sur le blanc chaux).
- Défilement automatique (section expériences de l’accueil) : animation CSS en boucle
  sur une liste dupliquée (copie `aria-hidden` et `inert`), pause au survol et au focus,
  défilement manuel sans animation si `prefers-reduced-motion`.
- La navbar est collante : `scroll-padding-top` sur `<html>` garantit qu’aucune ancre,
  aucun focus clavier ni aucun titre ne passe dessous.

Typographie : titres « Instrument Serif » (latin) / « Noto Serif SC » (chinois),
texte « Manrope » (latin) / polices système chinoises (PingFang SC, Microsoft YaHei).

Méthode : avancer page par page en commençant par l’accueil, montrer le rendu,
puis faire un commit après chaque page.

## Spécificités clientèle chinoise
- Chinois en langue par défaut, sélecteur 中文 / FR / EN dans l’en-tête
- Guide francophone + guide mandarinophone en option, cuisine chinoise en option
- Paiement : Konnect (carte, e-DINAR, wallet, débité en TND) dès que les clés sont là ; pas d'autre moyen en production
- Contact WeChat : identifiant `COMPANY_WECHAT` seulement s'il est renseigné (pas de QR inventé), en plus du formulaire
- Prix en EUR avec conversion indicative en CNY
- Tarifs évitant le chiffre 4 et privilégiant le 8 (ex. 8 880 €)
- Contenu formaté pour être partagé sur Xiaohongshu (bloc « Pourquoi les voyageurs l’adorent », visuels verticaux)

## Pages
Accueil, Circuits (`/circuits`, filtres + tri), détail circuit (`/circuits/[slug]` :
galerie, programme en accordéon, carte Leaflet, inclus / non inclus, hébergements,
prix, réservation latérale collante), Expériences, Sur-mesure (formulaire en
plusieurs étapes), Journal, À propos, FAQ, Contact, pages légales, 404 et erreur.
Espace client `/compte`, back-office `/admin` (rôle ADMIN, en français).
Le détail du parcours de réservation, du modèle de données et du seed est dans le README.

Connexion, Inscription, Mot de passe oublié, Nouveau mot de passe (`AuthShell`, même style pour les 4) : pas de photo.
Fond `bg-peche` + ferronnerie à 60 % de son opacité habituelle (`.auth-arabesque`) ; carte blanche centrée de 440 px max,
sommet en arche (`.auth-card` : ellipse de 9rem), contour `#0B3D6E` 1 px, ombre très douce ; en haut la fleur du favicon
(SVG en ligne), titre serif 2.25rem, sous-titre gris d'une ligne ; `TileBand` fine (12 px) et discrète sous la carte.
Champs `.field-soft` (blanc, bordure `#8F8170`, 48 px, focus bordure + halo bleu), `PasswordInput` (œil),
`PasswordStrength`, case CGV + confidentialité. Pas de bouton de compte de démonstration.
Jeton de réinitialisation signé sans table (`lib/password-reset.ts`), envoyé par `sendMail`. « Se souvenir de moi » : 30 jours,
sinon 12 h (callback `jwt`). Ces pages sont hors sitemap (noindex).

## Équipe et clients du back-office
- `/admin/utilisateurs` (clients : `lib/admin-clients.ts`) et `/admin/utilisateurs/equipe` (`lib/actions/team.ts`, `lib/admin-team.ts`). Plus de changement de rôle direct : un admin entre par invitation (`AdminInvitation`, jeton HMAC, 48 h, usage unique, page publique `/admin/invitation/[token]` exclue de `needsSession` dans le middleware) et sort par retrait (retape l'email ; jamais soi-même).
- Toute action d'équipe vérifie `isMfaFresh(User.mfaVerifiedAt)` (10 min) et répond `reverify` : `TeamProvider` (client) ouvre la boîte de code puis rejoue l'action. Ne pas envelopper ces actions dans `useTransition` (une action lancée pendant une transition en attente attend sa fin : blocage).
- Un composant client ne doit importer ni `auth.config.ts` ni `lib/admin-team.ts` (`node:crypto`) : constantes de session dans `lib/admin-session-limits.ts`.
- Nouvelle action admin : libellé dans `ACTIONS` de la page d'audit.

## Espace client (/compte)
Layout `app/[locale]/compte/layout.tsx` : bannière en arche (photo `accountBanner`, réservée à la page : `lib/composer-postcards.ts`, `lib/photo-usage.ts`), salutation `firstName(...)`, `AccountNav` (pastilles, vrais liens, `aria-current`). Page réservations : carte d'embarquement (`.pass-main` / `.pass-stub`, `TourMiniMap` serveur réutilise `lib/map/route.ts`), `BookingTimeline` (`bookingStep`). Noms : toujours `formatPersonName` / `initials` / `firstName` (`lib/person-name.ts`, test unitaire), à réutiliser dans `/admin`. Toute photo ajoutée : `scripts/geo/fetch-photos.py` + `lib/images.ts` + `docs/credits.md`.

## Fiche circuit (/circuits/[slug])
Sections de texte sur `.tour-panel` (fond uni `#FBF8F3`), titres `.tour-heading`, programme `ProgrammeAccordion` en frise (`.tour-timeline`, `.tour-day`, grand numéro 48-56 px) ; styles dans `app/[locale]/circuits/[slug]/tour-detail.css`. Photo d'un jour : `getDayPhotos` (`lib/photo-usage.ts`), jamais une photo déjà utilisée ailleurs, sinon aucune. Le bouton flottant (`data-compact`) est une arche de 64 px : à gauche dès 1024 px, au-dessus de la barre mobile en dessous et masqué quand `#reserver` est à l'écran : ne jamais le laisser recouvrir le formulaire (`tests/e2e/tour-page.spec.ts`).

## Panneau « Composer mon voyage » (bouton flottant)
`ComposerLauncher.tsx` (bouton, carte d'invitation, dialogue) + `LauncherPanel.tsx` (onglets Écrire / Parler / Photo, pilule de saisie, suggestions) + `LauncherPhotoSearch.tsx` (polaroïd, carte postale). Carte flottante de 460 px sur ordinateur, feuille du bas sur téléphone, fond sable uni. **Un seul effet marquant : la carte postale du résultat photo.** Interdits : texte qui s'écrit seul, zoom sur la photo, porte à l'ouverture, carte qui se dessine ; chargement = trois points (`Dots`). Animations en `transform` / `opacity`, coupées avec `prefers-reduced-motion`. Les 3 photos des suggestions (`SUGGESTION_PHOTOS`) sont réservées au panneau (`lib/photo-usage.ts`).

## Éditeur du back-office
Circuits, expériences et articles partagent `components/admin/editor/` : onglets de langue (`lang.tsx`, un seul onglet,
panneaux `hidden` et non démontés), `ImageField` (galerie de la photothèque, photos utilisées grisées via `lib/photo-usage.ts`),
`RichTextEditor` (markdown restreint, `lib/markdown.ts`), `SlugField`, `EditorBar` (barre collante en haut, Ctrl+S, garde de sortie).
Un brouillon peut être incomplet ; `published: true` exige toutes les langues (`draftable` dans `lib/admin-validators.ts`, client et
serveur). Fond `/admin` : `html.admin-root` (crème uni, sans motif). Tests : `npm test` (vitest, fichiers sans JSX seulement).

## Qualité
- Responsive : 375, 768, 1280, 1920 px. Aucune page publique ne dépasse l'écran (`tests/e2e/mobile.spec.ts`, 375 px, 3 langues) : un élément de grille qui contient une frise défilante élargit toute la colonne si `min-width: 0` manque (règle globale sous 1024 px dans `globals.css`) ; les décors qui dépassent d'une section se coupent avec `overflow-x-clip` sur cette section, jamais `overflow` sur `body`
- Accessibilité : contrastes AA, focus visible, alt sur toutes les images, navigation au clavier
- SEO : métadonnées par page et par langue, sitemap, Open Graph, vrais codes 404
- Performances : `next/image`, polices via `next/font`, pas de librairie inutile
- Validation zod sur toutes les entrées, routes admin protégées (middleware + vérification en base)
- Code propre : composants dans `components/`, logique serveur dans `lib/` et Server Actions, pas de `any`

## Notes techniques (pièges déjà rencontrés)
- `next dev` écrit dans `.next-dev`, `next build`/`start` dans `.next` : ne pas fusionner
  (sinon les deux serveurs s’écrasent mutuellement les fichiers et le site perd ses styles).
- Ne pas mettre de `backdrop-filter`, `filter` ou `transform` sur l’en-tête : il deviendrait
  le bloc conteneur du menu mobile fixe, qui s’écraserait à la hauteur de l’en-tête.
- Pas de `loading.tsx` à la racine de `[locale]` (ni sous `/reservation`, dont les pages font `notFound()`) : le streaming transforme les vraies 404 en 200. Seul `compte/loading.tsx` existe.
  Le retour visuel de navigation passe par `components/layout/NavigationProgress.tsx`.
- Polices CJK : seul Noto Serif SC (titres, poids 400) est chargé, et seulement sur les pages
  chinoises ; le texte courant chinois utilise les polices système (une webfont coûtait 1,7 Mo par page).
- Turbopack (`next dev --turbopack`) ignore le loader d’images personnalisé dans Next 15.5 : ne pas l’activer.
- Intro de la porte : pas d'attribut `inert` sur le reste de la page (le retirer restyle tout le
  document : tâche longue de 50 à 200 ms à la fin de l'animation). L'overlay est un dialogue
  `aria-modal` avec piège de focus. `scrollbar-gutter: stable` sur `<html>` évite un relayout
  complet quand le défilement est rendu. Pas de `will-change` sur le groupe filtré des jasmins
  (`.door-vines-shadow`) : promu, il doublait le coût de chaque mise à jour de la composition (mesuré).
- Chaînes avec des barres obliques inverses (regex du `matcher` du middleware : `".*\\..*"`) : ne pas les réécrire avec un
  script Python non brut (`r"…"` obligatoire), qui transforme `\\.` en `\.` ; le middleware ne tournait plus sur aucune page (ni CSP, ni langues).
- Coordonnées SVG calculées en trigonométrie : les arrondir (`r2`), sinon les derniers chiffres
  diffèrent entre serveur et navigateur et l'hydratation signale un écart.
- Prettier n'a pas de configuration dans le projet : ne pas le lancer sur des fichiers entiers
  (il reformate à 80 colonnes, le code est écrit vers 160).
- `npm run build` ne lance pas `prisma generate` (verrou de la DLL Prisma sous Windows quand
  `npm run dev` tourne) ; le client est généré par `npm install` et `prisma migrate dev`.
- Base locale : `npm run db:up` (Docker, port 5433, ne pas toucher au PostgreSQL de la machine sur 5432), bases
  `jasmin_dev` et `jasmin_test` (`npm run db:test:reset` : `migrate deploy` + seed de test, `DEMO_MODE=true` posé par le script). Changement de schéma :
  `npm run db:migrate -- --name <changement>`, migration commitée ; jamais `db push`. Prisma bloque
  `migrate reset` lancé par un agent IA : ne pas contourner, demander à l'utilisatrice.
- Enums Prisma (`Role`, `BookingStatus`, `PaymentStatus` dont `REFUNDED`, `PaymentMethod`, `RequestStatus`) :
  les listes de `lib/constants.ts` doivent rester identiques (`ENUMS_MATCH_SCHEMA` casse le typage sinon).
- PostgreSQL respecte la casse : toute recherche texte utilise `mode: "insensitive"`.
