"""Single source for the slides and the speech: titles, on-slide text, speaker notes, durations, jury questions."""

# (key, seconds, slide title, on-slide lines (<= 25 words), speech)
SLIDES = [
    ("titre", 20, "Jasmin Secret : trois Tunisie pour la clientèle chinoise",
     ["Conception et réalisation d’un site de voyages haut de gamme", "Yasmine Dhaou · Décembre 2026"],
     "Bonjour. Je présente Jasmin Secret, en chinois Mòlì Mìjìng : un site de voyages de luxe en Tunisie, pensé pour la clientèle chinoise. "
     "Je vais montrer le besoin, les choix de conception, la sécurité, puis les résultats et leurs limites."),
    ("contexte", 40, "Les voyageurs chinois peuvent venir sans visa, mais peu de sites leur répondent",
     ["Exemption de visa : groupes en 2017, voyageurs individuels en 2023.", "Question : comment réaliser seule un site complet, sûr et en chinois ?"],
     "La Tunisie a exempté de visa les groupes chinois en 2017, puis les voyageurs individuels en 2023. Pourtant, très peu de sites proposent à ces voyageurs "
     "un circuit privé, en chinois, avec un prix clair. Ma question est donc la suivante : comment réaliser, avec les moyens d’une seule personne, "
     "un site de réservation complet, sûr et honnête, dans trois langues ?"),
    ("concept", 45, "Un seul voyage, trois Tunisie : le Nord, le Sahel et le Sud",
     ["Dix circuits privés, neuf expériences, un journal.", "Un circuit traverse les trois régions."],
     "Le concept s’appelle « Trois Tunisie, un seul voyage ». Le Nord, avec ses forêts et ses sites romains. Le Sahel, avec ses médinas et ses pêcheurs. "
     "Le Sud, avec le Sahara et les oasis. Ces régions sont à quelques heures de route les unes des autres. Le catalogue compte dix circuits privés, "
     "neuf expériences et un journal. Un grand circuit de dix jours relie les trois régions."),
    ("cible", 45, "Le site est construit autour des habitudes de la clientèle chinoise",
     ["Chinois par défaut, avec le français et l’anglais.", "Prix en euros, yuans indicatifs, paiement en dinars.", "Chiffre 8 privilégié, chiffre 4 évité."],
     "La cible a des attentes précises. Le chinois est la langue par défaut. Les prix sont en euros, avec une conversion indicative en yuans, et ils évitent le chiffre quatre, "
     "qui porte malheur, au profit du huit. Le paiement passe par Konnect, en dinars. Un guide mandarinophone et une cuisine chinoise sont proposés en option. "
     "Les contenus sont aussi conçus pour être partagés sur Xiaohongshu."),
    ("cas", 35, "Trois acteurs : le visiteur, le client et l’administrateur",
     ["Le client est un visiteur authentifié.", "Konnect et le fournisseur d’IA sont des acteurs externes."],
     "Voici le diagramme de cas d’utilisation. Le visiteur consulte, demande un devis, écrit, ou utilise l’IA. Le client, qui est un visiteur authentifié, réserve et paie. "
     "L’administrateur gère le catalogue, les réservations, les demandes et l’audit. Konnect et le fournisseur d’IA sont des acteurs externes."),
    ("archi", 55, "Un monolithe Next.js, déployé sur Vercel avec une base chez Neon",
     ["Pages statiques régénérées chaque heure.", "Actions serveur, base PostgreSQL, courriels, anti-robot, paiement."],
     "J’ai choisi un monolithe Next.js plutôt que des services séparés : une seule personne le développe et l’exploite. Les pages publiques sont construites à l’avance "
     "et servies depuis le réseau de diffusion, ce qui a ramené le temps de réponse de 70 à 165 millisecondes à 10 à 30. Les actions et les routes d’interface "
     "tournent dans des fonctions serverless en région Washington. La base PostgreSQL est chez Neon, en Ohio. Le prix de ce choix : le build lit la base, "
     "et la page de confidentialité doit signaler un transfert de données vers les États-Unis."),
    ("donnees", 35, "Seize tables, des montants en entiers et des textes par langue",
     ["Prix en euros entiers, dinars en millimes.", "Une colonne par langue plutôt qu’une table de traductions."],
     "Le schéma Prisma compte seize tables. Les prix sont des entiers : les euros, et les dinars en millimes, comme l’exige l’interface de Konnect. "
     "Les textes sont dupliqués par langue, ce qui est plus simple qu’une table de traductions pour trois langues fixes. "
     "L’adresse IP n’est jamais stockée : seulement son empreinte HMAC."),
    ("paiement", 50, "Le serveur ne croit jamais le navigateur : il recalcule et il vérifie",
     ["Le prix est recalculé côté serveur.", "Le webhook n’est qu’un signal : le statut est redemandé à Konnect."],
     "Voici le parcours de réservation et de paiement. Le total affiché par le navigateur n’est qu’un aperçu : le serveur recalcule le prix. "
     "Konnect appelle ensuite un webhook qui n’est pas signé. On ne lui fait donc pas confiance : le serveur redemande le statut à Konnect, "
     "et compare montant, devise et référence. Enfin, la confirmation est une mise à jour conditionnelle unique, donc un seul jeu de courriels part, même si deux appels arrivent ensemble."),
    ("securite", 50, "Chaque protection est appliquée côté serveur, jamais seulement dans le formulaire",
     ["Administrateur : mot de passe, puis code à six chiffres par courriel.", "Cinq échecs bloquent la connexion ; trois envois par heure sur les formulaires."],
     "Côté sécurité, tout est vérifié côté serveur. L’administrateur saisit son mot de passe, puis un code à six chiffres envoyé par courriel, valable dix minutes, "
     "à usage unique, avec cinq essais. Cinq échecs de connexion bloquent l’adresse pendant quinze minutes. Les formulaires publics sont limités à trois envois par heure "
     "et protégés par Turnstile. Les mots de passe sont hachés avec bcrypt, et une politique de sécurité du contenu limite les scripts."),
    ("ia", 45, "L’IA comprend une demande ; elle n’invente jamais un lieu ni un prix",
     ["Composeur : une phrase devient un itinéraire de circuits réels.", "Recherche par photo : le lieu probable, jamais conservé."],
     "L’intelligence artificielle est facultative et bornée. Dans le composeur, le visiteur décrit son voyage ; l’IA ne renvoie que des critères structurés, "
     "que le serveur valide. L’itinéraire et le prix sont calculés par une fonction déterministe, sur le catalogue réel. "
     "Pour la recherche par photo, l’image est réduite, privée de ses métadonnées et jamais conservée. Aucune donnée personnelle n’est envoyée au fournisseur."),
    ("demo", 40, "Du catalogue à l’administration : le site fonctionne de bout en bout",
     ["Fiche circuit, espace client, tableau de bord."],
     "Voici quelques captures. La fiche d’un circuit avec la carte et le module de réservation. L’espace du client avec ses réservations. "
     "Et le tableau de bord de l’administration. Les captures du client et de l’administration viennent d’un environnement local avec des données de test, "
     "je le précise dans le rapport."),
    ("qualite", 45, "186 tests unitaires et 34 parcours automatisés encadrent chaque modification",
     ["Accueil mobile : score 47 à 67, LCP de 6,1 s à 3,8 s.", "Objectif de 80 atteint sur une page sur quatre."],
     "La qualité repose sur des tests : cent quatre-vingt-six tests unitaires, qui s’exécutent en quatre secondes, et trente-quatre parcours Playwright sur le build de production, "
     "avec une intégration continue sur GitHub. Pour la performance, le score Lighthouse mobile de l’accueil est passé de 47 à 67, et le LCP de 6,1 à 3,8 secondes. "
     "L’objectif de 80 n’est atteint que sur la page de contact. Je le présente comme une limite."),
    ("limites", 55, "Les limites sont assumées : paiement d’essai, agence en cours d’immatriculation",
     ["Konnect n’a été éprouvé que sur un simulateur local.", "Les deux dernières exécutions de la CI échouent : point ouvert."],
     "Voici les difficultés et les limites. Le paiement Konnect n’a été testé que contre un simulateur : sans clés, le site propose une demande de devis, "
     "et la réservation se rouvre dès que les clés sont ajoutées. L’agence est en cours d’immatriculation : les identifiants légaux ne sont pas inventés. "
     "Les deux dernières exécutions de l’intégration continue échouent aux tests de bout en bout, probablement à cause du jeton Turnstile. "
     "Enfin, l’administration n’existe qu’en français, et Auth.js 5 est en version bêta, épinglée."),
    ("perspectives", 30, "Prochaines étapes : le vrai paiement, un domaine tunisien, WeChat",
     ["Obtenir les clés Konnect et vérifier le paiement réel.", "Domaine en .tn, mini-programme WeChat, administration trilingue."],
     "Les prochaines étapes sont claires. Obtenir les clés Konnect et vérifier le comportement réel du paiement. Réserver un domaine en point t n. "
     "Proposer un mini-programme WeChat. Traduire l’administration. Et corriger l’échec de l’intégration continue."),
    ("merci", 10, "Merci de votre attention",
     ["agence-de-voyage-tunisie-chine.vercel.app"],
     "Je vous remercie de votre attention, et je suis prête à répondre à vos questions."),
]

EXTRA = {
    "titre": " L’historique du dépôt compte trente-sept versions, entre le 24 novembre et le 6 décembre 2026.",
    "contexte": " Les sources divergent sur les conditions exactes de l’exemption. J’ai donc repris la formulation prudente de la page d’aide du site : passeport ordinaire, séjour touristique de quatre-vingt-dix jours au plus.",
    "concept": " Chaque circuit et chaque expérience porte une région, et le filtre du catalogue range le grand circuit sous chacune des trois. Les photos du Nord et du Sahel viennent de Wikimedia Commons, avec leurs crédits.",
    "cible": " Aucun faux avis n’est affiché : une section « Nos engagements » remplace les témoignages, puisque l’agence n’a pas encore accompagné de voyageurs.",
    "cas": " Ces cas sont détaillés dans le rapport, avec des descriptions textuelles. Quand les clés de paiement manquent, le cas « Réserver » devient « Demander un devis ». Avant tout envoi de formulaire, le visiteur résout une vérification anti-robot.",
    "archi": " Le déploiement suit la chaîne GitHub vers Vercel : chaque envoi sur la branche principale lance les tests, puis la mise en ligne. Les courriels partent par Gmail, et Turnstile protège les formulaires.",
    "donnees": " Supprimer un utilisateur supprime en cascade ses réservations, mais supprimer un circuit déjà réservé est refusé. Six migrations versionnées construisent le schéma, et la commande de poussée directe n’est jamais utilisée.",
    "paiement": " Le lien de paiement est valable trente minutes. L’annulation en ligne reste possible plus de trente jours avant le départ.",
    "securite": " Le middleware revérifie le rôle administrateur sur chaque page, et un jeton signé de courte durée lève l’état « second facteur en attente ». La session administrateur dure quatre heures.",
    "ia": " Le visiteur est limité à dix compositions et dix recherches par photo et par heure. Sa phrase est placée entre des balises et déclarée comme donnée, pour limiter l’injection d’instructions.",
    "demo": " Le rapport montre aussi les trois courriels clés : la notification à l’agence avec tous les champs, la confirmation au client dans sa langue, et le code de connexion de l’administrateur.",
    "qualite": " Un test parcourt quatorze pages publiques dans les trois langues, pour vérifier qu’aucune mention de démonstration n’apparaît. Le décalage de mise en page est de zéro partout.",
    "limites": " Les captures d’administration viennent de données de test, et les mesures de performance ont été faites en local : elles varient d’environ dix points d’un passage à l’autre.",
    "perspectives": " Quand des voyageurs auront effectué un circuit, des avis vérifiés pourront être ajoutés. La performance mobile reste aussi à améliorer, en simplifiant la porte d’entrée et l’hydratation.",
    "merci": " Je reste disponible pour la démonstration du site en ligne.",
}
SLIDES = [(k, d, t, l, sp + EXTRA.get(k, "")) for (k, d, t, l, sp) in SLIDES]

def _durations():
    w = [len(sp.split()) for *_, sp in SLIDES]
    d = [max(5, round(x / sum(w) * 600 / 5) * 5) for x in w]
    i = 0
    while sum(d) != 600:
        j = max(range(len(d)), key=lambda k: w[k] / d[k]) if sum(d) < 600 else min(range(len(d)), key=lambda k: w[k] / d[k])
        d[j] += 5 if sum(d) < 600 else -5
    return d
SLIDES = [(k, dd, t, l, sp) for (k, _, t, l, sp), dd in zip(SLIDES, _durations())]

QA = [
    ("Pourquoi ne pas avoir utilisé WordPress ou une plateforme toute faite ?",
     "Le projet exige des règles propres : prix recalculé, trois langues, paiement en dinars, double authentification. Une plateforme aurait demandé des extensions difficiles à maîtriser. En contrepartie, tout le code est à maintenir."),
    ("Pourquoi Next.js et un monolithe ?",
     "Next.js donne les pages statiques, les actions serveur et le routage par langue dans un seul projet. Un monolithe convient à une seule personne. Séparer en services multiplierait les déploiements sans bénéfice à cette échelle."),
    ("Pourquoi des pages statiques ?",
     "Elles sont plus rapides et moins chères : le temps de réponse est passé de 70 à 165 ms à 10 à 30 ms. Le compromis est qu’un changement n’apparaît qu’après régénération, déclenchée à chaque enregistrement de l’administrateur."),
    ("Comment est protégé le paiement ?",
     "Le prix est recalculé côté serveur. Le webhook de Konnect n’est pas signé : il ne sert que de signal, et le statut est redemandé à Konnect. Montant, devise et référence sont comparés. La confirmation est unique."),
    ("Que se passe-t-il si Konnect appelle deux fois le webhook ?",
     "La confirmation est une mise à jour conditionnelle de PENDING vers CONFIRMED. Un seul appel gagne, et seul celui-là envoie les courriels."),
    ("Pourquoi un code par courriel plutôt qu’une application d’authentification ?",
     "C’est plus simple pour une administratrice seule, sans application à installer. Une méthode TOTP existe dans le code, avec dix codes de secours, et peut être activée par une variable. Le courriel est moins fort qu’un TOTP : c’est un compromis assumé."),
    ("Comment sont stockés les mots de passe ?",
     "Hachés avec bcrypt. Aucun mot de passe n’est stocké en clair ni journalisé. Les liens de confirmation et de réinitialisation sont des jetons signés, sans table."),
    ("Quelles données personnelles collectez-vous, et où sont-elles ?",
     "Nom, courriel, téléphone, identifiant WeChat éventuel et réservations. La base est chez Neon, en Ohio. La loi tunisienne de 2004 soumet ce transfert à autorisation de l’INPDP : je le signale, sans inventer de numéro d’autorisation."),
    ("Comment l’adresse IP est-elle traitée ?",
     "Elle n’est jamais stockée en clair. Les limites d’envoi utilisent un hachage HMAC de l’adresse."),
    ("Que fait l’IA, et que ne fait-elle pas ?",
     "Elle comprend une phrase ou une photo et renvoie des critères structurés. Elle n’invente ni lieu ni prix : l’itinéraire vient du catalogue réel, calculé par une fonction déterministe. Toute sortie est validée."),
    ("Que se passe-t-il si l’IA est indisponible ou sans clé ?",
     "Sans clé, les fonctions d’IA sont masquées. En cas de quota ou de surcharge, le visiteur voit un message calme et le reste du site n’est pas touché."),
    ("Pourquoi le paiement n’est-il pas encore réel ?",
     "Je n’ai pas encore les clés Konnect. Le site fonctionne sans elles : la réservation est fermée et le module devient une demande de devis. L’ajout des clés rouvre tout après redéploiement."),
    ("Comment avez-vous vérifié que le site tient ?",
     "186 tests unitaires, 34 parcours Playwright sur le build de production, une CI sur GitHub, des mesures Lighthouse avant et après. La CI échoue actuellement aux tests de bout en bout : c’est un point ouvert."),
    ("Comment le site est-il déployé ?",
     "Chaque push sur master déclenche la CI et le déploiement sur Vercel. La base Neon est préparée depuis le poste : migrations, contenu, compte administrateur. Les secrets sont dans les variables de Vercel, jamais dans le dépôt."),
    ("Qu’amélioreriez-vous en premier ?",
     "D’abord corriger la CI et vérifier le paiement réel. Ensuite la performance mobile, puis l’administration en chinois et en anglais, et un nom de domaine en .tn."),
]

if __name__ == "__main__":
    tot = sum(len(s[4].split()) for s in SLIDES)
    print("mots discours:", tot, "durée:", sum(s[1] for s in SLIDES), "s")
    for s in SLIDES:
        print(s[0], s[1], len(s[4].split()), round(len(s[4].split()) / s[1] * 60), "mots/min")
        assert sum(len(l.split()) for l in s[3]) <= 25, s[0]
