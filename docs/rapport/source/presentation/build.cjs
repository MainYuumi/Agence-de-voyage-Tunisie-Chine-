const pptxgen = require("pptxgenjs");
const path = require("path");
const { applyTheme } = require("C:/Users/USER/.claude/skills/synced/aba197ba-ca44-466f-9a80-1b0e27e8acb3_8cb8501a-ab14-494e-a86b-3ca778564b1b/pptx/scripts/apply_theme.js");

const OUT = process.argv[2] || "Jasmin_Secret_Presentation.pptx";
const A = (f) => path.join(__dirname, "assets", f);

const THEME = {
  name: "Jasmin Secret",
  headFontFace: "Cambria",
  bodyFontFace: "Calibri",
  colors: {
    dk1: "0E2238", lt1: "FFFFFF", dk2: "0B3D6E", lt2: "FBF1E6",
    accent1: "0F5BA7", accent2: "F2B33D", accent3: "6FB3E8", accent4: "2E5A3A", accent5: "E9B7C6", accent6: "4B6584",
    hlink: "0F5BA7", folHlink: "0B3D6E",
  },
};
const HEX = THEME.colors;

const pres = new pptxgen();
pres.layout = "LAYOUT_WIDE"; // 13.333 x 7.5
pres.title = "Jasmin Secret · 茉莉秘境 — Soutenance";
pres.author = "Yasmine";
pres.theme = { headFontFace: THEME.headFontFace, bodyFontFace: THEME.bodyFontFace };
const C = pres.SchemeColor;
const W = 13.333;

/* ---------------- Layouts ---------------- */
pres.defineSlideMaster({
  title: "COVER_DARK",
  background: { color: HEX.dk2 },
  objects: [
    { image: { x: 0, y: 7.15, w: W, h: 0.35, path: A("tiles.png"), sizing: { type: "cover", w: W, h: 0.35 } } },
    { placeholder: { options: { name: "title", type: "title", x: 0.8, y: 2.2, w: 7.6, h: 1.3, fontFace: "Cambria", fontSize: 54, bold: true, color: C.background1, valign: "middle", align: "left", margin: 0 }, text: "" } },
    { placeholder: { options: { name: "body", type: "body", x: 0.8, y: 4.3, w: 7.4, h: 1.2, fontFace: "Calibri", fontSize: 18, color: C.background1, valign: "top", margin: 0 }, text: "" } },
  ],
});
pres.defineSlideMaster({
  title: "CONTENT_LIGHT",
  background: { color: HEX.lt2 },
  margin: [0.5, 0.6, 0.6, 0.6],
  objects: [
    { placeholder: { options: { name: "title", type: "title", x: 0.6, y: 0.4, w: 12.1, h: 0.95, fontFace: "Cambria", fontSize: 32, bold: true, color: C.text2, valign: "middle", margin: 0 }, text: "" } },
    { text: { text: "Jasmin Secret · 茉莉秘境", options: { x: 0.6, y: 7.0, w: 5, h: 0.3, fontFace: "Calibri", fontSize: 10, color: C.accent6, margin: 0 } } },
  ],
  slideNumber: { x: 12.2, y: 7.0, w: 0.5, h: 0.3, fontFace: "Calibri", fontSize: 10, color: HEX.accent6, align: "right" },
});
pres.defineSlideMaster({
  title: "CONTENT_DARK",
  background: { color: HEX.dk2 },
  objects: [
    { placeholder: { options: { name: "title", type: "title", x: 0.6, y: 0.4, w: 12.1, h: 0.95, fontFace: "Cambria", fontSize: 32, bold: true, color: C.background1, valign: "middle", margin: 0 }, text: "" } },
    { text: { text: "Jasmin Secret · 茉莉秘境", options: { x: 0.6, y: 7.0, w: 5, h: 0.3, fontFace: "Calibri", fontSize: 10, color: C.accent3, margin: 0 } } },
  ],
  slideNumber: { x: 12.2, y: 7.0, w: 0.5, h: 0.3, fontFace: "Calibri", fontSize: 10, color: HEX.accent3, align: "right" },
});

/* ---------------- Helpers ---------------- */
const shadow = () => ({ type: "outer", color: HEX.dk2, opacity: 0.13, blur: 10, offset: 3, angle: 90 });
function card(s, x, y, w, h, name, fill = C.background1) {
  s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y, w, h, rectRadius: 0.12, fill: { color: fill }, line: { type: "none" }, shadow: shadow(), objectName: name });
}
function iconCircle(s, x, y, d, icon, fill = C.accent1, name = "icon") {
  s.addShape(pres.shapes.OVAL, { x, y, w: d, h: d, fill: { color: fill }, line: { type: "none" }, objectName: name + " circle" });
  const p = d * 0.26;
  s.addImage({ path: A(`i-${icon}-w.png`), x: x + p, y: y + p, w: d - 2 * p, h: d - 2 * p, altText: "", objectName: name + " icon" });
}
function txt(s, text, o) {
  s.addText(text, { isTextBox: true, margin: 0, fontFace: "Calibri", color: C.text1, valign: "top", ...o });
}
function head(s, text, o) {
  txt(s, text, { fontFace: "Cambria", bold: true, color: C.text2, ...o });
}
let n = 0;
function slide(master, section, title, notes) {
  const s = pres.addSlide({ masterName: master, sectionTitle: section });
  if (title) s.addText(title, { placeholder: "title" });
  if (notes) s.addNotes(notes);
  n++;
  return s;
}

/* ================= 1. Cover ================= */
pres.addSection({ title: "Ouverture" });
{
  const s = slide("COVER_DARK", "Ouverture", null, "Présentation du projet Jasmin Secret, une agence de voyage haut de gamme pensée pour la clientèle chinoise, et de la plateforme web réalisée.");
  txt(s, "SOUTENANCE DE PROJET · DÉVELOPPEMENT WEB", { x: 0.8, y: 1.45, w: 7.4, h: 0.4, fontSize: 13, bold: true, color: C.accent2, charSpacing: 3 });
  s.addText("Jasmin Secret", { placeholder: "title" });
  txt(s, "茉莉秘境", { x: 0.8, y: 3.5, w: 7.4, h: 0.6, fontSize: 28, color: C.accent3, charSpacing: 6 });
  s.addText("Une plateforme de voyages privés dans le Sud tunisien, pensée d'abord pour la clientèle chinoise", { placeholder: "body" });
  txt(s, "Yasmine  ·  Novembre 2026", { x: 0.8, y: 6.15, w: 7.4, h: 0.4, fontSize: 14, color: C.accent3 });
  s.addImage({ path: A("arch-door.png"), x: 9.05, y: 0.75, w: 3.69 * 1.05, h: 6.0 * 1.05, altText: "Porte bleue cloutée de Sidi Bou Saïd, intro du site", objectName: "Door arch" });
}

/* ================= 2. Constat ================= */
pres.addSection({ title: "Contexte" });
{
  const s = slide("CONTENT_LIGHT", "Contexte", "Les voyageurs chinois arrivent, l'offre en ligne ne suit pas",
    "Depuis 2023, les passeports chinois ordinaires entrent sans visa pour 90 jours. Mais l'offre en ligne reste pensée pour l'Europe : langue, paiement et type de voyage ne correspondent pas à cette clientèle.");
  card(s, 0.6, 1.75, 4.6, 4.75, "Stat card", C.text2);
  txt(s, "90", { x: 1.0, y: 2.05, w: 3.8, h: 1.9, fontFace: "Cambria", fontSize: 120, bold: true, color: C.accent2 });
  txt(s, "jours sans visa", { x: 1.0, y: 4.0, w: 3.8, h: 0.5, fontFace: "Cambria", fontSize: 26, bold: true, color: C.background1 });
  txt(s, "pour les passeports chinois ordinaires, depuis 2023", { x: 1.0, y: 4.6, w: 3.8, h: 0.9, fontSize: 16, color: C.background1 });
  const rows = [
    ["lang", "Langue", "Des sites en français ou en anglais, rarement en chinois"],
    ["pay", "Paiement", "La carte bancaire seulement : ni WeChat Pay, ni Alipay, ni UnionPay"],
    ["globe", "Offre", "Des circuits balnéaires en groupe, peu de voyages privés vers le Sud"],
  ];
  rows.forEach(([ic, h, t], i) => {
    const y = 1.85 + i * 1.6;
    iconCircle(s, 5.9, y, 0.9, ic, C.accent1, h);
    head(s, h, { x: 7.1, y: y - 0.02, w: 5.6, h: 0.45, fontSize: 22 });
    txt(s, t, { x: 7.1, y: y + 0.48, w: 5.6, h: 0.7, fontSize: 16, color: C.text1 });
  });
}

/* ================= 3. Réponse ================= */
{
  const s = slide("CONTENT_LIGHT", "Contexte", "Une agence privée qui parle d'abord chinois",
    "Jasmin Secret répond point par point : le chinois est la langue par défaut, l'accompagnement et le paiement sont familiers, et les prix sont lisibles dans les deux devises, avec une symbolique des nombres respectée.");
  const items = [
    ["lang", "中文 par défaut", "Chinois sans préfixe d'URL, français et anglais en un clic"],
    ["guide", "Guide mandarinophone", "Guide francophone inclus ; mandarin et cuisine chinoise en option"],
    ["pay", "Paiement familier", "WeChat Pay, Alipay, UnionPay ou carte (simulés)"],
    ["yuan", "Prix en € et en ¥", "Tarifs qui évitent le 4 et privilégient le 8 : 5 880 €"],
  ];
  items.forEach(([ic, h, t], i) => {
    const x = 0.6 + i * 3.08;
    card(s, x, 1.8, 2.85, 3.9, h + " card");
    iconCircle(s, x + 0.3, 2.1, 0.95, ic, C.accent1, h);
    head(s, h, { x: x + 0.3, y: 3.3, w: 2.3, h: 0.9, fontSize: 20 });
    txt(s, t, { x: x + 0.3, y: 4.25, w: 2.3, h: 1.3, fontSize: 15 });
  });
  txt(s, "Ksour de Tataouine  ·  oasis de montagne  ·  Sahara de Douz  ·  chott el-Jérid  ·  Djerba", { x: 0.6, y: 6.05, w: 12.1, h: 0.45, fontFace: "Cambria", italic: true, fontSize: 18, color: C.accent1, align: "center" });
}

/* ================= 4. Méthode ================= */
{
  const s = slide("CONTENT_LIGHT", "Contexte", "Modéliser d'abord, puis construire page par page",
    "Quatre temps : analyse de la cible, modélisation UML qui fixe les règles avant le code, réalisation par incréments avec un commit par page, puis validation mesurée.");
  const steps = [
    ["search", "Analyse", "Besoins, cible chinoise, contraintes culturelles"],
    ["shapes", "Modélisation UML", "Cas d'utilisation, classes, séquences, états"],
    ["code", "Réalisation", "Page par page, un commit par page validée"],
    ["check", "Validation", "Tests de parcours, mesures, 3 langues, 5 largeurs"],
  ];
  s.addShape(pres.shapes.LINE, { x: 1.55, y: 2.85, w: 9.6, h: 0, line: { color: C.accent3, width: 2.5, dashType: "dash" }, objectName: "Timeline" });
  steps.forEach(([ic, h, t], i) => {
    const x = 0.95 + i * 3.2;
    iconCircle(s, x, 2.25, 1.2, ic, i === 1 ? C.accent2 : C.accent1, h);
    txt(s, `0${i + 1}`, { x: x - 0.3, y: 3.7, w: 1.8, h: 0.5, fontFace: "Cambria", fontSize: 18, bold: true, color: C.accent1, align: "center" });
    head(s, h, { x: x - 0.85, y: 4.2, w: 2.9, h: 0.5, fontSize: 21, align: "center" });
    txt(s, t, { x: x - 0.75, y: 4.8, w: 2.7, h: 1.1, fontSize: 15, align: "center" });
  });
}

/* ================= 5. Cas d'utilisation ================= */
pres.addSection({ title: "Conception" });
{
  const s = slide("CONTENT_LIGHT", "Conception", "Trois acteurs, un seul système",
    "Le client spécialise le visiteur. La réservation inclut l'authentification et le paiement. L'administrateur passe par le même mécanisme d'authentification, mais son rôle est contrôlé à chaque accès. Le service email intervient à la confirmation et lors des réponses.");
  card(s, 0.6, 1.6, 8.0, 5.1, "Diagram card");
  s.addImage({ path: A("usecase.png"), x: 0.8, y: 1.75, w: 7.6, h: 7.6 * 630 / 1000, altText: "Diagramme de cas d'utilisation : visiteur, client, administrateur, service email", objectName: "Use case diagram" });
  const actors = [
    ["users", "Visiteur", "Consulte, compare, demande un voyage sur-mesure"],
    ["cart", "Client", "Réserve, paie, annule à plus de 30 jours du départ"],
    ["key", "Administrateur", "Pilote le catalogue, les ventes et les rôles"],
  ];
  actors.forEach(([ic, h, t], i) => {
    const y = 1.75 + i * 1.65;
    iconCircle(s, 9.0, y, 0.8, ic, C.accent1, h);
    head(s, h, { x: 10.0, y: y - 0.02, w: 2.75, h: 0.45, fontSize: 20 });
    txt(s, t, { x: 10.0, y: y + 0.45, w: 2.75, h: 0.9, fontSize: 14 });
  });
}

/* ================= 6. Architecture ================= */
{
  const s = slide("CONTENT_LIGHT", "Conception", "Un seul projet Next.js, organisé en couches",
    "Un monolithe Next.js 15 : les pages sont rendues côté serveur, les mutations passent par des Server Actions typées, et les règles métier vivent dans lib/, indépendantes de l'interface. Prisma et SQLite en dessous ; trois services externes sans clé d'API.");
  card(s, 0.6, 1.6, 8.0, 5.1, "Diagram card");
  s.addImage({ path: A("architecture.png"), x: 0.75, y: 1.75, w: 7.7, h: 7.7 * 592 / 1000, altText: "Architecture en couches : navigateur, middleware, server components, server actions, domaine, Prisma, SQLite", objectName: "Architecture diagram" });
  const pts = [
    ["server", "Rendu serveur", "Par défaut ; seul l'interactif part au navigateur"],
    ["code", "Server Actions", "Des fonctions typées au lieu d'une API REST"],
    ["shapes", "Domaine isolé", "Prix et règles de réservation dans lib/"],
  ];
  pts.forEach(([ic, h, t], i) => {
    const y = 1.75 + i * 1.65;
    iconCircle(s, 9.0, y, 0.8, ic, C.accent1, h);
    head(s, h, { x: 10.0, y: y - 0.02, w: 2.75, h: 0.45, fontSize: 20 });
    txt(s, t, { x: 10.0, y: y + 0.45, w: 2.75, h: 0.9, fontSize: 14 });
  });
}

/* ================= 7. Données ================= */
{
  const s = slide("CONTENT_LIGHT", "Conception", "13 modèles autour d'un noyau : client, réservation, circuit",
    "Le noyau transactionnel relie User, Booking et Tour. Une réservation se compose de ses options et d'au plus un paiement ; ses montants sont figés au moment de la commande. Un circuit réservé ne peut pas être supprimé : la relation est en Restrict.");
  const box = (x, y, w, title, sub, core) => {
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y, w, h: 0.95, rectRadius: 0.1, fill: { color: core ? C.text2 : C.background1 }, line: { color: C.accent1, width: core ? 0 : 1.25 }, shadow: shadow(), objectName: title });
    txt(s, title, { x, y: y + 0.12, w, h: 0.4, fontFace: "Cambria", bold: true, fontSize: 19, align: "center", color: core ? C.background1 : C.text2 });
    txt(s, sub, { x, y: y + 0.53, w, h: 0.32, fontSize: 12, align: "center", color: core ? C.accent3 : C.accent6 });
  };
  const ln = (x1, y1, x2, y2, label, lx, ly) => {
    s.addShape(pres.shapes.LINE, { x: Math.min(x1, x2), y: Math.min(y1, y2), w: Math.abs(x2 - x1), h: Math.abs(y2 - y1), line: { color: C.text2, width: 1.5 }, objectName: "Relation" });
    if (label) txt(s, label, { x: lx, y: ly, w: 1.2, h: 0.3, fontSize: 12, bold: true, color: C.accent1 });
  };
  box(0.9, 2.0, 2.8, "User", "client ou administrateur", true);
  box(5.25, 2.0, 2.8, "Booking", "montants figés · référence", true);
  box(9.6, 2.0, 2.8, "Tour", "textes en 3 langues", true);
  ln(3.7, 2.47, 5.25, 2.47, "1 ── 0..*", 3.95, 2.05);
  ln(8.05, 2.47, 9.6, 2.47, "0..* ── 1", 8.3, 2.05);
  box(4.2, 4.0, 2.3, "BookingOption", "guide, single, transfert…");
  box(6.8, 4.0, 2.3, "Payment", "WeChat · Alipay · UnionPay");
  ln(6.65, 2.95, 6.65, 3.5); ln(5.35, 3.5, 7.95, 3.5); ln(5.35, 3.5, 5.35, 4.0); ln(7.95, 3.5, 7.95, 4.0);
  box(9.6, 4.0, 2.8, "TourDay · TourImage", "programme, GPS, galerie");
  ln(11.0, 2.95, 11.0, 4.0);
  box(0.9, 4.0, 2.8, "CustomRequest", "demandes sur-mesure");
  ln(2.3, 2.95, 2.3, 4.0);
  card(s, 0.9, 5.55, 11.5, 0.95, "Other models", C.background1);
  txt(s, [
    { text: "Autour du noyau :  ", options: { bold: true, color: C.text2 } },
    { text: "Wishlist (favoris) · Testimonial · Experience · Article · ContactMessage", options: { color: C.text1 } },
  ], { x: 1.2, y: 5.78, w: 11, h: 0.5, fontSize: 16 });
}

/* ================= 8. Réservation ================= */
pres.addSection({ title: "Réalisation" });
{
  const s = slide("CONTENT_LIGHT", "Réalisation", "Le prix affiché est toujours recalculé par le serveur",
    "La même fonction computePrice sert l'aperçu dans le navigateur et le montant enregistré côté serveur. Le total envoyé par le navigateur n'est jamais lu. Les règles : départ à partir de J+14, 1 à 12 voyageurs, annulation en ligne au-delà de 30 jours.");
  const steps = ["Voyage", "Récapitulatif", "Paiement", "Confirmation"];
  steps.forEach((t, i) => {
    const x = 0.6 + i * 3.05;
    s.addShape(pres.shapes.CHEVRON, { x, y: 1.55, w: 2.95, h: 0.62, fill: { color: i === 1 ? C.accent2 : C.accent1 }, line: { type: "none" }, objectName: t + " step" });
    txt(s, `${i + 1}  ${t}`, { x: x + 0.35, y: 1.6, w: 2.3, h: 0.52, fontSize: 16, bold: true, color: i === 1 ? C.text2 : C.background1, align: "center", valign: "middle" });
  });
  s.addImage({ path: A("recap.png"), x: 0.6, y: 2.55, w: 7.1, h: 7.1 * 820 / 1440, altText: "Récapitulatif de réservation avec le détail du prix", objectName: "Recap screenshot", shadow: shadow() });
  card(s, 8.1, 2.55, 4.6, 1.35, "Formula", C.text2);
  txt(s, "Total = prix × voyageurs + options", { x: 8.35, y: 2.65, w: 4.1, h: 1.15, fontFace: "Cambria", fontSize: 21, bold: true, color: C.background1, valign: "middle", align: "center" });
  const rules = [["Départ", "à partir de J+14"], ["Groupe", "1 à 12 voyageurs"], ["Annulation", "en ligne au-delà de 30 jours"]];
  rules.forEach(([h, t], i) => {
    const y = 4.2 + i * 0.85;
    card(s, 8.1, y, 4.6, 0.7, h);
    txt(s, [{ text: h + "  ", options: { bold: true, color: C.accent1 } }, { text: t, options: { color: C.text1 } }], { x: 8.35, y: y + 0.12, w: 4.2, h: 0.46, fontSize: 16, valign: "middle" });
  });
}

/* ================= 9. Sécurité ================= */
{
  const s = slide("CONTENT_LIGHT", "Réalisation", "Deux barrières avant chaque page d'administration",
    "Le middleware lit seulement le jeton JWT. Chaque page, action et export admin relit ensuite le rôle en base : un rôle retiré prend effet immédiatement, même si le jeton est encore valide.");
  const nodes = [
    { x: 0.6, w: 2.3, t: "Requête", sub: "GET /admin/…", ic: "globe", dark: false },
    { x: 3.55, w: 2.95, t: "Barrière 1", sub: "Middleware : lit le JWT", ic: "shield", dark: true },
    { x: 7.15, w: 2.95, t: "Barrière 2", sub: "Rôle relu en base", ic: "db", dark: true },
    { x: 10.75, w: 1.95, t: "Accès", sub: "page ou export", ic: "check", dark: false },
  ];
  nodes.forEach((nd, i) => {
    card(s, nd.x, 1.8, nd.w, 2.6, nd.t, nd.dark ? C.text2 : C.background1);
    iconCircle(s, nd.x + nd.w / 2 - 0.45, 2.05, 0.9, nd.ic, nd.dark ? C.accent2 : C.accent1, nd.t);
    txt(s, nd.t, { x: nd.x, y: 3.1, w: nd.w, h: 0.5, fontFace: "Cambria", fontSize: 20, bold: true, align: "center", color: nd.dark ? C.background1 : C.text2 });
    txt(s, nd.sub, { x: nd.x + 0.1, y: 3.6, w: nd.w - 0.2, h: 0.6, fontSize: 14, align: "center", color: nd.dark ? C.background1 : C.text1 });
    if (i < 3) s.addShape(pres.shapes.RIGHT_ARROW, { x: nd.x + nd.w + 0.12, y: 2.9, w: 0.42, h: 0.4, fill: { color: C.accent1 }, line: { type: "none" }, objectName: "Arrow" });
  });
  const chips = [["Validation zod", "sur toutes les entrées"], ["bcrypt", "mots de passe hachés"], ["Prix serveur", "jamais celui du navigateur"], ["Propriétaire", "réf. + utilisateur vérifiés"]];
  chips.forEach(([h, t], i) => {
    const x = 0.6 + i * 3.08;
    card(s, x, 4.95, 2.85, 1.45, h);
    iconCircle(s, x + 0.25, 5.27, 0.8, "lock", C.accent1, h);
    head(s, h, { x: x + 1.2, y: 5.18, w: 1.6, h: 0.45, fontSize: 17 });
    txt(s, t, { x: x + 1.2, y: 5.62, w: 1.6, h: 0.65, fontSize: 13 });
  });
}

/* ================= 10. Direction artistique ================= */
{
  const s = slide("CONTENT_LIGHT", "Réalisation", "Pousser une porte bleue pour entrer en Tunisie",
    "L'idée directrice vient de Sidi Bou Saïd : le visiteur pousse une porte cloutée et entre dans le site. Tout le décor est en SVG, les animations n'utilisent que transform et opacity, et tout s'arrête si le système demande moins d'animations.");
  s.addImage({ path: A("arch-door.png"), x: 0.75, y: 1.65, w: 2.95, h: 2.95 * 560 / 344, altText: "Porte bleue de l'intro, fermée", objectName: "Door closed" });
  s.addShape(pres.shapes.RIGHT_ARROW, { x: 3.95, y: 3.9, w: 0.65, h: 0.5, fill: { color: C.accent2 }, line: { type: "none" }, objectName: "Arrow" });
  s.addImage({ path: A("arch-home.png"), x: 4.85, y: 1.65, w: 3.4, h: 3.4 * 660 / 470, altText: "Accueil révélé après l'ouverture de la porte", objectName: "Home arch" });
  txt(s, "La porte s'ouvre en 1,2 s : lumière chaude, fondu, léger zoom", { x: 0.75, y: 6.5, w: 7.5, h: 0.4, fontSize: 14, italic: true, color: C.accent6 });
  head(s, "Palette Sidi Bou Saïd", { x: 8.9, y: 1.7, w: 3.9, h: 0.5, fontSize: 21 });
  const sw = [["0F5BA7", "Bleu Sidi Bou Saïd"], ["0B3D6E", "Bleu profond"], ["FBF5DC", "Jaune pâle"], ["FFFFFF", "Jasmin"], ["F2B33D", "Céramique (décor)"]];
  sw.forEach(([hex, label], i) => {
    const y = 2.35 + i * 0.62;
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: 8.9, y, w: 0.85, h: 0.45, rectRadius: 0.08, fill: { color: hex }, line: { color: "B9C8D8", width: 0.75 }, objectName: label });
    txt(s, label, { x: 9.95, y: y + 0.05, w: 2.9, h: 0.4, fontSize: 15, valign: "middle" });
  });
  card(s, 8.9, 5.55, 3.85, 1.1, "Principles");
  txt(s, "Décor 100 % SVG\nAnimations transform / opacity", { x: 9.15, y: 5.68, w: 3.4, h: 0.85, fontSize: 15, color: C.text2, bold: true, valign: "middle" });
}

/* ================= 11. Back-office ================= */
{
  const s = slide("CONTENT_LIGHT", "Réalisation", "Piloter toute l'activité depuis un seul écran",
    "Le back-office, réservé au rôle ADMIN, regroupe les indicateurs, le catalogue, les réservations avec export CSV, les demandes et les rôles. Les chiffres affichés sont ceux des données de démonstration.");
  s.addImage({ path: A("admin.png"), x: 0.6, y: 1.65, w: 8.2, h: 8.2 * 760 / 1440, altText: "Tableau de bord administrateur avec chiffre d'affaires et graphiques", objectName: "Admin screenshot", shadow: shadow() });
  const kpi = [["149 124 €", "chiffre d'affaires confirmé"], ["70 %", "taux de conversion"], ["21 303 €", "panier moyen"]];
  kpi.forEach(([v, l], i) => {
    const y = 1.65 + i * 1.5;
    card(s, 9.2, y, 3.5, 1.3, l);
    txt(s, v, { x: 9.45, y: y + 0.12, w: 3.1, h: 0.7, fontFace: "Cambria", fontSize: 32, bold: true, color: C.accent1 });
    txt(s, l, { x: 9.45, y: y + 0.82, w: 3.1, h: 0.38, fontSize: 14 });
  });
  txt(s, "Données de démonstration (seed)", { x: 9.2, y: 6.25, w: 3.5, h: 0.35, fontSize: 12, italic: true, color: C.accent6 });
}

/* ================= 12. Qualité ================= */
pres.addSection({ title: "Bilan" });
{
  const s = slide("CONTENT_LIGHT", "Bilan", "Une qualité mesurée, pas supposée",
    "Mesures sur le build de production : aucune tâche longue pendant l'ouverture de la porte sur 9 essais, overlay retiré au transitionend vers 1,2 s. 42 scénarios fonctionnels validés, toutes les pages vérifiées en 3 langues et sur 5 largeurs d'écran.");
  const stats = [["0", "tâche longue", "pendant l'ouverture de la porte"], ["1,2 s", "d'animation", "transform et opacity uniquement"], ["42 / 42", "scénarios", "réservation, compte, admin, CSV"], ["3 × 5", "langues × écrans", "de 375 à 1920 px"]];
  stats.forEach(([v, h, t], i) => {
    const x = 0.6 + i * 3.08;
    card(s, x, 1.85, 2.85, 3.6, h, i === 0 ? C.text2 : C.background1);
    txt(s, v, { x: x + 0.2, y: 2.15, w: 2.45, h: 1.3, fontFace: "Cambria", fontSize: i === 2 ? 46 : 60, bold: true, align: "center", valign: "middle", color: i === 0 ? C.accent2 : C.accent1 });
    txt(s, h, { x: x + 0.2, y: 3.6, w: 2.45, h: 0.5, fontFace: "Cambria", fontSize: 20, bold: true, align: "center", color: i === 0 ? C.background1 : C.text2 });
    txt(s, t, { x: x + 0.25, y: 4.15, w: 2.35, h: 0.9, fontSize: 14, align: "center", color: i === 0 ? C.background1 : C.text1 });
  });
  iconCircle(s, 0.6, 5.85, 0.7, "gauge", C.accent1, "Perf");
  txt(s, [
    { text: "103 ko ", options: { bold: true, color: C.text2 } },
    { text: "de JavaScript commun · contrastes AA · navigation clavier · ", options: {} },
    { text: "prefers-reduced-motion", options: { italic: true } },
    { text: " respecté", options: {} },
  ], { x: 1.5, y: 5.95, w: 11.2, h: 0.5, fontSize: 16, valign: "middle" });
}

/* ================= 13. Perspectives ================= */
{
  const s = slide("CONTENT_DARK", "Bilan", "Prochaine étape : du prototype à la production",
    "Le socle est prêt. Trois chantiers pour passer en production : brancher de vraies passerelles de paiement, migrer vers PostgreSQL et mettre en ligne, puis réutiliser les mêmes Server Actions dans un mini-programme WeChat.");
  const cols = [
    ["pay", "Paiements réels", "WeChat Pay, Alipay et UnionPay branchés, confirmation par webhooks"],
    ["rocket", "Mise en ligne", "Migration vers PostgreSQL, hébergement, back-office trilingue"],
    ["wechat", "Mini-programme WeChat", "Le même parcours de réservation, au cœur de l'écosystème chinois"],
  ];
  cols.forEach(([ic, h, t], i) => {
    const x = 0.6 + i * 4.15;
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y: 1.85, w: 3.85, h: 3.7, rectRadius: 0.12, fill: { color: C.accent1 }, line: { type: "none" }, objectName: h + " card" });
    iconCircle(s, x + 0.35, 2.2, 1.0, ic, C.accent2, h);
    txt(s, `0${i + 1}`, { x: x + 2.6, y: 2.25, w: 0.95, h: 0.6, fontFace: "Cambria", fontSize: 28, bold: true, color: C.accent3, align: "right" });
    txt(s, h, { x: x + 0.35, y: 3.5, w: 3.2, h: 0.95, fontFace: "Cambria", fontSize: 24, bold: true, color: C.background1 });
    txt(s, t, { x: x + 0.35, y: 4.5, w: 3.2, h: 0.95, fontSize: 16, color: C.background1 });
  });
  txt(s, "Le socle est prêt : 3 langues, un parcours de réservation complet, un back-office d'exploitation", { x: 0.6, y: 5.95, w: 12.1, h: 0.5, fontFace: "Cambria", italic: true, fontSize: 18, color: C.accent3, align: "center" });
}

/* ================= 14. Merci ================= */
{
  const s = slide("COVER_DARK", "Bilan", null, "Remerciements, puis questions du jury.");
  s.addText("Merci", { placeholder: "title" });
  txt(s, "谢谢  ·  Thank you", { x: 0.8, y: 3.5, w: 7.4, h: 0.6, fontSize: 28, color: C.accent3 });
  s.addText("Place à vos questions", { placeholder: "body" });
  s.addImage({ path: A("flower.png"), x: 9.3, y: 1.6, w: 3.2, h: 3.2, altText: "Fleur de jasmin, emblème de Jasmin Secret", objectName: "Jasmine flower" });
  txt(s, "茉莉秘境", { x: 8.9, y: 5.0, w: 4.0, h: 0.7, fontSize: 30, color: C.background1, align: "center", charSpacing: 8 });
}

(async () => {
  await pres.writeFile({ fileName: OUT });
  await applyTheme(OUT, THEME);
  console.log("written", OUT, n, "slides");
})();
