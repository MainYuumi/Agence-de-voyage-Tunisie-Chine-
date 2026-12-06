import type { PhotoKey } from "../../lib/images";

type L3 = { zh: string; fr: string; en: string };
type Day = {
  place: string;
  lat: number;
  lng: number;
  title: L3;
  text: L3;
  /** Slug of a recommended address (prisma/seed-data/lodgings.ts) for this night. */
  lodging?: string;
};

export type TourSeed = {
  slug: string;
  title: L3;
  subtitle: L3;
  description: L3;
  included: L3;
  excluded: L3;
  accommodations: L3;
  whyLove: L3;
  region: string; // NORD | SAHEL | SUD | TROIS (crosses all three)
  theme: string;
  /** Best times of year, comma-separated (SEASONS in lib/constants.ts). */
  seasons: string;
  /** Withdrawn from sale: kept in the database (bookings point at it) but unpublished. */
  retired?: boolean;
  durationDays: number;
  priceEur: number;
  singleSupplementEur: number;
  hero: PhotoKey;
  gallery: PhotoKey[];
  featured: boolean;
  days: Day[];
};

export const INCLUDED_COMMON: L3 = {
  zh: "专属车辆与司机，全程\n法语导游，全程\n行程所列住宿，含早餐\n行程所列晚餐\n景点门票与当地向导费\n托泽尔或杰尔巴办公室 24 小时紧急联络",
  fr: "Véhicule privé avec chauffeur, tout le séjour\nGuide francophone, tout le séjour\nHébergements indiqués, petits-déjeuners inclus\nDîners indiqués au programme\nEntrées des sites et guides locaux\nAssistance 24 h/24 depuis notre bureau de Tozeur",
  en: "Private vehicle and driver throughout\nFrench-speaking guide throughout\nAccommodation as listed, breakfast included\nDinners as listed in the programme\nSite entrance fees and local guides\n24-hour assistance from our Tozeur office",
};

export const EXCLUDED_COMMON: L3 = {
  zh: "国际机票\n旅行保险（强烈建议购买）\n未列明的午餐与饮品\n小费\n普通话导游、中餐与机场接送（可选加购）",
  fr: "Vols internationaux\nAssurance voyage (vivement recommandée)\nDéjeuners et boissons non mentionnés\nPourboires\nGuide mandarinophone, cuisine chinoise et transferts aéroport (en option)",
  en: "International flights\nTravel insurance (strongly recommended)\nLunches and drinks not listed\nTips\nMandarin-speaking guide, Chinese cuisine and airport transfers (optional extras)",
};

export const TOURS: TourSeed[] = [
  {
    slug: "ksour-et-etoiles-du-sud",
    title: { zh: "南方谷仓与星空", fr: "Ksour et étoiles du Sud", en: "Ksour and Southern Stars" },
    subtitle: {
      zh: "从杰尔巴岛到托泽尔，穿过柏柏尔山村、设防谷仓与沙漠营地",
      fr: "De Djerba à Tozeur, par les villages berbères, les greniers fortifiés et un camp dans les dunes",
      en: "From Djerba to Tozeur, through Berber villages, fortified granaries and a camp in the dunes",
    },
    description: {
      zh: "这条线路沿着达哈尔山脉一路向西。马特马塔的人家至今住在挖入地下的庭院里；舍尼尼的清真寺建在山脊上，俯瞰整片平原；泰塔温周围的谷仓“卡斯尔”曾为半游牧部落储存一年的粮食。\n\n第五天起进入沙漠：在卡斯尔吉兰的温泉边过夜，再穿越沙丘前往杜兹。最后一天，日出时横穿杰里德盐湖，抵达托泽尔。",
      fr: "Ce circuit suit la chaîne du Dahar vers l’ouest. À Matmata, des familles vivent encore autour de cours creusées dans le sol. À Chenini, la mosquée tient sur la crête au-dessus de la plaine. Autour de Tataouine, les ksour gardaient l’orge et l’huile des tribus semi-nomades pour l’année.\n\nÀ partir du cinquième jour, le désert : une nuit près de la source chaude de Ksar Ghilane, puis la traversée des dunes jusqu’à Douz. Le dernier matin, le chott el-Jérid au lever du soleil, jusqu’à Tozeur.",
      en: "This route follows the Dahar range westwards. In Matmata, families still live around courtyards dug into the ground. In Chenini the mosque sits on the ridge above the plain. Around Tataouine, the ksour held a year of barley and oil for semi-nomadic tribes.\n\nFrom day five, the desert: a night by the hot spring of Ksar Ghilane, then across the dunes to Douz. On the last morning, Chott el Djerid at sunrise, all the way to Tozeur.",
    },
    included: INCLUDED_COMMON,
    excluded: EXCLUDED_COMMON,
    accommodations: {
      zh: "杰尔巴岛 · 胡姆苏克老城内的庭院民宿（1 晚）\n马特马塔 · 修复后的穴居客房（1 晚）\n泰塔温 · 山村客栈（2 晚）\n卡斯尔吉兰 · 私人帐篷营地（1 晚）\n杜兹 · 棕榈林中的小酒店（1 晚）\n托泽尔 · 老城砖砌宅院（1 晚）",
      fr: "Djerba · maison d’hôtes à patio dans la médina de Houmt Souk (1 nuit)\nMatmata · chambres troglodytes restaurées (1 nuit)\nTataouine · auberge de village (2 nuits)\nKsar Ghilane · campement privé sous tente (1 nuit)\nDouz · petit hôtel dans la palmeraie (1 nuit)\nTozeur · maison de briques dans la vieille ville (1 nuit)",
      en: "Djerba · courtyard guesthouse in the Houmt Souk medina (1 night)\nMatmata · restored troglodyte rooms (1 night)\nTataouine · village inn (2 nights)\nKsar Ghilane · private tented camp (1 night)\nDouz · small hotel in the palm grove (1 night)\nTozeur · brick house in the old town (1 night)",
    },
    whyLove: {
      zh: "在地下穴居里与当地人家共进晚餐\n舍尼尼山脊上的清晨，几乎没有其他游客\n卡斯尔吉兰沙漠中的天然温泉\n日出时横穿杰里德盐湖",
      fr: "Dîner chez une famille, dans une maison creusée sous terre\nUn matin à Chenini, presque sans autres visiteurs\nLa source chaude en plein désert de Ksar Ghilane\nLe chott el-Jérid traversé au lever du soleil",
      en: "Dinner with a family in a house dug underground\nA morning in Chenini with hardly any other visitors\nThe hot spring in the desert at Ksar Ghilane\nCrossing Chott el Djerid at sunrise",
    },
    region: "SUD",
    theme: "ksour",
    seasons: "autumn,winter,spring,desert",
    durationDays: 8,
    priceEur: 5880,
    singleSupplementEur: 880,
    hero: "tataouineKsar",
    gallery: ["ksarOuledSoltane", "cheniniDoor", "matmataTroglodyte", "chenini", "ksarHadada"],
    featured: true,
    days: [
      {
        place: "Houmt Souk, Djerba",
        lat: 33.875,
        lng: 10.857,
        title: { zh: "抵达杰尔巴岛", fr: "Arrivée à Djerba", en: "Arrival in Djerba" },
        text: {
          zh: "司机在机场迎接。入住胡姆苏克老城的庭院民宿，傍晚在集市散步，晚餐吃岛上的鱼。",
          fr: "Accueil à l’aéroport. Installation dans une maison à patio de Houmt Souk, promenade dans les souks en fin de journée, dîner de poisson de l’île.",
          en: "Met at the airport. Check in to a courtyard house in Houmt Souk, an evening walk through the souks, dinner of island fish.",
        },
      },
      {
        place: "Matmata",
        lat: 33.544,
        lng: 9.968,
        title: { zh: "渡海前往马特马塔", fr: "Le bac, puis Matmata", en: "The ferry, then Matmata" },
        text: {
          zh: "从阿吉姆乘渡轮离岛，向南进入山区。下午参观仍有人居住的穴居，晚上在一户人家的地下庭院用餐。",
          fr: "Bac d’Ajim vers le continent, puis la route des montagnes. L’après-midi, visite de maisons troglodytes encore habitées ; dîner dans la cour souterraine d’une famille.",
          en: "The Ajim ferry to the mainland, then the mountain road. In the afternoon, troglodyte houses still lived in; dinner in a family’s underground courtyard.",
        },
      },
      {
        place: "Toujane · Tataouine",
        lat: 32.929,
        lng: 10.451,
        title: { zh: "图扎讷山村", fr: "Le village de Toujane", en: "The village of Toujane" },
        text: {
          zh: "沿山路前往图扎讷，村里妇女仍在织毯。午后抵达泰塔温，入住山村客栈。",
          fr: "Route de crête jusqu’à Toujane, où les femmes tissent encore les tapis du village. Arrivée à Tataouine l’après-midi.",
          en: "A ridge road to Toujane, where women still weave the village rugs. Arrival in Tataouine in the afternoon.",
        },
      },
      {
        place: "Chenini · Guermessa",
        lat: 32.911,
        lng: 10.263,
        title: { zh: "舍尼尼与盖尔迈萨", fr: "Chenini et Guermessa", en: "Chenini and Guermessa" },
        text: {
          zh: "清晨登上舍尼尼，看山脊上的白色清真寺。下午前往几乎被遗弃的盖尔迈萨，与看守人喝茶。",
          fr: "Montée à Chenini tôt le matin, jusqu’à la mosquée blanche sur la crête. L’après-midi, Guermessa presque abandonné, et un thé avec son gardien.",
          en: "An early climb in Chenini to the white mosque on the ridge. In the afternoon, near-deserted Guermessa and tea with its caretaker.",
        },
      },
      {
        place: "Ksar Ghilane",
        lat: 32.989,
        lng: 9.633,
        title: { zh: "谷仓与温泉", fr: "Greniers et source chaude", en: "Granaries and a hot spring" },
        text: {
          zh: "参观乌拉德苏尔坦谷仓，然后驶入沙漠，前往卡斯尔吉兰。傍晚在温泉中泡一会儿，夜宿私人营地。",
          fr: "Ksar Ouled Soltane et ses greniers étagés, puis la piste vers Ksar Ghilane. Bain dans la source chaude au coucher du soleil, nuit au campement privé.",
          en: "Ksar Ouled Soltane and its granaries, then the track to Ksar Ghilane. A soak in the hot spring at sunset, a night at the private camp.",
        },
      },
      {
        place: "Douz",
        lat: 33.457,
        lng: 9.02,
        title: { zh: "穿越沙丘到杜兹", fr: "Les dunes jusqu’à Douz", en: "Across the dunes to Douz" },
        text: {
          zh: "四驱车穿越大东方沙海边缘前往杜兹。晚上远离灯光，由向导讲解星空。",
          fr: "Traversée en 4x4 de la bordure du Grand Erg oriental jusqu’à Douz. Le soir, lecture du ciel loin des lumières avec notre guide.",
          en: "By 4x4 along the edge of the Grand Erg Oriental to Douz. In the evening, reading the sky far from any lights with our guide.",
        },
      },
      {
        place: "Chott el-Jérid · Tozeur",
        lat: 33.919,
        lng: 8.134,
        title: { zh: "杰里德盐湖", fr: "Le chott el-Jérid", en: "Chott el Djerid" },
        text: {
          zh: "日出前出发，横穿盐湖六十公里。下午乘马车游览托泽尔棕榈林。",
          fr: "Départ avant l’aube, soixante kilomètres en ligne droite sur le lac salé. L’après-midi, la palmeraie de Tozeur en calèche.",
          en: "Leave before dawn for sixty straight kilometres across the salt lake. In the afternoon, Tozeur’s palm grove by horse carriage.",
        },
      },
      {
        place: "Tozeur",
        lat: 33.939,
        lng: 8.11,
        title: { zh: "离开托泽尔", fr: "Départ de Tozeur", en: "Leaving Tozeur" },
        text: {
          zh: "上午自由活动，在老城砖砌小巷中散步。送往托泽尔-内夫塔机场。",
          fr: "Matinée libre dans les ruelles de brique de la vieille ville. Transfert à l’aéroport de Tozeur-Nefta.",
          en: "A free morning in the brick lanes of the old town. Transfer to Tozeur-Nefta airport.",
        },
      },
    ],
  },
  {
    slug: "oasis-de-montagne",
    title: { zh: "山地绿洲", fr: "Oasis de montagne", en: "Mountain Oases" },
    subtitle: {
      zh: "舍比卡、塔梅尔扎与米德斯：阿尔及利亚边境的峡谷与泉水",
      fr: "Chebika, Tamerza et Midès : gorges et sources à la frontière algérienne",
      en: "Chebika, Tamerza and Midès: gorges and springs on the Algerian border",
    },
    description: {
      zh: "托泽尔以北，山脉突然从平原升起。泉水从岩石中流出，在峡谷底部养活了一片片棕榈林。1969 年的洪水后，旧村被遗弃，石屋至今仍在。\n\n五天时间足够慢慢看：早上在峡谷步行，下午回到托泽尔的庭院休息，傍晚去内夫塔看棕榈林“花篮”。",
      fr: "Au nord de Tozeur, la montagne surgit de la plaine. L’eau sort de la roche et nourrit des palmeraies au fond des gorges. Après les crues de 1969, les vieux villages ont été abandonnés ; leurs maisons de pierre sont toujours là.\n\nCinq jours pour prendre le temps : marche dans les gorges le matin, repos dans un patio de Tozeur l’après-midi, la corbeille de Nefta au coucher du soleil.",
      en: "North of Tozeur, the mountains rise straight out of the plain. Water runs out of the rock and feeds palm groves at the bottom of the gorges. After the floods of 1969 the old villages were abandoned; their stone houses still stand.\n\nFive days to take it slowly: walks in the gorges in the morning, rest in a Tozeur courtyard in the afternoon, the Nefta corbeille at sunset.",
    },
    included: INCLUDED_COMMON,
    excluded: EXCLUDED_COMMON,
    accommodations: {
      zh: "托泽尔 · 老城砖砌宅院，带庭院（3 晚）\n塔梅尔扎 · 俯瞰旧村的山间酒店（1 晚）",
      fr: "Tozeur · maison de briques à patio dans la vieille ville (3 nuits)\nTamerza · hôtel de montagne face au vieux village (1 nuit)",
      en: "Tozeur · brick courtyard house in the old town (3 nights)\nTamerza · mountain hotel facing the old village (1 night)",
    },
    whyLove: {
      zh: "舍比卡的泉水从岩石中流出\n住在可以俯瞰塔梅尔扎旧村的房间\n米德斯峡谷边缘的清晨步行\n内夫塔“花篮”的日落",
      fr: "L’eau qui sort de la roche à Chebika\nUne chambre face au vieux Tamerza\nLa marche du matin au bord du canyon de Midès\nLe coucher du soleil sur la corbeille de Nefta",
      en: "Water running out of the rock at Chebika\nA room facing old Tamerza\nA morning walk on the rim of the Midès canyon\nSunset over the Nefta corbeille",
    },
    region: "SUD",
    theme: "oasis",
    seasons: "autumn,winter,spring,desert",
    durationDays: 5,
    priceEur: 3880,
    singleSupplementEur: 580,
    hero: "chebikaRock",
    gallery: ["tamerzaFalls", "midesCanyon", "tozeurOldTown", "neftaCorbeille"],
    featured: false,
    days: [
      {
        place: "Tozeur",
        lat: 33.919,
        lng: 8.134,
        title: { zh: "抵达托泽尔", fr: "Arrivée à Tozeur", en: "Arrival in Tozeur" },
        text: {
          zh: "接机后入住老城宅院。傍晚乘马车游览棕榈林，了解绿洲的三层种植。",
          fr: "Accueil et installation dans la vieille ville. En fin de journée, la palmeraie en calèche et ses trois étages de culture.",
          en: "Met and settled in the old town. Late afternoon, the palm grove by carriage and its three tiers of cultivation.",
        },
      },
      {
        place: "Chebika · Tamerza",
        lat: 34.389,
        lng: 7.944,
        title: { zh: "舍比卡与塔梅尔扎", fr: "Chebika et Tamerza", en: "Chebika and Tamerza" },
        text: {
          zh: "上午沿舍比卡的泉水溯源而上。下午抵达塔梅尔扎，从酒店房间就能看到旧村。",
          fr: "Le matin, remontée du ruisseau de Chebika jusqu’à sa source. L’après-midi, Tamerza, avec vue sur le vieux village depuis la chambre.",
          en: "In the morning, up the Chebika stream to its source. In the afternoon, Tamerza, with the old village in view from your room.",
        },
      },
      {
        place: "Midès · Nefta",
        lat: 33.873,
        lng: 7.877,
        title: { zh: "米德斯峡谷与内夫塔", fr: "Canyon de Midès et Nefta", en: "Midès canyon and Nefta" },
        text: {
          zh: "清晨沿米德斯峡谷边缘步行。回程经过内夫塔，日落时俯瞰“花篮”棕榈林。",
          fr: "Marche matinale au bord du canyon de Midès. Retour par Nefta pour voir la corbeille au coucher du soleil.",
          en: "An early walk along the rim of the Midès canyon. Back via Nefta to see the corbeille at sunset.",
        },
      },
      {
        place: "Ong Jemel",
        lat: 34.04,
        lng: 7.97,
        title: { zh: "盐湖与驼峰岩", fr: "Le chott et Ong Jemel", en: "The chott and Ong Jemel" },
        text: {
          zh: "黎明到盐湖边看日出。下午前往“骆驼脖子”岩，那里曾是电影外景地。",
          fr: "Lever du soleil au bord du chott. L’après-midi, le rocher d’Ong Jemel, le « cou du chameau », ancien décor de cinéma.",
          en: "Sunrise at the edge of the chott. In the afternoon, the Ong Jemel rock, the “camel’s neck”, once a film set.",
        },
      },
      {
        place: "Tozeur",
        lat: 33.939,
        lng: 8.11,
        title: { zh: "离开", fr: "Départ", en: "Departure" },
        text: {
          zh: "参观达尔谢赖特博物馆后送往机场。",
          fr: "Visite du musée Dar Cherait, puis transfert à l’aéroport.",
          en: "A visit to the Dar Cherait museum, then the airport transfer.",
        },
      },
    ],
  },
  {
    slug: "sahara-prive-douz",
    title: { zh: "杜兹私享撒哈拉", fr: "Sahara privé à Douz", en: "A Private Sahara from Douz" },
    subtitle: {
      zh: "两晚私人营地，驼队深入大东方沙海",
      fr: "Deux nuits en campement privé, en caravane dans le Grand Erg oriental",
      en: "Two nights at a private camp, by caravan into the Grand Erg Oriental",
    },
    description: {
      zh: "杜兹被称为“撒哈拉之门”。从这里出发，骆驼队向南走半天，就再也看不到公路。我们的营地只接待您的团队：帐篷、床铺、一位厨师和两位驼夫。\n\n沙漠里的时间很慢：早上走路，中午在树荫下休息，晚上在沙子里烤面包。第二晚营地会移动，让您看到另一片沙丘。",
      fr: "On appelle Douz la porte du Sahara. De là, une demi-journée de caravane vers le sud suffit pour ne plus voir aucune route. Notre campement n’accueille que votre groupe : des tentes, de vrais lits, un cuisinier et deux chameliers.\n\nLe temps ralentit : marche le matin, sieste à l’ombre à midi, pain cuit dans le sable le soir. La deuxième nuit, le camp se déplace vers d’autres dunes.",
      en: "Douz is called the gateway to the Sahara. Half a day south by caravan and no road is in sight. Our camp takes only your group: tents, real beds, a cook and two camel drivers.\n\nTime slows down: walking in the morning, rest in the shade at noon, bread baked in the sand at night. On the second night the camp moves to other dunes.",
    },
    included: INCLUDED_COMMON,
    excluded: EXCLUDED_COMMON,
    accommodations: {
      zh: "杜兹 · 棕榈林中的小酒店（2 晚）\n大东方沙海 · 私人营地，带床铺与独立卫浴帐篷（2 晚）\n托泽尔 · 老城砖砌宅院（1 晚）",
      fr: "Douz · petit hôtel dans la palmeraie (2 nuits)\nGrand Erg oriental · campement privé, lits et tente sanitaire individuelle (2 nuits)\nTozeur · maison de briques dans la vieille ville (1 nuit)",
      en: "Douz · small hotel in the palm grove (2 nights)\nGrand Erg Oriental · private camp with beds and a private bathroom tent (2 nights)\nTozeur · brick house in the old town (1 night)",
    },
    whyLove: {
      zh: "整个营地只属于您的团队\n在沙子里烤出的面包\n驼队出发后，四周再无公路\n第二晚换到新的沙丘",
      fr: "Un campement entier pour votre seul groupe\nLe pain cuit sous le sable\nAucune route en vue une fois la caravane partie\nUne deuxième nuit sur d’autres dunes",
      en: "A whole camp for your group alone\nBread baked under the sand\nNo road in sight once the caravan leaves\nA second night on different dunes",
    },
    region: "SUD",
    theme: "desert",
    seasons: "autumn,winter,spring,desert",
    durationDays: 6,
    priceEur: 6880,
    singleSupplementEur: 980,
    hero: "tozeurCamel",
    gallery: ["ksarGhilaneOasis", "douzFestival", "tozeurPalmGrove"],
    featured: false,
    days: [
      {
        place: "Douz",
        lat: 33.457,
        lng: 9.02,
        title: { zh: "从杰尔巴到杜兹", fr: "De Djerba à Douz", en: "From Djerba to Douz" },
        text: {
          zh: "在杰尔巴机场接机，驱车约两个半小时到杜兹。晚上与驼夫见面，准备行装。",
          fr: "Accueil à l’aéroport de Djerba, deux heures et demie de route jusqu’à Douz. Le soir, rencontre avec les chameliers et préparation des sacs.",
          en: "Met at Djerba airport, two and a half hours’ drive to Douz. In the evening, meet the camel drivers and pack.",
        },
      },
      {
        place: "Grand Erg oriental",
        lat: 33.3,
        lng: 9.05,
        title: { zh: "驼队出发", fr: "Départ de la caravane", en: "The caravan sets off" },
        text: {
          zh: "若逢周四，先逛杜兹集市。随后骑骆驼或步行进入沙海，傍晚抵达营地。",
          fr: "Le jeudi, passage au marché de Douz. Puis départ à dos de dromadaire ou à pied dans l’erg ; arrivée au camp en fin d’après-midi.",
          en: "On Thursdays, the Douz market first. Then into the erg by camel or on foot; reach camp late in the afternoon.",
        },
      },
      {
        place: "Grand Erg oriental",
        lat: 33.15,
        lng: 9.1,
        title: { zh: "沙海深处", fr: "Au cœur de l’erg", en: "Deep in the erg" },
        text: {
          zh: "清晨步行登上最高的沙丘。午后营地迁移，晚餐吃沙中烤制的“迈拉”面包。",
          fr: "Marche à l’aube jusqu’à la plus haute dune. Le camp se déplace dans l’après-midi ; dîner de khobz mella, le pain cuit sous le sable.",
          en: "A dawn walk to the highest dune. The camp moves in the afternoon; dinner of khobz mella, bread baked under the sand.",
        },
      },
      {
        place: "Zaafrane · Douz",
        lat: 33.43,
        lng: 8.97,
        title: { zh: "返回杜兹", fr: "Retour à Douz", en: "Back to Douz" },
        text: {
          zh: "经扎夫兰村返回杜兹。下午可去传统土耳其浴室放松。",
          fr: "Retour vers Douz par le village de Zaafrane. L’après-midi, hammam traditionnel.",
          en: "Back to Douz via the village of Zaafrane. In the afternoon, a traditional hammam.",
        },
      },
      {
        place: "Kébili · Tozeur",
        lat: 33.919,
        lng: 8.134,
        title: { zh: "盐湖之路", fr: "La route du chott", en: "The chott road" },
        text: {
          zh: "经凯比利横穿杰里德盐湖抵达托泽尔，傍晚游览棕榈林。",
          fr: "Par Kébili, traversée du chott el-Jérid jusqu’à Tozeur ; la palmeraie en fin de journée.",
          en: "Via Kebili, across Chott el Djerid to Tozeur; the palm grove in the late afternoon.",
        },
      },
      {
        place: "Tozeur",
        lat: 33.939,
        lng: 8.11,
        title: { zh: "离开", fr: "Départ", en: "Departure" },
        text: {
          zh: "送往托泽尔-内夫塔机场。",
          fr: "Transfert à l’aéroport de Tozeur-Nefta.",
          en: "Transfer to Tozeur-Nefta airport.",
        },
      },
    ],
  },
  {
    slug: "tunisie-romaine-et-kairouan",
    title: { zh: "罗马遗迹与凯鲁万", fr: "Tunisie romaine et Kairouan", en: "Roman Tunisia and Kairouan" },
    subtitle: {
      zh: "杜加、布拉雷吉亚、杰姆，以及北非最古老的清真寺之一",
      fr: "Dougga, Bulla Regia, El Jem et l’une des plus anciennes mosquées d’Afrique du Nord",
      en: "Dougga, Bulla Regia, El Jem and one of the oldest mosques in North Africa",
    },
    description: {
      zh: "罗马人在突尼斯留下的城市，比在意大利的许多城市保存得更完整。杜加的剧场至今还能坐满观众；布拉雷吉亚的贵族为了避暑，把别墅建在地下；杰姆的圆形竞技场可容纳三万五千人。\n\n凯鲁万是这条线路的另一个重心：大清真寺始建于 670 年，城中的地毯作坊和“马克鲁德”点心铺仍然按旧方法经营。",
      fr: "Les villes romaines de Tunisie sont souvent mieux conservées que bien des sites d’Italie. Le théâtre de Dougga peut encore se remplir ; à Bulla Regia, les notables construisaient leurs villas sous terre pour fuir la chaleur ; l’amphithéâtre d’El Jem accueillait 35 000 spectateurs.\n\nKairouan est l’autre pôle du voyage : la Grande Mosquée fondée en 670, des ateliers de tapis et des pâtisseries de makroudh qui travaillent comme autrefois.",
      en: "The Roman cities of Tunisia are often better preserved than many sites in Italy. Dougga’s theatre can still fill up; at Bulla Regia the wealthy built their villas underground to escape the heat; El Jem’s amphitheatre held 35,000 spectators.\n\nKairouan is the other centre of the journey: the Great Mosque founded in 670, carpet workshops and makroudh bakeries that still work the old way.",
    },
    included: INCLUDED_COMMON,
    excluded: EXCLUDED_COMMON,
    accommodations: {
      zh: "西迪布赛义德 · 俯瞰海湾的精品酒店（2 晚）\n杜加 · 橄榄园中的乡间民宿（2 晚）\n凯鲁万 · 老城内的传统宅院（2 晚）",
      fr: "Sidi Bou Saïd · hôtel de charme face au golfe (2 nuits)\nDougga · maison de campagne dans les oliviers (2 nuits)\nKairouan · demeure traditionnelle dans la médina (2 nuits)",
      en: "Sidi Bou Said · small hotel above the gulf (2 nights)\nDougga · country house among the olive trees (2 nights)\nKairouan · traditional house in the medina (2 nights)",
    },
    whyLove: {
      zh: "清晨独享杜加剧场\n走进布拉雷吉亚的地下别墅\n凯鲁万大清真寺的大理石庭院\n刚出炉的椰枣“马克鲁德”",
      fr: "Le théâtre de Dougga au petit matin, pour vous seuls\nLes villas souterraines de Bulla Regia\nLa cour de marbre de la Grande Mosquée de Kairouan\nLes makroudh aux dattes, sortis du four",
      en: "Dougga’s theatre early in the morning, all to yourselves\nThe underground villas of Bulla Regia\nThe marble courtyard of the Great Mosque of Kairouan\nDate makroudh straight from the oven",
    },
    region: "NORD",
    theme: "heritage",
    retired: true,
    seasons: "spring,autumn",
    durationDays: 7,
    priceEur: 3680,
    singleSupplementEur: 680,
    hero: "kairouanGreatMosque",
    gallery: ["kairouanHouse", "romanColumns", "kairouanBasins", "kairouanRamparts", "bullaRegia"],
    featured: false,
    days: [
      {
        place: "Sidi Bou Saïd",
        lat: 36.87,
        lng: 10.341,
        title: { zh: "抵达突尼斯", fr: "Arrivée à Tunis", en: "Arrival in Tunis" },
        text: {
          zh: "接机后前往西迪布赛义德。傍晚在蓝白小巷中散步，看海湾日落。",
          fr: "Accueil à l’aéroport et route vers Sidi Bou Saïd. Promenade dans les ruelles blanches et bleues au coucher du soleil.",
          en: "Met at the airport and on to Sidi Bou Said. A walk through the white and blue lanes at sunset.",
        },
      },
      {
        place: "Tunis",
        lat: 36.809,
        lng: 10.134,
        title: { zh: "巴尔杜博物馆与老城", fr: "Le Bardo et la médina", en: "The Bardo and the medina" },
        text: {
          zh: "上午参观巴尔杜博物馆的罗马马赛克。下午由当地建筑师带领走进突尼斯老城。",
          fr: "Le matin, les mosaïques romaines du musée du Bardo. L’après-midi, la médina de Tunis avec une architecte du quartier.",
          en: "In the morning, the Roman mosaics of the Bardo museum. In the afternoon, the Tunis medina with a local architect.",
        },
      },
      {
        place: "Dougga",
        lat: 36.423,
        lng: 9.22,
        title: { zh: "杜加", fr: "Dougga", en: "Dougga" },
        text: {
          zh: "开门即入园，在游客到来前参观剧场与卡比托利欧神殿。",
          fr: "Entrée à l’ouverture pour voir le théâtre et le Capitole avant l’arrivée des groupes.",
          en: "In at opening time to see the theatre and the Capitol before the groups arrive.",
        },
      },
      {
        place: "Bulla Regia",
        lat: 36.557,
        lng: 8.756,
        title: { zh: "布拉雷吉亚", fr: "Bulla Regia", en: "Bulla Regia" },
        text: {
          zh: "参观地下别墅和保存在原地的马赛克，午餐在橄榄园中。",
          fr: "Les villas souterraines et leurs mosaïques restées en place ; déjeuner dans une oliveraie.",
          en: "The underground villas and their mosaics still in place; lunch in an olive grove.",
        },
      },
      {
        place: "Kairouan",
        lat: 35.678,
        lng: 10.096,
        title: { zh: "凯鲁万", fr: "Kairouan", en: "Kairouan" },
        text: {
          zh: "参观大清真寺与阿格拉布蓄水池。傍晚拜访一家地毯作坊。",
          fr: "La Grande Mosquée et les bassins des Aghlabides. En fin de journée, un atelier de tapis.",
          en: "The Great Mosque and the Aghlabid basins. In the late afternoon, a carpet workshop.",
        },
      },
      {
        place: "El Jem",
        lat: 35.296,
        lng: 10.707,
        title: { zh: "杰姆圆形竞技场", fr: "L’amphithéâtre d’El Jem", en: "The amphitheatre of El Jem" },
        text: {
          zh: "上午前往杰姆，走进竞技场的地下通道。返回凯鲁万学做“马克鲁德”。",
          fr: "El Jem le matin, jusque dans les galeries sous l’arène. Retour à Kairouan pour un atelier de makroudh.",
          en: "El Jem in the morning, down into the galleries beneath the arena. Back to Kairouan for a makroudh workshop.",
        },
      },
      {
        place: "Tunis-Carthage",
        lat: 36.851,
        lng: 10.227,
        title: { zh: "离开", fr: "Départ", en: "Departure" },
        text: {
          zh: "驱车约两个半小时送往突尼斯-迦太基机场。",
          fr: "Route vers l’aéroport de Tunis-Carthage, environ deux heures et demie.",
          en: "Drive to Tunis-Carthage airport, about two and a half hours.",
        },
      },
    ],
  },
  {
    slug: "grand-sud-absolu",
    title: { zh: "南方全境", fr: "Grand Sud absolu", en: "The Whole of the South" },
    subtitle: {
      zh: "十天从北到南：凯鲁万、山地绿洲、沙漠营地与柏柏尔谷仓",
      fr: "Dix jours du nord au sud : Kairouan, oasis de montagne, bivouac et greniers berbères",
      en: "Ten days from north to south: Kairouan, mountain oases, a desert camp and Berber granaries",
    },
    description: {
      zh: "这是我们最完整的线路，适合第一次来、又想看遍南方的旅客。从突尼斯出发，经凯鲁万和斯贝特拉进入山地绿洲，随后穿越盐湖进入沙漠，最后沿谷仓之路抵达杰尔巴岛。\n\n每晚之间的车程不超过四小时，并且安排了两个整天不换酒店，让旅途不至于太赶。",
      fr: "Notre circuit le plus complet, pour un premier voyage qui veut voir tout le Sud. De Tunis, par Kairouan et Sbeitla, jusqu’aux oasis de montagne ; puis le chott, le désert, et la route des ksour jusqu’à Djerba.\n\nJamais plus de quatre heures de route entre deux étapes, et deux journées entières sans changer d’hôtel pour garder un rythme lent.",
      en: "Our most complete route, for a first visit that wants to see the whole South. From Tunis, via Kairouan and Sbeitla, to the mountain oases; then the chott, the desert and the road of the ksour to Djerba.\n\nNever more than four hours’ driving between stops, and two full days without changing hotels to keep the pace slow.",
    },
    included: INCLUDED_COMMON,
    excluded: EXCLUDED_COMMON,
    accommodations: {
      zh: "西迪布赛义德 · 精品酒店（1 晚）\n凯鲁万 · 老城宅院（1 晚）\n托泽尔 · 老城砖砌宅院（2 晚）\n杜兹 · 棕榈林中的小酒店（1 晚）\n大东方沙海 · 私人营地（1 晚）\n卡斯尔吉兰 · 私人帐篷营地（1 晚）\n泰塔温 · 山村客栈（1 晚）\n马特马塔 · 修复后的穴居客房（1 晚）",
      fr: "Sidi Bou Saïd · hôtel de charme (1 nuit)\nKairouan · demeure de la médina (1 nuit)\nTozeur · maison de briques (2 nuits)\nDouz · petit hôtel dans la palmeraie (1 nuit)\nGrand Erg oriental · campement privé (1 nuit)\nKsar Ghilane · campement privé sous tente (1 nuit)\nTataouine · auberge de village (1 nuit)\nMatmata · chambres troglodytes restaurées (1 nuit)",
      en: "Sidi Bou Said · small hotel (1 night)\nKairouan · medina house (1 night)\nTozeur · brick house (2 nights)\nDouz · small hotel in the palm grove (1 night)\nGrand Erg Oriental · private camp (1 night)\nKsar Ghilane · private tented camp (1 night)\nTataouine · village inn (1 night)\nMatmata · restored troglodyte rooms (1 night)",
    },
    whyLove: {
      zh: "一次看遍突尼斯南方\n每段车程不超过四小时\n沙漠营地与地下穴居各住一晚\n从突尼斯进，从杰尔巴出，不走回头路",
      fr: "Tout le Sud tunisien en un seul voyage\nJamais plus de quatre heures de route par jour\nUne nuit au bivouac, une nuit sous terre\nArrivée à Tunis, départ de Djerba : aucun retour en arrière",
      en: "All of southern Tunisia in one journey\nNever more than four hours on the road a day\nOne night in a desert camp, one night underground\nIn through Tunis, out through Djerba: no backtracking",
    },
    region: "SUD",
    theme: "desert",
    seasons: "autumn,winter,spring,desert",
    durationDays: 10,
    priceEur: 8880,
    singleSupplementEur: 1280,
    hero: "douzDune",
    gallery: ["midesCanyon2", "sbeitla", "toujane"],
    featured: false,
    days: [
      {
        place: "Sidi Bou Saïd",
        lat: 36.87,
        lng: 10.341,
        title: { zh: "抵达突尼斯", fr: "Arrivée à Tunis", en: "Arrival in Tunis" },
        text: {
          zh: "接机后入住西迪布赛义德，傍晚在海湾边散步。",
          fr: "Accueil et installation à Sidi Bou Saïd ; promenade au-dessus du golfe en fin de journée.",
          en: "Met and settled in Sidi Bou Said; an evening walk above the gulf.",
        },
      },
      {
        place: "Kairouan",
        lat: 35.678,
        lng: 10.096,
        title: { zh: "凯鲁万", fr: "Kairouan", en: "Kairouan" },
        text: {
          zh: "南下凯鲁万，参观大清真寺与老城，晚上住老城宅院。",
          fr: "Route vers Kairouan, la Grande Mosquée et la médina ; nuit dans une demeure de la vieille ville.",
          en: "South to Kairouan, the Great Mosque and the medina; a night in an old-town house.",
        },
      },
      {
        place: "Sbeitla · Tozeur",
        lat: 35.236,
        lng: 9.124,
        title: { zh: "斯贝特拉", fr: "Sbeitla", en: "Sbeitla" },
        text: {
          zh: "途经斯贝特拉的三座罗马神殿，傍晚抵达托泽尔。",
          fr: "Les trois temples romains de Sbeitla en chemin, arrivée à Tozeur en fin de journée.",
          en: "The three Roman temples of Sbeitla on the way, reaching Tozeur in the evening.",
        },
      },
      {
        place: "Chebika · Tamerza · Midès",
        lat: 34.389,
        lng: 7.944,
        title: { zh: "山地绿洲", fr: "Les oasis de montagne", en: "The mountain oases" },
        text: {
          zh: "全天游览舍比卡、塔梅尔扎与米德斯，晚上返回托泽尔，不换酒店。",
          fr: "Journée entière à Chebika, Tamerza et Midès ; retour le soir à Tozeur, même hôtel.",
          en: "A full day at Chebika, Tamerza and Midès; back to Tozeur in the evening, same hotel.",
        },
      },
      {
        place: "Chott el-Jérid · Douz",
        lat: 33.457,
        lng: 9.02,
        title: { zh: "盐湖到杜兹", fr: "Du chott à Douz", en: "From the chott to Douz" },
        text: {
          zh: "日出时横穿盐湖，中午抵达杜兹，下午自由活动。",
          fr: "Traversée du chott au lever du soleil, arrivée à Douz à midi, après-midi libre.",
          en: "Across the chott at sunrise, Douz by noon, a free afternoon.",
        },
      },
      {
        place: "Grand Erg oriental",
        lat: 33.3,
        lng: 9.05,
        title: { zh: "沙漠营地", fr: "Le bivouac", en: "The desert camp" },
        text: {
          zh: "驼队进入沙海，夜宿私人营地。",
          fr: "Caravane dans l’erg, nuit au campement privé.",
          en: "By caravan into the erg, a night at the private camp.",
        },
      },
      {
        place: "Ksar Ghilane",
        lat: 32.989,
        lng: 9.633,
        title: { zh: "卡斯尔吉兰", fr: "Ksar Ghilane", en: "Ksar Ghilane" },
        text: {
          zh: "四驱车沿沙漠小道前往卡斯尔吉兰，傍晚泡温泉。",
          fr: "Piste en 4x4 jusqu’à Ksar Ghilane, bain dans la source chaude au soir.",
          en: "A 4x4 track to Ksar Ghilane, a soak in the hot spring in the evening.",
        },
      },
      {
        place: "Chenini · Tataouine",
        lat: 32.911,
        lng: 10.263,
        title: { zh: "舍尼尼", fr: "Chenini", en: "Chenini" },
        text: {
          zh: "上午参观乌拉德苏尔坦谷仓，下午登上舍尼尼。",
          fr: "Ksar Ouled Soltane le matin, Chenini l’après-midi.",
          en: "Ksar Ouled Soltane in the morning, Chenini in the afternoon.",
        },
      },
      {
        place: "Matmata",
        lat: 33.544,
        lng: 9.968,
        title: { zh: "马特马塔", fr: "Matmata", en: "Matmata" },
        text: {
          zh: "途经图扎讷，抵达马特马塔，与当地人家共进晚餐，夜宿穴居。",
          fr: "Par Toujane jusqu’à Matmata ; dîner en famille et nuit sous terre.",
          en: "Via Toujane to Matmata; dinner with a family and a night underground.",
        },
      },
      {
        place: "Djerba",
        lat: 33.875,
        lng: 10.857,
        title: { zh: "从杰尔巴离开", fr: "Départ de Djerba", en: "Leaving from Djerba" },
        text: {
          zh: "乘渡轮上岛，参观盖拉拉陶艺村后送往机场。",
          fr: "Bac vers l’île, passage par les potiers de Guellala, puis l’aéroport.",
          en: "The ferry to the island, the potters of Guellala, then the airport.",
        },
      },
    ],
  },
  {
    slug: "djerba-secrete",
    title: { zh: "秘境杰尔巴", fr: "Djerba secrète", en: "Secret Djerba" },
    subtitle: {
      zh: "远离海滩酒店的杰尔巴：陶艺村、渔港与棕榈林中的老宅",
      fr: "Djerba loin des hôtels de plage : potiers, ports de pêche et vieilles maisons dans les palmiers",
      en: "Djerba away from the beach hotels: potters, fishing harbours and old houses among the palms",
    },
    description: {
      zh: "大多数游客只看到杰尔巴的东海岸酒店区。岛的其余部分是另一番模样：白色的“门泽尔”农舍散落在橄榄树和棕榈树之间，盖拉拉的陶工仍在地下作坊里工作，阿吉姆的渔民用棕榈叶编成的“谢尔菲亚”围网捕鱼。\n\n五天，住在胡姆苏克老城，每天只去一个地方。",
      fr: "La plupart des visiteurs ne voient de Djerba que la zone hôtelière de la côte est. Le reste de l’île est tout autre : des menzels blancs entre oliviers et palmiers, des potiers de Guellala dans leurs ateliers enterrés, des pêcheurs d’Ajim et leurs pièges en palmes, les charfias.\n\nCinq jours, depuis une maison de la médina de Houmt Souk, un seul lieu par jour.",
      en: "Most visitors only see the hotel strip on Djerba’s east coast. The rest of the island is something else: white menzels among olive and palm trees, Guellala potters in their sunken workshops, Ajim fishermen and their palm-frond traps, the charfias.\n\nFive days from a house in the Houmt Souk medina, one place a day.",
    },
    included: INCLUDED_COMMON,
    excluded: EXCLUDED_COMMON,
    accommodations: {
      zh: "胡姆苏克 · 老城内的庭院民宿（4 晚）",
      fr: "Houmt Souk · maison d’hôtes à patio dans la médina (4 nuits)",
      en: "Houmt Souk · courtyard guesthouse in the medina (4 nights)",
    },
    whyLove: {
      zh: "在盖拉拉的地下作坊里亲手拉坯\n与阿吉姆渔民一起收网\n清晨的棕榈林与成群的椋鸟\n住在老城，不住度假村",
      fr: "Tourner une poterie dans un atelier enterré de Guellala\nRelever les filets avec les pêcheurs d’Ajim\nLes étourneaux dans les palmiers au petit matin\nDormir dans la médina, pas dans un complexe hôtelier",
      en: "Throwing a pot in a sunken workshop in Guellala\nHauling nets with the fishermen of Ajim\nStarlings in the palms early in the morning\nSleeping in the medina, not a resort",
    },
    region: "SUD",
    theme: "island",
    seasons: "spring,summer,autumn,winter",
    durationDays: 5,
    priceEur: 2980,
    singleSupplementEur: 580,
    hero: "djerbaPalms",
    gallery: ["djerbaStarlings", "ghriba", "djerbaFlamingos", "houmtSouk"],
    featured: false,
    days: [
      {
        place: "Houmt Souk",
        lat: 33.875,
        lng: 10.857,
        title: { zh: "抵达胡姆苏克", fr: "Arrivée à Houmt Souk", en: "Arrival in Houmt Souk" },
        text: {
          zh: "接机后入住老城民宿。傍晚去鱼市看拍卖。",
          fr: "Accueil et installation dans la médina. En fin de journée, la criée au poisson.",
          en: "Met and settled in the medina. In the late afternoon, the fish auction.",
        },
      },
      {
        place: "Guellala",
        lat: 33.728,
        lng: 10.858,
        title: { zh: "盖拉拉陶艺", fr: "Les potiers de Guellala", en: "The potters of Guellala" },
        text: {
          zh: "在陶工的地下作坊里学习拉坯，午餐在他家中。",
          fr: "Initiation au tour dans l’atelier enterré d’un potier, déjeuner chez lui.",
          en: "A lesson at the wheel in a potter’s sunken workshop, lunch at his home.",
        },
      },
      {
        place: "Erriadh · Ajim",
        lat: 33.722,
        lng: 10.75,
        title: { zh: "壁画村与渔港", fr: "Djerbahood et Ajim", en: "Djerbahood and Ajim" },
        text: {
          zh: "上午在里亚德村看街头壁画，下午与阿吉姆渔民出海。",
          fr: "Le matin, les fresques d’Erriadh ; l’après-midi, sortie en mer avec les pêcheurs d’Ajim.",
          en: "Murals in Erriadh in the morning; out at sea with the Ajim fishermen in the afternoon.",
        },
      },
      {
        place: "Midoun",
        lat: 33.808,
        lng: 11.0,
        title: { zh: "棕榈林与门泽尔", fr: "Palmeraies et menzels", en: "Palm groves and menzels" },
        text: {
          zh: "骑自行车穿过棕榈林，拜访一座门泽尔农舍，学做杰尔巴式古斯古斯。",
          fr: "À vélo dans les palmeraies jusqu’à un menzel, atelier de couscous djerbien.",
          en: "By bicycle through the palm groves to a menzel, and a Djerbian couscous lesson.",
        },
      },
      {
        place: "Djerba-Zarzis",
        lat: 33.875,
        lng: 10.775,
        title: { zh: "离开", fr: "Départ", en: "Departure" },
        text: {
          zh: "清晨看椋鸟归林，送往机场。",
          fr: "Les étourneaux au lever du jour, puis l’aéroport.",
          en: "The starlings at daybreak, then the airport.",
        },
      },
    ],
  },
];
