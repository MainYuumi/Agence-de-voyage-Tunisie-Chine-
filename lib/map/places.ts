import type { MapRegion } from "./tunisia-shapes.generated";

type L3 = { zh: string; fr: string; en: string };

/**
 * Principaux lieux de la carte. Coordonnées : Wikidata (propriété P625), une par lieu nommé ; un point peut regrouper des
 * lieux voisins (moins de 20 km) : `radiusKm` dit jusqu'où une étape de circuit compte comme « passe ici ».
 * `main` : le nom reste écrit sur la carte sur grand écran ; les autres n'apparaissent qu'au survol, au toucher ou au clavier.
 */
export type MapPlace = {
  id: string;
  name: L3;
  lat: number;
  lng: number;
  region: MapRegion;
  radiusKm: number;
  main?: boolean;
  /** Name written to the left of the dot (default: right, or left near the east coast). */
  labelLeft?: boolean;
};

export const MAP_PLACES: readonly MapPlace[] = [
  // Grand Tunis
  { id: "tunis", name: { zh: "突尼斯（老城、巴尔杜）", fr: "Tunis (médina, Bardo)", en: "Tunis (medina, Bardo)" }, lat: 36.79903, lng: 10.17006, region: "NORD", radiusKm: 12, main: true, labelLeft: true },
  { id: "carthage", name: { zh: "迦太基与西迪布赛义德", fr: "Carthage et Sidi Bou Saïd", en: "Carthage and Sidi Bou Said" }, lat: 36.85256, lng: 10.32346, region: "NORD", radiusKm: 12 },
  // Cap Bon
  { id: "hammamet", name: { zh: "哈马马特", fr: "Hammamet", en: "Hammamet" }, lat: 36.41667, lng: 10.6, region: "NORD", radiusKm: 10 },
  { id: "nabeul", name: { zh: "纳布勒", fr: "Nabeul", en: "Nabeul" }, lat: 36.45139, lng: 10.73611, region: "NORD", radiusKm: 10 },
  { id: "kelibia", name: { zh: "克利比亚与凯尔库阿内", fr: "Kélibia et Kerkouane", en: "Kelibia and Kerkouane" }, lat: 36.8475, lng: 11.09389, region: "NORD", radiusKm: 20 },
  { id: "el-haouaria", name: { zh: "哈瓦里亚", fr: "El Haouaria", en: "El Haouaria" }, lat: 37.05, lng: 11.01111, region: "NORD", radiusKm: 12 },
  // Bizerte et le Nord
  { id: "bizerte", name: { zh: "比塞大", fr: "Bizerte", en: "Bizerte" }, lat: 37.27444, lng: 9.87389, region: "NORD", radiusKm: 12, main: true },
  { id: "ghar-el-melh", name: { zh: "加尔迈勒", fr: "Ghar El Melh", en: "Ghar El Melh" }, lat: 37.16667, lng: 10.18333, region: "NORD", radiusKm: 12 },
  { id: "ichkeul", name: { zh: "伊什克尔湖", fr: "Lac et parc de l’Ichkeul", en: "Ichkeul lake and park" }, lat: 37.12344, lng: 9.65544, region: "NORD", radiusKm: 14 },
  // Nord-Ouest
  { id: "tabarka", name: { zh: "塔巴尔卡", fr: "Tabarka", en: "Tabarka" }, lat: 36.955, lng: 8.755, region: "NORD", radiusKm: 12, main: true },
  { id: "ain-draham", name: { zh: "艾因德拉哈姆（克鲁米里）", fr: "Aïn Draham (Kroumirie)", en: "Ain Draham (Kroumirie)" }, lat: 36.78333, lng: 8.7, region: "NORD", radiusKm: 15 },
  { id: "beja", name: { zh: "贝贾", fr: "Béja", en: "Béja" }, lat: 36.72556, lng: 9.18167, region: "NORD", radiusKm: 12 },
  { id: "dougga", name: { zh: "杜加", fr: "Dougga", en: "Dougga" }, lat: 36.42333, lng: 9.22028, region: "NORD", radiusKm: 12, main: true },
  { id: "testour", name: { zh: "特斯图尔", fr: "Testour", en: "Testour" }, lat: 36.55, lng: 9.45, region: "NORD", radiusKm: 10 },
  { id: "bulla-regia", name: { zh: "布拉雷吉亚", fr: "Bulla Regia", en: "Bulla Regia" }, lat: 36.55889, lng: 8.75702, region: "NORD", radiusKm: 12 },
  { id: "chemtou", name: { zh: "谢姆图", fr: "Chemtou", en: "Chemtou" }, lat: 36.4919, lng: 8.57619, region: "NORD", radiusKm: 10 },
  { id: "le-kef", name: { zh: "卡夫", fr: "Le Kef", en: "El Kef" }, lat: 36.16667, lng: 8.7, region: "NORD", radiusKm: 15, main: true },
  { id: "table-de-jugurtha", name: { zh: "朱古达桌山", fr: "Table de Jugurtha", en: "Table of Jugurtha" }, lat: 35.74429, lng: 8.37903, region: "NORD", radiusKm: 15 },
  // Dorsale et Centre-Ouest
  { id: "zaghouan", name: { zh: "扎格万与水神庙", fr: "Zaghouan et le temple des Eaux", en: "Zaghouan and the Water Temple" }, lat: 36.40278, lng: 10.14333, region: "NORD", radiusKm: 15 },
  { id: "makthar", name: { zh: "马克塔尔", fr: "Makthar", en: "Makthar" }, lat: 35.8556, lng: 9.20639, region: "NORD", radiusKm: 12 },
  { id: "sbeitla", name: { zh: "斯贝特拉", fr: "Sbeïtla", en: "Sbeitla" }, lat: 35.24038, lng: 9.12032, region: "NORD", radiusKm: 12 },
  { id: "kasserine", name: { zh: "卡塞林与沙姆比山", fr: "Kasserine et le Chaambi", en: "Kasserine and Chaambi" }, lat: 35.16667, lng: 8.83333, region: "NORD", radiusKm: 25 },
  { id: "thala", name: { zh: "塔拉", fr: "Thala", en: "Thala" }, lat: 35.56667, lng: 8.66667, region: "NORD", radiusKm: 12 },
  // Sahel
  { id: "sousse", name: { zh: "苏塞", fr: "Sousse", en: "Sousse" }, lat: 35.83333, lng: 10.63333, region: "SAHEL", radiusKm: 12, main: true },
  { id: "monastir", name: { zh: "莫纳斯提尔", fr: "Monastir", en: "Monastir" }, lat: 35.77799, lng: 10.82617, region: "SAHEL", radiusKm: 10 },
  { id: "mahdia", name: { zh: "马赫迪耶", fr: "Mahdia", en: "Mahdia" }, lat: 35.50472, lng: 11.06222, region: "SAHEL", radiusKm: 12, main: true },
  { id: "el-jem", name: { zh: "杰姆", fr: "El Jem", en: "El Jem" }, lat: 35.29639, lng: 10.70694, region: "SAHEL", radiusKm: 12 },
  { id: "kairouan", name: { zh: "凯鲁万", fr: "Kairouan", en: "Kairouan" }, lat: 35.68333, lng: 10.1, region: "SAHEL", radiusKm: 15, main: true },
  { id: "sfax", name: { zh: "斯法克", fr: "Sfax", en: "Sfax" }, lat: 34.74, lng: 10.76, region: "SAHEL", radiusKm: 15, main: true },
  { id: "kerkennah", name: { zh: "克肯纳群岛", fr: "Îles Kerkennah", en: "Kerkennah Islands" }, lat: 34.71556, lng: 11.19028, region: "SAHEL", radiusKm: 20 },
  // Sud-Ouest
  { id: "gafsa", name: { zh: "加夫萨", fr: "Gafsa", en: "Gafsa" }, lat: 34.41667, lng: 8.78333, region: "SUD", radiusKm: 15 },
  { id: "tozeur", name: { zh: "托泽尔", fr: "Tozeur", en: "Tozeur" }, lat: 33.91972, lng: 8.13361, region: "SUD", radiusKm: 12, main: true },
  { id: "nefta", name: { zh: "内夫塔", fr: "Nefta", en: "Nefta" }, lat: 33.87216, lng: 7.88163, region: "SUD", radiusKm: 10 },
  { id: "tamerza", name: { zh: "舍比卡、塔梅尔扎与米德斯", fr: "Chebika, Tamerza et Midès", en: "Chebika, Tamerza and Mides" }, lat: 34.38, lng: 7.95, region: "SUD", radiusKm: 15 },
  { id: "chott-el-jerid", name: { zh: "杰里德盐湖", fr: "Chott el-Jérid", en: "Chott el Djerid" }, lat: 33.7, lng: 8.43333, region: "SUD", radiusKm: 35 },
  { id: "douz", name: { zh: "杜兹（撒哈拉）", fr: "Douz (Sahara)", en: "Douz (Sahara)" }, lat: 33.45722, lng: 9.025, region: "SUD", radiusKm: 15, main: true },
  { id: "ksar-ghilane", name: { zh: "卡斯尔吉兰", fr: "Ksar Ghilane", en: "Ksar Ghilane" }, lat: 32.97998, lng: 9.63574, region: "SUD", radiusKm: 15 },
  // Sud-Est
  { id: "gabes", name: { zh: "加贝斯（海滨绿洲）", fr: "Gabès (oasis littorale)", en: "Gabes (coastal oasis)" }, lat: 33.88139, lng: 10.09833, region: "SUD", radiusKm: 15 },
  { id: "matmata", name: { zh: "马特马塔", fr: "Matmata", en: "Matmata" }, lat: 33.54264, lng: 9.96681, region: "SUD", radiusKm: 10 },
  { id: "toujane", name: { zh: "图贾内", fr: "Toujane", en: "Toujane" }, lat: 33.46667, lng: 10.13333, region: "SUD", radiusKm: 10 },
  { id: "medenine", name: { zh: "梅德宁", fr: "Médenine", en: "Medenine" }, lat: 33.35472, lng: 10.50528, region: "SUD", radiusKm: 15 },
  { id: "tataouine", name: { zh: "泰塔温、舍尼尼与乌莱德苏尔坦", fr: "Tataouine, Chenini et Ksar Ouled Soltane", en: "Tataouine, Chenini and Ksar Ouled Soltane" }, lat: 32.93333, lng: 10.45, region: "SUD", radiusKm: 25 },
  { id: "djerba", name: { zh: "杰尔巴岛", fr: "Djerba", en: "Djerba" }, lat: 33.7837, lng: 10.8833, region: "SUD", radiusKm: 25, main: true },
  { id: "zarzis", name: { zh: "宰尔宰斯", fr: "Zarzis", en: "Zarzis" }, lat: 33.5, lng: 11.11667, region: "SUD", radiusKm: 15 },
];
