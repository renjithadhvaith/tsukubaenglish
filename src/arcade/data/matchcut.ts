/* 🎞️ Match-cut picture sets (Dec 2026). Public-domain / CC0 photos of objects in The Metropolitan Museum of Art,
   hosted on Wikimedia Commons (each file is marked "Public domain" or "CC0" there). The app loads them straight from
   Wikimedia (no copies in the repo). b = the object's box inside the photo [left, top, width, height] as 0–1, found
   automatically, so every frame can line the object up in the same place. ar = photo width / height. d = date. */
export type MCItem = { f: string; ar: number; b: [number, number, number, number]; d: string };
export type MCSet = { w: string; ja: string; e: string; items: MCItem[] };
const I = (f: string, ar: number, b: [number, number, number, number], d: string): MCItem => ({ f, ar, b, d });

export const MATCH_SETS: MCSet[] = [
  { w: 'cat', ja: 'ねこ', e: '🐱', items: [
    I('Cat Statuette intended to contain a mummified cat MET DP244252.jpg', .75, [.257, .186, .619, .707], '332–30 B.C. (Egypt)'),
    I('Cat MET DP-1143-004.jpg', .8, [.232, .236, .688, .657], 'about 1745 (Delft, Netherlands)'),
    I('Statuette of a cat MET 44.4.9 EGDP014441.jpg', .75, [.152, .15, .705, .693], '664–30 B.C. (Egypt)'),
    I('Amulet, cat MET 74514503.jpg', .95, [.224, .229, .597, .664], 'ancient Egypt'),
    I('Cat MET 10.130.1332 EGDP022203.jpg', .67, [.183, .207, .731, .65], '664–30 B.C. (Egypt)'),
    I('Crouching Cat Figurine MET DT226229.jpg', 1.25, [.35, .277, .371, .42], '664–380 B.C. (Egypt)'),
    I('Cat MET 30.8.106 EGDP014443.jpg', .75, [.143, .15, .581, .743], '664–30 B.C. (Egypt)'),
    I('Cat MET 17.120.146 EGDP014420.jpg', .67, [.28, .171, .473, .686], '664–30 B.C. (Egypt)'),
    I('Cat MET 04.2.474 EGDP014416.jpg', .67, [.226, .157, .634, .693], '664–30 B.C. (Egypt)'),
  ] },
  { w: 'dog', ja: 'いぬ', e: '🐶', items: [
    I('Mechanical Dog MET 0227r2 SEC501K.jpg', 1.27, [.136, .333, .793, .342], 'about 1390 (a toy!)'),
    I('Shock Dog (nickname for a dog of the Maltese breed) MET DP-895-002.jpg', 1.29, [.15, .194, .65, .685], 'probably 1782 (England)'),
    I('Lady with dog MET DP-300-081.jpg', .8, [.152, .321, .589, .5], 'about 1755 (Germany)'),
    I('Limestone dog MET DP263917.jpg', .94, [.252, .107, .588, .893], '4th–3rd century B.C. (Cyprus)'),
    I('Bronze statuette of a dog MET DP20789.jpg', 1, [.029, .179, .907, .543], '2nd–3rd century A.D. (Rome)'),
    I('Mechanical Dog MET DP228714.jpg', 1.33, [.186, 0, .757, .81], 'about 1390 (a toy!)'),
  ] },
  { w: 'horse', ja: 'うま', e: '🐴', items: [
    I('Terracotta horse and rider MET DP364758.jpg', .98, [.131, .1, .679, .793], '750–600 B.C. (Cyprus)'),
    I('Horse and rider MET GR536.jpg', .72, [.089, .057, .832, .943], '600–480 B.C. (Greece)'),
    I('Horse and rider MET DP101888.jpg', .99, [0, .071, .856, .929], '4th–3rd century B.C.'),
    I('Limestone statuette of a horse MET DP121756.jpg', 1.32, [.193, .226, .729, .585], '5th century B.C. (Cyprus)'),
    I('Limestone horse with a rider MET DP159444.jpg', 1, [.043, .136, .75, .786], '6th century B.C. (Cyprus)'),
    I('Limestone horse with a rider MET DP160807.jpg', 1.13, [.114, .21, .85, .565], '6th century B.C. (Cyprus)'),
  ] },
  { w: 'lion', ja: 'ライオン', e: '🦁', items: [
    I('Aquamanile in the Form of a Lion MET DP122596.jpg', 1, [.086, .2, .764, .721], 'about 1200 (a water jug!)'),
    I('Aquamanile in the Form of a Lion MET DP122597.jpg', 1, [.193, .164, .671, .714], 'about 1200 (a water jug!)'),
    I('Aquamanile in the Form of a Lion MET DP117252.jpg', 1, [.079, 0, .757, .907], 'about 1400 (a water jug!)'),
    I('Lion Cub MET DT8837.jpg', 1.25, [.1, .196, .779, .804], 'about 3100 B.C.'),
    I('Lion MET 133428.jpg', 1.23, [.071, .044, .871, .921], 'early 1600s'),
    I('Limestone recumbant lion MET DP215178.jpg', 1.33, [.057, .162, .843, .838], '5th century B.C. (Cyprus)'),
    I('Aquamanile in the Form of a Lion MET DP124407.jpg', 1, [0, .114, .914, .886], 'about 1400 (a water jug!)'),
  ] },
  { w: 'owl', ja: 'ふくろう', e: '🦉', items: [
    I('Covered Owl Jar MET 180296.jpg', .82, [.123, .093, .64, .821], '1880–90 (a jar!)'),
    I('Covered Owl Jar MET DP241775.jpg', .75, [.21, .164, .724, .679], '1880–90 (a jar!)'),
    I('Owl MET DP-470-006.jpg', .8, [.125, .357, .527, .486], '1753–58 (England)'),
    I('Eagle owl MET DP168325.jpg', .78, [.236, .157, .645, .757], 'about 1735 (Germany)'),
    I('Owl MET 205133.jpg', .77, [.075, .107, .869, .8], 'about 1740'),
  ] },
  { w: 'cup', ja: 'カップ', e: '☕', items: [
    I('Coffee Cup and Saucer MET DP258771.jpg', 1.46, [.164, .302, .693, .542], '1885'),
    I('Cup MET DP264260.jpg', 1.36, [.307, .252, .521, .573], '1785–1805'),
    I('Liberty Cup and Saucer MET DP223271.jpg', .85, [.193, .279, .63, .457], '1879–80 (USA)'),
    I('Cup MET DP157970.jpg', .75, [.219, .379, .648, .45], '900–1100 A.D.'),
    I('Standing cup (half of a double cup) MET DP339961.jpg', .74, [.291, .25, .398, .664], 'early 1600s'),
    I('Terracotta kylix- Siana cup (drinking cup) MET DT234159.jpg', 1.25, [.029, .348, .943, .652], 'about 575 B.C. (Greece)'),
  ] },
  { w: 'teapot', ja: 'ティーポット', e: '🫖', items: [
    I('Teapot MET DP252546.jpg', .75, [.076, .257, .743, .514], '1830–70'),
    I('Teapot MET 137772.jpg', 1.25, [.15, .089, .729, .893], '1760–93'),
    I('Teapot MET DP156037.jpg', 1.33, [.136, .257, .743, .619], 'about 1800'),
    I('Teapot MET DP105047.jpg', 1, [.136, .257, .764, .586], 'about 1782'),
    I('Teapot MET DP164164.jpg', 1.33, [.186, .286, .614, .619], 'about 1740'),
    I('Teapot MET DP156039.jpg', 1.33, [.114, .257, .771, .648], 'about 1795'),
    I('Teapot MET 174932.jpg', 1.33, [.121, .19, .843, .81], 'about 1813'),
  ] },
  { w: 'key', ja: 'かぎ', e: '🔑', items: [
    I('Key MET sf32-75-64s1.jpg', 1.69, [.057, .277, .886, .723], '1400s–1500s'),
    I('Key MET sf06-176-56s2.jpg', 1.94, [.079, .181, .821, .639], '800s (?)'),
    I('Key MET sf06-176-77s4.jpg', 1.28, [.1, .127, .786, .764], '1st–7th century'),
    I('Key MET sf10-100-102s1.jpg', 1.53, [.029, .165, .943, .835], '1300s'),
    I('Key MET sf06-176-88s1.jpg', .63, [.182, .093, .648, .821], '1st–7th century'),
    I('Key MET sf06-176-89s1.jpg', .57, [.175, .086, .6, .829], '1st–7th century'),
  ] },
  { w: 'hat', ja: 'ぼうし', e: '🎩', items: [
    I('War Hat MET sfeah04-3-236BTS3.jpeg', 1.33, [.2, .162, .629, .838], '1450–1500 (a metal hat!)'),
    I('Top hat MET DT7973.jpg', .88, [.057, .25, .862, .607], 'about 1820'),
    I('Hat MET DP219899.jpg', 1.62, [.129, 0, .707, .816], '1600s'),
    I('Hat MET 182111.jpg', 1.39, [.057, .158, .793, .752], '1880–90'),
    I('War Hat MET DP101950.jpg', 1.1, [.064, 0, .907, .898], 'about 1475 (a metal hat!)'),
    I('Hat MET DT1709.jpg', 1.25, [.093, 0, .907, .911], '1720–50'),
  ] },
];
/** a 500px copy straight from Wikimedia Commons */
export const mcUrl = (f: string, w = 500) => 'https://commons.wikimedia.org/wiki/Special:FilePath/' + encodeURIComponent(f.replace(/ /g, '_')) + '?width=' + w;
export const mcPage = (f: string) => 'https://commons.wikimedia.org/wiki/File:' + encodeURIComponent(f.replace(/ /g, '_'));
/** the same word all day, a new one tomorrow */
export const wordOfTheDay = (d = new Date()) => MATCH_SETS[Math.floor((d.getTime() / 864e5 + 9 / 24)) % MATCH_SETS.length];
/** CSS for one aligned frame: the object's centre on the stage centre, its longer side = fill × stage */
export function frameStyle(it: MCItem, fill = .72) {
  const k = fill / Math.max(it.b[2] * it.ar, it.b[3]); // image height as a fraction of the stage
  const h = k * 100, w = k * it.ar * 100;
  return { width: w + '%', height: h + '%', left: (50 - (it.b[0] + it.b[2] / 2) * w) + '%', top: (50 - (it.b[1] + it.b[3] / 2) * h) + '%' };
}
