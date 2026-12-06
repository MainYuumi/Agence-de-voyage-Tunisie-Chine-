from content.common import uml, shot

def build(R):
    R.h1("Conception")
    R.p("Ce chapitre décrit l’architecture retenue, le modèle de données et le comportement des parcours critiques. Les diagrammes sont écrits en PlantUML [20] et rendus en images ; ils sont tirés du code (schéma Prisma, actions serveur) et non dessinés de mémoire.")

    R.h2("Architecture logique en couches")
    R.p("L’application est un monolithe Next.js 15 en App Router. Le choix d’un monolithe est délibéré : une seule personne développe, déploie et exploite le site ; découper en services multiplierait les déploiements et les points de défaillance sans bénéfice. La séparation en couches se fait donc dans le code, par dossiers et par règles d’import.")
    R.table("Couches de l’application", ["Couche", "Contenu", "Règle"], [
        ["Présentation", "`app/[locale]/…` (pages), `components/` (layout, ui, tours, booking, forms, account, admin, map)", "Aucune logique métier ; les pages publiques n’appellent ni `auth()` ni `cookies()`"],
        ["Application", "`lib/actions/` (Server Actions : auth, réservation, compte, formulaires, admin, IA, carnet), routes API (`/api/auth`, `/api/konnect/webhook`, `/api/ai/photo`, export CSV)", "Chaque action revalide ses entrées (zod) et vérifie l’identité et le rôle"],
        ["Domaine", "`lib/pricing.ts`, `booking-rules.ts`, `payments.ts`, `quote.ts`, `ai/compose.ts`, `carnet.ts`, `tour-filters.ts`", "Fonctions pures autant que possible, importables aussi par le navigateur et les tests"],
        ["Accès aux données", "Prisma (`lib/prisma.ts`, `lib/queries.ts`)", "Requêtes limitées aux colonnes utiles"],
        ["Transversal", "`middleware.ts` (langues, CSP, sessions), `lib/validators.ts` (zod partagé client et serveur), `lib/env.ts`, `lib/mail.ts`, `lib/audit.ts`", "Un seul endroit pour chaque préoccupation"],
    ], widths=[3.0, 7.4, 5.6], size=9.2)
    R.wide_figure(uml("architecture"), "Architecture logique : navigateur, application, base de données et services externes")
    R.p("**Rendu statique et dynamique.** Les pages publiques (accueil, circuits et fiches, expériences, journal, à propos, FAQ, contact, sur-mesure, pages légales) sont construites au `next build` pour les trois langues, servies depuis le cache, et reconstruites à chaque enregistrement dans l’administration (`revalidateSite()`), avec une régénération au plus toutes les heures comme filet. Ce choix, par rapport à un rendu à chaque requête, retire la base de données du chemin d’une visite et réduit le temps de réponse de 70 à 165 ms à 10 à 30 ms mesurés en local. Le compromis est qu’un contenu modifié hors de l’administration n’apparaît qu’au plus une heure plus tard, et que le build lit la base : les migrations et le chargement initial doivent précéder le déploiement. Ce qui dépend du visiteur (nom affiché, favoris) est lu dans le navigateur (`VisitorProvider`), pour ne pas rendre les pages dynamiques.")

    R.h2("Architecture de déploiement")
    R.p("Le code est versionné sur GitHub. Chaque push sur `master` déclenche la CI et le déploiement sur Vercel. Le site public est servi par le réseau de diffusion de Vercel ; les actions serveur, les routes API et le middleware s’exécutent dans des fonctions serverless de la région Washington D.C. (`iad1`), choisie pour sa proximité avec la base Neon (AWS US East 2, Ohio). PostgreSQL 18 est hébergé chez Neon, avec une connexion poolée pour l’application et une connexion directe pour les migrations. Les emails passent par Gmail (SMTP, port 465), les formulaires publics sont protégés par Cloudflare Turnstile, le paiement par Konnect (Tunisie) et l’IA par Gemini.")
    R.wide_figure(uml("deployment"), "Diagramme de déploiement")
    R.p("**Pourquoi Vercel et Neon.** Vercel est l’hébergement de référence de Next.js et offre un déploiement par push sans serveur à administrer ; Neon fournit un PostgreSQL géré avec une offre gratuite adaptée à un lancement. L’alternative, un serveur privé virtuel, donnerait plus de contrôle mais demanderait de gérer le système, les certificats et les sauvegardes. Le compromis accepté est la dépendance à deux fournisseurs américains, qui impose de le dire dans la page de confidentialité et, côté tunisien, de demander l’autorisation INPDP pour le transfert de données.")

    R.h2("Modèle de données")
    R.p("Le schéma Prisma compte 16 modèles et 6 énumérations. Il se lit en deux groupes : les comptes et les transactions, et le contenu éditorial.")
    R.wide_figure(uml("classes-comptes"), "Diagramme de classes : utilisateurs, réservations, paiements et demandes")
    R.figure(uml("classes-contenu"), "Diagramme de classes : contenu éditorial et limites d’envoi", width_cm=14, max_h_cm=10)
    R.p("Quelques choix de modélisation méritent d’être justifiés.")
    R.bullets([
        "**Colonnes par langue.** Les textes traduisibles sont dupliqués en `…Zh`, `…Fr`, `…En` plutôt que stockés dans une table de traductions. L’alternative normalisée est plus souple (ajout d’une langue sans migration) mais alourdit chaque requête et l’éditeur. Pour trois langues fixes, la simplicité l’emporte.",
        "**Montants en entiers.** Les prix en euros sont des entiers ; les dinars sont stockés en millimes (1 TND = 1 000 millimes), comme l’exige l’API Konnect. Aucun nombre à virgule n’est utilisé pour l’argent. Chaque réservation conserve les montants calculés au moment de la commande.",
        "**Énumérations natives PostgreSQL** pour le rôle, les statuts de réservation, de paiement et de demande, le moyen et le prestataire de paiement. `lib/constants.ts` reprend les mêmes listes pour zod et l’interface, et une vérification de types échoue si elles divergent du schéma.",
        "**Suppression.** Supprimer un utilisateur supprime en cascade ses réservations, favoris et codes ; supprimer un circuit déjà réservé est refusé (`onDelete: Restrict`). Une demande sur-mesure survit à la suppression du compte (`SetNull`).",
        "**Index.** `(published, sortOrder)` sur `Tour` et `Experience`, `(published, publishedAt)` sur `Article`, ainsi que des index sur les clés étrangères et le statut des réservations.",
        "**Limites d’envoi sans adresse IP.** `RateLimitHit` ne stocke qu’un hachage HMAC de l’adresse IP, jamais l’adresse en clair.",
        "**Pas de table pour les jetons.** Les liens de confirmation d’email et de réinitialisation du mot de passe sont des jetons signés (HMAC-SHA256) avec une finalité et une expiration ; le lien de réinitialisation embarque l’empreinte du mot de passe actuel, ce qui l’invalide dès que le mot de passe change.",
    ])
    R.p("Six migrations versionnées construisent le schéma : initial, limites d’envoi, sécurité, dinars Konnect, code de connexion de l’administrateur, index de performance. Les migrations se passent avec `prisma migrate` ; `db push` n’est jamais utilisé.")

    R.h2("Diagrammes de séquence")
    R.h3("Inscription et vérification de l’email")
    R.p("L’inscription crée toujours un compte de rôle `CLIENT`, sans connexion immédiate. Un jeton signé valable 24 heures est envoyé par email dans la langue du visiteur ; tant qu’il n’est pas utilisé, la connexion est refusée.")
    R.wide_figure(uml("seq-inscription"), "Séquence : inscription et confirmation de l’email")
    R.h3("Connexion de l’administrateur et code à usage unique")
    R.p("Toutes les protections de la connexion sont dans la fonction `authorize` d’Auth.js et non dans le formulaire, car la route d’authentification est appelable directement. Après le mot de passe, la session porte un indicateur `mfaPending`. Seul un jeton signé de courte durée, émis après la vérification du code, le lève ; la route de session étant lisible par le navigateur, l’indicateur ne peut pas être levé depuis le client.")
    R.wide_figure(uml("seq-admin-otp"), "Séquence : connexion administrateur avec code par email")
    R.h3("Réservation et paiement Konnect")
    R.p("Le point central de la conception est de ne jamais faire confiance au navigateur : ni pour le prix, ni pour la confirmation. Le total affiché par le widget n’est qu’un aperçu. Le serveur recalcule, enregistre, demande un lien de paiement avec le montant enregistré, et ne confirme une réservation qu’après avoir redemandé son statut à Konnect. Le webhook de Konnect n’étant pas signé, il n’est qu’un signal : on ne lui fait pas confiance, on vérifie.")
    R.wide_figure(uml("seq-paiement"), "Séquence : réservation et paiement avec revérification auprès de Konnect")
    R.h3("Formulaire de contact et emails")
    R.wide_figure(uml("seq-contact"), "Séquence : formulaire de contact, notification à l’agence et accusé au client", after=["L’ordre des protections est fixe : champ piège, validation zod, vérification Turnstile (qui échoue fermé), limite de trois envois par heure, adresse et formulaire. Les emails partent après la réponse (`after()`), si bien qu’un SMTP lent ne retarde pas le visiteur, et `sendMail` ne lève jamais d’erreur : un échec est journalisé (domaine du destinataire seulement) et le message reste enregistré."])
    R.h3("Composeur de voyage par IA")
    R.wide_figure(uml("seq-composeur"), "Séquence : composeur de voyage", after=["La répartition des tâches est la clé : l’IA ne produit que des critères structurés (durée, thèmes, rythme), validés par zod (énumérations et bornes). L’assemblage de l’itinéraire (`composeTrip`) est une fonction pure et déterministe, appliquée au catalogue réel ; elle est aussi importée par le navigateur, de sorte que les curseurs recomposent sans nouvel appel. À l’envoi, le serveur recompose lui-même le voyage et ignore le plan du navigateur."])
    R.h3("Recherche par photo")
    R.wide_figure(uml("seq-photo"), "Séquence : recherche par photo")

    R.h2("Diagrammes d’états")
    R.p("Trois objets ont un cycle de vie explicite : la réservation, le paiement et la demande. La transition `PENDING` vers `CONFIRMED` est faite par une mise à jour conditionnelle unique (`updateMany` avec `status = PENDING`) : si deux appels arrivent en même temps (webhook et page de retour), un seul gagne et un seul jeu d’emails part.")
    R.figure(uml("etats-reservation"), "États d’une réservation", width_cm=9.5, max_h_cm=11)
    R.figure(uml("etats-paiement"), "États d’un paiement", width_cm=13, max_h_cm=10)
    R.figure(uml("etats-demande"), "États d’une demande ou d’un message", width_cm=5.5, max_h_cm=8)

    R.h2("Diagramme d’activité du parcours de réservation")
    R.p("Le diagramme suivant relie le parcours de réservation et la bascule en demande de devis.")
    R.figure(uml("activite-reservation"), "Parcours de réservation, avec bascule en demande de devis", width_cm=10.5, max_h_cm=21.5)

    R.h2("Règles de gestion")
    R.table("Règles de gestion du parcours de réservation", ["Réf.", "Règle", "Source"], [
        ["RG1", "Un départ doit tomber entre 14 et 730 jours après aujourd’hui (comparaison à 00:00 UTC)", "`lib/booking-rules.ts`"],
        ["RG2", "Un groupe compte de 1 à 12 voyageurs", "`MAX_TRAVELERS`"],
        ["RG3", "Annulation en ligne : réservation non annulée et départ à plus de 30 jours ; sinon, passer par l’agence", "`canCancelOnline`"],
        ["RG4", "Le prix est toujours recalculé côté serveur depuis la base ; le total du navigateur est ignoré", "`resolveBooking`"],
        ["RG5", "Le montant débité est celui enregistré avec la réservation, en dinars (millimes), jamais une valeur venue du navigateur", "`startKonnectPayment`"],
        ["RG6", "Un lien de paiement est valable 30 minutes ; un lien non payé est réutilisé tant qu’il est valable ; un lien expiré est d’abord revérifié chez Konnect", "`KONNECT_LIFESPAN_MINUTES`"],
        ["RG7", "Une réservation n’est confirmée que si Konnect répond `completed` avec le bon montant, la devise TND et la bonne référence", "`reconcileKonnectPayment`"],
        ["RG8", "La confirmation est unique : une seule transition `PENDING` vers `CONFIRMED`, un seul jeu d’emails", "`markBookingPaid`"],
        ["RG9", "Un paiement reçu pour une réservation déjà annulée est enregistré mais déclenche un remboursement manuel", "`konnect.paid_after_cancelled`"],
        ["RG10", "Une publication exige les trois langues ; un brouillon peut être incomplet", "`draftable`"],
        ["RG11", "Sans clés Konnect, la réservation et le paiement sont fermés et le module devient une demande de devis", "`onlineBooking()`"],
    ], widths=[1.3, 11.0, 3.7], size=9.0)

    R.h2("Calcul du prix")
    R.p("La même fonction (`lib/pricing.ts`) est utilisée par le widget (aperçu) et par le serveur (montant). Elle existe en deux versions qui partagent les règles : en euros, et en dinars (millimes). Le prix de base est le prix par voyageur multiplié par le nombre de voyageurs. Les options s’ajoutent :")
    R.table("Options et règles de calcul", ["Option", "Prix unitaire", "Quantité facturée"], [
        ["Guide mandarinophone", "128 €", "Nombre de jours du circuit (par jour, pour le groupe)"],
        ["Chambre individuelle", "Supplément propre au circuit", "Nombre de chambres, au plus le nombre de voyageurs"],
        ["Transfert aéroport", "168 €", "Une fois (aller-retour, pour le groupe)"],
        ["Cuisine chinoise", "38 €", "Voyageurs multipliés par le nombre de jours"],
    ], widths=[4.6, 4.8, 6.6])
    R.p("Les prix des options en dinars suivent un taux fixe de 3,4 dinars pour un euro, arrondi au dinar, avec la même formule que la migration SQL, de sorte que les montants en euros et en dinars restent cohérents. Le taux sert à proposer des prix en dinars, pas à suivre le cours : il est fixe volontairement, et une réservation conserve les montants calculés à sa création.")
    R.p("**Exemple (circuit « Sahara privé à Douz »).** Six jours, 6 880 € par voyageur, supplément de chambre individuelle de 980 €. Pour deux voyageurs avec guide mandarinophone et une chambre individuelle : base 2 × 6 880 = 13 760 € ; guide 6 × 128 = 768 € ; chambre individuelle 1 × 980 = 980 € ; options 1 748 € ; total **15 508 €**. En dinars : base 46 784 000 millimes, options 5 942 000, total 52 726 000 millimes, soit 52 726 TND. Ce calcul a été exécuté avec les fonctions du dépôt et vérifié à la main.")
