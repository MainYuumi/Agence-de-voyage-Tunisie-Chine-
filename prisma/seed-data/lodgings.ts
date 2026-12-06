/**
 * Adresses recommandées (modèle `Lodging`). Uniquement des établissements réels, vérifiés en ligne : une source par adresse dans
 * `docs/hebergements.md`. Aucun prix, aucun avis. Coordonnées : OpenStreetMap (fiche de l'établissement, vérifiées contre l'adresse
 * de la source). Les textes ne reprennent que ce que la source dit. Une région sans adresse vérifiée reste sans adresse.
 */
type L3 = { zh: string; fr: string; en: string };

export type LodgingSeed = {
  slug: string;
  name: string;
  city: string;
  region: "NORD" | "SAHEL" | "SUD";
  kind: "GUESTHOUSE" | "CHARM_HOTEL";
  website: string | null;
  sourceUrl: string;
  lat: number;
  lng: number;
  description: L3;
};

export const LODGINGS: LodgingSeed[] = [
  {
    slug: "dar-ben-gacem",
    name: "Dar Ben Gacem",
    city: "Tunis",
    region: "NORD",
    kind: "CHARM_HOTEL",
    website: "https://www.darbengacem.com",
    sourceUrl: "https://www.darbengacem.com",
    lat: 36.80045,
    lng: 10.16796,
    description: {
      zh: "突尼斯老城中心一座十七世纪的宅邸，经过修复，距卡斯巴广场步行约五分钟。",
      fr: "Demeure du XVIIe siècle restaurée au cœur de la médina de Tunis, à cinq minutes à pied de la place de la Kasbah.",
      en: "A restored 17th-century house in the heart of the Tunis medina, a five-minute walk from Kasbah Square.",
    },
  },
  {
    slug: "dar-marsa-cubes",
    name: "Dar Marsa Cubes",
    city: "La Marsa",
    region: "NORD",
    kind: "GUESTHOUSE",
    website: "https://dar-marsa-cubes.com",
    sourceUrl: "https://dar-marsa-cubes.com",
    lat: 36.8882,
    lng: 10.3271,
    description: {
      zh: "位于拉马萨的民宿，带泳池，步行几分钟即到海滩，距迦太基和西迪布萨义德都很近。",
      fr: "Maison d’hôtes de La Marsa, avec piscine, à quelques minutes à pied de la plage et tout près de Carthage et de Sidi Bou Saïd.",
      en: "A guesthouse in La Marsa with a pool, a few minutes’ walk from the beach and close to Carthage and Sidi Bou Said.",
    },
  },
  {
    slug: "dar-zaghouan",
    name: "Dar Zaghouan",
    city: "Zaghouan",
    region: "NORD",
    kind: "GUESTHOUSE",
    website: null,
    sourceUrl: "https://businessnews.com.tn/?p=1091586",
    lat: 36.41531,
    lng: 10.12375,
    description: {
      zh: "扎格万乡间的民宿，带花园、露台与餐厅，距罗马水神庙不远。",
      fr: "Maison d’hôtes dans la campagne de Zaghouan, avec jardin, terrasse et restaurant, non loin du temple des Eaux.",
      en: "A guesthouse in the Zaghouan countryside with a garden, terrace and restaurant, not far from the Water Temple.",
    },
  },
  {
    slug: "dar-hassine-allani",
    name: "Dar Hassine Allani",
    city: "Kairouan",
    region: "SAHEL",
    kind: "GUESTHOUSE",
    website: null,
    sourceUrl: "https://www.cityzeum.com/dar-hassine-allani",
    lat: 35.67960,
    lng: 10.10242,
    description: {
      zh: "凯鲁万老城里的传统民宅，距大清真寺几分钟路程，屋顶设有茶座，可了解地毯与铜器等当地手工艺。",
      fr: "Maison traditionnelle de la médina de Kairouan, à quelques minutes de la Grande Mosquée, avec un café en terrasse et les métiers d’art de la ville (tapis, cuivre, céramique).",
      en: "A traditional house in the Kairouan medina, a few minutes from the Great Mosque, with a rooftop café and the city’s crafts (carpets, copperware, ceramics).",
    },
  },
  {
    slug: "dar-salma",
    name: "Dar Salma",
    city: "Sfax",
    region: "SAHEL",
    kind: "GUESTHOUSE",
    website: null,
    sourceUrl: "https://lepetitjournal.com/tunis/a-voir-a-faire/le-charme-des-maisons-dhotes-tunis-sfax-djerba-53686",
    lat: 34.78201,
    lng: 10.73025,
    description: {
      zh: "斯法克一个住宅区里的家庭式民宿，距市中心约五分钟，早餐和斯法克家常菜出自女主人之手。",
      fr: "Maison familiale d’un quartier résidentiel de Sfax, à cinq minutes du centre ; cuisine sfaxienne et petit-déjeuner préparés par la maîtresse de maison.",
      en: "A family home in a residential district of Sfax, five minutes from the centre; Sfax home cooking and breakfast prepared by the hostess.",
    },
  },
  {
    slug: "dar-zargouni",
    name: "Dar Zargouni",
    city: "Nefta",
    region: "SUD",
    kind: "GUESTHOUSE",
    website: null,
    sourceUrl: "https://businessnews.com.tn/?p=1091586",
    lat: 33.87947,
    lng: 7.88251,
    description: {
      zh: "内夫塔的民宿，俯瞰绿洲的“花篮”洼地，围绕两个庭院而建，带泳池。",
      fr: "Maison d’hôtes de Nefta qui domine la corbeille de l’oasis, bâtie autour de deux patios, avec piscine.",
      en: "A guesthouse in Nefta overlooking the oasis ‘corbeille’, built around two patios, with a pool.",
    },
  },
  {
    slug: "dar-souleiman",
    name: "Dar Souleiman",
    city: "Douz",
    region: "SUD",
    kind: "GUESTHOUSE",
    website: null,
    sourceUrl: "https://www.lonelyplanet.com/tunisia/southern-tunisia/douz/hotels/dar-souleiman/a/poi-sle/1343303/355688",
    lat: 33.45203,
    lng: 9.04306,
    description: {
      zh: "杜兹镇边、沙漠边缘的民宿，按当地低矮的风格修建，客房简朴，带花园。",
      fr: "Maison d’hôtes à la lisière du désert, en bordure de Douz, bâtie dans le style bas de la région ; chambres simples, jardin.",
      en: "A guesthouse at the edge of the desert, just outside Douz, built in the local low-slung style; simple rooms and a garden.",
    },
  },
  {
    slug: "dar-dhiafa",
    name: "Dar Dhiafa",
    city: "Erriadh, Djerba",
    region: "SUD",
    kind: "CHARM_HOTEL",
    website: "https://dardhiafa.tn",
    sourceUrl: "https://dardhiafa.tn",
    lat: 33.82163,
    lng: 10.85479,
    description: {
      zh: "杰尔巴岛埃里亚德村的精品住宿，以融入杰尔巴岛的灵魂为理念。",
      fr: "Maison de charme du village d’Erriadh, à Djerba, conçue comme un point de départ pour une immersion dans l’âme djerbienne.",
      en: "A charming house in the village of Erriadh on Djerba, conceived as a starting point for immersion in the island’s soul.",
    },
  },
];
