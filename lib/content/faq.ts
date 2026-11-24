import type { Locale } from "../constants";

type Item = { q: string; a: string[] };

/**
 * Practical answers. Visa information checked in November 2026 against several
 * sources (Chinese ordinary passports: visa-free stay up to 90 days since 2023);
 * sources differ on supporting documents, hence the advice to carry them.
 */
export const FAQ: Record<Locale, Item[]> = {
  fr: [
    {
      q: "Faut-il un visa ?",
      a: [
        "Les titulaires d’un passeport chinois ordinaire peuvent entrer en Tunisie sans visa pour un séjour touristique de 90 jours maximum, mesure en vigueur depuis 2023. Les ressortissants de l’Union européenne sont également exemptés de visa pour 90 jours.",
        "Prévoyez un passeport valable au moins six mois après la date d’arrivée, votre billet retour et la confirmation de vos hébergements : les sources divergent sur ce qui est demandé à la frontière, mieux vaut les avoir sur vous. Nous vous envoyons une attestation de voyage avec la confirmation.",
      ],
    },
    {
      q: "Quelle est la meilleure saison ?",
      a: [
        "D’octobre à avril pour le Sud et le désert. Mars et avril sont nos mois préférés ; octobre et novembre sont la saison des dattes. De juin à septembre, la chaleur dans le Sud dépasse souvent 40 °C : nous proposons alors le Nord et Djerba.",
        "En hiver, les nuits au désert peuvent descendre près de 0 °C. Nous fournissons duvets et couvertures au campement.",
      ],
    },
    {
      q: "Est-ce sûr de voyager dans le Sud ?",
      a: [
        "Les régions de nos circuits sont régulièrement visitées et nos itinéraires restent dans les zones ouvertes au tourisme. Certaines zones frontalières sont soumises à autorisation : nous ne nous y rendons pas.",
        "Consultez avant le départ les conseils aux voyageurs de votre pays. Vous êtes accompagnés en permanence par votre chauffeur et votre guide, et notre bureau de Tozeur est joignable 24 h/24.",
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
        "Oui, avec l’option cuisine chinoise : un repas par jour préparé par Mme Zhou, notre cuisinière, y compris au campement. Signalez-nous allergies et régimes dans les remarques de réservation.",
      ],
    },
  ],
  zh: [
    {
      q: "需要签证吗？",
      a: [
        "自 2023 年起，持中国普通护照可免签入境突尼斯，以旅游为目的停留不超过 90 天。",
        "请确保护照自入境之日起有效期不少于六个月，并随身携带返程机票和酒店预订确认。不同来源对边检要求的说法不一，建议备齐。我们会随确认邮件一并提供行程证明。",
      ],
    },
    {
      q: "什么季节最好？",
      a: [
        "南部和沙漠的最佳季节是 10 月至次年 4 月。我们最推荐 3、4 月；10、11 月是椰枣收获季。6 月至 9 月南部气温常超过 40 摄氏度，这段时间我们只安排北部和杰尔巴岛。",
        "冬季沙漠夜间可能接近 0 摄氏度，营地会提供睡袋和毛毯。",
      ],
    },
    {
      q: "去南部安全吗？",
      a: [
        "我们线路所经地区经常有游客到访，行程只在对游客开放的区域内进行。部分边境地区需要特别许可，我们不会前往。",
        "出发前请查看中国外交部发布的旅行提醒。全程有司机和导游陪同，托泽尔办公室 24 小时可联络。",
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
      a: ["可以。选择“中餐”服务后，我们的厨师周阿姨每天为您准备一餐中餐，在沙漠营地也不例外。如有过敏或饮食禁忌，请在预订备注中告诉我们。"],
    },
  ],
  en: [
    {
      q: "Do I need a visa?",
      a: [
        "Holders of an ordinary Chinese passport can enter Tunisia visa-free for tourist stays of up to 90 days, a measure in force since 2023. EU, UK and many other nationals are also visa-exempt for 90 days.",
        "Carry a passport valid for at least six months after arrival, your return ticket and your hotel confirmations: sources differ on what border officers ask for, so it is best to have them. We send a travel certificate with your confirmation.",
      ],
    },
    {
      q: "When is the best season?",
      a: [
        "October to April for the South and the desert. March and April are our favourite months; October and November are the date harvest. From June to September the South often passes 40 °C, so we only run the North and Djerba.",
        "In winter, desert nights can approach 0 °C. Sleeping bags and blankets are provided at camp.",
      ],
    },
    {
      q: "Is it safe to travel in the South?",
      a: [
        "The regions on our journeys are regularly visited and our routes stay within areas open to tourism. Some border zones require permits; we do not go there.",
        "Check your government’s travel advice before you leave. Your driver and guide are with you throughout, and our Tozeur office can be reached 24 hours a day.",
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
      a: ["Yes, with the Chinese cuisine option: one meal a day cooked by Mrs Zhou, our chef, including at the desert camp. Let us know about allergies and diets in the booking notes."],
    },
  ],
};
