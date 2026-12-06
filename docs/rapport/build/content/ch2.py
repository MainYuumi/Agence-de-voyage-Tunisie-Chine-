from content.common import uml, shot

def build(R):
    R.h1("Analyse et spécification des besoins")
    R.p("Ce chapitre identifie les acteurs, formule les besoins fonctionnels et non fonctionnels, puis les modélise par des diagrammes de cas d’utilisation et des descriptions textuelles.")

    R.h2("Acteurs")
    R.table("Acteurs du système", ["Acteur", "Rôle", "Accès"], [
        ["Visiteur", "Personne non connectée qui consulte, demande un devis, écrit à l’agence, utilise le composeur ou la recherche par photo", "Pages publiques"],
        ["Client", "Visiteur inscrit et dont l’email est confirmé ; réserve, paie, suit ses réservations", "Espace `/compte`, `/reservation` (rôle `CLIENT`)"],
        ["Administrateur", "Gère le catalogue, les réservations, les demandes et les messages", "Espace `/admin` (rôle `ADMIN`, double authentification)"],
        ["Konnect", "Système externe : passerelle de paiement en dinars", "API, webhook"],
        ["Fournisseur d’IA", "Système externe : compréhension d’une phrase ou d’une photo", "API HTTPS (Gemini par défaut en développement)"],
        ["Services de messagerie et anti-robot", "Gmail (SMTP) et Cloudflare Turnstile", "SMTP, API de vérification"],
    ], widths=[3.4, 8.6, 4.0])

    R.h2("Besoins fonctionnels")
    R.table("Besoins fonctionnels par acteur", ["Réf.", "Acteur", "Besoin"], [
        ["F1", "Visiteur", "Parcourir le catalogue et filtrer par région, durée, budget et thème, trier"],
        ["F2", "Visiteur", "Consulter la fiche d’un circuit : galerie, programme jour par jour, carte, inclus et non inclus, hébergements, prix"],
        ["F3", "Visiteur", "Changer de langue (zh, fr, en) en conservant la page"],
        ["F4", "Visiteur", "Envoyer une demande sur-mesure en cinq étapes, ou une demande de devis préremplie depuis une fiche"],
        ["F5", "Visiteur", "Écrire à l’agence par le formulaire de contact"],
        ["F6", "Visiteur", "Décrire un voyage en une phrase et obtenir un itinéraire composé de circuits réels"],
        ["F7", "Visiteur", "Déposer une photo pour retrouver le lieu probable et les circuits correspondants"],
        ["F8", "Visiteur", "S’inscrire et confirmer son adresse email"],
        ["F9", "Client", "Se connecter, se déconnecter, réinitialiser son mot de passe"],
        ["F10", "Client", "Réserver un circuit : date, voyageurs, options, récapitulatif, conditions de vente"],
        ["F11", "Client", "Payer en ligne en dinars par Konnect ; être redirigé vers la confirmation"],
        ["F12", "Client", "Consulter et annuler en ligne ses réservations (plus de 30 jours avant le départ), gérer favoris, profil et demandes"],
        ["F13", "Administrateur", "Se connecter avec mot de passe puis code à usage unique envoyé par email"],
        ["F14", "Administrateur", "Créer, modifier, publier et supprimer circuits, expériences et articles en trois langues"],
        ["F15", "Administrateur", "Suivre et changer le statut des réservations, exporter en CSV, répondre aux demandes et aux messages"],
        ["F16", "Administrateur", "Prévisualiser puis envoyer un carnet de voyage en PDF à un client"],
        ["F17", "Administrateur", "Consulter un tableau de bord et un journal d’audit des actions"],
        ["F18", "Système", "Notifier l’agence et accuser réception au client pour chaque message, demande ou réservation confirmée"],
    ], widths=[1.2, 3.0, 11.8], size=9.2)

    R.h2("Besoins non fonctionnels")
    R.table("Besoins non fonctionnels", ["Catégorie", "Exigence", "Moyen retenu"], [
        ["Sécurité", "Protéger comptes, paiements et accès d’administration", "Mots de passe hachés, double authentification, prix serveur, validation zod, Turnstile, limites d’envoi, CSP, en-têtes (chapitre 5)"],
        ["Performance", "Pages publiques rapides, y compris sur mobile", "Pages construites au build, images adaptées, requêtes allégées, JavaScript réduit"],
        ["Accessibilité", "Contrastes AA, focus visible, clavier, mouvement réduit", "Palette vérifiée, `prefers-reduced-motion`, textes alternatifs, un seul `h1` par page"],
        ["Internationalisation", "Trois langues complètes, sans mélange", "next-intl, colonnes par langue, publication refusée si une langue manque"],
        ["Données personnelles", "Respecter la loi organique n° 2004-63 et ses principes de transparence et de minimisation", "Page de confidentialité détaillée, sous-traitants nommés, aucune donnée personnelle envoyée à l’IA, IP stockée sous forme de hachage"],
        ["Fiabilité", "Aucune double confirmation, aucun montant erroné", "Confirmation idempotente, montants en millimes entiers, statut revérifié auprès de Konnect"],
        ["Maintenabilité", "Code clair, testé, documenté", "TypeScript strict, tests unitaires et de bout en bout, CI, README et CLAUDE.md"],
        ["Honnêteté du produit fini", "Aucune mention de démonstration sur le site public", "Test de parcours sur 14 pages et 3 langues"],
    ], widths=[3.0, 5.4, 7.6], size=9.2)
    R.p("Sur les données personnelles, la loi organique tunisienne n° 2004-63 soumet le traitement et le transfert à l’étranger à l’instance nationale de protection des données personnelles (INPDP) [12]. Le règlement européen (RGPD) n’est pas la base légale de ce projet ; ses principes de minimisation et de transparence ont néanmoins inspiré les choix, et le site n’en revendique pas la conformité. Les données de la base étant hébergées aux États-Unis (région US East 2, Ohio), la page de confidentialité l’indique, et la référence d’autorisation INPDP, tant qu’elle n’existe pas, n’est ni affichée ni inventée.")

    R.h2("Diagramme de cas d’utilisation global")
    R.p("Le diagramme global montre les trois acteurs principaux, liés par spécialisation : le client est un visiteur qui s’est authentifié, et l’administrateur dispose en plus des fonctions de gestion. Les acteurs externes Konnect et le fournisseur d’IA interviennent respectivement pour le paiement et pour le composeur et la recherche par photo.")
    R.wide_figure(uml("usecase-global"), "Diagramme de cas d’utilisation global")

    R.h2("Cas d’utilisation raffinés")
    R.h3("Visiteur")
    R.wide_figure(uml("usecase-visiteur"), "Cas d’utilisation du visiteur")
    R.h3("Client")
    R.wide_figure(uml("usecase-client"), "Cas d’utilisation du client")
    R.h3("Administrateur")
    R.wide_figure(uml("usecase-admin"), "Cas d’utilisation de l’administrateur")

    R.h2("Descriptions textuelles des cas principaux")
    R.table("Cas « Réserver et payer un circuit »", ["Rubrique", "Description"], [
        ["Acteur principal", "Client ; acteur secondaire : Konnect"],
        ["Préconditions", "Le circuit est publié ; la date est entre 14 et 730 jours après aujourd’hui ; le paiement en ligne est ouvert (clés Konnect présentes)"],
        ["Scénario nominal", "1. Le client choisit date, voyageurs et options sur la fiche. 2. Le widget affiche un aperçu du prix. 3. Le client est invité à se connecter s’il ne l’est pas, puis revient au récapitulatif. 4. Le serveur recalcule le prix depuis la base. 5. Le client accepte les conditions de vente et valide. 6. La réservation est créée au statut `PENDING` avec son paiement. 7. Le client est redirigé vers la page de paiement Konnect. 8. Konnect appelle le webhook ; le serveur redemande le statut à Konnect, vérifie montant, devise et référence, et passe la réservation à `CONFIRMED`. 9. Les emails partent à l’agence et au client."],
        ["Alternatives", "Date hors limites ou conditions non acceptées : refus. Paiement non abouti : la réservation reste `PENDING` et le lien est réutilisable 30 minutes. Paiement en ligne fermé : le module devient « Demander un devis »."],
        ["Postconditions", "Réservation `CONFIRMED`, paiement `SUCCEEDED`, un seul jeu d’emails, journal d’événements"],
    ], widths=[3.2, 12.8], size=9.2)
    R.table("Cas « Se connecter au back-office »", ["Rubrique", "Description"], [
        ["Acteur principal", "Administrateur"],
        ["Préconditions", "Compte de rôle `ADMIN`, email confirmé, adresse SMTP opérationnelle"],
        ["Scénario nominal", "1. L’administrateur saisit email et mot de passe. 2. La connexion vérifie les limites, le jeton Turnstile et le mot de passe. 3. Il est redirigé vers `/admin/2fa`. 4. Un code à 6 chiffres, valable 10 minutes, lui est envoyé par email. 5. Il saisit le code ; un jeton signé valable une minute lève l’état « second facteur en attente ». 6. Il accède au back-office pour 4 heures."],
        ["Alternatives", "Cinq mauvais codes : le code est invalidé. Renvoi du code : une minute d’attente, cinq envois par heure. Codes de secours (10) valables dans les deux méthodes. Méthode TOTP (application d’authentification) disponible par configuration."],
        ["Postconditions", "Entrée dans le journal d’audit"],
    ], widths=[3.2, 12.8], size=9.2)
    R.table("Cas « Demander un devis » (réservation en ligne fermée)", ["Rubrique", "Description"], [
        ["Acteur principal", "Visiteur"],
        ["Préconditions", "Les clés de paiement Konnect ne sont pas configurées"],
        ["Scénario nominal", "1. Sur la fiche, le visiteur choisit date, voyageurs et options. 2. Le bouton « Demander un devis » ouvre le formulaire sur-mesure prérempli (circuit, dates, voyageurs, options). 3. Il complète les étapes, résout Turnstile et envoie. 4. La demande est enregistrée, l’agence reçoit un email à `AGENCY_INBOX` avec le circuit dans le message, le visiteur reçoit un accusé."],
        ["Alternatives", "Champ piège rempli : succès silencieux sans enregistrement. Plus de trois envois par heure depuis la même adresse : refus. Dès que les clés Konnect sont ajoutées et le site redéployé, la réservation et le paiement se réactivent."],
        ["Postconditions", "Demande `NEW`, visible dans l’administration"],
    ], widths=[3.2, 12.8], size=9.2)
    R.table("Cas « Composer un voyage » et « Rechercher par photo »", ["Rubrique", "Composeur", "Recherche par photo"], [
        ["Entrée", "Une phrase (durée, saison, envies)", "Une image de 5 Mo au plus"],
        ["Rôle de l’IA", "Extraire des critères structurés", "Estimer le type de lieu et le lieu probable"],
        ["Ce que l’IA ne fait jamais", "Inventer un lieu ou un prix", "Inventer un lieu ; l’image n’est jamais conservée"],
        ["Résultat", "Itinéraire jour par jour fait d’étapes réelles du catalogue, prix par `computePrice`", "Un lieu, ou deux à trois lieux cliquables si l’IA est peu sûre ; circuits correspondants"],
        ["Limite", "10 compositions par visiteur et par heure", "10 recherches par visiteur et par heure"],
        ["Disponibilité", "Masqué sans clé d’IA (page en 404)", "Masqué sans clé d’IA (page en 404)"],
    ], widths=[3.0, 6.5, 6.5], size=9.2)
