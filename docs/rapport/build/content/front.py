def build(R):
    from docx.enum.text import WD_ALIGN_PARAGRAPH
    from docx.shared import Pt, Cm
    import doclib
    d = R.doc
    # Cover
    for _ in range(3): d.add_paragraph()
    p = d.add_paragraph(); p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    r = p.add_run("Rapport de projet"); r.font.name = doclib.HEAD; r.font.size = Pt(14); r.font.color.rgb = doclib.GREY
    p = d.add_paragraph(); p.alignment = WD_ALIGN_PARAGRAPH.CENTER; p.paragraph_format.space_before = Pt(30)
    r = p.add_run("Jasmin Secret"); r.font.name = doclib.HEAD; r.font.size = Pt(40); r.bold = True; r.font.color.rgb = doclib.BLUE
    p = d.add_paragraph(); p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    r = p.add_run("茉莉秘境"); r.font.name = "Microsoft YaHei"; r.font.size = Pt(26); r.font.color.rgb = doclib.BLUE
    p = d.add_paragraph(); p.alignment = WD_ALIGN_PARAGRAPH.CENTER; p.paragraph_format.space_before = Pt(36)
    r = p.add_run("Conception et réalisation d’un site de réservation de voyages haut de gamme en Tunisie, destiné à la clientèle chinoise")
    r.font.name = doclib.HEAD; r.font.size = Pt(17); r.font.color.rgb = doclib.BLUE
    p = d.add_paragraph(); p.alignment = WD_ALIGN_PARAGRAPH.CENTER; p.paragraph_format.space_before = Pt(18)
    r = p.add_run("Trois Tunisie, un seul voyage : le Nord, le Sahel et le Sud"); r.italic = True; r.font.size = Pt(13)
    for _ in range(6): d.add_paragraph()
    p = d.add_paragraph(); p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    r = p.add_run("Auteure : Yasmine Dhaou"); r.font.name = doclib.HEAD; r.font.size = Pt(14); r.bold = True
    p = d.add_paragraph(); p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    r = p.add_run("Décembre 2026"); r.font.name = doclib.HEAD; r.font.size = Pt(13)
    p = d.add_paragraph(); p.alignment = WD_ALIGN_PARAGRAPH.CENTER; p.paragraph_format.space_before = Pt(30)
    r = p.add_run("Site en ligne : https://agence-de-voyage-tunisie-chine.vercel.app"); r.font.size = Pt(11); r.font.color.rgb = doclib.GREY
    R.new_section(fmt="lowerRoman", start=1)

    R.h1("Remerciements", numbered=False)
    R.p("Je remercie les personnes qui m’ont accompagnée pendant ce projet, par leurs relectures, leurs conseils et leur patience, ainsi que celles et ceux qui, par leur travail ouvert et documenté, rendent possible la réalisation d’un site complet par une seule personne : les équipes de Next.js, Prisma, PostgreSQL, Auth.js, Tailwind CSS, Playwright et des nombreuses bibliothèques libres utilisées.")
    R.p("Je remercie aussi les photographes de Wikimedia Commons et d’Unsplash dont les images illustrent le site, et dont les crédits figurent dans le dépôt (`docs/credits.md`) et dans les mentions légales.")
    R.p("Le développement a été conduit avec l’aide d’un agent de programmation (Claude Code), ce que l’historique du dépôt indique à chaque commit. Les exigences, les choix de contenu et les décisions de conception sont ceux de l’auteure ; le code et ce rapport ont été produits en s’appuyant sur cet outil.")

    R.h1("Résumé", numbered=False)
    R.p("Ce rapport présente la conception et la réalisation de Jasmin Secret (茉莉秘境), un site de réservation de voyages de luxe en Tunisie destiné à la clientèle chinoise. Depuis l’exemption de visa accordée aux groupes en 2017 puis étendue aux voyageurs individuels en 2023, cette clientèle dispose d’un accès simplifié à la Tunisie, mais peu de sites lui proposent une offre haut de gamme dans sa langue.")
    R.p("Le site s’organise autour du concept « Trois Tunisie, un seul voyage » (Nord, Sahel, Sud) : dix circuits privés, neuf expériences et un journal, en chinois (langue par défaut), en français et en anglais. Il comprend un parcours de réservation, un paiement en dinars par Konnect, un back-office d’administration protégé par une double authentification par code envoyé par email, et trois fonctions fondées sur l’intelligence artificielle générative (composeur de voyage, recherche par photo, carnet de voyage), strictement bornées : l’IA ne fait que comprendre une demande, jamais inventer un lieu ni un prix.")
    R.p("La réalisation repose sur Next.js 15, TypeScript, Prisma et PostgreSQL (Neon), et un déploiement sur Vercel. Seize tables, 186 tests unitaires, 34 parcours de bout en bout et une intégration continue encadrent la qualité. Le rapport justifie chaque choix technique, décrit les mesures de sécurité (prix recalculé côté serveur, vérification du statut de paiement auprès de Konnect, limites d’envoi, Turnstile, en-têtes de sécurité) et rend compte des mesures de performance et des limites assumées : le paiement Konnect n’a été éprouvé qu’en environnement d’essai, et le site fonctionne sans clés de paiement en proposant alors une demande de devis.")
    p = R.p("**Mots-clés** : tourisme, Tunisie, clientèle chinoise, Next.js, PostgreSQL, sécurité web, paiement en ligne, internationalisation, intelligence artificielle générative.", align="left")

    R.h1("Abstract", numbered=False)
    R.p("This report describes the design and implementation of Jasmin Secret (茉莉秘境), a luxury travel booking website for Tunisia aimed at Chinese travellers. Since Tunisia waived visas for Chinese tour groups in 2017 and extended the measure to individual travellers in 2023, access has become easier, yet few websites offer a high-end product in the visitors’ own language.")
    R.p("The site is built around the concept “Three Tunisias, one journey” (North, Sahel, South): ten private tours, nine experiences and a journal, in Chinese (default), French and English. It provides a booking flow, payment in Tunisian dinars through Konnect, an administration back office protected by a second factor sent by email, and three features based on generative AI (trip composer, search by photo, travel booklet), strictly bounded: the AI only interprets a request and never invents a place or a price.")
    R.p("The implementation relies on Next.js 15, TypeScript, Prisma and PostgreSQL (Neon), deployed on Vercel. Sixteen tables, 186 unit tests, 34 end-to-end tests and a continuous integration pipeline frame quality. The report justifies each technical choice, details the security measures (server-side price computation, payment status re-checked with Konnect, rate limits, Turnstile, security headers) and reports performance measurements and acknowledged limits: Konnect payment has only been exercised in a test environment, and the site works without payment keys by offering a quote request instead.")
    R.p("**Keywords**: tourism, Tunisia, Chinese market, Next.js, PostgreSQL, web security, online payment, internationalisation, generative AI.", align="left")
