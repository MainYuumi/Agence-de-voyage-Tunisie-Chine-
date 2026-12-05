// Jasmin Secret · defence deck (16:9, French). Run: NODE_PATH=../deck/node_modules node build.cjs <out.pptx>
const pptxgen = require("pptxgenjs");
const path = require("path");
const { applyTheme } = require("C:/Users/USER/.claude/skills/synced/aba197ba-ca44-466f-9a80-1b0e27e8acb3_8cb8501a-ab14-494e-a86b-3ca778564b1b/pptx/scripts/apply_theme.js");

const OUT = process.argv[2] || path.join(__dirname, "Soutenance_Jasmin_Secret.pptx");
const IMG = (f) => path.join(__dirname, "img", f);
const DIA = (f) => path.join(__dirname, "diagrams", f);

// Site palette and fonts.
const THEME = {
  name: "Jasmin Secret",
  headFontFace: "Instrument Serif",
  bodyFontFace: "Manrope",
  colors: {
    dk1: "0B3D6E", // deep blue: text
    lt1: "FFFFFF",
    dk2: "0B3D6E",
    lt2: "FBF1E6", // cream background
    accent1: "0F5BA7", // Sidi Bou Saïd blue
    accent2: "6FB3E8",
    accent3: "F2B33D",
    accent4: "4A5B70", // muted text
    accent5: "E2D3BE", // rules
    accent6: "2E5A3A",
    hlink: "0F5BA7",
    folHlink: "0B3D6E",
  },
};

const pres = new pptxgen();
pres.layout = "LAYOUT_WIDE"; // 13.333 x 7.5 in
pres.theme = { headFontFace: THEME.headFontFace, bodyFontFace: THEME.bodyFontFace };
pres.title = "Jasmin Secret · 茉莉秘境 — soutenance";
pres.author = "Yasmine Dhaou";
pres.subject = "Projet : agence de voyage haut de gamme pour la clientèle chinoise";
const C = pres.SchemeColor;

const M = 0.8; // left margin, constant grid
const CW = 11.73; // content width
const SERIF = "+mj-lt";
const CJK = "Microsoft YaHei";

// ---------------------------------------------------------------- layouts
pres.defineSlideMaster({
  title: "PHOTO",
  background: { color: THEME.colors.dk1 },
  objects: [],
});
pres.defineSlideMaster({
  title: "CREME",
  background: { color: THEME.colors.lt2 },
  objects: [
    {
      placeholder: {
        options: { name: "title", type: "title", x: M, y: 0.55, w: CW, h: 1.35, fontSize: 38, color: C.text1, valign: "top", align: "left", margin: 0, lineSpacingMultiple: 0.95 },
        text: "",
      },
    },
  ],
});
pres.defineSlideMaster({
  title: "DIAGRAMME",
  background: { color: THEME.colors.lt2 },
  objects: [
    {
      placeholder: {
        options: { name: "title", type: "title", x: M, y: 0.38, w: CW, h: 0.8, fontSize: 34, color: C.text1, valign: "top", align: "left", margin: 0 },
        text: "",
      },
    },
  ],
});

let section = "";
function slide(master, sec, title) {
  if (sec !== section) {
    pres.addSection({ title: sec });
    section = sec;
  }
  const s = pres.addSlide({ masterName: master, sectionTitle: sec });
  if (title) s.addText(title, { placeholder: "title" });
  return s;
}
const text = (s, t, o) => s.addText(t, { isTextBox: true, margin: 0, color: C.text1, fontSize: 20, valign: "top", ...o });
const rule = (s, x, y, w, name) => s.addShape(pres.shapes.LINE, { x, y, w, h: 0, line: { color: THEME.colors.accent5, width: 1 }, objectName: name });
const frame = (s, x, y, w, h, name) => s.addShape(pres.shapes.RECTANGLE, { x, y, w, h, fill: { type: "none" }, line: { color: THEME.colors.accent5, width: 1 }, objectName: name });

// ---------------------------------------------------------------- 1. Title
{
  const s = slide("PHOTO", "Ouverture");
  s.addImage({ path: IMG("sidi-bou-said.jpg"), x: 0, y: 0, w: 13.333, h: 7.5, sizing: { type: "cover", w: 13.333, h: 7.5 }, altText: "Sidi Bou Saïd, maisons blanches et bleues face à la mer", objectName: "Photo Sidi Bou Saïd" });
  s.addShape(pres.shapes.RECTANGLE, { x: 0, y: 0, w: 13.333, h: 7.5, fill: { color: THEME.colors.dk1, transparency: 38 }, line: { type: "none" }, objectName: "Voile" });
  text(s, "Jasmin Secret", { x: M, y: 1.75, w: 10, h: 1.5, fontFace: SERIF, fontSize: 88, color: C.background1, objectName: "Nom" });
  text(s, "茉莉秘境", { x: M, y: 3.3, w: 10, h: 0.9, fontFace: CJK, fontSize: 40, color: C.background1, objectName: "Nom chinois" });
  text(s, "Voyages privés en Tunisie pour la clientèle chinoise", { x: M, y: 4.35, w: 10, h: 0.6, fontSize: 24, color: C.background1, objectName: "Sous-titre" });
  text(s, "Yasmine Dhaou · 2ème ISI 3 · Novembre 2026", { x: M, y: 6.05, w: 10, h: 0.45, fontSize: 20, color: C.background1, objectName: "Auteure" });
  text(s, "Encadrant : à compléter", { x: M, y: 6.55, w: 10, h: 0.45, fontSize: 20, color: C.background1, objectName: "Encadrant" });
  s.addNotes(
    "Bonjour. Je vais vous présenter Jasmin Secret, 茉莉秘境 en chinois, une agence de voyage haut de gamme en ligne pensée pour la clientèle chinoise. " +
      "Le site est complet : catalogue, réservation, paiement simulé, espace client et back-office. " +
      "Je commence par le constat qui a motivé le projet, puis la conception, la réalisation et le bilan. " +
      "Photo : Sidi Bou Saïd, Christian Gabi / Unsplash."
  );
}

// ---------------------------------------------------------------- 2. Constat
{
  const s = slide("CREME", "Contexte", "Les Chinois arrivent, aucune offre haut de gamme ne leur parle");
  text(s, "×3", { x: M, y: 2.0, w: 4.6, h: 3.6, fontFace: SERIF, fontSize: 230, color: C.accent1, valign: "middle", objectName: "Chiffre clé" });
  text(s, "7 863 visiteurs en 2023", { x: 5.9, y: 2.75, w: 6.6, h: 0.6, fontSize: 28, objectName: "Visiteurs 2023" });
  text(s, "24 000 en 2024", { x: 5.9, y: 3.5, w: 6.6, h: 0.6, fontSize: 28, objectName: "Visiteurs 2024" });
  rule(s, 5.9, 4.4, 6.6, "Filet constat");
  text(s, "Sans visa depuis 2017", { x: 5.9, y: 4.65, w: 6.6, h: 0.6, fontSize: 28, color: C.accent1, objectName: "Visa" });
  text(s, "Source : ONTT, 2025", { x: 5.9, y: 6.5, w: 6.6, h: 0.45, fontSize: 20, color: C.accent4, objectName: "Source" });
  s.addNotes(
    "Depuis février 2017, les touristes chinois entrent en Tunisie sans visa, pour un séjour de 90 jours maximum. " +
      "Selon l'ONTT et le ministère du Tourisme, ils étaient 7 863 en 2023 et environ 24 000 en 2024, soit trois fois plus en un an ; l'objectif officiel est de 30 000 par an. " +
      "Pourtant l'offre en ligne reste pensée pour l'Europe : sites en français ou en anglais, paiement par carte, pas de guide mandarinophone. " +
      "Jasmin Secret répond à ce manque, sur le segment du voyage privé haut de gamme. " +
      "Sources : Kapitalis, 16 février 2017 ; Tunisie Numérique / Xinhua, février 2025 ; People's Daily, 12 février 2025."
  );
}

// ---------------------------------------------------------------- 3. Concept
{
  const s = slide("CREME", "Contexte", "Trois Tunisie, à quelques heures de route l'une de l'autre");
  const mapH = 5.0, mapW = (mapH * 1410) / 2280;
  s.addImage({ path: IMG("map.png"), x: M, y: 2.05, w: mapW, h: mapH, altText: "Carte de la Tunisie : Nord, Sahel et Sud", objectName: "Carte" });
  const photos = [
    ["ain-draham.jpg", "Neige à Aïn Draham", "Escalier sous la neige dans la forêt d'Aïn Draham"],
    ["mahdia.jpg", "Plage de Mahdia", "Barques devant les maisons blanches de Mahdia"],
    ["douz.jpg", "Sahara à Douz", "Silhouette sur une dune du Sahara près de Douz"],
  ];
  const x0 = 4.45, gap = 0.28, pw = (M + CW - x0 - 2 * gap) / 3, ph = 4.35;
  photos.forEach(([f, label, alt], i) => {
    const x = x0 + i * (pw + gap);
    s.addImage({ path: IMG(f), x, y: 2.05, w: pw, h: ph, sizing: { type: "cover", w: pw, h: ph }, altText: alt, objectName: label });
    text(s, label, { x, y: 6.55, w: pw, h: 0.45, fontSize: 20, objectName: "Légende " + (i + 1) });
  });
  s.addNotes(
    "Le concept du site : la Tunisie offre trois voyages en un seul pays. " +
      "Le Nord, avec les forêts de Kroumirie où il neige certains hivers à Aïn Draham, Tabarka et les cités romaines comme Dougga. " +
      "Le Sahel, avec Monastir, Sousse, Mahdia et l'amphithéâtre d'El Jem. Et le Sud : le Sahara à Douz, les oasis de Tozeur, les ksour et Djerba. " +
      "Chaque circuit reste dans une région ou les traverse toutes, et la carte de l'accueil met en avant la région survolée. " +
      "Photos : BEN M'BAREK Mejdi (CC BY-SA 4.0), Diego Delso (CC BY-SA 4.0), Wikimedia Commons ; Waldemar Brandt / Unsplash."
  );
}

// ---------------------------------------------------------------- 4. Chinese clientele
{
  const s = slide("CREME", "Contexte", "Un voyageur chinois réserve dans sa langue et paie avec WeChat");
  const w = 7.55, h = (w * 900) / 1420;
  s.addImage({ path: IMG("zh-paiement.png"), x: M, y: 2.15, w, h, altText: "Page de paiement du site en chinois, avec WeChat Pay sélectionné", objectName: "Capture paiement chinois" });
  frame(s, M, 2.15, w, h, "Cadre capture");
  const items = ["中文 par défaut", "Guide mandarinophone", "WeChat Pay, Alipay, UnionPay", "Prix en 8 : 5 880 €"];
  items.forEach((t, i) => {
    const y = 2.25 + i * 1.12;
    text(s, t, { x: 8.95, y, w: 3.6, h: 0.75, fontSize: 22, valign: "middle", objectName: "Atout " + (i + 1) });
    if (i < items.length - 1) rule(s, 8.95, y + 0.94, 3.55, "Filet " + (i + 1));
  });
  s.addNotes(
    "Tout le parcours a été pensé pour un voyageur chinois. Le chinois est la langue par défaut, sans préfixe d'URL ; le français et l'anglais sont disponibles. " +
      "On peut ajouter un guide mandarinophone et la cuisine chinoise en option, et le paiement propose WeChat Pay, Alipay et UnionPay, en plus de la carte. " +
      "Les prix sont affichés en euros avec la conversion en yuans, et ils évitent le chiffre 4 au profit du 8, porte-bonheur en Chine. " +
      "La capture montre la page de paiement réelle du site, en chinois."
  );
}

// ---------------------------------------------------------------- 5. Actors
{
  const s = slide("CREME", "Conception", "Un même site, trois acteurs aux droits croissants");
  const rows = [
    ["Visiteur", "Découvre et demande un sur-mesure"],
    ["Client", "Réserve, paie et annule"],
    ["Administrateur", "Publie et pilote l'activité"],
  ];
  rows.forEach(([who, what], i) => {
    const y = 2.3 + i * 1.5;
    rule(s, M, y, CW, "Filet acteur " + (i + 1));
    text(s, who, { x: M, y: y + 0.22, w: 4.8, h: 1.0, fontFace: SERIF, fontSize: 48, valign: "middle", objectName: "Acteur " + (i + 1) });
    text(s, what, { x: 5.9, y: y + 0.22, w: 6.6, h: 1.0, fontSize: 26, color: C.accent4, valign: "middle", objectName: "Rôle " + (i + 1) });
  });
  rule(s, M, 2.3 + 3 * 1.5, CW, "Filet fin");
  s.addNotes(
    "Trois acteurs utilisent le système, avec des droits qui s'ajoutent. " +
      "Le visiteur, sans compte, parcourt les circuits, change de langue et envoie une demande de voyage sur-mesure. " +
      "Le client est un visiteur connecté : il réserve, paie, consulte ses réservations et peut annuler jusqu'à 31 jours avant le départ. " +
      "L'administrateur gère les circuits et les contenus, suit les réservations et répond aux demandes, depuis un back-office en français."
  );
}

// ---------------------------------------------------------------- 6-9. Diagrams
function diagramSlide(sec, title, file, wUnits, hUnits, maxH, alt, notes) {
  const s = slide("DIAGRAMME", sec, title);
  let h = maxH, w = (h * wUnits) / hUnits;
  if (w > CW) {
    w = CW;
    h = (w * hUnits) / wUnits;
  }
  s.addImage({ path: DIA(file), x: M, y: 1.38, w, h, altText: alt, objectName: "Diagramme" });
  s.addNotes(notes);
  return { w, h };
}
const dims = {};
dims.uc = diagramSlide(
  "Conception",
  "Sept cas d'utilisation couvrent tout le parcours",
  "uml-cas-utilisation.png",
  1200,
  640,
  5.98,
  "Diagramme de cas d'utilisation : visiteur, client et administrateur",
  "Le diagramme de cas d'utilisation résume ce que fait chaque acteur. " +
    "Le client hérite des cas du visiteur : c'est la flèche de généralisation. " +
    "Les cas centraux sont réserver un circuit et payer, avec WeChat, Alipay, UnionPay ou carte. " +
    "Côté administrateur, deux cas : gérer les circuits et contenus, et suivre les réservations avec le tableau de bord."
);
dims.cls = diagramSlide(
  "Conception",
  "Une réservation relie un client, un circuit, un paiement",
  "uml-classes.png",
  1200,
  600,
  5.75,
  "Diagramme de classes simplifié : User, Booking, Tour, BookingOption, Payment, TourDay",
  "Voici le diagramme de classes, réduit aux entités principales ; le modèle complet en compte 13. " +
    "Au centre, Booking : un client a plusieurs réservations, chaque réservation porte sur un circuit. " +
    "Une réservation compose ses options, comme le guide mandarinophone, et a au plus un paiement. " +
    "Un circuit se compose de ses journées, avec leurs coordonnées pour la carte. " +
    "Les champs comme status ou region sont des chaînes validées par zod, car SQLite n'a pas d'énumérations."
);
dims.seq = diagramSlide(
  "Conception",
  "Le serveur vérifie tout avant de confirmer un paiement",
  "uml-sequence.png",
  1250,
  720,
  5.98,
  "Diagramme de séquence : réservation puis paiement",
  "Ce diagramme de séquence suit une réservation. " +
    "Le navigateur appelle la Server Action createBooking ; le serveur vérifie la session, valide les données avec zod et recalcule le prix lui-même, puis enregistre la réservation en attente. " +
    "Au paiement, confirmPayment revérifie que la réservation appartient bien au client et que le montant correspond, avant de passer en CONFIRMED. " +
    "Enfin, un email de confirmation part, et le client arrive sur la page de confirmation."
);
dims.arch = diagramSlide(
  "Conception",
  "Un seul projet Next.js, du navigateur à la base",
  "architecture.png",
  1200,
  620,
  5.8,
  "Architecture : navigateur, Next.js 15, Prisma, SQLite, Nodemailer",
  "L'architecture tient dans un seul projet Next.js 15 avec l'App Router. " +
    "Les pages sont rendues côté serveur et traduites avec next-intl en trois langues. " +
    "Les écritures passent par des Server Actions, validées par zod ; le middleware Auth.js protège les espaces client et administrateur. " +
    "Prisma donne un accès typé à une base SQLite de 13 modèles, et Nodemailer envoie les emails. " +
    "Ce choix évite une API séparée et garde le code dans un seul langage, TypeScript."
);

// ---------------------------------------------------------------- 10. Demo
{
  const s = slide("CREME", "Réalisation", "Un client réserve en 4 étapes, sans quitter sa langue");
  const steps = [
    ["flow-1.png", "Circuit"],
    ["flow-2.png", "Récapitulatif"],
    ["flow-3.png", "Paiement"],
    ["flow-4.png", "Confirmation"],
  ];
  const gap = 0.22, w = (CW - 3 * gap) / 4, h = (w * 1080) / 1420;
  steps.forEach(([f, label], i) => {
    const x = M + i * (w + gap);
    text(s, String(i + 1), { x, y: 2.15, w: 0.6, h: 0.8, fontFace: SERIF, fontSize: 48, color: C.accent1, objectName: "Étape " + (i + 1) });
    s.addImage({ path: IMG(f), x, y: 3.1, w, h, altText: "Étape " + (i + 1) + " : " + label, objectName: "Capture " + label });
    frame(s, x, 3.1, w, h, "Cadre " + label);
    text(s, label, { x, y: 3.1 + h + 0.2, w, h: 0.45, fontSize: 20, objectName: "Libellé " + label });
  });
  s.addNotes(
    "Voici le parcours réel, en quatre captures du site. " +
      "Un, la fiche du circuit, avec la galerie, le programme et la réservation latérale. " +
      "Deux, le récapitulatif : dates, voyageurs, options et montant calculé par le serveur. " +
      "Trois, le paiement, ici WeChat Pay avec un QR code de démonstration. " +
      "Quatre, la confirmation avec le numéro de réservation, et l'email de confirmation envoyé en parallèle."
  );
}

// ---------------------------------------------------------------- 11. Admin
{
  const s = slide("CREME", "Réalisation", "L'agence pilote toute son activité depuis un seul écran");
  const w = 9.35, h = (w * 1080) / 1920;
  s.addImage({ path: IMG("admin.png"), x: M, y: 2.05, w, h, altText: "Tableau de bord du back-office : chiffre d'affaires, réservations, graphiques", objectName: "Capture back-office" });
  frame(s, M, 2.05, w, h, "Cadre back-office");
  text(s, "Données de démonstration", { x: 10.45, y: 2.05, w: 2.1, h: 1.0, fontSize: 20, color: C.accent4, objectName: "Mention démo" });
  s.addNotes(
    "Le back-office, réservé au rôle administrateur, est en français pour l'équipe de l'agence. " +
      "Le tableau de bord montre le chiffre d'affaires confirmé, le nombre de réservations, le taux de conversion et le panier moyen, avec des graphiques Recharts. " +
      "L'administratrice gère aussi les circuits, les expériences, le journal, les demandes sur-mesure et les rôles des utilisateurs. " +
      "Les chiffres affichés viennent des données de démonstration du seed."
  );
}

// ---------------------------------------------------------------- 12. Security
{
  const s = slide("CREME", "Réalisation", "Le serveur ne fait jamais confiance au navigateur");
  const items = ["Prix recalculé côté serveur", "Rôle revérifié à chaque action", "Chaque entrée validée par zod"];
  items.forEach((t, i) => {
    const y = 2.4 + i * 1.45;
    rule(s, M, y, CW, "Filet sécurité " + (i + 1));
    text(s, String(i + 1), { x: M, y: y + 0.25, w: 0.8, h: 0.9, fontFace: SERIF, fontSize: 40, color: C.accent1, valign: "middle", objectName: "Numéro " + (i + 1) });
    text(s, t, { x: 1.9, y: y + 0.25, w: 10.5, h: 0.9, fontFace: SERIF, fontSize: 40, valign: "middle", objectName: "Règle " + (i + 1) });
  });
  rule(s, M, 2.4 + 3 * 1.45, CW, "Filet fin");
  s.addNotes(
    "Trois règles garantissent la fiabilité. " +
      "Un : le navigateur n'envoie jamais de prix ; le serveur recalcule le montant à partir du circuit et des options, la même fonction sert à l'affichage et à l'enregistrement. " +
      "Deux : les routes d'administration sont protégées par le middleware, et chaque action relit le rôle en base, pour qu'un compte rétrogradé perde ses droits immédiatement. " +
      "Trois : toutes les entrées, formulaires et paramètres d'URL, sont validées par des schémas zod, côté client et côté serveur."
  );
}

// ---------------------------------------------------------------- 13. Tests
{
  const s = slide("CREME", "Réalisation", "Testé dans 3 langues, du mobile au grand écran");
  const figs = [
    ["42", "scénarios"],
    ["160", "chargements de pages"],
    ["3", "langues"],
    ["375–1920", "pixels de large"],
  ];
  const widths = [2.2, 2.6, 2.0, 4.3];
  let x = M;
  figs.forEach(([n, label], i) => {
    text(s, n, { x, y: 2.6, w: widths[i], h: 1.6, fontFace: SERIF, fontSize: 88, color: i === 0 ? C.accent1 : C.text1, valign: "bottom", objectName: "Chiffre " + (i + 1) });
    text(s, label, { x, y: 4.35, w: widths[i] - 0.2, h: 0.9, fontSize: 20, color: C.accent4, objectName: "Libellé chiffre " + (i + 1) });
    x += widths[i] + 0.2;
  });
  s.addNotes(
    "Les tests ont été faits sur le site réel. " +
      "42 scénarios couvrent les parcours visiteur, client et administrateur : réservation, paiement, annulation, droits d'accès. " +
      "160 chargements de pages ont servi à vérifier les codes de réponse, dont les vraies 404, et l'absence d'erreurs dans la console. " +
      "Tout a été vérifié dans les trois langues et à quatre largeurs d'écran, de 375 à 1920 pixels, avec le clavier et en mouvement réduit."
  );
}

// ---------------------------------------------------------------- 14. Difficulties
{
  const s = slide("CREME", "Bilan", "Trois obstacles levés, chiffres à l'appui");
  const rows = [
    ["Fin d'intro : 200 ms bloquées", "0 ms"],
    ["Vraies 404 renvoyées en 200", "404 correctes"],
    ["Police chinoise : 1,7 Mo", "Polices système"],
  ];
  rows.forEach(([pb, sol], i) => {
    const y = 2.4 + i * 1.45;
    rule(s, M, y, CW, "Filet difficulté " + (i + 1));
    text(s, pb, { x: M, y: y + 0.25, w: 7.3, h: 0.9, fontFace: SERIF, fontSize: 36, valign: "middle", objectName: "Problème " + (i + 1) });
    text(s, "→", { x: 8.3, y: y + 0.25, w: 0.7, h: 0.9, fontSize: 32, color: C.accent1, valign: "middle", objectName: "Flèche " + (i + 1) });
    text(s, sol, { x: 9.1, y: y + 0.25, w: 3.4, h: 0.9, fontSize: 26, bold: true, color: C.accent1, valign: "middle", objectName: "Solution " + (i + 1) });
  });
  rule(s, M, 2.4 + 3 * 1.45, CW, "Filet fin");
  s.addNotes(
    "Trois difficultés concrètes, mesurées avant et après. " +
      "Un : à la fin de l'animation de la porte, retirer l'attribut inert restylait toute la page, une tâche longue de 50 à 200 millisecondes ; je l'ai remplacé par un dialogue modal avec piège de focus, et il n'y a plus de tâche longue. " +
      "Deux : un fichier loading.tsx activait le streaming, et les pages introuvables renvoyaient un code 200 au lieu de 404 ; je l'ai supprimé et remplacé par une barre de progression. " +
      "Trois : une police web chinoise coûtait 1,7 mégaoctet par page ; le texte courant utilise maintenant les polices système, seuls les titres chargent Noto Serif SC."
  );
}

// ---------------------------------------------------------------- 15. Next steps
{
  const s = slide("CREME", "Bilan", "Trois chantiers pour passer du prototype à la production");
  const items = ["Vrai paiement WeChat Pay et Alipay", "PostgreSQL et sauvegardes", "Mini-programme WeChat"];
  items.forEach((t, i) => {
    const y = 2.4 + i * 1.45;
    rule(s, M, y, CW, "Filet perspective " + (i + 1));
    text(s, String(i + 1), { x: M, y: y + 0.25, w: 0.8, h: 0.9, fontFace: SERIF, fontSize: 40, color: C.accent1, valign: "middle", objectName: "Numéro " + (i + 1) });
    text(s, t, { x: 1.9, y: y + 0.25, w: 10.5, h: 0.9, fontFace: SERIF, fontSize: 40, valign: "middle", objectName: "Chantier " + (i + 1) });
  });
  rule(s, M, 2.4 + 3 * 1.45, CW, "Filet fin");
  s.addNotes(
    "Pour une mise en production, trois chantiers. " +
      "Un : brancher un vrai prestataire de paiement, avec WeChat Pay et Alipay, et un webhook qui confirme le paiement côté serveur. " +
      "Deux : passer de SQLite à PostgreSQL, avec des migrations versionnées et des sauvegardes automatiques ; avec Prisma, c'est surtout un changement de configuration. " +
      "Trois : un mini-programme WeChat, car c'est là que la clientèle chinoise réserve réellement ses voyages. " +
      "Il faudra aussi héberger les images sur un CDN accessible depuis la Chine."
  );
}

// ---------------------------------------------------------------- 16. Thanks
{
  const s = slide("PHOTO", "Bilan");
  s.addImage({ path: IMG("chott.jpg"), x: 0, y: 0, w: 13.333, h: 7.5, sizing: { type: "cover", w: 13.333, h: 7.5 }, altText: "Deux silhouettes sur le chott el-Jérid", objectName: "Photo chott el-Jérid" });
  s.addShape(pres.shapes.RECTANGLE, { x: 0, y: 0, w: 13.333, h: 7.5, fill: { color: THEME.colors.dk1, transparency: 45 }, line: { type: "none" }, objectName: "Voile" });
  s.addText(
    [
      { text: "Merci · ", options: { fontFace: SERIF } },
      { text: "谢谢", options: { fontFace: CJK } },
    ],
    { isTextBox: true, x: M, y: 0.9, w: 11, h: 1.6, fontSize: 80, color: C.background1, margin: 0, valign: "bottom", objectName: "Merci" }
  );
  text(s, "Des questions ?", { x: M, y: 2.75, w: 11, h: 0.8, fontSize: 32, color: C.background1, objectName: "Questions" });
  s.addNotes(
    "Merci de votre attention. 谢谢. " +
      "Je suis prête à répondre à vos questions, et je peux faire une démonstration en direct du site si vous le souhaitez. " +
      "Photo : chott el-Jérid, Nace Škoda / Unsplash."
  );
}

(async () => {
  await pres.writeFile({ fileName: OUT });
  await applyTheme(OUT, THEME);
  console.log("written", OUT, JSON.stringify(dims));
})();
