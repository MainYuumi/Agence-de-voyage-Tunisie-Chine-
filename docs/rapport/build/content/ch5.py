from content.common import uml, shot

def build(R):
    R.h1("Sécurité, qualité et déploiement")
    R.p("Ce chapitre rend compte de ce qui protège le site, de ce qui prouve qu’il fonctionne, de ce qu’il coûte en performance, de la manière dont il est déployé, puis des difficultés rencontrées et des limites assumées.")

    R.h2("Mesures de sécurité")
    R.p("La démarche suit un principe simple : ne jamais faire confiance au navigateur, et vérifier côté serveur chaque fait qui compte (identité, rôle, prix, statut de paiement). Le tableau suivant liste les mesures, avec leur justification. Il s’inspire des familles de risques du standard de vérification OWASP ASVS [9].")
    R.table("Mesures de sécurité et justification", ["Domaine", "Mesure", "Justification"], [
        ["Mots de passe", "Hachage bcryptjs, coût 10 pour les clients et 12 pour le compte d’administration ; jamais stockés ni journalisés", "Un hachage lent rend le calcul massif coûteux ; le coût plus élevé protège le compte le plus sensible"],
        ["Connexion", "20 essais par IP et par 15 minutes, puis Turnstile, puis blocage après 5 échecs par adresse email sur 15 minutes (adresses sans compte comprises), puis vérification du mot de passe, puis email confirmé", "L’ordre évite de calculer un hachage pour un robot ; bloquer aussi les adresses inconnues empêche de deviner quels comptes existent"],
        ["Protections dans `authorize`", "Toutes les protections sont dans la fonction d’authentification d’Auth.js, pas seulement dans le formulaire", "La route `/api/auth/callback/credentials` est appelable directement ; un test le vérifie"],
        ["Sessions", "JWT signé, cookie `httpOnly`, `SameSite=Lax` ; 12 h, 30 jours avec « Se souvenir de moi », 4 h pour un administrateur", "Limiter la durée limite l’effet d’un vol de session"],
        ["Double authentification admin", "Code à 6 chiffres tiré avec `randomInt`, haché en base (HMAC), 10 minutes, usage unique, 5 essais, envoi 1 par minute et 5 par heure ; 10 codes de secours ; TOTP disponible", "Un mot de passe seul ne suffit pas pour accéder aux réservations et aux données clients ; l’email est choisi pour sa simplicité"],
        ["Rôle revérifié", "Le middleware vérifie la session, et chaque page, action et l’export CSV revérifient le rôle et la preuve du second facteur en base", "Le retrait du rôle administrateur est immédiat ; le middleware seul serait contournable"],
        ["Prix et paiement", "Prix recalculé côté serveur ; montant débité = montant enregistré ; statut de paiement redemandé à Konnect ; confirmation idempotente", "Le webhook n’est pas signé : on ne confirme jamais sur sa seule foi"],
        ["Validation", "Schémas zod partagés pour toutes les entrées, côté client et côté serveur ; adresses de retour limitées aux chemins relatifs du site", "Évite les entrées malformées et les redirections ouvertes"],
        ["Anti-spam", "Champ piège, Turnstile (échoue fermé), 3 envois par heure par IP et par formulaire ; IP stockée sous forme de hachage HMAC", "Limite le courrier indésirable sans conserver l’adresse IP"],
        ["Content-Security-Policy", "Pages d’administration : nonce par requête et `strict-dynamic`. Pages publiques : scripts du site, scripts en ligne de Next.js et domaine Turnstile", "Les pages publiques sont statiques : elles ne peuvent pas porter de nonce par requête. C’est un compromis assumé, la CSP des pages publiques est moins stricte que celle de l’administration"],
        ["En-têtes", "`X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `Permissions-Policy` (caméra, micro, géolocalisation désactivés), HSTS deux ans en production ; pas de `X-Powered-By`", "Réduction de la surface d’attaque courante (clic piégé, détection de type, fuite de référent)"],
        ["Secrets et configuration", "Variables validées au build et au démarrage ; `AUTH_SECRET` de 32 caractères au moins ; aucune valeur d’exemple acceptée ; `DEMO_MODE` refusé sur le déploiement de production ; secrets hors dépôt", "Un site mal configuré échoue au déploiement au lieu de tourner dangereusement"],
        ["Audit", "Chaque action d’administration est journalisée (acteur, action, cible, détails)", "Traçabilité des modifications"],
        ["IA", "Aucune donnée personnelle envoyée ; sortie toujours validée ; phrase encadrée par `<wish>` et déclarée comme donnée ; image réduite, sans métadonnées, jamais conservée", "Protéger les visiteurs et limiter l’injection de prompt"],
        ["Dépendances", "`npm audit` à zéro vulnérabilité, avec des `overrides` documentés dans `package.json`", "À revoir à chaque mise à jour"],
    ], widths=[3.0, 7.0, 6.0], size=8.6)

    R.h2("Tests")
    R.p("Les tests sont versionnés dans le dépôt et exécutés à chaque push. Deux niveaux se complètent.")
    R.table("Tests automatisés", ["Niveau", "Outil", "Volume", "Ce qui est vérifié"], [
        ["Unitaires", "Vitest", "186 tests dans 22 fichiers, exécutés en 4 secondes environ", "Prix en euros et en millimes ; règles de réservation ; expiration des sessions et des liens avec une horloge simulée ; double authentification (code, TOTP) ; réconciliation Konnect ; composeur et IA avec faux fournisseur ; validation des variables d’environnement ; textes légaux ; devis et mode de paiement"],
        ["Bout en bout", "Playwright", "34 tests dans 10 fichiers, sur le build de production, 3 serveurs", "Inscription et connexion ; blocage après 5 échecs ; contact et emails ; réservation et paiement ; administration avec second facteur ; éditeur ; IA ; 14 pages publiques dans 3 langues sans mention de démonstration ; pages statiques ; parcours Konnect contre un simulateur local"],
    ], widths=[2.4, 2.2, 4.4, 7.0], size=8.8)
    R.p("Deux choix méritent d’être expliqués. D’abord, les parcours de bout en bout tournent sur le build de production et non sur le serveur de développement, parce que les pages statiques, la CSP et le middleware n’y ont pas le même comportement. Ensuite, Konnect est remplacé par un simulateur local de son API (`tests/support/konnect-mock.ts`) : on teste ainsi l’échec, la réussite, les webhooks répétés, un montant ou une devise différents, une panne, sans dépendre d’un compte externe. Cette approche a une limite : le simulateur reproduit la documentation de Konnect, pas son comportement réel, qui reste à vérifier au premier paiement dans l’environnement d’essai.")
    R.h3("Intégration continue")
    R.p("Le workflow GitHub Actions (`.github/workflows/ci.yml`) s’exécute à chaque push et à chaque pull request, sur Ubuntu avec Node 24 et un service PostgreSQL 18. Il enchaîne : installation (`npm ci`), analyse statique, vérification des types, tests unitaires, migrations et données de test, build, installation du navigateur et tests de bout en bout, avec une relance autorisée. Aucun secret n’est nécessaire : la CI tourne en mode de test, avec les clés de test de Turnstile et le simulateur Konnect.")
    R.p("**État réel au 6 décembre 2026.** L’historique de l’exécution automatique compte quatre exécutions. Les deux premières, sur la version initiale, ont réussi ; une exécution réussie a duré 4 minutes 9 secondes dont 2 minutes 17 secondes pour les tests de bout en bout. Les deux dernières (commits `23d9683` et `5e0567f`) ont échoué à l’étape des tests de bout en bout, après l’ajout du mode « demande de devis ». Les étapes précédentes (analyse statique, types, tests unitaires, build) ont réussi dans les deux cas. La cause exacte n’est pas lisible sans accès aux journaux de l’exécution ; sur le poste de l’auteure, le test ajouté pour le devis échoue au moment d’attendre le jeton Turnstile, comme un autre test de formulaire déjà instable. Cet échec est un point ouvert, assumé comme tel.")

    R.h2("Performance")
    R.p("Les mesures ont été faites avec Lighthouse sur un build de production servi en local (`npm start`), avant puis après deux séries d’optimisations. Elles sont bruitées : les scores mobiles varient d’environ dix points d’un passage à l’autre sur la machine de test ; il faut lire les ordres de grandeur. L’INP n’est pas mesurable en laboratoire (Lighthouse donne le TBT à la place) [13].")
    R.table("Lighthouse mobile, avant et après la seconde série d’optimisations", ["Page", "Score avant → après", "LCP avant → après", "TBT avant → après"], [
        ["Accueil", "47 → 67", "6,1 s → 3,8 s", "1 840 ms → 870 ms"],
        ["Catalogue", "47 → 65", "7,6 s → 4,9 s", "1 790 ms → 610 ms"],
        ["Fiche circuit", "55 → 65", "5,5 s → 3,8 s", "1 070 ms → 1 040 ms"],
        ["Contact", "49 → 80", "7,0 s → 3,5 s", "1 690 ms → 410 ms"],
    ], widths=[3.2, 4.0, 4.4, 4.4], size=9.2)
    R.table("Lighthouse ordinateur, avant et après", ["Page", "Score avant → après", "LCP avant → après"], [
        ["Accueil", "87 → 93", "1,4 s → 1,3 s"],
        ["Catalogue", "67 → 97", "1,1 s → 1,1 s"],
        ["Fiche circuit", "77 → 83", "1,4 s → 1,5 s"],
        ["Contact", "92 → 96", "1,7 s → 1,1 s"],
    ], widths=[3.2, 5.6, 7.2], size=9.2)
    R.p("L’objectif visé (score mobile d’au moins 80 et LCP sous 3 secondes) n’est atteint que sur une page sur quatre (le contact, avec 80 et 3,5 s de LCP). Le CLS est de 0 partout, et le TTFB est passé de 70-165 ms à 10-30 ms grâce aux pages statiques. Les optimisations qui ont produit ces gains : pages publiques statiques ; requêtes limitées aux colonnes utiles et index ; héros sans Framer Motion ; lianes de la porte et couronne de jasmin pré-composées en images WebP (environ 570 images réduites à une seule) ; police chinoise des titres réduite à un sous-ensemble de 461 caractères ; blocs de révélation du premier écran visibles immédiatement.")
    R.p("Ce qui reste explique l’objectif non atteint : le calcul des styles et de la mise en page de la première image, environ 900 nœuds SVG dans la porte (les clous), le JavaScript de React, de Next.js et de next-intl, et l’hydratation. Réduire davantage obligerait à simplifier la porte, c’est-à-dire l’identité visuelle du site ; ce compromis a été arbitré en faveur de l’identité, et documenté dans le README plutôt que masqué.")

    R.h2("Déploiement")
    R.p("Le déploiement suit la chaîne GitHub vers Vercel, avec Neon pour la base. Les étapes, décrites en détail dans le README (section « Mise en ligne »), sont les suivantes.")
    R.numbered([
        "Créer la base Neon (PostgreSQL 18) et relever deux adresses : une poolée pour l’application, une directe pour les migrations.",
        "Appliquer les migrations (`npm run db:deploy`), charger le contenu de production (`npm run db:seed:prod`, sans compte ni réservation) et créer le compte administrateur (`npm run admin:create`) depuis le poste local, avec les adresses Neon passées dans l’environnement du terminal et non dans un fichier.",
        "Importer le dépôt dans Vercel, choisir la région `iad1` et renseigner les variables d’environnement : adresse publique du site, secrets d’authentification (générés), chiffrement du second facteur, base, SMTP, Turnstile, identité de l’entreprise ; les clés Konnect restent vides tant qu’elles n’existent pas.",
        "Déclarer le domaine du site dans le widget Turnstile.",
        "Déployer ; le build valide la configuration (liste de tous les problèmes en cas d’erreur) puis construit les pages statiques en lisant la base.",
        "Vérifier : pages légales, connexion administrateur avec le code reçu par email, message de contact, inscription et email de confirmation.",
    ])
    R.table("Familles de variables d’environnement", ["Famille", "Exemples", "Obligatoire en production"], [
        ["Site", "`NEXT_PUBLIC_SITE_URL`, `AUTH_SECRET`, `AUTH_TRUST_HOST`, `DEMO_MODE=false`", "Oui"],
        ["Base de données", "`DATABASE_URL`, `DIRECT_URL`", "Oui"],
        ["Second facteur", "`ADMIN_2FA_METHOD=email`, `TOTP_ENCRYPTION_KEY`", "Oui (la clé de chiffrement même avec le code par email)"],
        ["Messagerie", "`SMTP_*`, `AGENCY_INBOX`, `MAIL_FROM`", "Oui"],
        ["Anti-robot", "`TURNSTILE_SITE_KEY`, `TURNSTILE_SECRET_KEY` (clés réelles)", "Oui"],
        ["Identité", "`COMPANY_NAME`, `COMPANY_ADDRESS`, `COMPANY_PHONE`", "Oui"],
        ["Identifiants légaux", "`RNE`, `MATRICULE_FISCAL`, `LICENCE_ONTT`, `INPDP_DECLARATION`", "Seulement avec `KONNECT_MODE=production`"],
        ["Paiement", "`KONNECT_API_KEY`, `KONNECT_WALLET_ID`, `KONNECT_MODE`", "Non : sans clés, mode « demande de devis »"],
        ["IA, Sentry", "`AI_PROVIDER`, `AI_API_KEY`, `SENTRY_DSN`", "Non : fonctions masquées si absentes"],
    ], widths=[3.4, 8.2, 4.4], size=8.8)
    R.p("Le site est en ligne à l’adresse https://agence-de-voyage-tunisie-chine.vercel.app. Il est en mode « demande de devis » : aucune clé Konnect n’a encore été fournie, la réservation et le paiement en ligne sont donc fermés, et le module de chaque fiche circuit mène au formulaire sur-mesure prérempli. Dès que les clés sont ajoutées dans Vercel et le site redéployé (les pages publiques étant construites au build), la réservation et le paiement se réactivent sans changement de code.")

    R.h2("Difficultés rencontrées et solutions")
    R.table("Difficultés et solutions", ["Difficulté", "Cause", "Solution"], [
        ["Pages publiques redevenues dynamiques", "Un appel à `auth()`, `cookies()` ou `headers()` rend toute la page dynamique", "Interdiction de ces appels dans les pages publiques ; `VisitorProvider` lit la session dans le navigateur ; vérification de la colonne statique / dynamique du build"],
        ["CSP incompatible avec le statique", "Un nonce par requête exige un rendu à chaque requête", "Deux politiques : nonce pour l’administration, `'unsafe-inline'` pour les pages publiques statiques ; compromis documenté"],
        ["Écarts d’hydratation sur les SVG", "Les derniers chiffres des coordonnées calculées en trigonométrie diffèrent entre serveur et navigateur", "Arrondi systématique (`r2`)"],
        ["Police chinoise trop lourde", "Environ 1,7 Mo de police par page chinoise", "Sous-ensemble de 461 caractères, 80 ko"],
        ["Menu mobile écrasé", "`backdrop-filter` ou `transform` sur l’en-tête en fait le bloc conteneur du menu fixe", "Aucun filtre ni transformation sur l’en-tête"],
        ["404 transformés en 200", "Le streaming d’un `loading.tsx` envoie l’en-tête avant de savoir si la page existe", "`loading.tsx` seulement sous `/compte`"],
        ["Webhook Konnect non signé", "Rien ne prouve l’origine d’un appel", "Le webhook n’est qu’un signal : le statut est redemandé à Konnect, montant, devise et référence comparés"],
        ["Double confirmation possible", "Webhook et page de retour peuvent arriver en même temps", "Mise à jour conditionnelle `PENDING` vers `CONFIRMED` ; emails seulement pour l’appel gagnant"],
        ["Chiffres altérés dans le carnet PDF", "Le sous-ensemble de police de pdf-lib perdait des glyphes ; la police remplaçait les chiffres par des chiffres pleine chasse", "Police sans tables GSUB et GPOS, intégrée entière"],
        ["Expressions régulières du middleware cassées", "Un script a transformé les doubles barres obliques inverses", "Chaînes brutes obligatoires ; consigne ajoutée dans `CLAUDE.md`"],
        ["Quota et lenteur de l’IA gratuite", "Un modèle trop lent, erreurs 429 et 503", "Modèle plus léger par défaut ; ces erreurs deviennent un message calme « service momentanément indisponible »"],
        ["Tests et Turnstile", "La page de contact n’atteint jamais l’état « réseau inactif » ; le jeton n’arrive pas toujours", "Attendre l’événement `load` ; point encore instable, voir la CI"],
        ["Catalogue vide ou sans photos", "Clés React manquantes dans la liste et photos mal liées", "Correction dans le commit `83378b0`"],
    ], widths=[3.6, 5.6, 6.8], size=8.6)

    R.h2("Limites")
    R.bullets([
        "**Paiement.** Le paiement Konnect n’a été éprouvé que contre un simulateur local de son API ; aucun paiement réel ni aucun paiement dans l’environnement d’essai de Konnect n’a eu lieu. Les champs lus dans la réponse de Konnect sont ceux de la documentation. Konnect ne propose ni WeChat Pay ni Alipay, pourtant dominants chez les voyageurs chinois : c’est la principale limite commerciale. Les remboursements se font à la main.",
        "**Agence.** L’agence est en cours d’immatriculation ; les identifiants légaux et l’autorisation INPDP de transfert à l’étranger ne sont pas encore renseignés. Le site ne peut pas, sans eux, encaisser de l’argent réel.",
        "**Intégration continue.** Les deux dernières exécutions échouent aux tests de bout en bout (point ouvert).",
        "**Performance.** L’objectif mobile n’est atteint que sur une page sur quatre.",
        "**Administration en français seulement.** L’interface d’administration n’existe pas en chinois ni en anglais.",
        "**Dépendances.** Auth.js 5 est en version bêta, épinglée ; les offres gratuites de Neon, Vercel, Gmail et du fournisseur d’IA imposent des plafonds.",
        "**Données.** Les données sont hébergées aux États-Unis ; la loi tunisienne soumet ce transfert à autorisation.",
        "**Contenu.** Les contenus de la base sont rédigés par l’auteure, sans témoignages ; les captures de la partie client et administration proviennent d’un environnement local avec des comptes de test.",
        "**Vérification.** L’expiration des sessions est vérifiée par des tests unitaires avec horloge simulée, non dans un navigateur ; les mesures de performance ont été faites en local, non sur le site en ligne.",
    ])
