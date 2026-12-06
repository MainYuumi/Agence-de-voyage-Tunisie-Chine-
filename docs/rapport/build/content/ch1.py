from content.common import uml, shot

def build(R):
    R.h1("Introduction générale", numbered=False)
    R.h2_ = None
    R.p("Le tourisme en provenance de Chine est l’un des marchés qui se sont ouverts le plus récemment à la Tunisie. En février 2017, la Tunisie a exempté de visa les touristes chinois voyageant en groupe [3]. La mesure a ensuite été suspendue avec la pandémie de Covid-19 [1], puis une exemption pour les voyageurs chinois, en groupe comme à titre individuel, a été annoncée en octobre 2023 [1][2]. Les sources divergent sur les conditions exactes de la mesure de 2023 : certaines mentionnent la présentation d’un billet d’avion et d’une réservation d’hôtel, d’autres une durée de séjour de 90 jours. Le site reprend la formulation prudente de sa FAQ : passeport ordinaire, séjour touristique de 90 jours au plus, réservation d’hôtel et billet retour exigés à la frontière.")
    R.p("Cette ouverture réglementaire ne suffit pas à créer une offre. Un voyageur chinois qui cherche un séjour de qualité en Tunisie rencontre trois obstacles : le contenu existe rarement en chinois, les moyens de paiement locaux ne sont pas ceux auxquels il est habitué, et les sites d’agences adoptent rarement les codes culturels de cette clientèle (symbolique des nombres, partage sur les réseaux sociaux, accompagnement en mandarin).")
    R.p("**Problématique.** Comment concevoir et réaliser, avec les moyens d’une seule personne et des services d’hébergement gratuits ou peu coûteux, un site de voyages haut de gamme pour la clientèle chinoise, qui soit à la fois complet (catalogue, réservation, paiement, administration), sûr (données personnelles, paiement, accès d’administration), accessible dans trois langues et honnête sur ce qu’il sait faire ?")
    R.p("**Objectifs.** Le projet vise à : présenter la Tunisie en trois régions complémentaires, à quelques heures de route les unes des autres ; permettre de réserver et de payer en ligne un circuit privé, avec un prix calculé de façon fiable ; donner à l’agence un outil de gestion de son catalogue, de ses réservations et de ses demandes ; proposer trois fonctions d’IA générative utiles et bornées ; respecter la loi tunisienne sur les données personnelles ; et fournir une preuve de qualité par des tests automatisés exécutés à chaque modification.")
    R.p("**Plan du rapport.** Le chapitre 1 présente le projet, le concept, la cible et la méthode. Le chapitre 2 analyse les besoins. Le chapitre 3 décrit la conception : architecture, modèle de données, comportements. Le chapitre 4 présente la réalisation et les interfaces. Le chapitre 5 traite de la sécurité, de la qualité, de la performance et du déploiement, des difficultés rencontrées et des limites. La conclusion ouvre sur les perspectives.")

    # ------------------------------------------------------------------ Chapitre 1
    R.h1("Étude préalable")
    R.p("Ce chapitre situe le projet : ce qu’est Jasmin Secret, le concept qui structure l’offre, l’état de l’existant, les attentes propres à la clientèle visée, la solution retenue et la méthode de travail.")

    R.h2("Présentation du projet")
    R.p("Jasmin Secret (茉莉秘境, « le jardin secret du jasmin ») est une agence de voyages haut de gamme fondée par Yasmine Dhaou, dont le siège est avenue Habib Bourguiba, à Monastir. Le jasmin est l’emblème de la Tunisie et donne son nom, sa palette et ses décors au site. L’agence propose des circuits privés : chaque départ est réservé à un seul groupe, à la date de son choix.")
    R.p("L’agence est en cours d’immatriculation. Ses identifiants légaux (registre national des entreprises, matricule fiscal, licence de l’ONTT, référence INPDP) ne sont donc pas encore tous disponibles. Le code est conçu pour cette situation : l’identité légale n’est écrite nulle part dans le code mais lue dans des variables d’environnement (`lib/company.ts`), et une valeur absente n’est jamais remplacée par une valeur inventée. Les mentions légales, les conditions de vente et la page de confidentialité n’affichent que les informations renseignées. Tant que l’agence n’encaisse pas d’argent réel (Konnect en mode d’essai), ces quatre identifiants peuvent rester vides ; ils deviennent obligatoires, sous peine d’échec du déploiement, dès que le paiement passe en mode réel.")
    R.p("Le site ne comporte aucun témoignage : un faux avis serait malhonnête et un vrai avis n’existe pas encore. Une section « Nos engagements » le remplace.")

    R.h2("Le concept « Trois Tunisie, un seul voyage »")
    R.p("Les offres touristiques tunisiennes se concentrent souvent sur le littoral balnéaire et sur le Sahara. Le concept de Jasmin Secret montre que trois régions, à quelques heures de route, composent des voyages très différents. Chaque circuit et chaque expérience porte une région (`NORD`, `SAHEL`, `SUD`) ; un circuit qui traverse les trois est marqué `TROIS` et apparaît sous chaque région dans le filtre du catalogue.")
    R.table("Les trois régions et leurs lieux", ["Région", "Caractère", "Lieux du catalogue"], [
        ["Le Nord", "Forêts, neige certains hivers, sites romains", "Forêts de Kroumirie, Aïn Draham, Tabarka, Dougga, Bulla Regia, El Kef"],
        ["Le Sahel", "Côte, médinas, pêcheurs, amphithéâtre", "Monastir, médina de Sousse, Mahdia, amphithéâtre d’El Jem"],
        ["Le Sud", "Sahara, oasis, villages berbères, île", "Douz, Tozeur, Chebika, ksour de Tataouine, Matmata, Djerba"],
    ], widths=[2.4, 5.2, 8.4])
    R.p("Le catalogue du jeu de données de production comprend dix circuits, répartis ainsi : trois dans le Nord, un dans le Sahel, cinq dans le Sud et un circuit transversal de dix jours, « Les trois Tunisie ». Il compte aussi neuf expériences (une dans le Nord, trois dans le Sahel, cinq dans le Sud) et quatre articles de journal. Le tableau suivant liste les circuits ; il est tiré du jeu de données de départ (`prisma/seed-data`).")
    R.table("Les dix circuits du catalogue (prix par voyageur en chambre double, en euros)", ["Circuit (identifiant)", "Région", "Durée", "Prix"], [
        ["kroumirie-forets-et-neige", "Nord", "5 jours", "2 880 €"],
        ["tunisie-romaine-du-nord", "Nord", "6 jours", "3 380 €"],
        ["tunisie-romaine-et-kairouan", "Nord", "7 jours", "3 680 €"],
        ["sahel-ribats-et-rivages", "Sahel", "6 jours", "3 580 €"],
        ["djerba-secrete", "Sud", "5 jours", "2 980 €"],
        ["oasis-de-montagne", "Sud", "5 jours", "3 880 €"],
        ["ksour-et-etoiles-du-sud", "Sud", "8 jours", "5 880 €"],
        ["sahara-prive-douz", "Sud", "6 jours", "6 880 €"],
        ["grand-sud-absolu", "Sud", "10 jours", "8 880 €"],
        ["les-trois-tunisie", "Trois régions", "10 jours", "9 880 €"],
    ], widths=[6.6, 3.2, 3.0, 3.2])

    R.h2("Étude de l’existant")
    R.p("Une étude exhaustive du marché dépasse le cadre de ce projet ; l’analyse qui suit est qualitative et ne prétend pas à l’exhaustivité. Elle distingue trois familles d’acteurs que rencontre un voyageur chinois qui cherche une offre en Tunisie.")
    R.table("Familles d’offres existantes et limites constatées pour la clientèle chinoise", ["Famille", "Forces", "Limites pour la cible"], [
        ["Agences réceptives tunisiennes généralistes", "Connaissance du terrain, réseau local", "Sites souvent en français ou en anglais seulement ; offre balnéaire ou de masse ; peu de réservation en ligne"],
        ["Plateformes de réservation internationales", "Large choix, paiement en ligne", "Peu d’itinéraires privés ; peu de contenu éditorial en chinois ; frais d’intermédiaire"],
        ["Voyagistes et réseaux sociaux chinois", "Audience, codes culturels maîtrisés", "Offre tunisienne limitée, dépendance à un intermédiaire, peu de contrôle sur le programme"],
    ], widths=[4.4, 5.0, 6.6])
    R.p("Cette lecture reste celle de l’auteure ; elle justifie le positionnement choisi plutôt qu’elle ne le démontre. Le projet ne cherche pas à concurrencer la largeur des plateformes, mais à proposer peu d’itinéraires, très soignés, présentés dans la langue du visiteur, et réservables sans intermédiaire.")

    R.h2("La clientèle chinoise visée")
    R.p("Cinq attentes ont orienté les choix du site. Elles sont exprimées ici comme des hypothèses de conception.")
    R.bullets([
        "**La langue.** Le chinois simplifié est la langue par défaut et ne porte pas de préfixe d’adresse (`/circuits`), le français est servi sous `/fr` et l’anglais sous `/en`. Il n’y a pas de redirection automatique selon le navigateur : le sélecteur 中文 / FR / EN conserve la page courante. Les 623 chaînes d’interface existent dans les trois langues, et les champs de contenu en base ont une colonne par langue.",
        "**Le paiement.** Les voyageurs chinois utilisent surtout WeChat Pay et Alipay. La passerelle tunisienne retenue, Konnect, propose la carte bancaire, e-DINAR et le portefeuille Konnect, et débite en dinars ; elle ne propose ni WeChat Pay ni Alipay. Le site ne les propose donc pas, et la limite est assumée (chapitre 5). Les prix sont affichés en euros avec une conversion indicative en yuans.",
        "**La symbolique des nombres.** Le chiffre 8 est considéré comme porteur de chance et le 4 comme de mauvais augure. Les tarifs évitent le 4 et privilégient le 8 : les circuits coûtent 2 880, 3 580, 5 880, 8 880 ou 9 880 euros, et les options 128, 168 et 38 euros. Cette règle est vérifiée dans les données et non seulement affichée.",
        "**Le partage social.** Un bloc « Pourquoi les voyageurs l’adorent » (champ `whyLove` de chaque circuit, en trois langues) et des visuels verticaux sont conçus pour être repris sur Xiaohongshu.",
        "**L’accompagnement.** Un guide mandarinophone et une cuisine chinoise sont proposés en options payantes, et le formulaire de contact accepte un identifiant WeChat. Aucun faux code QR n’est affiché : l’identifiant WeChat de l’agence n’apparaît que s’il est renseigné.",
    ])

    R.h2("Solution proposée")
    R.p("La solution est un site web unique, responsive (375 à 1 920 pixels), qui réunit : un catalogue filtrable de circuits et d’expériences ; un journal éditorial ; une réservation avec calcul de prix en temps réel et paiement en ligne ; un formulaire sur-mesure en cinq étapes ; un espace client (réservations, favoris, profil, demandes) ; un back-office d’administration en français ; et trois fonctions d’IA générative facultatives. Le tableau suivant résume la couverture fonctionnelle ; le chapitre 2 la détaille.")
    R.table("Synthèse des modules", ["Module", "Contenu"], [
        ["Public", "Accueil, Trois Tunisie, catalogue (filtre région, durée, budget, thème, tri), fiche circuit (galerie, programme, carte, hébergements, prix), expériences, journal, à propos, FAQ, contact, sur-mesure, pages légales"],
        ["Compte et réservation", "Inscription avec confirmation d’email, connexion, mot de passe oublié, favoris, réservation, paiement, annulation en ligne, suivi des demandes"],
        ["Administration", "Tableau de bord, éditeur de circuits, d’expériences et d’articles en trois langues, réservations, demandes, messages, utilisateurs, double authentification, journal d’audit, carnet de voyage PDF"],
        ["Intelligence artificielle", "Composeur de voyage, recherche par photo, carnet de voyage (ce dernier sans IA)"],
    ], widths=[3.6, 12.4])

    R.h2("Méthodologie de travail")
    R.p("Le travail a suivi une démarche itérative : chaque page ou chaque fonction est réalisée, montrée, corrigée, puis versionnée. L’historique du dépôt compte 37 commits sur une seule branche (`master`) entre le 24 novembre et le 6 décembre 2026. La mise en production a été découpée en six phases, chacune validée par un commit, un build et des tests verts avant la suivante : modes et configuration, PostgreSQL, emails et anti-spam, sécurité, paiement Konnect, tests et intégration continue.")
    R.p("Le fichier `CLAUDE.md` à la racine du dépôt tient lieu de spécification vivante : il consigne le concept, la direction artistique, les règles de qualité et les pièges déjà rencontrés. Le README est mis à jour dans le même commit que la modification qu’il décrit. Une intégration continue (GitHub Actions) exécute à chaque push l’analyse statique, la vérification des types, les tests unitaires, la construction du site et les parcours de bout en bout. L’unique branche s’explique par le contexte : une seule personne, un déploiement continu depuis `master`, et une CI qui joue le rôle de garde-fou.")
    R.p("Le développement a été assisté par un agent de programmation. Chaque commit récent porte la mention `Co-Authored-By`. Cette assistance accélère l’écriture mais ne dispense pas de vérification : c’est la raison pour laquelle le projet accorde une place importante aux tests automatisés et aux règles de validation, présentées au chapitre 5.")
