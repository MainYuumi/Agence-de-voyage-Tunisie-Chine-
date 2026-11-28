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
