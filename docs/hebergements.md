# Où dormir : adresses recommandées

Source des fiches `Lodging` (`prisma/seed-data/lodgings.ts`), affichées sur chaque circuit sous « Où dormir : nos adresses recommandées ».

Règles :
- Uniquement des maisons d'hôtes ou petits hôtels de charme réels, vérifiés en ligne (site officiel ou page d'un média / guide reconnu), une source par adresse.
- Aucun prix, aucune note, aucun avis. Les descriptions de 1 à 2 phrases ne reprennent que ce que la source dit.
- Le site écrit « nos adresses recommandées », jamais « partenaires » : aucun accord commercial n'est affirmé.
- Photos : jamais celles des établissements ; seules les photos Wikimedia Commons du lieu illustrent les circuits.
- Une région sans adresse vérifiée reste sans adresse (aucune adresse inventée pour boucher un trou).

| Adresse | Ville | Type | Coordonnées | Site officiel | Source de vérification |
| --- | --- | --- | --- | --- | --- |
| Dar Ben Gacem | Tunis (médina) | hôtel de charme | 36.80045, 10.16796 | https://www.darbengacem.com | https://www.darbengacem.com |
| Dar Marsa Cubes | La Marsa | maison d'hôtes | 36.8882, 10.3271 | https://dar-marsa-cubes.com | https://dar-marsa-cubes.com |
| Dar Zaghouan | Zaghouan | maison d'hôtes | 36.41531, 10.12375 | (aucun) | https://businessnews.com.tn/?p=1091586 |
| Dar Hassine Allani | Kairouan | maison d'hôtes | 35.6796, 10.10242 | (aucun) | https://www.cityzeum.com/dar-hassine-allani |
| Dar Salma | Sfax | maison d'hôtes | 34.78201, 10.73025 | (aucun) | https://lepetitjournal.com/tunis/a-voir-a-faire/le-charme-des-maisons-dhotes-tunis-sfax-djerba-53686 |
| Dar Zargouni | Nefta | maison d'hôtes | 33.87947, 7.88251 | (aucun) | https://businessnews.com.tn/?p=1091586 |
| Dar Souleiman | Douz | maison d'hôtes | 33.45203, 9.04306 | (aucun) | https://www.lonelyplanet.com/tunisia/southern-tunisia/douz/hotels/dar-souleiman/a/poi-sle/1343303/355688 |
| Dar Dhiafa | Erriadh, Djerba | hôtel de charme | 33.82163, 10.85479 | https://dardhiafa.tn | https://dardhiafa.tn |

Coordonnées : OpenStreetMap / Nominatim (© contributeurs OpenStreetMap, ODbL), relevées au moment de la vérification.

## Réserves

- Dar Souleiman (Douz) : la source est la fiche Lonely Planet, lue dans les résultats de recherche seulement (la page n'a pas été ouverte en entier). À rouvrir avant de maintenir l'adresse.
- Dar Hi (Nefta) : écartée, c'est un hôtel et non une maison d'hôtes.
- Dar Farissa : écartée, non vérifiée.
- Aucune adresse pour le Cap Bon, Bizerte, le Nord-Ouest, la Dorsale ni le Sud-Est : aucune maison d'hôtes n'a pu y être confirmée par une source reconnue. À compléter seulement avec la même méthode (source en ligne, pas d'invention).
- Une adresse peut fermer ou changer : revérifier avant chaque saison et masquer (`published: false`) toute fiche douteuse.

## Ajouter une adresse

1. Trouver le site officiel ou une page reconnue, relever les coordonnées (OpenStreetMap).
2. Ajouter l'entrée dans `prisma/seed-data/lodgings.ts` (3 langues, aucun prix ni avis), la relier aux jours d'un circuit (`lodging: "<slug>"` dans le programme).
3. Ajouter la ligne ci-dessus, puis `npm run db:seed:prod -- --refresh=<slug-du-circuit>` pour mettre à jour un circuit existant.
