import type { Locale } from "../constants";

export type LegalDoc = { updated: string; sections: { h: string; p: string[] }[] };
type Docs = Record<"notice" | "terms" | "privacy", Record<Locale, LegalDoc>>;

const UPDATED = "2026-11-24";
const DEMO_FR = "Jasmin Secret est un projet de démonstration : l’agence, la licence et les coordonnées sont fictives et aucun paiement réel n’est effectué.";
const DEMO_ZH = "茉莉秘境为演示项目：旅行社、执照与联系方式均为虚构，不会产生任何真实付款。";
const DEMO_EN = "Jasmin Secret is a demonstration project: the agency, licence and contact details are fictitious and no real payment is ever taken.";

export const LEGAL: Docs = {
  notice: {
    fr: {
      updated: UPDATED,
      sections: [
        { h: "Projet de démonstration", p: [DEMO_FR] },
        {
          h: "Éditeur",
          p: [
            "Jasmin Secret SARL (fictive), agence de voyage, avenue Abou el Kacem Chebbi, 2200 Tozeur, Tunisie. Licence de catégorie A n° 1858 (fictive). Contact : bonjour@jasminsecret.tn.",
            "Directrice de la publication : Amira Ben Salem.",
          ],
        },
        { h: "Hébergement", p: ["Le site est conçu pour être hébergé par tout prestataire compatible Node.js. Les coordonnées de l’hébergeur seront indiquées lors de la mise en ligne."] },
        {
          h: "Propriété intellectuelle",
          p: [
            "Les textes et la mise en page sont la propriété de l’éditeur. Les photographies du Sud proviennent d’Unsplash (licence Unsplash) ; celles du Nord et du Sahel de Wikimedia Commons (CC BY, CC BY-SA ou CC0, licence indiquée). Le nom de chaque photographe figure sous l’image.",
            "Les fonds de carte sont fournis par OpenStreetMap et ses contributeurs (licence ODbL).",
            "Les fleurs de jasmin et les machmoums décoratifs sont des photographies de Wikimedia Commons, détourées et retouchées : Habib M’henni, Sami Mlouhi, David J. Stang et Sneha Jayaraman (CC BY-SA 3.0 / 4.0), B. Traeger, Forest et Kim Starr (CC BY 3.0). Ces images dérivées sont diffusées sous les mêmes licences.",
          ],
        },
      ],
    },
    zh: {
      updated: UPDATED,
      sections: [
        { h: "演示项目", p: [DEMO_ZH] },
        { h: "网站发布者", p: ["茉莉秘境旅行社（虚构），突尼斯托泽尔 Abou el Kacem Chebbi 大道，邮编 2200。A 类执照第 1858 号（虚构）。联系邮箱：bonjour@jasminsecret.tn。", "发布负责人：阿米拉·本·萨利姆。"] },
        { h: "托管", p: ["本网站可部署于任何支持 Node.js 的托管服务商，正式上线时将公布托管方信息。"] },
        { h: "知识产权", p: ["文字与版式归发布者所有。南部图片来自 Unsplash（Unsplash 许可），北部与萨赫勒图片来自维基共享资源（CC BY、CC BY-SA 或 CC0，并注明许可）。每张图片下方注明摄影师。", "地图底图由 OpenStreetMap 及其贡献者提供（ODbL 许可）。", "装饰用的茉莉花与茉莉花束（machmoum）图片来自维基共享资源，经抠图与修饰：Habib M’henni、Sami Mlouhi、David J. Stang、Sneha Jayaraman（CC BY-SA 3.0 / 4.0），B. Traeger、Forest 与 Kim Starr（CC BY 3.0）。衍生图片按相同许可发布。"] },
      ],
    },
    en: {
      updated: UPDATED,
      sections: [
        { h: "Demonstration project", p: [DEMO_EN] },
        { h: "Publisher", p: ["Jasmin Secret SARL (fictitious), travel agency, Avenue Abou el Kacem Chebbi, 2200 Tozeur, Tunisia. Category A licence no. 1858 (fictitious). Contact: bonjour@jasminsecret.tn.", "Publication director: Amira Ben Salem."] },
        { h: "Hosting", p: ["The site can be hosted by any Node.js-compatible provider. The host’s details will be published when the site goes live."] },
        { h: "Intellectual property", p: ["Texts and layout belong to the publisher. Photographs of the South come from Unsplash (Unsplash License); those of the North and the Sahel from Wikimedia Commons (CC BY, CC BY-SA or CC0, licence stated). Each photographer is credited under the image.", "Map tiles are provided by OpenStreetMap and its contributors (ODbL licence).", "The decorative jasmine flowers and machmoums are Wikimedia Commons photographs, cut out and retouched: Habib M’henni, Sami Mlouhi, David J. Stang and Sneha Jayaraman (CC BY-SA 3.0 / 4.0), B. Traeger, Forest and Kim Starr (CC BY 3.0). These derived images are shared under the same licences."] },
      ],
    },
  },
  terms: {
    fr: {
      updated: UPDATED,
      sections: [
        { h: "Objet", p: ["Les présentes conditions régissent la vente des voyages proposés par Jasmin Secret sur ce site.", DEMO_FR] },
        {
          h: "Réservation",
          p: [
            "La réservation est enregistrée après création d’un compte, validation du récapitulatif et acceptation des présentes conditions. Elle est confirmée à réception du paiement ; un numéro de référence et un email de confirmation sont alors envoyés.",
            "Le départ doit avoir lieu au moins 14 jours après la réservation. Les groupes sont limités à 12 voyageurs.",
          ],
        },
        {
          h: "Prix",
          p: [
            "Les prix sont indiqués en euros, par personne sur la base d’une chambre double, et comprennent les prestations listées dans la rubrique « Inclus » de chaque circuit. Les options (guide mandarinophone, chambre individuelle, transfert aéroport, cuisine chinoise) sont facturées en sus.",
            "La conversion en yuans est donnée à titre indicatif (1 € = 7,8 ¥) ; seul le montant en euros fait foi.",
          ],
        },
        { h: "Paiement", p: ["Le paiement est accepté par WeChat Pay, Alipay, UnionPay ou carte bancaire. Sur ce site de démonstration, le paiement est simulé."] },
        {
          h: "Annulation par le voyageur",
          p: [
            "Annulation possible en ligne depuis l’espace client jusqu’à 31 jours avant le départ, avec remboursement intégral.",
            "À 30 jours ou moins du départ, l’annulation se fait par écrit auprès de l’agence. Frais : 30 % du prix entre 30 et 15 jours, 60 % entre 14 et 7 jours, 100 % à moins de 7 jours.",
          ],
        },
        { h: "Modification par l’agence", p: ["En cas d’événement indépendant de notre volonté (météo, fermeture d’un site, sécurité), nous pouvons modifier l’itinéraire en proposant une prestation équivalente, ou rembourser la partie non réalisée."] },
        { h: "Assurance", p: ["Une assurance voyage couvrant l’annulation, l’assistance et le rapatriement est vivement recommandée ; elle n’est pas incluse dans nos prix."] },
        { h: "Réclamations", p: ["Toute réclamation est à adresser par écrit à bonjour@jasminsecret.tn dans les 30 jours suivant le retour."] },
      ],
    },
    zh: {
      updated: UPDATED,
      sections: [
        { h: "适用范围", p: ["本条款适用于茉莉秘境在本网站销售的旅行产品。", DEMO_ZH] },
        { h: "预订", p: ["注册账户、确认订单并同意本条款后，预订即被记录；收到付款后预订确认，系统将发送订单号与确认邮件。", "出发日期须在预订日起 14 天之后。每团不超过 12 人。"] },
        { h: "价格", p: ["价格以欧元计，为双人间每人价格，包含各线路“费用包含”所列服务。可选服务（普通话导游、单人房、机场接送、中餐）另行收费。", "人民币金额按 1 欧元 = 7.8 元估算，仅供参考，以欧元金额为准。"] },
        { h: "付款", p: ["支持微信支付、支付宝、银联和银行卡。本演示网站的付款为模拟付款。"] },
        { h: "旅客取消", p: ["出发前 31 天及以上，可在会员中心在线取消并全额退款。", "出发前 30 天以内，请书面联系旅行社取消。取消费用：出发前 30 至 15 天收取 30%，14 至 7 天收取 60%，不足 7 天收取 100%。"] },
        { h: "行程变更", p: ["如遇不可抗力（天气、景点关闭、安全原因），我们可调整行程并提供同等服务，或退还未完成部分的费用。"] },
        { h: "保险", p: ["强烈建议购买涵盖取消、救援与送返的旅行保险，费用不包含在报价中。"] },
        { h: "投诉", p: ["如有投诉，请于回国后 30 天内书面发送至 bonjour@jasminsecret.tn。"] },
      ],
    },
    en: {
      updated: UPDATED,
      sections: [
        { h: "Scope", p: ["These terms govern the sale of the journeys offered by Jasmin Secret on this site.", DEMO_EN] },
        { h: "Booking", p: ["A booking is recorded once you have an account, have checked the summary and accepted these terms. It is confirmed when payment is received; a reference number and a confirmation email are then sent.", "Departure must be at least 14 days after booking. Groups are limited to 12 travellers."] },
        { h: "Prices", p: ["Prices are in euros, per person sharing a double room, and include the services listed under “Included” for each journey. Options (Mandarin-speaking guide, single room, airport transfer, Chinese cuisine) are charged on top.", "The yuan conversion is indicative (€1 = ¥7.8); only the euro amount is binding."] },
        { h: "Payment", p: ["WeChat Pay, Alipay, UnionPay and cards are accepted. On this demonstration site, payment is simulated."] },
        { h: "Cancellation by the traveller", p: ["You can cancel online from your client area up to 31 days before departure, with a full refund.", "At 30 days or less, cancellation must be made in writing to the agency. Fees: 30% of the price between 30 and 15 days, 60% between 14 and 7 days, 100% under 7 days."] },
        { h: "Changes by the agency", p: ["If events beyond our control occur (weather, a site closing, safety), we may change the itinerary and offer an equivalent service, or refund the part not provided."] },
        { h: "Insurance", p: ["Travel insurance covering cancellation, assistance and repatriation is strongly recommended; it is not included in our prices."] },
        { h: "Complaints", p: ["Please send any complaint in writing to bonjour@jasminsecret.tn within 30 days of your return."] },
      ],
    },
  },
  privacy: {
    fr: {
      updated: UPDATED,
      sections: [
        { h: "Responsable du traitement", p: ["Jasmin Secret (fictive), Tozeur. Les traitements relèvent de la loi organique tunisienne n° 2004-63 du 27 juillet 2004 sur la protection des données personnelles et, pour les voyageurs résidant dans l’Union européenne, du RGPD.", DEMO_FR] },
        { h: "Données collectées", p: ["Compte : nom, email, mot de passe (stocké chiffré), téléphone, identifiant WeChat et langue préférée, s’ils sont renseignés.", "Réservations et demandes : dates, nombre de voyageurs, options, remarques, messages."] },
        { h: "Finalités", p: ["Organiser votre voyage, vous contacter à son sujet, tenir notre comptabilité. Vos données ne sont ni vendues ni utilisées à des fins publicitaires."] },
        { h: "Durée de conservation", p: ["Données de compte : jusqu’à la suppression du compte. Réservations : durée légale de conservation des pièces comptables. Messages : trois ans."] },
        { h: "Cookies", p: ["Le site n’utilise que des cookies nécessaires : session de connexion et mémorisation de la langue. Aucun cookie publicitaire ou de mesure d’audience."] },
        { h: "Vos droits", p: ["Vous pouvez accéder à vos données, les rectifier (rubrique Profil) ou demander leur suppression en écrivant à bonjour@jasminsecret.tn."] },
      ],
    },
    zh: {
      updated: UPDATED,
      sections: [
        { h: "数据控制者", p: ["茉莉秘境（虚构），托泽尔。数据处理遵守突尼斯 2004 年 7 月 27 日第 2004-63 号个人数据保护组织法；对居住在欧盟的旅客，同时遵守《通用数据保护条例》。", DEMO_ZH] },
        { h: "收集的数据", p: ["账户：姓名、邮箱、密码（加密存储），以及您填写的电话、微信号与偏好语言。", "预订与需求：日期、人数、可选服务、备注与留言。"] },
        { h: "使用目的", p: ["安排您的行程、就行程与您联系、保存会计记录。我们不会出售您的数据，也不会将其用于广告。"] },
        { h: "保存期限", p: ["账户数据保存至账户注销；预订数据按会计凭证的法定期限保存；留言保存三年。"] },
        { h: "Cookie", p: ["本网站仅使用必要的 Cookie：登录会话与语言偏好。不使用任何广告或统计类 Cookie。"] },
        { h: "您的权利", p: ["您可以查看、修改（在“个人资料”中）或要求删除您的数据，请发送邮件至 bonjour@jasminsecret.tn。"] },
      ],
    },
    en: {
      updated: UPDATED,
      sections: [
        { h: "Data controller", p: ["Jasmin Secret (fictitious), Tozeur. Processing is governed by Tunisian Organic Law no. 2004-63 of 27 July 2004 on personal data protection and, for travellers living in the European Union, by the GDPR.", DEMO_EN] },
        { h: "Data collected", p: ["Account: name, email, password (stored hashed), and phone, WeChat ID and preferred language if provided.", "Bookings and requests: dates, number of travellers, options, notes, messages."] },
        { h: "Purposes", p: ["To organise your journey, contact you about it and keep our accounts. Your data is never sold or used for advertising."] },
        { h: "Retention", p: ["Account data: until the account is deleted. Bookings: the legal retention period for accounting records. Messages: three years."] },
        { h: "Cookies", p: ["The site only uses necessary cookies: your sign-in session and your language choice. No advertising or analytics cookies."] },
        { h: "Your rights", p: ["You can access your data, correct it (Profile section) or ask for it to be deleted by writing to bonjour@jasminsecret.tn."] },
      ],
    },
  },
};
