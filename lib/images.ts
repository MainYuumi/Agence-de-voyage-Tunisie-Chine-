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
} satisfies Record<string, Photo>;

export type PhotoKey = keyof typeof PHOTOS;

export const PHOTO_KEYS = Object.keys(PHOTOS) as PhotoKey[];

export function isPhotoKey(value: string): value is PhotoKey {
  return Object.prototype.hasOwnProperty.call(PHOTOS, value);
}

/** Image references are stored either as a library key or as an absolute URL. */
export function resolvePhoto(ref: string): Photo | null {
  return isPhotoKey(ref) ? PHOTOS[ref] : null;
}

export function photoSrc(ref: string): string {
  return resolvePhoto(ref)?.src ?? ref;
}
