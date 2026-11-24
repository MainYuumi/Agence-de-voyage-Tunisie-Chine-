# Jasmin Secret · 茉莉秘境 — Agence de voyage haut de gamme

Site complet et fonctionnel pour une agence de voyage de luxe sur la Tunisie
profonde, destinée à la nouvelle clientèle chinoise.

## Stack (ne pas changer sans raison)
- Next.js 15 (App Router) + TypeScript
- Tailwind CSS 4
- Prisma + SQLite (fichier local, zéro configuration)
- Auth.js (NextAuth v5), connexion email + mot de passe (bcrypt), rôles `CLIENT` / `ADMIN`
- next-intl : langues `zh` (défaut, sans préfixe d’URL), `fr`, `en`
- react-hook-form + zod (validation front et back)
- Leaflet + react-leaflet (carte des itinéraires, tuiles OpenStreetMap)
- Recharts (graphiques du tableau de bord admin)
- Framer Motion (animations de la direction artistique Sidi Bou Saïd)
- Emails : Nodemailer avec compte de test Ethereal (lien d’aperçu affiché dans la console)

Commandes à garder fonctionnelles : `npm run dev`, `npm run build`, `npx prisma db seed`.

## Direction artistique — Sidi Bou Saïd

Idée directrice : le visiteur pousse une porte bleue cloutée et entre dans la
Tunisie. Chaque section est une nouvelle porte, une ruelle, un patio.

Thème : Sidi Bou Saïd. Murs blanchis à la chaux, portes bleues cloutées,
moucharabiehs et cages à oiseaux bleues, jasmin tunisien, céramique de Nabeul.
Thème clair, plus coloré et vivant, toujours haut de gamme.

Végétal : jasmin tunisien (`components/sbs/Jasmine.tsx`), pas de bougainvillier.
Petites fleurs blanches en étoile à 5 pétales fins, centre jaune pâle très discret,
quelques boutons fermés légèrement rosés, feuilles vert foncé, grappes fines et
légères. Les pétales ont un liseré gris-bleu très fin pour rester lisibles sur
le blanc chaux. Détail décoratif : le machmoum (bouquet de jasmin) au pied de
la fenêtre du hero.

Palette :
- blanc chaux `#FBFCFD`
- bleu Sidi Bou Saïd `#0F5BA7`
- bleu profond `#0B3D6E`
- bleu ciel `#6FB3E8`
- jaune céramique `#F2B33D` (accents rares)
- couleurs du jasmin, réservées au dessin des fleurs : blanc `#FFFFFF`, liseré `#B9C8D8`,
  cœur `#F3E6A6`, boutons rosés `#E9B7C6`, feuilles `#2E5A3A`

Expérience 3D (CSS 3D transforms + Framer Motion, Three.js seulement si nécessaire) :
- Intro : une grande porte bleue cloutée en SVG détaillé (arc, clous en motifs,
  heurtoir). Au clic ou au scroll, les deux battants s’ouvrent en 3D (perspective,
  rotateY) et révèlent l’accueil. Bouton « Passer », une seule fois par session,
  désactivée si `prefers-reduced-motion`.
- Cartes de circuits en forme de portes : au survol, la porte s’entrouvre en 3D
  et laisse voir la photo du lieu.
- Hero et sections avec parallaxe en plusieurs couches (mur, jasmin,
  ciel) qui suit la souris et le scroll.
- Séparateurs de sections en motifs de céramique SVG.
- Une cage à oiseaux de Sidi Bou Saïd en SVG animé comme élément signature
  (loader, 404, pied de page).

Images : plus grandes, en pleine largeur, zoom au survol, galerie plein écran
avec glisser et clavier, section de défilement horizontal pour les expériences.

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
- Paiement affiché : WeChat Pay, Alipay, UnionPay, carte (paiement simulé)
- Contact WeChat (QR code factice) en plus du formulaire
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

## Qualité
- Responsive : 375, 768, 1280, 1920 px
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
- Pas de `loading.tsx` à la racine de `[locale]` : le streaming transforme les vraies 404 en 200.
  Le retour visuel de navigation passe par `components/layout/NavigationProgress.tsx`.
- Polices CJK : seul Noto Serif SC (titres, poids 400) est chargé, et seulement sur les pages
  chinoises ; le texte courant chinois utilise les polices système (une webfont coûtait 1,7 Mo par page).
- Turbopack (`next dev --turbopack`) ignore le loader d’images personnalisé dans Next 15.5 : ne pas l’activer.
- `npm run build` ne lance pas `prisma generate` (verrou de la DLL Prisma sous Windows quand
  `npm run dev` tourne) ; le client est généré par `npm install` et `prisma db push`.
