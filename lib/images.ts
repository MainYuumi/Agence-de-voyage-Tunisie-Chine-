/**
 * Photo library. Every entry was checked against the Unsplash CDN (HTTP 200)
 * and its photo page (location, photographer, Unsplash License).
 * There is no free Unsplash photo of Matmata or Chenini: the ksour circuits
 * use the Tataouine granaries and southern desert photographs instead, and
 * every caption names the place actually shown.
 */
export type Photo = {
  src: string;
  width: number;
  height: number;
  credit: string;
  place: { zh: string; fr: string; en: string };
  alt: { zh: string; fr: string; en: string };
};

const u = (id: string) => `https://images.unsplash.com/photo-${id}`;
/** A Wikimedia Commons photograph hosted in public/photos (three widths, see lib/image-loader.ts). */
const c = (name: string) => `/photos/${name}.webp`;

export const PHOTOS = {
  douzDune: {
    src: u("1541615060331-ca684e62c5d3"),
    width: 2224,
    height: 3312,
    credit: "Waldemar Brandt",
    place: { zh: "杜兹", fr: "Douz", en: "Douz" },
    alt: {
      zh: "杜兹撒哈拉沙丘上一名男子的剪影",
      fr: "Silhouette d’un homme debout sur une dune du Sahara, à Douz",
      en: "Silhouette of a man standing on a Sahara dune near Douz",
    },
  },
  tozeurCamel: {
    src: u("1489161587020-79aa193f04ff"),
    width: 4898,
    height: 3265,
    credit: "Daniela Castro",
    place: { zh: "托泽尔", fr: "Tozeur", en: "Tozeur" },
    alt: {
      zh: "托泽尔附近沙漠中的一头骆驼",
      fr: "Un dromadaire dans le sable près de Tozeur",
      en: "A camel on the sand near Tozeur",
    },
  },
  tozeurScarves: {
    src: u("1523972426550-23b522ad4f9f"),
    width: 4000,
    height: 2666,
    credit: "N. K.",
    place: { zh: "托泽尔", fr: "Tozeur", en: "Tozeur" },
    alt: {
      zh: "托泽尔集市上悬挂的彩色头巾",
      fr: "Foulards colorés suspendus dans le souk de Tozeur",
      en: "Coloured scarves hanging in the Tozeur souk",
    },
  },
  chebikaRock: {
    src: u("1564468293138-e46b46e1890e"),
    width: 6016,
    height: 4000,
    credit: "Elena Mozhvilo",
    place: { zh: "舍比卡 · 塔梅尔扎", fr: "Chebika · Tamerza", en: "Chebika · Tamerza" },
    alt: {
      zh: "透过舍比卡废墟岩壁的缺口望向沙漠",
      fr: "Le désert vu à travers une ouverture dans la roche des ruines de Chebika",
      en: "The desert seen through an opening in the rock at the Chebika ruins",
    },
  },
  djerbaPalms: {
    src: u("1734470919440-2a04e887880c"),
    width: 4909,
    height: 3273,
    credit: "Mohamed Fsili",
    place: { zh: "杰尔巴岛", fr: "Djerba", en: "Djerba" },
    alt: {
      zh: "晨雾中，一位身着杰尔巴传统服饰的人走过棕榈林",
      fr: "Une silhouette en tenue djerbienne traverse une palmeraie dans la brume",
      en: "A figure in traditional Djerbian dress crossing a palm grove in the mist",
    },
  },
  djerbaStarlings: {
    src: u("1731275121184-91b0243a7cd5"),
    width: 4720,
    height: 3147,
    credit: "Mohamed Fsili",
    place: { zh: "杰尔巴岛", fr: "Djerba", en: "Djerba" },
    alt: {
      zh: "椋鸟群飞过杰尔巴岛的棕榈树",
      fr: "Une nuée d’étourneaux au-dessus des palmiers de Djerba",
      en: "A flock of starlings above the palm trees of Djerba",
    },
  },
  djerbaStarlings2: {
    src: u("1731275121187-b259ab5a7ac8"),
    width: 5184,
    height: 3456,
    credit: "Mohamed Fsili",
    place: { zh: "杰尔巴岛", fr: "Djerba", en: "Djerba" },
    alt: {
      zh: "杰尔巴岛绿色田野上空盘旋的鸟群",
      fr: "Des oiseaux tournoient au-dessus de la campagne verte de Djerba",
      en: "Birds circling above the green countryside of Djerba",
    },
  },
  djerbaShore: {
    src: u("1597466981220-da53ce278302"),
    width: 3024,
    height: 4032,
    credit: "Daria Shatova",
    place: { zh: "杰尔巴岛", fr: "Djerba", en: "Djerba" },
    alt: {
      zh: "海浪拍打杰尔巴岛的海岸",
      fr: "Les vagues sur le rivage de Djerba",
      en: "Waves breaking on the Djerba shore",
    },
  },
  romanColumns: {
    src: u("1740875183439-612200cbeb61"),
    width: 4000,
    height: 6000,
    credit: "Louai Fatmi",
    place: { zh: "突尼斯北部罗马遗址", fr: "Ruines romaines du Nord", en: "Roman ruins, northern Tunisia" },
    alt: {
      zh: "突尼斯罗马遗址中矗立的石柱",
      fr: "Colonnes d’un édifice romain en Tunisie",
      en: "Columns of a Roman building in Tunisia",
    },
  },
  kairouanOkba: {
    src: u("1556901599-6cd86f3da8b1"),
    width: 4132,
    height: 2000,
    credit: "Haythem Gataa",
    place: { zh: "凯鲁万", fr: "Kairouan", en: "Kairouan" },
    alt: {
      zh: "凯鲁万奥克巴清真寺的穹顶",
      fr: "La coupole de la mosquée Okba à Kairouan",
      en: "The dome of the Okba mosque in Kairouan",
    },
  },
  kairouanGreatMosque: {
    src: u("1577908754561-dfcdc9649ddf"),
    width: 4160,
    height: 3120,
    credit: "Malek Boukhris",
    place: { zh: "凯鲁万", fr: "Kairouan", en: "Kairouan" },
    alt: {
      zh: "凯鲁万大清真寺",
      fr: "La Grande Mosquée de Kairouan",
      en: "The Great Mosque of Kairouan",
    },
  },
  tataouineKsar: {
    src: u("1738972327283-83bc8ac24de9"),
    width: 4288,
    height: 2848,
    credit: "Francesca Noemi Marconi",
    place: { zh: "泰塔温", fr: "Tataouine", en: "Tataouine" },
    alt: {
      zh: "泰塔温沙漠中的土坯谷仓建筑群",
      fr: "Un ensemble de greniers en terre dans le désert de Tataouine",
      en: "A cluster of earthen granaries in the Tataouine desert",
    },
  },
  chottJerid: {
    src: u("1518780827826-a698dc41a6cc"),
    width: 5360,
    height: 3573,
    credit: "Nace Škoda",
    place: { zh: "杰里德盐湖", fr: "Chott el-Jérid", en: "Chott el Djerid" },
    alt: {
      zh: "两人走过杰里德盐湖湿润的盐壳",
      fr: "Deux silhouettes marchent sur la croûte de sel humide du chott el-Jérid",
      en: "Two figures walking across the damp salt crust of Chott el Djerid",
    },
  },
  sidiBouSaid: {
    src: u("1573731500579-ea553ac6fb2e"),
    width: 4032,
    height: 2268,
    credit: "Christian Gabi",
    place: { zh: "西迪布赛义德", fr: "Sidi Bou Saïd", en: "Sidi Bou Said" },
    alt: {
      zh: "西迪布赛义德的蓝白建筑面朝大海",
      fr: "Les façades blanches et bleues de Sidi Bou Saïd face à la mer",
      en: "The white and blue houses of Sidi Bou Said facing the sea",
    },
  },

  // ---- The North (Wikimedia Commons, hosted in public/photos) ----
  ainDrahamSnow: {
    src: c("ain-draham-snow"),
    width: 1800,
    height: 1350,
    credit: "BEN M’BAREK Mejdi · CC BY-SA 4.0 / Wikimedia Commons",
    place: { zh: "艾因德拉哈姆", fr: "Aïn Draham", en: "Ain Draham" },
    alt: {
      zh: "艾因德拉哈姆林中积雪的石阶",
      fr: "Un escalier de pierre sous la neige dans la forêt d’Aïn Draham",
      en: "A stone stairway under snow in the Ain Draham forest",
    },
  },
  kroumirieHills: {
    src: c("kroumirie-hills"),
    width: 1800,
    height: 1200,
    credit: "Noomen9 · CC BY-SA 4.0 / Wikimedia Commons",
    place: { zh: "克鲁米里山区", fr: "Kroumirie", en: "Kroumirie" },
    alt: {
      zh: "克鲁米里山区连绵的森林山丘",
      fr: "Les collines boisées de Kroumirie à perte de vue",
      en: "The wooded hills of Kroumirie rolling into the distance",
    },
  },
  kroumirieForest: {
    src: c("kroumirie-forest"),
    width: 1800,
    height: 1200,
    credit: "Skander Zarrad · CC BY-SA 4.0 / Wikimedia Commons",
    place: { zh: "艾因德拉哈姆", fr: "Aïn Draham", en: "Ain Draham" },
    alt: {
      zh: "艾因德拉哈姆的松树与橡树林",
      fr: "Forêt de pins et de chênes à Aïn Draham",
      en: "Pine and oak forest at Ain Draham",
    },
  },
  ainDrahamCork: {
    src: c("ain-draham-cork"),
    width: 1800,
    height: 1200,
    credit: "Skander Zarrad · CC BY-SA 4.0 / Wikimedia Commons",
    place: { zh: "艾因德拉哈姆", fr: "Aïn Draham", en: "Ain Draham" },
    alt: {
      zh: "森林边堆放的新剥软木",
      fr: "Écorces de liège fraîchement récoltées au bord de la forêt",
      en: "Freshly harvested cork bark stacked at the edge of the forest",
    },
  },
  tabarkaFort: {
    src: c("tabarka-fort"),
    width: 1800,
    height: 1198,
    credit: "Selma Jmii · CC BY-SA 3.0 / Wikimedia Commons",
    place: { zh: "塔巴尔卡", fr: "Tabarka", en: "Tabarka" },
    alt: {
      zh: "塔巴尔卡海角上的热那亚城堡",
      fr: "Le fort génois de Tabarka sur son cap, au-dessus de la mer",
      en: "The Genoese fort of Tabarka on its headland above the sea",
    },
  },
  tabarkaNeedles: {
    src: c("tabarka-needles"),
    width: 1350,
    height: 1800,
    credit: "Mourad Ben Abdallah · CC BY-SA 4.0 / Wikimedia Commons",
    place: { zh: "塔巴尔卡", fr: "Tabarka", en: "Tabarka" },
    alt: {
      zh: "塔巴尔卡海边的针岩",
      fr: "Les Aiguilles, rochers dressés au bord de la mer à Tabarka",
      en: "The Needles, rock spires by the sea at Tabarka",
    },
  },
  douggaCapitol: {
    src: c("dougga-capitol"),
    width: 1800,
    height: 1196,
    credit: "Mohamed Amine Abassi · CC BY 2.0 / Wikimedia Commons",
    place: { zh: "杜加", fr: "Dougga", en: "Dougga" },
    alt: {
      zh: "杜加古城的卡比托利欧神庙",
      fr: "Le Capitole de Dougga sous un ciel bleu",
      en: "The Capitol of Dougga under a blue sky",
    },
  },
  douggaCapitolPortrait: {
    src: c("dougga-capitol-portrait"),
    width: 1349,
    height: 1800,
    credit: "Carole Raddato · CC BY-SA 2.0 / Wikimedia Commons",
    place: { zh: "杜加", fr: "Dougga", en: "Dougga" },
    alt: {
      zh: "杜加卡比托利欧神庙的立柱与山墙",
      fr: "Les colonnes et le fronton du Capitole de Dougga",
      en: "The columns and pediment of the Capitol at Dougga",
    },
  },
  bullaRegia: {
    src: c("bulla-regia"),
    width: 1800,
    height: 1014,
    credit: "Wael Ghabara · CC BY-SA 4.0 / Wikimedia Commons",
    place: { zh: "布拉雷吉亚", fr: "Bulla Regia", en: "Bulla Regia" },
    alt: {
      zh: "布拉雷吉亚遗址与远处的山丘",
      fr: "Les ruines de Bulla Regia au pied des collines",
      en: "The ruins of Bulla Regia below the hills",
    },
  },
  elKefKasbah: {
    src: c("el-kef-kasbah"),
    width: 1800,
    height: 1350,
    credit: "Adbar · CC BY-SA 3.0 / Wikimedia Commons",
    place: { zh: "卡夫", fr: "El Kef", en: "El Kef" },
    alt: {
      zh: "卡夫城堡的石砌拱廊",
      fr: "Les arcades de pierre de la kasbah du Kef",
      en: "The stone arcades of the El Kef kasbah",
    },
  },

  // ---- The Sahel (Wikimedia Commons, hosted in public/photos) ----
  mahdiaHarbour: {
    src: c("mahdia-harbour"),
    width: 1800,
    height: 1200,
    credit: "Diego Delso · CC BY-SA 4.0 / Wikimedia Commons",
    place: { zh: "马赫迪耶", fr: "Mahdia", en: "Mahdia" },
    alt: {
      zh: "马赫迪耶白色房屋前的小渔船",
      fr: "Barques de pêcheurs devant les maisons blanches de Mahdia",
      en: "Fishing boats in front of the white houses of Mahdia",
    },
  },
  mahdiaFishermen: {
    src: c("mahdia-fishermen"),
    width: 1800,
    height: 1350,
    credit: "Gigi Sorrentino · CC BY-SA 3.0 / Wikimedia Commons",
    place: { zh: "马赫迪耶", fr: "Mahdia", en: "Mahdia" },
    alt: {
      zh: "黄昏时马赫迪耶渔民在小船上收网",
      fr: "Des pêcheurs relèvent leur filet au crépuscule, à Mahdia",
      en: "Fishermen hauling in their net at dusk off Mahdia",
    },
  },
  monastirRibat: {
    src: c("monastir-ribat"),
    width: 1800,
    height: 1304,
    credit: "Habib M’henni · CC BY-SA 4.0 / Wikimedia Commons",
    place: { zh: "莫纳斯提尔", fr: "Monastir", en: "Monastir" },
    alt: {
      zh: "莫纳斯提尔海边的里巴特城堡",
      fr: "Le ribat de Monastir au bord de la mer",
      en: "The ribat of Monastir by the sea",
    },
  },
  sousseRibat: {
    src: c("sousse-ribat"),
    width: 1800,
    height: 1350,
    credit: "Sharon Hahn Darlin · CC BY 2.0 / Wikimedia Commons",
    place: { zh: "苏塞", fr: "Sousse", en: "Sousse" },
    alt: {
      zh: "苏塞老城中的里巴特城堡",
      fr: "Le ribat de Sousse dans la médina",
      en: "The ribat of Sousse inside the medina",
    },
  },
  sousseMedina: {
    src: c("sousse-medina"),
    width: 1350,
    height: 1800,
    credit: "Poliphilo · CC0 / Wikimedia Commons",
    place: { zh: "苏塞老城", fr: "Médina de Sousse", en: "Sousse medina" },
    alt: {
      zh: "苏塞老城中白墙蓝窗的小巷",
      fr: "Une ruelle de la médina de Sousse, murs blancs et fenêtres bleues",
      en: "A lane in the Sousse medina, white walls and blue windows",
    },
  },
  elJemAmphitheatre: {
    src: c("el-jem-amphitheatre"),
    width: 1800,
    height: 995,
    credit: "Diego Delso · CC BY-SA 4.0 / Wikimedia Commons",
    place: { zh: "杰姆", fr: "El Jem", en: "El Jem" },
    alt: {
      zh: "杰姆罗马圆形剧场的内部看台",
      fr: "L’intérieur de l’amphithéâtre romain d’El Jem",
      en: "Inside the Roman amphitheatre of El Jem",
    },
  },
  elJemFestival: {
    src: c("el-jem-festival"),
    width: 1800,
    height: 1200,
    credit: "Nasreddine Nas’h · CC BY-SA 4.0 / Wikimedia Commons",
    place: { zh: "杰姆", fr: "El Jem", en: "El Jem" },
    alt: {
      zh: "夏夜杰姆圆形剧场中的交响音乐会",
      fr: "Un concert symphonique la nuit dans l’amphithéâtre d’El Jem",
      en: "A symphony concert at night in the El Jem amphitheatre",
    },
  },

  // ---- The South, extra (Wikimedia Commons): Matmata at last, Ksar Ouled Soltane, Douz ----
  matmataTroglodyte: {
    src: c("matmata-troglodyte"),
    width: 1800,
    height: 1224,
    credit: "Robert Linsdell · CC BY 2.0 / Wikimedia Commons",
    place: { zh: "马特马塔", fr: "Matmata", en: "Matmata" },
    alt: {
      zh: "马特马塔挖入地下的穴居庭院",
      fr: "La cour d’une maison troglodyte creusée dans le sol, à Matmata",
      en: "The courtyard of a troglodyte house dug into the ground in Matmata",
    },
  },
  matmataKitchen: {
    src: c("matmata-kitchen"),
    width: 1800,
    height: 2406,
    credit: "KarimJerbi · CC BY-SA 4.0 / Wikimedia Commons",
    place: { zh: "马特马塔", fr: "Matmata", en: "Matmata" },
    alt: {
      zh: "马特马塔穴居人家的厨房一角，陶罐与炉灶",
      fr: "Le coin cuisine d’une maison troglodyte de Matmata, jarres et foyer",
      en: "The cooking corner of a Matmata troglodyte house, with jars and hearth",
    },
  },
  ksarOuledSoltane: {
    src: c("ksar-ouled-soltane"),
    width: 1600,
    height: 1200,
    credit: "Ian Sewell · CC BY 2.5 / Wikimedia Commons",
    place: { zh: "乌拉德苏尔坦谷仓", fr: "Ksar Ouled Soltane", en: "Ksar Ouled Soltane" },
    alt: {
      zh: "乌拉德苏尔坦层层叠起的谷仓与外梯",
      fr: "Les greniers étagés et leurs escaliers à Ksar Ouled Soltane",
      en: "The stacked granaries and outside stairs of Ksar Ouled Soltane",
    },
  },
  douzDunes: {
    src: c("douz-dunes"),
    width: 1800,
    height: 1110,
    credit: "Smailtn · CC BY-SA 4.0 / Wikimedia Commons",
    place: { zh: "杜兹", fr: "Douz", en: "Douz" },
    alt: {
      zh: "杜兹以南连绵的撒哈拉沙丘",
      fr: "Les dunes du Sahara à perte de vue au sud de Douz",
      en: "Sahara dunes stretching away south of Douz",
    },
  },
  douzCamels: {
    src: c("douz-camels"),
    width: 1800,
    height: 1195,
    credit: "Dennis G. Jarvis · CC BY-SA 2.0 / Wikimedia Commons",
    place: { zh: "杜兹", fr: "Douz", en: "Douz" },
    alt: {
      zh: "杜兹沙丘间牵着骆驼的驼夫",
      fr: "Un chamelier mène ses dromadaires entre les dunes de Douz",
      en: "A camel driver leading his camels between the dunes of Douz",
    },
  },

  // ---- One photo, one owner: more North, Sahel and South photographs (Wikimedia Commons) ----
  douggaTheatre: {
    src: c("dougga-theatre"),
    width: 1800,
    height: 953,
    credit: "Elena Tatiana Chis · CC BY-SA 4.0 / Wikimedia Commons",
    place: { zh: "杜加", fr: "Dougga", en: "Dougga" },
    alt: {
      zh: "从高处俯瞰杜加罗马剧场",
      fr: "Le théâtre romain de Dougga vu d’en haut",
      en: "Dougga’s Roman theatre seen from above",
    },
  },
  thuburboMajus: {
    src: c("thuburbo-majus"),
    width: 1800,
    height: 1200,
    credit: "Skander zarrad · CC BY-SA 4.0 / Wikimedia Commons",
    place: { zh: "图布尔博马尤斯", fr: "Thuburbo Majus", en: "Thuburbo Majus" },
    alt: {
      zh: "图布尔博马尤斯广场的罗马立柱",
      fr: "Les colonnes du forum de Thuburbo Majus",
      en: "The columns of the forum at Thuburbo Majus",
    },
  },
  testourMosque: {
    src: c("testour-mosque"),
    width: 1800,
    height: 2707,
    credit: "El Golli Mohamed · CC BY-SA 4.0 / Wikimedia Commons",
    place: { zh: "特斯图尔", fr: "Testour", en: "Testour" },
    alt: {
      zh: "特斯图尔大清真寺带时钟的宣礼塔",
      fr: "Le minaret à horloge de la Grande Mosquée de Testour",
      en: "The clock minaret of Testour’s Great Mosque",
    },
  },
  carthageBaths: {
    src: c("carthage-baths"),
    width: 1800,
    height: 1200,
    credit: "Tunisia.with.my.eyes · CC BY-SA 4.0 / Wikimedia Commons",
    place: { zh: "迦太基", fr: "Carthage", en: "Carthage" },
    alt: {
      zh: "透过拱洞看迦太基安东尼浴场",
      fr: "Les thermes d’Antonin à Carthage, vus par une ouverture",
      en: "The Antonine Baths at Carthage seen through an opening",
    },
  },
  bardoMosaic: {
    src: c("bardo-mosaic"),
    width: 1800,
    height: 2400,
    credit: "Mohatatou · CC BY-SA 4.0 / Wikimedia Commons",
    place: { zh: "巴尔杜博物馆", fr: "Musée du Bardo", en: "Bardo Museum" },
    alt: {
      zh: "巴尔杜博物馆庭院地面上的罗马马赛克",
      fr: "Une mosaïque romaine au sol d’une salle du musée du Bardo",
      en: "A Roman mosaic on the floor of a Bardo Museum hall",
    },
  },
  elKefView: {
    src: c("el-kef-view"),
    width: 1200,
    height: 900,
    credit: "SupapleX · CC BY-SA 3.0 / Wikimedia Commons",
    place: { zh: "卡夫", fr: "Le Kef", en: "El Kef" },
    alt: {
      zh: "俯瞰卡夫白色山城与平原",
      fr: "La ville blanche du Kef et la plaine en contrebas",
      en: "The white town of El Kef and the plain below",
    },
  },
  tabarkaPort: {
    src: c("tabarka-port"),
    width: 1800,
    height: 1011,
    credit: "Fizwizviz · CC BY-SA 4.0 / Wikimedia Commons",
    place: { zh: "塔巴尔卡", fr: "Tabarka", en: "Tabarka" },
    alt: {
      zh: "塔巴尔卡港口停泊的渔船",
      fr: "Les bateaux de pêche au port de Tabarka",
      en: "Fishing boats in Tabarka harbour",
    },
  },
  ainDrahamTown: {
    src: c("ain-draham-town"),
    width: 1632,
    height: 1224,
    credit: "Citizen59 · CC BY-SA 3.0 / Wikimedia Commons",
    place: { zh: "艾因德拉哈姆", fr: "Aïn Draham", en: "Ain Draham" },
    alt: {
      zh: "森林山丘中的艾因德拉哈姆小城",
      fr: "Aïn Draham au milieu des collines boisées",
      en: "Ain Draham among the wooded hills",
    },
  },
  bullaRegiaMosaic: {
    src: c("bulla-regia-mosaic"),
    width: 1800,
    height: 2400,
    credit: "Elena Tatiana Chis · CC BY-SA 4.0 / Wikimedia Commons",
    place: { zh: "布拉雷吉亚", fr: "Bulla Regia", en: "Bulla Regia" },
    alt: {
      zh: "布拉雷吉亚地下别墅中的安菲特里忒马赛克",
      fr: "La mosaïque d’Amphitrite dans une villa souterraine de Bulla Regia",
      en: "The Amphitrite mosaic in an underground villa at Bulla Regia",
    },
  },
  chemtouAqueduct: {
    src: c("chemtou-aqueduct"),
    width: 1800,
    height: 996,
    credit: "IssamBarhoumi · CC BY-SA 4.0 / Wikimedia Commons",
    place: { zh: "谢姆图", fr: "Chemtou", en: "Chemtou" },
    alt: {
      zh: "谢姆图草原上的罗马引水渠拱门",
      fr: "Les arches de l’aqueduc romain de Chemtou dans la prairie",
      en: "The arches of the Roman aqueduct at Chemtou in the meadow",
    },
  },
  mahdiaBeach: {
    src: c("mahdia-beach"),
    width: 1800,
    height: 1350,
    credit: "Jihed M'hamed · CC BY-SA 4.0 / Wikimedia Commons",
    place: { zh: "马赫迪耶", fr: "Mahdia", en: "Mahdia" },
    alt: {
      zh: "马赫迪耶海边清澈的碧蓝海水",
      fr: "L’eau turquoise d’une plage de Mahdia",
      en: "Turquoise water at a beach in Mahdia",
    },
  },
  mahdiaBorj: {
    src: c("mahdia-borj"),
    width: 1800,
    height: 1200,
    credit: "Diego Delso · CC BY-SA 4.0 / Wikimedia Commons",
    place: { zh: "马赫迪耶", fr: "Mahdia", en: "Mahdia" },
    alt: {
      zh: "黄昏时马赫迪耶的大城堡",
      fr: "Le Borj el Kebir de Mahdia à la tombée du jour",
      en: "Mahdia’s Borj el Kebir at dusk",
    },
  },
  mahdiaSkifa: {
    src: c("mahdia-skifa"),
    width: 1800,
    height: 2400,
    credit: "Habib M'henni · CC BY-SA 4.0 / Wikimedia Commons",
    place: { zh: "马赫迪耶", fr: "Mahdia", en: "Mahdia" },
    alt: {
      zh: "马赫迪耶“黑门”的拱形通道",
      fr: "Le passage voûté de la Skifa el Kahla, à Mahdia",
      en: "The vaulted passage of the Skifa el Kahla in Mahdia",
    },
  },
  monastirMausoleum: {
    src: c("monastir-mausoleum"),
    width: 1629,
    height: 1571,
    credit: "Photographer : Mgdalena Siudy (Freta) , Workshop : Kassus · CC BY-SA 3.0 / Wikimedia Commons",
    place: { zh: "莫纳斯提尔", fr: "Monastir", en: "Monastir" },
    alt: {
      zh: "莫纳斯提尔布尔吉巴陵墓的金色穹顶与双塔",
      fr: "Le mausolée Bourguiba de Monastir, coupole dorée et minarets",
      en: "The Bourguiba mausoleum in Monastir, golden dome and minarets",
    },
  },
  sousseMuseum: {
    src: c("sousse-museum"),
    width: 1280,
    height: 960,
    credit: "Pascal Radigue · Public domain / Wikimedia Commons",
    place: { zh: "苏塞", fr: "Sousse", en: "Sousse" },
    alt: {
      zh: "苏塞博物馆中的伽倪墨得斯马赛克",
      fr: "La mosaïque de Ganymède au musée de Sousse",
      en: "The Ganymede mosaic in the Sousse museum",
    },
  },
  kairouanRamparts: {
    src: c("kairouan-ramparts"),
    width: 1800,
    height: 1202,
    credit: "Gigi Sorrentino · CC BY-SA 3.0 / Wikimedia Commons",
    place: { zh: "凯鲁万", fr: "Kairouan", en: "Kairouan" },
    alt: {
      zh: "夕阳下凯鲁万老城的城墙",
      fr: "Les remparts de la médina de Kairouan au soleil couchant",
      en: "The walls of the Kairouan medina at sunset",
    },
  },
  kairouanHouse: {
    src: c("kairouan-house"),
    width: 1800,
    height: 2739,
    credit: "Bobulous · CC BY-SA 4.0 / Wikimedia Commons",
    place: { zh: "凯鲁万", fr: "Kairouan", en: "Kairouan" },
    alt: {
      zh: "凯鲁万一座带蓝色木窗的老宅",
      fr: "Une maison de Kairouan aux fenêtres de bois bleu",
      en: "A Kairouan house with blue wooden windows",
    },
  },
  kairouanBasins: {
    src: c("kairouan-basins"),
    width: 1800,
    height: 883,
    credit: "Bernard Gagnon · CC BY-SA 3.0 / Wikimedia Commons",
    place: { zh: "凯鲁万", fr: "Kairouan", en: "Kairouan" },
    alt: {
      zh: "凯鲁万阿格拉布王朝的圆形蓄水池",
      fr: "Les bassins circulaires des Aghlabides à Kairouan",
      en: "The round Aghlabid basins in Kairouan",
    },
  },
  kairouanCarpets: {
    src: c("kairouan-carpets"),
    width: 1800,
    height: 1139,
    credit: "Mietek Ł · CC BY-SA 3.0 / Wikimedia Commons",
    place: { zh: "凯鲁万", fr: "Kairouan", en: "Kairouan" },
    alt: {
      zh: "凯鲁万地毯馆中铺开的手织地毯",
      fr: "Des tapis tissés main déployés dans une maison du tapis de Kairouan",
      en: "Hand-woven carpets laid out in a Kairouan carpet house",
    },
  },
  kerkennahFisherman: {
    src: c("kerkennah-fisherman"),
    width: 1800,
    height: 2697,
    credit: "Atef Ouni · CC BY-SA 4.0 / Wikimedia Commons",
    place: { zh: "克尔肯纳群岛", fr: "Kerkennah", en: "Kerkennah" },
    alt: {
      zh: "克尔肯纳群岛渔民撑篙划过平静的海面",
      fr: "Un pêcheur des Kerkennah pousse sa barque à la perche sur la mer calme",
      en: "A Kerkennah fisherman poling his boat across the calm sea",
    },
  },
  kerkennahBoat: {
    src: c("kerkennah-boat"),
    width: 1800,
    height: 1201,
    credit: "Atef Ouni · CC BY-SA 4.0 / Wikimedia Commons",
    place: { zh: "克尔肯纳群岛", fr: "Kerkennah", en: "Kerkennah" },
    alt: {
      zh: "清晨克尔肯纳群岛海上的小渔船",
      fr: "Une barque sur la mer des Kerkennah au petit matin",
      en: "A small boat on the Kerkennah sea early in the morning",
    },
  },
  cheniniDoor: {
    src: c("chenini-door"),
    width: 1417,
    height: 2126,
    credit: "Ena Tounes · CC BY 2.0 / Wikimedia Commons",
    place: { zh: "舍尼尼", fr: "Chenini", en: "Chenini" },
    alt: {
      zh: "舍尼尼一座穴居房屋的木门",
      fr: "La porte de bois d’une maison troglodyte de Chenini",
      en: "The wooden door of a troglodyte house in Chenini",
    },
  },
  chenini: {
    src: c("chenini"),
    width: 1800,
    height: 1200,
    credit: "Ena Tounes · CC BY 2.0 / Wikimedia Commons",
    place: { zh: "舍尼尼", fr: "Chenini", en: "Chenini" },
    alt: {
      zh: "山脊上的舍尼尼穴居村落",
      fr: "Le village troglodyte de Chenini sur sa crête",
      en: "The troglodyte village of Chenini on its ridge",
    },
  },
  guermessa: {
    src: c("guermessa"),
    width: 1800,
    height: 1170,
    credit: "Ziegler175 · CC BY-SA 3.0 / Wikimedia Commons",
    place: { zh: "盖尔迈萨", fr: "Guermessa", en: "Guermessa" },
    alt: {
      zh: "盖尔迈萨山顶上的白色清真寺与谷仓",
      fr: "La mosquée blanche et le ksar de Guermessa sur la crête",
      en: "The white mosque and ksar of Guermessa on the ridge",
    },
  },
  ksarHadada: {
    src: c("ksar-hadada"),
    width: 1800,
    height: 1102,
    credit: "Smailtn · CC BY-SA 4.0 / Wikimedia Commons",
    place: { zh: "哈达达谷仓", fr: "Ksar Hadada", en: "Ksar Hadada" },
    alt: {
      zh: "哈达达谷仓层叠的拱形仓室",
      fr: "Les ghorfas voûtées de Ksar Hadada",
      en: "The vaulted ghorfas of Ksar Hadada",
    },
  },
  ksarHadadaDomes: {
    src: c("ksar-hadada-domes"),
    width: 1280,
    height: 960,
    credit: "Asram · CC BY-SA 3.0 / Wikimedia Commons",
    place: { zh: "哈达达谷仓", fr: "Ksar Hadada", en: "Ksar Hadada" },
    alt: {
      zh: "哈达达谷仓圆顶屋顶的近景",
      fr: "Les toits arrondis des greniers de Ksar Hadada",
      en: "The rounded roofs of the Ksar Hadada granaries",
    },
  },
  medenineKsar: {
    src: c("medenine-ksar"),
    width: 933,
    height: 700,
    credit: "Stegop · CC BY-SA 3.0 / Wikimedia Commons",
    place: { zh: "梅德宁", fr: "Médenine", en: "Medenine" },
    alt: {
      zh: "梅德宁谷仓前的集市",
      fr: "Le marché au pied des ghorfas de Médenine",
      en: "The market below the ghorfas of Medenine",
    },
  },
  medenineGranaries: {
    src: c("medenine-granaries"),
    width: 1800,
    height: 1200,
    credit: "Bill.pix · CC BY-SA 4.0 / Wikimedia Commons",
    place: { zh: "梅德宁", fr: "Médenine", en: "Medenine" },
    alt: {
      zh: "梅德宁谷仓的外梯与木门",
      fr: "Escaliers et portes de bois des greniers de Médenine",
      en: "Stairs and wooden doors of the Medenine granaries",
    },
  },
  ksarGhilaneOasis: {
    src: c("ksar-ghilane-oasis"),
    width: 777,
    height: 1600,
    credit: "Létizia Sainté · CC BY 4.0 / Wikimedia Commons",
    place: { zh: "卡斯尔吉兰", fr: "Ksar Ghilane", en: "Ksar Ghilane" },
    alt: {
      zh: "卡斯尔吉兰绿洲中的棕榈与泉水",
      fr: "Palmiers et source dans l’oasis de Ksar Ghilane",
      en: "Palms and spring water in the Ksar Ghilane oasis",
    },
  },
  ksarGhilaneCamels: {
    src: c("ksar-ghilane-camels"),
    width: 800,
    height: 600,
    credit: "The original uploader was Elcèd77 at French Wikipedia. · CC BY-SA 3.0 / Wikimedia Commons",
    place: { zh: "卡斯尔吉兰", fr: "Ksar Ghilane", en: "Ksar Ghilane" },
    alt: {
      zh: "沙丘间啃食金合欢的骆驼",
      fr: "Des dromadaires broutent un acacia entre les dunes",
      en: "Camels grazing on an acacia between the dunes",
    },
  },
  grandErgDune: {
    src: c("grand-erg-dune"),
    width: 800,
    height: 600,
    credit: "The original uploader was Elcèd77 at French Wikipedia. · CC BY-SA 3.0 / Wikimedia Commons",
    place: { zh: "大东方沙海", fr: "Grand Erg oriental", en: "Grand Erg Oriental" },
    alt: {
      zh: "卡斯尔吉兰附近大沙海的沙丘",
      fr: "Une dune du Grand Erg près de Ksar Ghilane",
      en: "A dune of the Grand Erg near Ksar Ghilane",
    },
  },
  tamerzaFalls: {
    src: c("tamerza-falls"),
    width: 1800,
    height: 2712,
    credit: "Habib M'henni · CC BY-SA 4.0 / Wikimedia Commons",
    place: { zh: "塔梅尔扎", fr: "Tamerza", en: "Tamerza" },
    alt: {
      zh: "塔梅尔扎峡谷中的大瀑布",
      fr: "La grande cascade de Tamerza dans les gorges",
      en: "The great waterfall of Tamerza in the gorge",
    },
  },
  midesCanyon: {
    src: c("mides-canyon"),
    width: 1800,
    height: 2400,
    credit: "Rawen Ab · CC BY-SA 4.0 / Wikimedia Commons",
    place: { zh: "米德斯", fr: "Midès", en: "Mides" },
    alt: {
      zh: "米德斯峡谷的岩壁",
      fr: "Les parois du canyon de Midès",
      en: "The walls of the Mides canyon",
    },
  },
  midesCanyon2: {
    src: c("mides-canyon2"),
    width: 1800,
    height: 2400,
    credit: "Rawen Ab · CC BY-SA 4.0 / Wikimedia Commons",
    place: { zh: "米德斯", fr: "Midès", en: "Mides" },
    alt: {
      zh: "从边缘俯瞰米德斯峡谷",
      fr: "Le canyon de Midès vu depuis le rebord",
      en: "The Mides canyon seen from its rim",
    },
  },
  neftaCorbeille: {
    src: c("nefta-corbeille"),
    width: 1800,
    height: 1350,
    credit: "Zeinebtakouti · CC BY-SA 4.0 / Wikimedia Commons",
    place: { zh: "内夫塔", fr: "Nefta", en: "Nefta" },
    alt: {
      zh: "内夫塔“花篮”谷地中的棕榈林",
      fr: "La palmeraie de la Corbeille de Nefta",
      en: "The palm grove of the Nefta Corbeille",
    },
  },
  sbeitla: {
    src: c("sbeitla"),
    width: 1800,
    height: 1232,
    credit: "Bernard Gagnon · CC BY-SA 3.0 / Wikimedia Commons",
    place: { zh: "斯贝特拉", fr: "Sbeitla", en: "Sbeitla" },
    alt: {
      zh: "斯贝特拉的三座罗马神庙",
      fr: "Les trois temples romains de Sbeitla",
      en: "The three Roman temples of Sbeitla",
    },
  },
  toujane: {
    src: c("toujane"),
    width: 1800,
    height: 1085,
    credit: "Smailtn · CC BY-SA 4.0 / Wikimedia Commons",
    place: { zh: "图扎讷", fr: "Toujane", en: "Toujane" },
    alt: {
      zh: "图扎讷周围的达哈尔山地",
      fr: "Les monts du Dahar autour de Toujane",
      en: "The Dahar hills around Toujane",
    },
  },
  tozeurOldTown: {
    src: c("tozeur-old-town"),
    width: 1800,
    height: 2400,
    credit: "Rawen Ab · CC BY-SA 4.0 / Wikimedia Commons",
    place: { zh: "托泽尔", fr: "Tozeur", en: "Tozeur" },
    alt: {
      zh: "托泽尔老城砖砌图案的拱门小巷",
      fr: "Une ruelle voûtée aux motifs de brique dans la vieille ville de Tozeur",
      en: "A vaulted lane with brick patterns in Tozeur’s old town",
    },
  },
  tozeurDates: {
    src: c("tozeur-dates"),
    width: 1800,
    height: 1200,
    credit: "Skander zarrad · CC BY-SA 4.0 / Wikimedia Commons",
    place: { zh: "托泽尔棕榈林", fr: "Palmeraie de Tozeur", en: "Tozeur palm grove" },
    alt: {
      zh: "采收前挂在树上的一串椰枣",
      fr: "Une grappe de dattes avant la récolte",
      en: "A bunch of dates before the harvest",
    },
  },
  tozeurPalmGrove: {
    src: c("tozeur-palm-grove"),
    width: 1800,
    height: 2700,
    credit: "Skander zarrad · CC BY-SA 4.0 / Wikimedia Commons",
    place: { zh: "托泽尔棕榈林", fr: "Palmeraie de Tozeur", en: "Tozeur palm grove" },
    alt: {
      zh: "托泽尔棕榈林中阳光穿过椰枣树",
      fr: "Le soleil à travers les palmiers de la palmeraie de Tozeur",
      en: "Sunlight through the date palms of the Tozeur grove",
    },
  },
  douzFestival: {
    src: c("douz-festival"),
    width: 1800,
    height: 1351,
    credit: "Cheima fezzani · CC BY-SA 4.0 / Wikimedia Commons",
    place: { zh: "杜兹", fr: "Douz", en: "Douz" },
    alt: {
      zh: "杜兹撒哈拉节上的传统舞者",
      fr: "Des danseurs traditionnels au Festival du Sahara de Douz",
      en: "Traditional dancers at the Sahara Festival in Douz",
    },
  },
  ghriba: {
    src: c("ghriba"),
    width: 1800,
    height: 1233,
    credit: "IssamBarhoumi · CC BY-SA 4.0 / Wikimedia Commons",
    place: { zh: "杰尔巴岛", fr: "Djerba", en: "Djerba" },
    alt: {
      zh: "杰尔巴岛格里巴犹太会堂蓝色拱廊的内部",
      fr: "L’intérieur aux arcades bleues de la synagogue de la Ghriba",
      en: "The blue-arched interior of the Ghriba synagogue",
    },
  },
  djerbaFlamingos: {
    src: c("djerba-flamingos"),
    width: 1800,
    height: 1200,
    credit: "Skander zarrad · CC BY-SA 4.0 / Wikimedia Commons",
    place: { zh: "杰尔巴岛", fr: "Djerba", en: "Djerba" },
    alt: {
      zh: "杰尔巴岛浅水中的火烈鸟",
      fr: "Des flamants roses dans les eaux basses de Djerba",
      en: "Flamingos in the shallows of Djerba",
    },
  },
  guellalaPottery: {
    src: c("guellala-pottery"),
    width: 984,
    height: 678,
    credit: "Tico at Romanian Wikipedia · Public domain / Wikimedia Commons",
    place: { zh: "杰尔巴岛 · 盖拉拉", fr: "Guellala, Djerba", en: "Guellala, Djerba" },
    alt: {
      zh: "盖拉拉陶器工坊的拱廊与陶器",
      fr: "Les arcades et les poteries d’un atelier de Guellala",
      en: "The arcades and pottery of a Guellala workshop",
    },
  },
  houmtSouk: {
    src: c("houmt-souk"),
    width: 1024,
    height: 768,
    credit: "Chesdovi · CC BY 2.5 / Wikimedia Commons",
    place: { zh: "杰尔巴岛 · 胡姆苏克", fr: "Houmt Souk, Djerba", en: "Houmt Souk, Djerba" },
    alt: {
      zh: "胡姆苏克集市上铺开的地毯与布料",
      fr: "Tapis et tissus étalés au marché de Houmt Souk",
      en: "Rugs and fabrics laid out at the Houmt Souk market",
    },
  },
  sbsTerraces: {
    src: c("sbs-terraces"),
    width: 1800,
    height: 1502,
    credit: "Mietek Ł · CC BY-SA 3.0 / Wikimedia Commons",
    place: { zh: "西迪布赛义德", fr: "Sidi Bou Saïd", en: "Sidi Bou Said" },
    alt: {
      zh: "西迪布赛义德俯瞰海湾的蓝白露台",
      fr: "Les terrasses bleu et blanc de Sidi Bou Saïd au-dessus du golfe",
      en: "The blue and white terraces of Sidi Bou Said above the gulf",
    },
  },
  sbsMarina: {
    src: c("sbs-marina"),
    width: 1800,
    height: 1350,
    credit: "Cimoi · CC BY-SA 3.0 / Wikimedia Commons",
    place: { zh: "西迪布赛义德", fr: "Sidi Bou Saïd", en: "Sidi Bou Said" },
    alt: {
      zh: "从西迪布赛义德的咖啡馆眺望港口",
      fr: "Le port vu d’un café de Sidi Bou Saïd",
      en: "The harbour seen from a café in Sidi Bou Said",
    },
  },
  sbsDoor: {
    src: c("sbs-door"),
    width: 1712,
    height: 2288,
    credit: "Bernard Gagnon · CC BY-SA 3.0 / Wikimedia Commons",
    place: { zh: "西迪布赛义德", fr: "Sidi Bou Saïd", en: "Sidi Bou Said" },
    alt: {
      zh: "西迪布赛义德一扇镶钉的蓝色大门",
      fr: "Une porte bleue cloutée de Sidi Bou Saïd",
      en: "A studded blue door in Sidi Bou Said",
    },
  },
  sbsCat: {
    src: c("sbs-cat"),
    width: 1800,
    height: 1350,
    credit: "Yamen · CC BY-SA 4.0 / Wikimedia Commons",
    place: { zh: "西迪布赛义德", fr: "Sidi Bou Saïd", en: "Sidi Bou Said" },
    alt: {
      zh: "西迪布赛义德蓝色长椅上的白猫",
      fr: "Un chat blanc sur un banc bleu, à Sidi Bou Saïd",
      en: "A white cat on a blue bench in Sidi Bou Said",
    },
  },
  // Sign-in and sign-up pages: one photo each, used nowhere else.
  bizerteOldPort: {
    src: c("bizerte-old-port"),
    width: 1800,
    height: 2400,
    credit: "Noomen9 · CC BY-SA 4.0 / Wikimedia Commons",
    place: { zh: "比塞大老港", fr: "Vieux port de Bizerte", en: "Old port of Bizerte" },
    alt: {
      zh: "比塞大老港：停泊的小渔船与岸边的白色、蓝色和粉色房屋",
      fr: "Le vieux port de Bizerte : barques de pêche amarrées le long du quai, maisons blanches, bleues et roses",
      en: "The old port of Bizerte: fishing boats moored along the quay, white, blue and pink houses",
    },
  },
  kelibiaDoor: {
    src: c("kelibia-door"),
    width: 1800,
    height: 2400,
    credit: "Fusi Sandro · CC BY-SA 4.0 / Wikimedia Commons",
    place: { zh: "凯利比亚老城", fr: "Médina de Kélibia", en: "Kelibia medina" },
    alt: {
      zh: "凯利比亚老城一扇钉着铆钉的浅蓝色门，门框饰有雕花石膏",
      fr: "Une porte bleue cloutée dans la médina de Kélibia, encadrée de stuc sculpté",
      en: "A studded blue door in the Kelibia medina, framed in carved stucco",
    },
  },
} satisfies Record<string, Photo>;

export type PhotoKey = keyof typeof PHOTOS;

export const PHOTO_KEYS = Object.keys(PHOTOS) as PhotoKey[];

export function isPhotoKey(value: string): value is PhotoKey {
  return Object.prototype.hasOwnProperty.call(PHOTOS, value);
}

/** Image references are stored either as a library key or as an absolute URL. */
const BY_SRC = new Map<string, Photo>(Object.values(PHOTOS).map((p) => [p.src, p]));

/** Image references are a library key, or a URL (gallery rows store the photo's src). */
export function resolvePhoto(ref: string): Photo | null {
  return isPhotoKey(ref) ? PHOTOS[ref] : (BY_SRC.get(ref) ?? null);
}

/**
 * The first of `candidates` (keys or URLs) not already shown on the page, then
 * marked as shown. Lets a page avoid repeating a photo: a tour card falls back
 * on its gallery when its cover is already used elsewhere. If all are used,
 * the first candidate is returned anyway.
 */
export function pickUnused(candidates: string[], used: Set<string>): string {
  const ref = candidates.find((c) => !used.has(photoSrc(c))) ?? candidates[0];
  used.add(photoSrc(ref));
  return ref;
}

/** Credit line under a photo: Commons credits name their source; the others are Unsplash. */
export function creditLine(credit: string): string {
  return /wikimedia/i.test(credit) ? credit : `${credit} / Unsplash`;
}

export function photoSrc(ref: string): string {
  return resolvePhoto(ref)?.src ?? ref;
}
