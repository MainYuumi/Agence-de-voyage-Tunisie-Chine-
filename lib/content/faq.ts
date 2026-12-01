import type { Locale } from "../constants";

type Item = { q: string; a: string[] };

/**
 * Practical answers. Visa information checked in November 2026 against several
 * sources: Chinese ordinary passports, visa-free stay up to 90 days, for groups
 * since 2017, extended to individual travellers in 2023; hotel booking and return
 * ticket required at the border.
 */
export const FAQ: Record<Locale, Item[]> = {
  fr: [
    {
      q: "Faut-il un visa ?",
      a: [
        "Les titulaires d’un passeport chinois ordinaire peuvent entrer en Tunisie sans visa pour un séjour touristique de 90 jours maximum. L’exemption, en vigueur depuis 2017 pour les voyageurs en groupe, a été étendue aux voyageurs individuels en 2023. Les ressortissants de l’Union européenne sont également exemptés de visa pour 90 jours.",
        "Prévoyez un passeport valable au moins six mois après la date d’arrivée. La réservation d’hôtel et le billet retour sont exigés à la frontière : gardez-les sur vous. Nous vous envoyons une attestation de voyage avec la confirmation.",
      ],
    },
    {
      q: "Quelle est la meilleure saison ?",
      a: [
        "Les trois régions se relaient, il y a donc toujours une Tunisie de saison. Le Sud et le désert : d’octobre à avril ; mars et avril sont nos mois préférés, octobre et novembre la saison des dattes ; de juin à septembre, il dépasse souvent 40 °C. Le Sahel : de mai à octobre, la mer est bonne dès juin et le festival d’El Jem a lieu en juillet et août. Le Nord : d’avril à juin et de septembre à octobre pour marcher ; en janvier et février, la neige tombe certaines années à Aïn Draham.",
        "En hiver, les nuits au désert peuvent descendre près de 0 °C. Nous fournissons duvets et couvertures au campement.",
      ],
    },
    {
      q: "Quel temps fait-il dans chaque région ?",
      a: [
        "Le Nord (Kroumirie, Tabarka, Dougga) : hivers frais et pluvieux, 8 à 14 °C le jour, neige certaines années à Aïn Draham, à 800 mètres d’altitude ; étés doux, souvent sous 30 °C.",
        "Le Sahel (Monastir, Sousse, Mahdia) : climat méditerranéen, 12 à 18 °C en hiver, 28 à 33 °C en été avec la brise de mer.",
        "Le Sud (Tozeur, Douz, Djerba) : 18 à 22 °C le jour en hiver, nuits froides ; en été, souvent plus de 40 °C à l’intérieur des terres, un peu moins à Djerba grâce à la mer.",
      ],
    },
    {
      q: "Est-ce sûr de voyager dans le Sud ?",
      a: [
        "Les régions de nos circuits sont régulièrement visitées et nos itinéraires restent dans les zones ouvertes au tourisme. Certaines zones frontalières sont soumises à autorisation : nous ne nous y rendons pas.",
        "Consultez avant le départ les conseils aux voyageurs de votre pays. Vous êtes accompagnés en permanence par votre chauffeur et votre guide, et notre bureau de Monastir est joignable 24 h/24.",
      ],
    },
    {
      q: "Internet et téléphone fonctionnent-ils ?",
      a: [
        "Oui. Une carte SIM locale (Ooredoo, Orange ou Tunisie Telecom) s’achète à l’aéroport avec votre passeport ; nous pouvons en préparer une à votre arrivée. WeChat, Alipay et les applications chinoises fonctionnent normalement avec une connexion de données.",
        "Le réseau est bon dans les villes et les oasis, irrégulier dans le Grand Erg. Le campement dispose d’un téléphone satellite pour les urgences.",
      ],
    },
    {
      q: "Quelle monnaie utiliser ?",
      a: [
        "La monnaie est le dinar tunisien (TND). Elle ne se change qu’en Tunisie : bureaux de change de l’aéroport, banques et hôtels. Conservez vos reçus de change pour reconvertir vos dinars en partant.",
        "Les cartes Visa et Mastercard sont acceptées dans les hôtels et certains restaurants ; prévoyez des espèces pour les souks et les pourboires. WeChat Pay et Alipay ne sont presque pas acceptés sur place : ils servent ici au règlement de votre voyage.",
      ],
    },
    {
      q: "Quelles prises électriques ?",
      a: [
        "Prises de type C et E, 230 V, 50 Hz. Les fiches chinoises plates (types A et I) ne rentrent pas : prévoyez un adaptateur. Les chargeurs de téléphone et d’ordinateur acceptent généralement 230 V.",
      ],
    },
    {
      q: "Comment venir depuis la Chine ?",
      a: [
        "Les trajets habituels passent par une correspondance, par exemple à Istanbul, Doha, Dubaï ou Paris, vers Tunis-Carthage ou Djerba-Zarzis. Nos circuits démarrent à l’aéroport qui convient le mieux à votre vol.",
      ],
    },
    {
      q: "Peut-on manger chinois ?",
      a: [
        "Oui, avec l’option cuisine chinoise : un repas par jour préparé par notre cuisinière, y compris au campement. Signalez-nous allergies et régimes dans les remarques de réservation.",
      ],
    },
  ],
  zh: [
    {
      q: "需要签证吗？",
      a: [
        "持中国普通护照可免签入境突尼斯，以旅游为目的停留不超过 90 天。该免签政策自 2017 年起适用于团队游客，2023 年起扩展至个人游客。",
        "请确保护照自入境之日起有效期不少于六个月。入境时须出示酒店预订和返程机票，请随身携带。我们会随确认邮件一并提供行程证明。",
      ],
    },
    {
      q: "什么季节最好？",
      a: [
        "三个地区的季节正好互补，所以全年都有适合出行的地方。南部和沙漠：10 月至次年 4 月，我们最推荐 3、4 月，10、11 月是椰枣收获季；6 月至 9 月常超过 40 摄氏度。萨赫勒海岸：5 月至 10 月，海水 6 月起变暖，7、8 月有杰姆音乐节。北部：4 月至 6 月、9 月至 10 月最宜徒步；1、2 月艾因德拉哈姆有时下雪。",
        "冬季沙漠夜间可能接近 0 摄氏度，营地会提供睡袋和毛毯。",
      ],
    },
    {
      q: "各地区的天气如何？",
      a: [
        "北部（克鲁米里、塔巴尔卡、杜加）：冬季凉爽多雨，白天 8 至 14 摄氏度，海拔八百米的艾因德拉哈姆有些年份会下雪；夏季温和，常在 30 摄氏度以下。",
        "萨赫勒（莫纳斯提尔、苏塞、马赫迪耶）：地中海气候，冬季 12 至 18 摄氏度，夏季 28 至 33 摄氏度，有海风。",
        "南部（托泽尔、杜兹、杰尔巴岛）：冬季白天 18 至 22 摄氏度、夜间寒冷；夏季内陆常超过 40 摄氏度，杰尔巴岛因海风稍凉。",
      ],
    },
    {
      q: "去南部安全吗？",
      a: [
        "我们线路所经地区经常有游客到访，行程只在对游客开放的区域内进行。部分边境地区需要特别许可，我们不会前往。",
        "出发前请查看中国外交部发布的旅行提醒。全程有司机和导游陪同，莫纳斯提尔办公室 24 小时可联络。",
      ],
    },
    {
      q: "网络和电话能用吗？",
      a: [
        "可以。机场可凭护照购买当地电话卡（Ooredoo、Orange 或 Tunisie Telecom），我们也可以提前为您准备。有流量即可正常使用微信、支付宝等中国应用。",
        "城市和绿洲信号良好，大沙漠深处信号不稳定。营地配有卫星电话以备急需。",
      ],
    },
    {
      q: "当地用什么货币？",
      a: [
        "当地货币为突尼斯第纳尔（TND），只能在突尼斯境内兑换：机场兑换处、银行和酒店均可。请保留兑换凭证，离境时可凭此换回。",
        "酒店和部分餐厅可刷 Visa、Mastercard；集市购物和小费请准备现金。当地几乎不支持微信支付和支付宝，它们在这里仅用于支付您的旅行费用。",
      ],
    },
    {
      q: "电源插座是什么类型？",
      a: ["插座为 C 型和 E 型，电压 230 伏，频率 50 赫兹。中国的扁脚插头（A 型、I 型）无法直接使用，请携带转换插头。手机和电脑充电器一般支持 230 伏。"],
    },
    {
      q: "从中国怎么去？",
      a: ["通常需要转机，例如经伊斯坦布尔、多哈、迪拜或巴黎，飞往突尼斯-迦太基机场或杰尔巴-扎尔吉斯机场。我们的线路会从最适合您航班的机场出发。"],
    },
    {
      q: "能吃到中餐吗？",
      a: ["可以。选择“中餐”服务后，我们的厨师每天为您准备一餐中餐，在沙漠营地也不例外。如有过敏或饮食禁忌，请在预订备注中告诉我们。"],
    },
  ],
  en: [
    {
      q: "Do I need a visa?",
      a: [
        "Holders of an ordinary Chinese passport can enter Tunisia visa-free for tourist stays of up to 90 days. The exemption has applied to group travellers since 2017 and was extended to independent travellers in 2023. EU, UK and many other nationals are also visa-exempt for 90 days.",
        "Carry a passport valid for at least six months after arrival. A hotel booking and a return ticket are required at the border, so keep them with you. We send a travel certificate with your confirmation.",
      ],
    },
    {
      q: "When is the best season?",
      a: [
        "The three regions complement each other, so there is always somewhere in season. The South and the desert: October to April; March and April are our favourites and October–November is the date harvest; June to September often passes 40 °C. The Sahel coast: May to October, with the sea warm from June and the El Jem festival in July and August. The North: April to June and September to October for walking; in January and February, Ain Draham sometimes gets snow.",
        "In winter, desert nights can approach 0 °C. Sleeping bags and blankets are provided at camp.",
      ],
    },
    {
      q: "What is the weather like in each region?",
      a: [
        "The North (Kroumirie, Tabarka, Dougga): cool, rainy winters, 8 to 14 °C by day, with snow some years at Ain Draham, 800 metres up; mild summers, often under 30 °C.",
        "The Sahel (Monastir, Sousse, Mahdia): Mediterranean, 12 to 18 °C in winter, 28 to 33 °C in summer with a sea breeze.",
        "The South (Tozeur, Douz, Djerba): 18 to 22 °C by day in winter with cold nights; inland summers often pass 40 °C, Djerba a little cooler thanks to the sea.",
      ],
    },
    {
      q: "Is it safe to travel in the South?",
      a: [
        "The regions on our journeys are regularly visited and our routes stay within areas open to tourism. Some border zones require permits; we do not go there.",
        "Check your government’s travel advice before you leave. Your driver and guide are with you throughout, and our Monastir office can be reached 24 hours a day.",
      ],
    },
    {
      q: "Will my phone and the internet work?",
      a: [
        "Yes. A local SIM card (Ooredoo, Orange or Tunisie Telecom) can be bought at the airport with your passport; we can have one ready on arrival. WeChat, Alipay and Chinese apps work normally on mobile data.",
        "Coverage is good in towns and oases, patchy deep in the Grand Erg. The camp has a satellite phone for emergencies.",
      ],
    },
    {
      q: "What currency should I use?",
      a: [
        "The currency is the Tunisian dinar (TND), which can only be exchanged inside Tunisia: airport bureaux, banks and hotels. Keep your exchange receipts to change dinars back when you leave.",
        "Visa and Mastercard are accepted in hotels and some restaurants; bring cash for souks and tips. WeChat Pay and Alipay are hardly accepted locally: here they are for paying for your journey.",
      ],
    },
    {
      q: "What are the plugs?",
      a: ["Type C and E sockets, 230 V, 50 Hz. Flat-pin Chinese plugs (types A and I) do not fit, so bring an adapter. Phone and laptop chargers usually accept 230 V."],
    },
    {
      q: "How do I get there from China?",
      a: ["Usual routes involve a connection, for example in Istanbul, Doha, Dubai or Paris, to Tunis-Carthage or Djerba-Zarzis. Our journeys start from whichever airport suits your flight."],
    },
    {
      q: "Can I eat Chinese food?",
      a: ["Yes, with the Chinese cuisine option: one meal a day cooked by our cook, including at the desert camp. Let us know about allergies and diets in the booking notes."],
    },
  ],
};
