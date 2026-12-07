import type { Locale } from "../constants";
import type { Company } from "../company";

export type LegalDoc = { updated: string; sections: { h: string; p: string[] }[] };
type Docs = Record<"notice" | "terms" | "privacy", Record<Locale, LegalDoc>>;

const UPDATED = "2026-11-24";
const PRIVACY_UPDATED = "2026-12-05";

/**
 * The three legal documents. The company's identity comes from the environment (lib/company.ts), never from this file:
 * `{{name}}`, `{{address}}`, `{{phone}}`, `{{email}}`, `{{rne}}`, `{{matriculeFiscal}}`, `{{licenceOntt}}` and `{{inpdp}}` are
 * replaced at the end. A missing value leaves its sentence out of the page (the sentence is written `[[ … ]]`), never a dash
 * or a made-up value.
 */
const RAW: Docs = {
  notice: {
    fr: {
      updated: UPDATED,
      sections: [
        {
          h: "Éditeur",
          p: [
            "{{name}}, agence de voyage. [[ Siège : {{address}}.]][[ Téléphone : {{phone}}.]][[ Email : {{email}}.]]",
            "[[Registre national des entreprises (RNE) : {{rne}}. ]][[Matricule fiscal : {{matriculeFiscal}}. ]][[Licence d’agence de voyages (ONTT) : {{licenceOntt}}.]]",
            "Directrice de la publication : Yasmine Dhaou.",
          ],
        },
        { h: "Hébergement", p: ["Le site est hébergé par Vercel Inc., États-Unis (vercel.com). Les données sont stockées chez Neon, Inc. (neon.tech), aux États-Unis (région US East 2, Ohio)."] },
        {
          h: "Propriété intellectuelle",
          p: [
            "Les textes et la mise en page sont la propriété de l’éditeur. Les photographies proviennent d’Unsplash (licence Unsplash) et de Wikimedia Commons (CC BY, CC BY-SA ou CC0, licence indiquée). Le nom de chaque photographe figure sous l’image ; pour la photo d’en-tête du composeur de voyage, il s’affiche dans l’infobulle de l’icône « i » : Cimoi, ruelle de Sidi Bou Saïd (CC BY-SA 3.0 / Wikimedia Commons).",
            "Les fonds de carte sont fournis par OpenStreetMap et ses contributeurs (licence ODbL). Les contours de la carte de la Tunisie viennent de geoBoundaries (données OpenStreetMap, licence ODbL), les coordonnées des lieux de Wikidata (CC0).",
            "Les fleurs de jasmin et les machmoums décoratifs sont des photographies de Wikimedia Commons, détourées et retouchées : Habib M’henni, Sami Mlouhi, David J. Stang et Sneha Jayaraman (CC BY-SA 3.0 / 4.0), B. Traeger, Forest et Kim Starr (CC BY 3.0). Ces images dérivées sont diffusées sous les mêmes licences.",
          ],
        },
      ],
    },
    zh: {
      updated: UPDATED,
      sections: [
        { h: "网站发布者", p: ["{{name}}，旅行社。[[总部：{{address}}。]][[电话：{{phone}}。]][[邮箱：{{email}}。]]", "[[国家企业登记册（RNE）：{{rne}}。]][[税务识别号：{{matriculeFiscal}}。]][[旅行社执照（ONTT）：{{licenceOntt}}。]]", "发布负责人：雅斯敏·达乌。"] },
        { h: "托管", p: ["本网站由 Vercel Inc.（美国，vercel.com）托管，数据存储于 Neon, Inc.（neon.tech），位于美国俄亥俄州（US East 2 区域）。"] },
        { h: "知识产权", p: ["文字与版式归发布者所有。图片来自 Unsplash（Unsplash 许可）和维基共享资源（CC BY、CC BY-SA 或 CC0，并注明许可）。每张图片下方注明摄影师；旅程构思器顶部的照片，其摄影师显示在“i”图标的提示框中：Cimoi，西迪布赛义德小巷（CC BY-SA 3.0 / 维基共享资源）。", "地图底图由 OpenStreetMap 及其贡献者提供（ODbL 许可）。突尼斯地图的轮廓来自 geoBoundaries（OpenStreetMap 数据，ODbL 许可），地点坐标来自 Wikidata（CC0）。", "装饰用的茉莉花与茉莉花束（machmoum）图片来自维基共享资源，经抠图与修饰：Habib M’henni、Sami Mlouhi、David J. Stang、Sneha Jayaraman（CC BY-SA 3.0 / 4.0），B. Traeger、Forest 与 Kim Starr（CC BY 3.0）。衍生图片按相同许可发布。"] },
      ],
    },
    en: {
      updated: UPDATED,
      sections: [
        { h: "Publisher", p: ["{{name}}, travel agency. [[ Registered office: {{address}}.]][[ Telephone: {{phone}}.]][[ Email: {{email}}.]]", "[[National Business Register (RNE): {{rne}}. ]][[Tax identification number: {{matriculeFiscal}}. ]][[Travel agency licence (ONTT): {{licenceOntt}}.]]", "Publication director: Yasmine Dhaou."] },
        { h: "Hosting", p: ["The site is hosted by Vercel Inc., United States (vercel.com). Data is stored with Neon, Inc. (neon.tech), in the United States (US East 2 region, Ohio)."] },
        { h: "Intellectual property", p: ["Texts and layout belong to the publisher. Photographs come from Unsplash (Unsplash License) and Wikimedia Commons (CC BY, CC BY-SA or CC0, licence stated). Each photographer is credited under the image; for the header photo of the trip composer the credit shows in the tooltip of the “i” icon: Cimoi, alley in Sidi Bou Said (CC BY-SA 3.0 / Wikimedia Commons).", "Map tiles are provided by OpenStreetMap and its contributors (ODbL licence). The outlines of the map of Tunisia come from geoBoundaries (OpenStreetMap data, ODbL licence) and the coordinates of places from Wikidata (CC0).", "The decorative jasmine flowers and machmoums are Wikimedia Commons photographs, cut out and retouched: Habib M’henni, Sami Mlouhi, David J. Stang and Sneha Jayaraman (CC BY-SA 3.0 / 4.0), B. Traeger, Forest and Kim Starr (CC BY 3.0). These derived images are shared under the same licences."] },
      ],
    },
  },
  terms: {
    fr: {
      updated: UPDATED,
      sections: [
        { h: "Objet", p: ["Les présentes conditions régissent la vente des voyages proposés par {{name}} sur ce site."] },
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
        { h: "Paiement", p: ["Le paiement en ligne passe par Konnect, prestataire de paiement tunisien : carte bancaire, e-DINAR ou portefeuille Konnect, débité en dinars tunisiens au montant indiqué avant le paiement. La réservation est confirmée quand Konnect nous confirme le paiement."] },
        {
          h: "Annulation par le voyageur",
          p: [
            "Annulation possible en ligne depuis l’espace client jusqu’à 31 jours avant le départ, avec remboursement intégral.",
            "À 30 jours ou moins du départ, l’annulation se fait par écrit auprès de l’agence. Frais : 30 % du prix entre 30 et 15 jours, 60 % entre 14 et 7 jours, 100 % à moins de 7 jours.",
          ],
        },
        { h: "Modification par l’agence", p: ["En cas d’événement indépendant de notre volonté (météo, fermeture d’un site, sécurité), nous pouvons modifier l’itinéraire en proposant une prestation équivalente, ou rembourser la partie non réalisée."] },
        { h: "Assurance", p: ["Une assurance voyage couvrant l’annulation, l’assistance et le rapatriement est vivement recommandée ; elle n’est pas incluse dans nos prix."] },
        { h: "Réclamations", p: ["Toute réclamation est à adresser par écrit à {{email}} dans les 30 jours suivant le retour."] },
      ],
    },
    zh: {
      updated: UPDATED,
      sections: [
        { h: "适用范围", p: ["本条款适用于{{name}}在本网站销售的旅行产品。"] },
        { h: "预订", p: ["注册账户、确认订单并同意本条款后，预订即被记录；收到付款后预订确认，系统将发送订单号与确认邮件。", "出发日期须在预订日起 14 天之后。每团不超过 12 人。"] },
        { h: "价格", p: ["价格以欧元计，为双人间每人价格，包含各线路“费用包含”所列服务。可选服务（普通话导游、单人房、机场接送、中餐）另行收费。", "人民币金额按 1 欧元 = 7.8 元估算，仅供参考，以欧元金额为准。"] },
        { h: "付款", p: ["在线付款通过突尼斯支付服务商 Konnect 完成：银行卡、e-DINAR 或 Konnect 钱包，按付款前显示的金额以突尼斯第纳尔扣款。Konnect 向我们确认付款后，预订即被确认。"] },
        { h: "旅客取消", p: ["出发前 31 天及以上，可在会员中心在线取消并全额退款。", "出发前 30 天以内，请书面联系旅行社取消。取消费用：出发前 30 至 15 天收取 30%，14 至 7 天收取 60%，不足 7 天收取 100%。"] },
        { h: "行程变更", p: ["如遇不可抗力（天气、景点关闭、安全原因），我们可调整行程并提供同等服务，或退还未完成部分的费用。"] },
        { h: "保险", p: ["强烈建议购买涵盖取消、救援与送返的旅行保险，费用不包含在报价中。"] },
        { h: "投诉", p: ["如有投诉，请于回国后 30 天内书面发送至 {{email}}。"] },
      ],
    },
    en: {
      updated: UPDATED,
      sections: [
        { h: "Scope", p: ["These terms govern the sale of the journeys offered by {{name}} on this site."] },
        { h: "Booking", p: ["A booking is recorded once you have an account, have checked the summary and accepted these terms. It is confirmed when payment is received; a reference number and a confirmation email are then sent.", "Departure must be at least 14 days after booking. Groups are limited to 12 travellers."] },
        { h: "Prices", p: ["Prices are in euros, per person sharing a double room, and include the services listed under “Included” for each journey. Options (Mandarin-speaking guide, single room, airport transfer, Chinese cuisine) are charged on top.", "The yuan conversion is indicative (€1 = ¥7.8); only the euro amount is binding."] },
        { h: "Payment", p: ["Online payment goes through Konnect, a Tunisian payment provider: bank card, e-DINAR or Konnect wallet, charged in Tunisian dinars at the amount shown before payment. The booking is confirmed once Konnect confirms the payment to us."] },
        { h: "Cancellation by the traveller", p: ["You can cancel online from your client area up to 31 days before departure, with a full refund.", "At 30 days or less, cancellation must be made in writing to the agency. Fees: 30% of the price between 30 and 15 days, 60% between 14 and 7 days, 100% under 7 days."] },
        { h: "Changes by the agency", p: ["If events beyond our control occur (weather, a site closing, safety), we may change the itinerary and offer an equivalent service, or refund the part not provided."] },
        { h: "Insurance", p: ["Travel insurance covering cancellation, assistance and repatriation is strongly recommended; it is not included in our prices."] },
        { h: "Complaints", p: ["Please send any complaint in writing to {{email}} within 30 days of your return."] },
      ],
    },
  },
  privacy: {
    fr: {
      updated: PRIVACY_UPDATED,
      sections: [
        {
          h: "Responsable du traitement",
          p: [
            "Yasmine Dhaou, fondatrice de {{name}}[[, {{address}}]]. [[Contact pour toute question sur vos données : {{email}}.]]",
            "Les traitements relèvent de la loi organique n° 2004-63 du 27 juillet 2004 portant sur la protection des données à caractère personnel, sous le contrôle de l’Instance nationale de protection des données personnelles (INPDP). [[Référence INPDP : {{inpdp}}. ]]Pour les voyageurs résidant dans l’Union européenne, le RGPD s’applique en plus.",
          ],
        },
        {
          h: "Données collectées",
          p: [
            "Compte : nom, adresse email, mot de passe (jamais stocké en clair : seule une empreinte bcrypt est conservée), et, si vous les renseignez, téléphone, identifiant WeChat et langue préférée.",
            "Réservations : circuit, dates, nombre de voyageurs, options, remarques, montants, statut et référence du paiement. Les données de carte bancaire sont saisies sur la page de Konnect et ne nous sont jamais transmises.",
            "Messages et demandes sur mesure : nom, email, identifiant WeChat, contenu du message, envies de voyage, budget et dates indiqués.",
            "Sécurité : pour limiter les envois et les essais de connexion, une empreinte chiffrée (HMAC) de l’adresse IP, jamais l’adresse elle-même ; pour les comptes d’administration, un journal des actions.",
          ],
        },
        {
          h: "Finalités et bases",
          p: [
            "Exécuter le contrat de voyage : réservation, paiement, organisation, échanges avec vous et avec nos prestataires sur place.",
            "Répondre à vos messages et demandes, avec votre consentement exprimé par l’envoi du formulaire.",
            "Obligations légales : comptabilité et pièces justificatives.",
            "Sécurité du site : prévention des abus et des intrusions.",
            "Vos données ne sont ni vendues ni louées, ni utilisées à des fins publicitaires ou de prospection.",
          ],
        },
        {
          h: "Destinataires et sous-traitants",
          p: [
            "Seules l’équipe de l’agence et, pour ce qui les concerne, nos prestataires de voyage en Tunisie (hébergements, guides, chauffeurs) reçoivent vos données.",
            "Prestataires techniques : Vercel (hébergement du site), Neon (base de données, hébergée aux États-Unis, région US East 2, Ohio), Google Gmail (envoi et réception des emails), Cloudflare Turnstile (vérification anti-robot des formulaires), Konnect (paiement en ligne, Tunisie), Sentry (signalement des erreurs techniques, sans cookies, en-têtes, adresses IP ni contenu des formulaires), et, si ses fonctions sont activées, un fournisseur d’IA (Anthropic, OpenAI ou Google Gemini : voir « Fonctions d’intelligence artificielle »).",
          ],
        },
        {
          h: "Fonctions d’intelligence artificielle",
          p: [
            "Si elles sont activées sur le site, deux fonctions utilisent un fournisseur d’IA (Anthropic, OpenAI ou Google Gemini, selon la configuration) : le composeur de voyage et la recherche par photo. Elles ne reposent pas sur un agent conversationnel et ne servent qu’à comprendre une demande : l’itinéraire, les étapes et les prix sont toujours assemblés par nos serveurs à partir de nos circuits et expériences réels.",
            "Composeur de voyage : la phrase que vous écrivez ou dictez est nettoyée (adresses email, numéros de téléphone, liens et longues suites de chiffres sont retirés) avant d’être transmise au fournisseur, seule, sans votre nom, vos coordonnées, votre adresse IP ni aucune donnée de compte. Elle n’est pas enregistrée par nos serveurs. Les réponses de l’IA sont limitées à quelques critères (régions, durée, mois, rythme, centres d’intérêt, budget) vérifiés avant d’être utilisés. Le nombre de compositions est limité à 10 par visiteur et par heure, au moyen de l’empreinte chiffrée de l’adresse IP décrite plus haut. Si vous cliquez sur « Recevoir ce voyage », vos coordonnées et l’itinéraire composé nous sont transmis comme une demande sur mesure (voir plus haut), jamais au fournisseur d’IA.",
            "Recherche par photo : l’image que vous déposez (5 Mo au maximum) est réduite et débarrassée de ses métadonnées (position GPS, appareil) dans votre navigateur puis sur notre serveur, transmise une seule fois au fournisseur d’IA pour y reconnaître un lieu probable parmi les photos de notre photothèque, puis oubliée : elle n’est jamais enregistrée, ni sur disque ni en base. Le résultat est une estimation, pas une certitude.",
            "Dictée vocale : le bouton microphone utilise la reconnaissance vocale de votre navigateur (Web Speech API). Selon le navigateur (Chrome, Edge, Safari), l’audio est traité par le service de reconnaissance de son éditeur, sans passer par notre site. Elle n’a lieu qu’après votre clic, et vous pouvez écrire à la place.",
            "Si le fournisseur est Google (Gemini, offre gratuite de Google AI Studio), Google est notre prestataire pour ces fonctions et, conformément aux conditions de cette offre, les requêtes qui lui sont envoyées (phrase nettoyée ou image réduite, sans aucune donnée personnelle) peuvent être utilisées par Google pour améliorer ses services. Le fournisseur d’IA peut traiter ces données hors de Tunisie, notamment aux États-Unis (voir « Transferts hors de Tunisie »). Si aucune clé n’est configurée, ces fonctions n’existent pas sur le site et aucune donnée n’est transmise.",
          ],
        },
        {
          h: "Transferts hors de Tunisie",
          p: [
            "Vercel, Neon, Google, Cloudflare, Sentry et, si ses fonctions sont activées, le fournisseur d’IA peuvent traiter des données hors de Tunisie, notamment dans l’Union européenne et aux États-Unis. La loi n° 2004-63 soumet le transfert de données personnelles vers l’étranger à l’autorisation de l’INPDP[[ (référence INPDP : {{inpdp}})]]. Konnect traite les paiements en Tunisie.",
          ],
        },
        {
          h: "Durée de conservation",
          p: [
            "Compte : jusqu’à sa suppression, à votre demande. Réservations et paiements : durée légale de conservation des pièces comptables. Messages et demandes : trois ans après le dernier échange.",
            "Empreintes d’adresse IP : un jour au plus. Signalements d’erreurs (Sentry) : selon la durée de l’offre gratuite, 30 jours. Journal des actions d’administration : tant que le compte d’administration existe.",
          ],
        },
        { h: "Cookies", p: ["Le site n’utilise que des cookies nécessaires : session de connexion, protection des formulaires et mémorisation de la langue. Cloudflare Turnstile peut lire des informations techniques du navigateur pour distinguer un humain d’un robot. Aucun cookie publicitaire ou de mesure d’audience : aucun consentement n’est donc demandé."] },
        { h: "Sécurité", p: ["Connexions chiffrées (HTTPS), mots de passe hachés, limitation des essais de connexion, confirmation de l’adresse email, double authentification pour l’administration, en-têtes de sécurité et politique de contenu stricte."] },
        {
          h: "Vos droits",
          p: [
            "Conformément à la loi n° 2004-63, vous pouvez accéder à vos données, les faire rectifier, compléter ou supprimer, et vous opposer à leur traitement pour des raisons légitimes. Vous pouvez corriger votre profil depuis votre espace client ; pour le reste, écrivez à {{email}}. Nous répondons dans un délai d’un mois, après vérification de votre identité.",
            "Si notre réponse ne vous satisfait pas, vous pouvez saisir l’INPDP (Instance nationale de protection des données personnelles, Tunis, www.inpdp.tn).",
          ],
        },
      ],
    },
    zh: {
      updated: PRIVACY_UPDATED,
      sections: [
        {
          h: "数据控制者",
          p: [
            "雅斯敏·达乌（Yasmine Dhaou），{{name}}创始人[[，地址：{{address}}]]。[[有关个人数据的任何问题，请联系 {{email}}。]]",
            "数据处理遵守 2004 年 7 月 27 日第 2004-63 号个人数据保护组织法，并受突尼斯国家个人数据保护局（INPDP）监督。[[INPDP 参考编号：{{inpdp}}。]]对居住在欧盟的旅客，同时适用《通用数据保护条例》（GDPR）。",
          ],
        },
        {
          h: "收集的数据",
          p: [
            "账户：姓名、邮箱、密码（绝不以明文保存，仅保存 bcrypt 散列值），以及您填写的电话、微信号与偏好语言。",
            "预订：线路、日期、人数、可选服务、备注、金额、付款状态与付款编号。银行卡信息在 Konnect 页面上填写，我们不会收到。",
            "留言与定制需求：姓名、邮箱、微信号、留言内容，以及您填写的旅行愿望、预算与日期。",
            "安全：为限制提交次数与登录尝试，我们保存 IP 地址的加密指纹（HMAC），从不保存 IP 地址本身；管理员账户的操作会记录在日志中。",
          ],
        },
        {
          h: "使用目的与依据",
          p: [
            "履行旅行合同：预订、付款、行程安排，以及与您和当地合作方（住宿、导游、司机）的沟通。",
            "回复您的留言与需求：您提交表单即表示同意。",
            "法定义务：会计记录与凭证。",
            "网站安全：防止滥用与入侵。",
            "我们不会出售或出租您的数据，也不会将其用于广告或营销。",
          ],
        },
        {
          h: "接收方与服务商",
          p: [
            "只有旅行社团队，以及与您行程相关的突尼斯当地合作方（住宿、导游、司机）会收到您的数据。",
            "技术服务商：Vercel（网站托管）、Neon（数据库，托管于美国俄亥俄州，US East 2 区域）、Google Gmail（收发邮件）、Cloudflare Turnstile（表单人机验证）、Konnect（突尼斯在线支付）、Sentry（技术错误报告，不含 Cookie、请求头、IP 地址或表单内容），以及（如已启用 AI 功能）AI 服务商（Anthropic、OpenAI 或 Google Gemini：见「人工智能功能」）。",
          ],
        },
        {
          h: "人工智能功能",
          p: [
            "如已启用，本网站有两项功能使用 AI 服务商（Anthropic、OpenAI 或 Google Gemini，视配置而定）：旅程构思器与以图寻地。它们不是聊天机器人，只用于理解您的需求：行程、景点与价格始终由我们的服务器根据真实的线路和体验拼出。",
            "旅程构思器：您输入或口述的那句话在发送前会先清理（移除邮箱地址、电话号码、链接与长串数字），并且单独发送，不含您的姓名、联系方式、IP 地址或任何账户数据。我们的服务器不保存这句话。AI 的回答只限于少数条件（地区、天数、月份、节奏、兴趣、预算），经核验后才会使用。每位访客每小时最多构思 10 次，依靠前文所述的 IP 地址加密指纹实现。如果您点击「接收此行程」，您的联系方式与所构思的行程会作为定制需求发送给我们（见前文），绝不会发送给 AI 服务商。",
            "以图寻地：您上传的图片（最大 5 MB）会先在您的浏览器、随后在我们的服务器上缩小并清除元数据（GPS 位置、设备信息），仅一次发送给 AI 服务商，在我们图库的照片中识别可能的地点，之后即被丢弃：绝不保存，无论在磁盘还是数据库。结果只是推测，并不确定。",
            "语音输入：麦克风按钮使用您浏览器的语音识别功能（Web Speech API）。视浏览器（Chrome、Edge、Safari）而定，音频由其厂商的识别服务处理，不经过本网站。仅在您点击后才会进行，您也可以改为手动输入。",
            "如服务商为 Google（Gemini，Google AI Studio 免费方案），Google 即为我们这些功能的服务商，并且按该方案的条款，发送给它的请求（经过清理的文字或缩小的图片，不含任何个人数据）可能被 Google 用于改进其服务。AI 服务商可能在突尼斯境外（尤其是美国）处理这些数据（见「向突尼斯境外传输」）。如未配置密钥，这些功能在网站上不存在，也不会传输任何数据。",
          ],
        },
        {
          h: "向突尼斯境外传输",
          p: [
            "Vercel、Neon、Google、Cloudflare、Sentry 以及（如已启用 AI 功能）AI 服务商可能在突尼斯境外（尤其是欧盟与美国）处理数据。第 2004-63 号法律规定，向境外传输个人数据须经 INPDP 批准[[（INPDP 参考编号：{{inpdp}}）]]。Konnect 在突尼斯境内处理付款。",
          ],
        },
        {
          h: "保存期限",
          p: [
            "账户：保存至您要求删除为止。预订与付款：按会计凭证的法定期限保存。留言与需求：最后一次沟通后保存三年。",
            "IP 地址指纹：最多一天。错误报告（Sentry）：按免费方案保存 30 天。管理员操作日志：在管理员账户存续期间保存。",
          ],
        },
        { h: "Cookie", p: ["本网站仅使用必要的 Cookie：登录会话、表单保护与语言偏好。Cloudflare Turnstile 可能读取浏览器的技术信息，以区分真人与机器人。不使用任何广告或统计类 Cookie，因此无需征求同意。"] },
        { h: "安全", p: ["全站 HTTPS 加密、密码散列存储、登录尝试次数限制、邮箱验证、管理员双重认证、安全响应头与严格的内容安全策略。"] },
        {
          h: "您的权利",
          p: [
            "根据第 2004-63 号法律，您有权查看、更正、补充或删除您的数据，并可基于正当理由反对数据处理。您可以在个人中心修改资料；其他请求请发送邮件至 {{email}}。我们会在核实身份后一个月内答复。",
            "如对答复不满意，您可以向突尼斯国家个人数据保护局（INPDP，突尼斯市，www.inpdp.tn）投诉。",
          ],
        },
      ],
    },
    en: {
      updated: PRIVACY_UPDATED,
      sections: [
        {
          h: "Data controller",
          p: [
            "Yasmine Dhaou, founder of {{name}}[[, {{address}}]]. [[For any question about your data: {{email}}.]]",
            "Processing is governed by Organic Law no. 2004-63 of 27 July 2004 on the protection of personal data, under the supervision of the Tunisian National Authority for the Protection of Personal Data (INPDP). [[INPDP reference: {{inpdp}}. ]]For travellers living in the European Union, the GDPR also applies.",
          ],
        },
        {
          h: "Data collected",
          p: [
            "Account: name, email address, password (never stored in clear: only a bcrypt hash is kept) and, if you provide them, phone, WeChat ID and preferred language.",
            "Bookings: tour, dates, number of travellers, options, notes, amounts, payment status and reference. Card details are entered on Konnect’s page and never reach us.",
            "Messages and tailor-made requests: name, email, WeChat ID, message, and the travel wishes, budget and dates you give.",
            "Security: to limit submissions and sign-in attempts, an encrypted fingerprint (HMAC) of the IP address, never the address itself; for administrator accounts, a log of actions.",
          ],
        },
        {
          h: "Purposes and grounds",
          p: [
            "Performing the travel contract: booking, payment, organisation, exchanges with you and with our partners on site.",
            "Answering your messages and requests, with the consent you give by sending the form.",
            "Legal obligations: accounting and supporting records.",
            "Site security: preventing abuse and intrusions.",
            "Your data is never sold or rented, nor used for advertising or marketing.",
          ],
        },
        {
          h: "Recipients and processors",
          p: [
            "Only the agency team and, for what concerns them, our travel partners in Tunisia (accommodation, guides, drivers) receive your data.",
            "Technical processors: Vercel (site hosting), Neon (database, hosted in the United States, US East 2 region, Ohio), Google Gmail (sending and receiving emails), Cloudflare Turnstile (anti-bot check on forms), Konnect (online payment, Tunisia), Sentry (technical error reports, without cookies, headers, IP addresses or form contents) and, if its features are enabled, an AI provider (Anthropic, OpenAI or Google Gemini: see “Artificial intelligence features”).",
          ],
        },
        {
          h: "Artificial intelligence features",
          p: [
            "When enabled on the site, two features use an AI provider (Anthropic, OpenAI or Google Gemini, depending on the configuration): the trip composer and the photo search. They are not a chatbot and only serve to understand a request: the itinerary, the stops and the prices are always assembled by our servers from our real circuits and experiences.",
            "Trip composer: the sentence you write or dictate is cleaned (email addresses, phone numbers, links and long strings of digits are removed) before it is sent to the provider, alone, without your name, contact details, IP address or any account data. Our servers do not store it. The AI’s answers are limited to a few criteria (regions, length, month, pace, interests, budget) that are checked before use. The number of compositions is limited to 10 per visitor and per hour, using the encrypted IP fingerprint described above. If you click “Receive this trip”, your contact details and the composed itinerary reach us as a tailor-made request (see above), never the AI provider.",
            "Photo search: the image you drop (5 MB at most) is shrunk and stripped of its metadata (GPS position, device) in your browser and then on our server, sent once to the AI provider to recognise a probable place among the photos of our library, then forgotten: it is never stored, neither on disk nor in the database. The result is an estimate, not a certainty.",
            "Voice dictation: the microphone button uses your browser’s speech recognition (Web Speech API). Depending on the browser (Chrome, Edge, Safari), the audio is processed by its maker’s recognition service, without going through our site. It only starts after your click, and you can type instead.",
            "If the provider is Google (Gemini, the free Google AI Studio tier), Google is our processor for these features and, under the terms of that tier, the requests sent to it (cleaned sentence or reduced image, never any personal data) may be used by Google to improve its services. The AI provider may process this data outside Tunisia, notably in the United States (see “Transfers outside Tunisia”). If no key is configured, these features do not exist on the site and no data is sent.",
          ],
        },
        {
          h: "Transfers outside Tunisia",
          p: [
            "Vercel, Neon, Google, Cloudflare, Sentry and, if its features are enabled, the AI provider may process data outside Tunisia, in particular in the European Union and the United States. Law no. 2004-63 makes any transfer of personal data abroad subject to the INPDP’s authorisation[[ (INPDP reference: {{inpdp}})]]. Konnect processes payments in Tunisia.",
          ],
        },
        {
          h: "Retention",
          p: [
            "Account: until you ask for its deletion. Bookings and payments: the legal retention period for accounting records. Messages and requests: three years after the last exchange.",
            "IP fingerprints: one day at most. Error reports (Sentry): 30 days, under the free plan. Administrator action log: as long as the administrator account exists.",
          ],
        },
        { h: "Cookies", p: ["The site only uses necessary cookies: sign-in session, form protection and language choice. Cloudflare Turnstile may read technical browser information to tell humans from bots. No advertising or analytics cookies, so no consent is asked."] },
        { h: "Security", p: ["Encrypted connections (HTTPS), hashed passwords, limited sign-in attempts, email address confirmation, two-factor authentication for administrators, security headers and a strict content security policy."] },
        {
          h: "Your rights",
          p: [
            "Under Law no. 2004-63, you can access your data, have it corrected, completed or deleted, and object to its processing on legitimate grounds. You can correct your profile from your client area; for anything else, write to {{email}}. We answer within one month, after checking your identity.",
            "If our answer does not satisfy you, you can refer the matter to the INPDP (National Authority for the Protection of Personal Data, Tunis, www.inpdp.tn).",
          ],
        },
      ],
    },
  },
};

/** `[[ … {{token}} … ]]` is kept only if every value inside is set; nothing is ever written in its place. */
const OPTIONAL = /\[\[(.*?)\]\]/g;
const TOKEN = /\{\{(name|address|phone|email|rne|matriculeFiscal|licenceOntt|inpdp)\}\}/g;

/** The legal documents with the company's own details filled in. */
export function buildLegal(company: Company): Docs {
  const values: Record<string, string | undefined> = {
    name: company.name ?? "Jasmin Secret",
    address: company.address,
    phone: company.phone,
    email: company.email,
    rne: company.rne,
    matriculeFiscal: company.matriculeFiscal,
    licenceOntt: company.licenceOntt,
    inpdp: company.inpdp,
  };
  const fill = (text: string) =>
    text
      .replace(OPTIONAL, (_, inner: string) => ([...inner.matchAll(TOKEN)].every((m) => values[m[1]]) ? inner : ""))
      .replace(TOKEN, (_, key: string) => values[key] ?? "")
      .trim();
  const out = {} as Docs;
  for (const doc of Object.keys(RAW) as (keyof Docs)[]) {
    out[doc] = {} as Docs[typeof doc];
    for (const locale of Object.keys(RAW[doc]) as Locale[]) {
      const d = RAW[doc][locale];
      out[doc][locale] = { updated: d.updated, sections: d.sections.map((sec) => ({ h: sec.h, p: sec.p.map(fill).filter(Boolean) })) };
    }
  }
  return out;
}
