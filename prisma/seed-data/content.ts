import type { PhotoKey } from "../../lib/images";

type L3 = { zh: string; fr: string; en: string };

export type ExperienceSeed = {
  slug: string;
  title: L3;
  description: L3;
  place: L3;
  durationHours: number;
  priceEur: number;
  image: PhotoKey;
  region: "NORD" | "SAHEL" | "SUD";
};

export const EXPERIENCES: ExperienceSeed[] = [
  {
    slug: "nuit-desert-douz",
    title: { zh: "杜兹沙漠之夜", fr: "Une nuit dans le désert à Douz", en: "A night in the desert at Douz" },
    description: {
      zh: "下午随驼队出发，日落前抵达沙丘间的私人营地。晚餐后，向导熄灭灯火讲解星空。次日清晨步行返回。",
      fr: "Départ en caravane l’après-midi, arrivée avant le coucher du soleil dans un campement privé entre les dunes. Après le dîner, le guide éteint les lanternes pour lire le ciel. Retour à pied au matin.",
      en: "Leave by caravan in the afternoon and reach a private camp among the dunes before sunset. After dinner the guide puts out the lanterns to read the sky. Walk back in the morning.",
    },
    place: { zh: "杜兹", fr: "Douz", en: "Douz" },
    durationHours: 18,
    priceEur: 680,
    image: "douzCamels",
    region: "SUD",
  },
  {
    slug: "diner-troglodyte-matmata",
    title: { zh: "马特马塔穴居晚餐", fr: "Dîner dans une maison troglodyte", en: "Dinner in a troglodyte house" },
    description: {
      zh: "在马特马塔一户人家的地下庭院里用餐。女主人用陶罐炖羊肉，饭后在火边喝薄荷茶，听她讲这座房子的故事。",
      fr: "Un dîner dans la cour souterraine d’une famille de Matmata. La maîtresse de maison prépare l’agneau en jarre ; thé à la menthe au coin du feu, et l’histoire de la maison.",
      en: "Dinner in the underground courtyard of a Matmata family. The lady of the house cooks lamb in a clay jar; mint tea by the fire, and the story of the house.",
    },
    place: { zh: "马特马塔", fr: "Matmata", en: "Matmata" },
    durationHours: 3,
    priceEur: 128,
    image: "matmataKitchen",
    region: "SUD",
  },
  {
    slug: "poterie-guellala",
    title: { zh: "盖拉拉陶艺工坊", fr: "Atelier de poterie à Guellala", en: "Pottery workshop in Guellala" },
    description: {
      zh: "盖拉拉的陶工在半地下的作坊里工作，以保持陶土湿润。在他的指导下用脚踏转盘拉坯，作品烧制后寄到您在中国的地址。",
      fr: "À Guellala, les potiers travaillent dans des ateliers à demi enterrés pour garder l’argile humide. Initiation au tour à pied ; votre pièce est cuite puis expédiée à votre adresse en Chine.",
      en: "In Guellala, potters work in half-buried workshops to keep the clay damp. A lesson on the kick wheel; your piece is fired and shipped to your address in China.",
    },
    place: { zh: "杰尔巴岛 · 盖拉拉", fr: "Guellala, Djerba", en: "Guellala, Djerba" },
    durationHours: 3,
    priceEur: 98,
    image: "guellalaPottery",
    region: "SUD",
  },
  {
    slug: "montgolfiere-tozeur",
    title: { zh: "托泽尔热气球", fr: "Montgolfière au-dessus de Tozeur", en: "Ballooning over Tozeur" },
    description: {
      zh: "日出时升空，飞越托泽尔的棕榈林和盐湖边缘，约一小时。仅在 10 月至次年 4 月、风况允许时起飞。",
      fr: "Décollage au lever du soleil, une heure au-dessus de la palmeraie de Tozeur et du bord du chott. Vols d’octobre à avril, selon le vent.",
      en: "Lift off at sunrise for an hour above the Tozeur palm grove and the edge of the chott. Flights October to April, wind permitting.",
    },
    place: { zh: "托泽尔", fr: "Tozeur", en: "Tozeur" },
    durationHours: 3,
    priceEur: 388,
    image: "chottJerid",
    region: "SUD",
  },
  {
    slug: "cueillette-dattes",
    title: { zh: "椰枣采收", fr: "La récolte des dattes", en: "The date harvest" },
    description: {
      zh: "10 月至 11 月，跟随采摘工人爬上棕榈树（或在树下帮忙），品尝刚摘下的“德格莱特努尔”椰枣，午餐在棕榈林中。",
      fr: "En octobre et novembre, suivez les grimpeurs dans les palmiers (ou aidez au pied de l’arbre), goûtez les deglet nour à peine cueillies, déjeuner dans la palmeraie.",
      en: "In October and November, follow the climbers up the palms (or help at the foot of the tree), taste freshly picked deglet nour, and lunch in the palm grove.",
    },
    place: { zh: "托泽尔棕榈林", fr: "Palmeraie de Tozeur", en: "Tozeur palm grove" },
    durationHours: 4,
    priceEur: 88,
    image: "tozeurDates",
    region: "SUD",
  },
  {
    slug: "kairouan-tapis-makroudh",
    title: { zh: "凯鲁万：地毯与点心", fr: "Kairouan : tapis et makroudh", en: "Kairouan: carpets and makroudh" },
    description: {
      zh: "上午拜访一位织毯女工，了解凯鲁万地毯的图案与打结方法；下午在老城点心铺学做椰枣“马克鲁德”。",
      fr: "Le matin, chez une tisserande, les motifs et les nœuds du tapis de Kairouan ; l’après-midi, les makroudh aux dattes dans une pâtisserie de la médina.",
      en: "In the morning, with a weaver, the patterns and knots of the Kairouan carpet; in the afternoon, date makroudh in a medina bakery.",
    },
    place: { zh: "凯鲁万", fr: "Kairouan", en: "Kairouan" },
    durationHours: 5,
    priceEur: 158,
    image: "kairouanCarpets",
    region: "SAHEL",
  },
  {
    slug: "randonnee-chenes-lieges-ain-draham",
    title: { zh: "艾因德拉哈姆软木橡树林徒步", fr: "Randonnée sous les chênes-lièges d’Aïn Draham", en: "Cork-oak forest walk at Ain Draham" },
    description: {
      zh: "与护林员一起走进克鲁米里的软木橡树林，看软木如何每九年采剥一次，在林中泉水边野餐。冬天若下雪，改为雪中漫步。",
      fr: "Avec un garde forestier, dans la forêt de chênes-lièges de Kroumirie : comment l’écorce se récolte tous les neuf ans, pique-nique près d’une source. S’il a neigé, la marche se fait dans la neige.",
      en: "With a forest ranger in the cork-oak forest of Kroumirie: how the bark is harvested every nine years, and a picnic by a spring. If it has snowed, the walk is through the snow.",
    },
    place: { zh: "艾因德拉哈姆", fr: "Aïn Draham", en: "Ain Draham" },
    durationHours: 4,
    priceEur: 98,
    image: "ainDrahamCork",
    region: "NORD",
  },
  {
    slug: "en-mer-pecheurs-mahdia",
    title: { zh: "与马赫迪耶渔民出海", fr: "En mer avec les pêcheurs de Mahdia", en: "At sea with the fishermen of Mahdia" },
    description: {
      zh: "黎明登上马赫迪耶的木制渔船，随渔民收网，回港后在船上用炭火烤当天的鱼作早餐。",
      fr: "À l’aube, à bord d’une barque de Mahdia, on relève les filets avec l’équipage ; au retour, le poisson du jour grillé sur la braise, à bord, en guise de petit-déjeuner.",
      en: "At dawn, aboard a wooden boat from Mahdia, you haul in the nets with the crew; on the way back, the catch of the day grilled over embers on board for breakfast.",
    },
    place: { zh: "马赫迪耶", fr: "Mahdia", en: "Mahdia" },
    durationHours: 4,
    priceEur: 188,
    image: "mahdiaFishermen",
    region: "SAHEL",
  },
  {
    slug: "concert-amphitheatre-el-jem",
    title: { zh: "杰姆圆形剧场音乐会", fr: "Concert dans l’amphithéâtre d’El Jem", en: "A concert in the El Jem amphitheatre" },
    description: {
      zh: "七月至八月的交响音乐节期间，在灯光下的罗马圆形剧场听一场音乐会。含前排座位、往返接送与音乐会前的晚餐。",
      fr: "Pendant le festival de musique symphonique, en juillet et août, un concert sous les arcades éclairées de l’amphithéâtre romain. Places en premiers rangs, transferts et dîner avant le concert.",
      en: "During the symphony music festival in July and August, a concert under the lit arcades of the Roman amphitheatre. Front-row seats, transfers and dinner before the concert.",
    },
    place: { zh: "杰姆", fr: "El Jem", en: "El Jem" },
    durationHours: 5,
    priceEur: 288,
    image: "elJemFestival",
    region: "SAHEL",
  },
];

export type ArticleSeed = {
  slug: string;
  title: L3;
  excerpt: L3;
  body: L3;
  cover: PhotoKey;
  author: string;
  daysAgo: number;
};

export const ARTICLES: ArticleSeed[] = [
  {
    slug: "quand-partir-dans-le-sud",
    title: { zh: "什么时候去突尼斯南部", fr: "Quand partir dans le Sud tunisien", en: "When to go to southern Tunisia" },
    excerpt: {
      zh: "南方最好的季节是 10 月到次年 4 月。但每个月都有不同的理由。",
      fr: "La meilleure saison va d’octobre à avril. Mais chaque mois a ses raisons.",
      en: "The best season runs from October to April. But each month has its own reasons.",
    },
    body: {
      zh: "南方的夏天很长。6 月到 9 月，杜兹的白天常常超过四十度，沙漠营地会停止接待。我们在这几个月只安排北部和杰尔巴岛的线路。\n\n10 月和 11 月是椰枣收获的季节。托泽尔和凯比利的棕榈林里到处是爬树的采摘工人，空气里有糖的味道。白天温暖，夜晚开始变凉。\n\n12 月到次年 2 月，沙漠的夜晚可能接近零度，但白天晴朗，光线很低，非常适合拍照。冬季的盐湖表面常有一层薄水，能倒映天空。\n\n3 月和 4 月，绿洲里的杏树开花，山地绿洲的泉水最充沛。这也是热气球最稳定的季节。如果只能选一个月，我们会推荐 3 月。",
      fr: "L’été est long dans le Sud. De juin à septembre, les journées dépassent souvent quarante degrés à Douz et les campements ferment. Pendant ces mois, nous ne proposons que le Nord et Djerba.\n\nOctobre et novembre sont les mois de la datte. Les palmeraies de Tozeur et de Kébili se remplissent de grimpeurs, l’air sent le sucre. Les journées sont chaudes, les nuits commencent à fraîchir.\n\nDe décembre à février, les nuits au désert peuvent approcher zéro, mais les journées sont claires et la lumière rasante, idéale pour photographier. En hiver, une fine couche d’eau couvre souvent le chott et reflète le ciel.\n\nEn mars et avril, les amandiers fleurissent dans les oasis et les sources de montagne coulent au plus fort. C’est aussi la saison la plus stable pour la montgolfière. S’il fallait choisir un seul mois, nous dirions mars.",
      en: "Summer is long in the South. From June to September, days in Douz often pass forty degrees and the camps close. In those months we only run journeys in the North and on Djerba.\n\nOctober and November are the date months. The palm groves of Tozeur and Kebili fill with climbers and the air smells of sugar. Days are warm, nights begin to cool.\n\nFrom December to February, desert nights can come close to zero, but days are clear and the light is low, ideal for photography. In winter a thin film of water often covers the chott and mirrors the sky.\n\nIn March and April the almond trees flower in the oases and the mountain springs run strongest. It is also the steadiest season for ballooning. If we had to pick one month, it would be March.",
    },
    cover: "grandErgDune",
    author: "Amira Ben Salem",
    daysAgo: 12,
  },
  {
    slug: "greniers-de-tataouine",
    title: { zh: "泰塔温的石头谷仓", fr: "Les greniers de pierre de Tataouine", en: "The stone granaries of Tataouine" },
    excerpt: {
      zh: "“卡斯尔”不是城堡，而是粮仓。它们讲述了半游牧生活的另一面。",
      fr: "Un ksar n’est pas un château mais un grenier. Il raconte l’autre face de la vie semi-nomade.",
      en: "A ksar is not a castle but a granary. It tells the other side of semi-nomadic life.",
    },
    body: {
      zh: "在泰塔温周围，山脊上和平原中散布着一组组拱形小屋，一层层叠起，有时高达五六层。这些被称为“古尔法”的房间，是部落储存大麦、橄榄油和羊毛的地方。\n\n部落的大部分人一年中有很长时间在外放牧，谷仓则由少数人看守。它们建在易守难攻的位置，墙上只有一扇小门，用棕榈木做门闩。\n\n今天，有些卡斯尔已经修复，用作客栈或作坊；有些则被遗弃，慢慢回到泥土中。乌拉德苏尔坦是保存最好的一座，每年仍在此举办节庆。\n\n我们建议清晨前往，那时光线从侧面照进拱顶，墙面的手印和刻痕最清楚。",
      fr: "Autour de Tataouine, sur les crêtes et dans la plaine, s’alignent des cellules voûtées empilées, parfois sur cinq ou six niveaux. Ces ghorfas servaient aux tribus à stocker l’orge, l’huile d’olive et la laine.\n\nUne grande partie de la tribu passait de longs mois avec les troupeaux ; quelques gardiens restaient au grenier. Les ksour étaient bâtis sur des positions faciles à défendre, avec une seule porte basse fermée par un verrou en bois de palmier.\n\nAujourd’hui, certains ont été restaurés et abritent des auberges ou des ateliers ; d’autres sont abandonnés et retournent lentement à la terre. Ksar Ouled Soltane est le mieux conservé ; un festival s’y tient encore chaque année.\n\nNous conseillons d’y aller tôt le matin, quand la lumière entre de biais dans les voûtes et fait ressortir les empreintes de mains dans l’enduit.",
      en: "Around Tataouine, on the ridges and across the plain, stand rows of vaulted cells stacked up to five or six levels. These ghorfas were where tribes stored barley, olive oil and wool.\n\nMuch of the tribe spent long months away with the herds while a few keepers stayed at the granary. The ksour were built on easily defended sites, with a single low door barred with palm wood.\n\nToday some have been restored as inns or workshops; others are abandoned and slowly returning to the earth. Ksar Ouled Soltane is the best preserved, and a festival is still held there every year.\n\nWe suggest going early, when the light slants into the vaults and picks out the handprints in the plaster.",
    },
    cover: "ksarHadadaDomes",
    author: "Lin Xiaoyu",
    daysAgo: 30,
  },
  {
    slug: "une-journee-a-kairouan",
    title: { zh: "在凯鲁万的一天", fr: "Une journée à Kairouan", en: "A day in Kairouan" },
    excerpt: {
      zh: "从大清真寺的清晨到点心铺的傍晚，这座城市值得整整一天。",
      fr: "De la Grande Mosquée au matin à la pâtisserie du soir, la ville mérite une journée entière.",
      en: "From the Great Mosque in the morning to the bakery at dusk, the city deserves a full day.",
    },
    body: {
      zh: "凯鲁万大清真寺建于 670 年，是马格里布地区最古老的清真寺之一。非穆斯林可以进入庭院，但不能进入祈祷厅。早上八点前到达，大理石地面还很凉，几乎没有人。\n\n离开清真寺，沿着老城的主街向南走，可以看到一家家地毯店。真正的作坊在二楼或者后院，织毯的女工通常不会主动招呼客人，请向导帮您问一声。\n\n午饭后去看阿格拉布蓄水池，这两个圆形水池建于九世纪，曾为全城供水。\n\n傍晚，回到老城买“马克鲁德”：粗粒小麦粉包着椰枣，油炸后浸入蜂蜜。最好的店只在下午出炉一次，卖完就关门。",
      fr: "La Grande Mosquée de Kairouan, fondée en 670, est l’une des plus anciennes du Maghreb. Les non-musulmans peuvent entrer dans la cour mais pas dans la salle de prière. Avant huit heures, le marbre est encore frais et il n’y a presque personne.\n\nEn sortant, descendez la rue principale de la médina vers le sud : les boutiques de tapis s’enchaînent. Les vrais ateliers sont à l’étage ou dans les cours ; les tisserandes n’interpellent pas les passants, demandez à votre guide.\n\nAprès le déjeuner, les bassins des Aghlabides : deux réservoirs circulaires du IXe siècle qui alimentaient toute la ville.\n\nEn fin de journée, retour dans la médina pour les makroudh : semoule fourrée aux dattes, frite puis plongée dans le miel. Les meilleures maisons ne cuisent qu’une fournée l’après-midi et ferment quand tout est vendu.",
      en: "The Great Mosque of Kairouan, founded in 670, is one of the oldest in the Maghreb. Non-Muslims may enter the courtyard but not the prayer hall. Before eight in the morning the marble is still cool and there is hardly anyone.\n\nAfterwards, walk south down the medina’s main street past one carpet shop after another. The real workshops are upstairs or in back courtyards; the weavers do not call out to passers-by, so ask your guide.\n\nAfter lunch, the Aghlabid basins: two circular reservoirs from the ninth century that once supplied the whole city.\n\nAt dusk, back to the medina for makroudh: semolina filled with dates, fried and dipped in honey. The best bakeries bake once in the afternoon and close when they sell out.",
    },
    cover: "kairouanOkba",
    author: "Amira Ben Salem",
    daysAgo: 55,
  },
  {
    slug: "djerba-et-les-etourneaux",
    title: { zh: "杰尔巴岛的椋鸟", fr: "Djerba au rythme des étourneaux", en: "Djerba and its starlings" },
    excerpt: {
      zh: "每年冬天，成千上万只椋鸟在杰尔巴岛的棕榈林里过夜。",
      fr: "Chaque hiver, des milliers d’étourneaux passent la nuit dans les palmiers de Djerba.",
      en: "Every winter, thousands of starlings spend the night in the palm trees of Djerba.",
    },
    body: {
      zh: "11 月起，从欧洲南下的椋鸟来到杰尔巴岛过冬。白天它们分散在田野里觅食，傍晚则成群飞回棕榈林，在空中变换形状，持续二十分钟左右。\n\n最好的观看地点在岛的西部，远离酒店区，靠近米杜恩与盖拉拉之间的乡间小路。不需要望远镜，只需要在日落前半小时到达。\n\n当地农民对椋鸟的感情很复杂：它们吃掉一部分橄榄，但也带来了许多来拍照的人。我们的向导穆罕默德就是在这里长大的，他会告诉您哪片树林今年最热闹。\n\n第二天清晨，鸟群会在日出时离开。如果您住在老城，可以骑车出去，十五分钟就到。",
      fr: "À partir de novembre, les étourneaux descendus d’Europe hivernent à Djerba. Le jour, ils se dispersent dans les champs ; le soir, ils reviennent en masse vers les palmeraies et dessinent des formes dans le ciel pendant une vingtaine de minutes.\n\nLes meilleurs points d’observation sont à l’ouest de l’île, loin de la zone hôtelière, sur les petites routes entre Midoun et Guellala. Pas besoin de jumelles : il suffit d’arriver une demi-heure avant le coucher du soleil.\n\nLes agriculteurs ont un avis partagé : les oiseaux mangent une partie des olives, mais attirent aussi les photographes. Notre guide Mohamed a grandi ici ; il sait quelle palmeraie est la plus animée cette année.\n\nLe lendemain, la nuée repart au lever du soleil. Depuis la médina, un quart d’heure à vélo suffit.",
      en: "From November, starlings coming down from Europe winter on Djerba. By day they scatter across the fields; at dusk they return en masse to the palm groves and draw shapes in the sky for about twenty minutes.\n\nThe best viewpoints are in the west of the island, away from the hotel strip, on the back roads between Midoun and Guellala. No binoculars needed: just arrive half an hour before sunset.\n\nFarmers have mixed feelings: the birds eat some of the olives but also bring photographers. Our guide Mohamed grew up here and knows which grove is liveliest this year.\n\nThe next morning the flock leaves at sunrise. From the medina it is a fifteen-minute bike ride.",
    },
    cover: "djerbaStarlings2",
    author: "Lin Xiaoyu",
    daysAgo: 80,
  },
];

export type TestimonialSeed = { name: string; city: L3; quote: L3; tourSlug: string };

export const TESTIMONIALS: TestimonialSeed[] = [
  {
    name: "王女士",
    city: { zh: "上海", fr: "Shanghai", en: "Shanghai" },
    quote: {
      zh: "最难忘的是马特马塔那顿晚饭。女主人不会说中文，我们也不会阿拉伯语，但导游一直在旁边翻译，聊到很晚。",
      fr: "Le plus marquant reste le dîner à Matmata. La maîtresse de maison ne parlait pas chinois, nous pas l’arabe, mais notre guide a traduit toute la soirée et nous sommes restés très tard.",
      en: "The dinner in Matmata stays with me most. Our host spoke no Chinese and we spoke no Arabic, but the guide translated all evening and we stayed very late.",
    },
    tourSlug: "ksour-et-etoiles-du-sud",
  },
  {
    name: "陈先生一家",
    city: { zh: "成都", fr: "Chengdu", en: "Chengdu" },
    quote: {
      zh: "带着两个孩子，我们担心沙漠太辛苦。结果营地的床比酒店还舒服，孩子们到现在还在说那天晚上的星星。",
      fr: "Avec deux enfants, nous craignions que le désert soit trop dur. Les lits du camp étaient plus confortables qu’à l’hôtel, et les enfants parlent encore des étoiles.",
      en: "With two children we worried the desert would be too hard. The camp beds were more comfortable than the hotel, and the children still talk about the stars.",
    },
    tourSlug: "sahara-prive-douz",
  },
  {
    name: "李女士",
    city: { zh: "深圳", fr: "Shenzhen", en: "Shenzhen" },
    quote: {
      zh: "行程每天只安排一两个地方，节奏刚好。周阿姨做的中餐让我父母很安心。",
      fr: "Un ou deux lieux par jour, le rythme était juste. Les repas chinois de Mme Zhou ont beaucoup rassuré mes parents.",
      en: "One or two places a day, the pace was right. Mrs Zhou’s Chinese meals put my parents at ease.",
    },
    tourSlug: "oasis-de-montagne",
  },
];
