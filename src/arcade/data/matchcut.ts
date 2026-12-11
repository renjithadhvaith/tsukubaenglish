/* 🎞️ Match-cut picture sets (Dec 2026). Public-domain / CC0 photos of objects in The Metropolitan Museum of Art,
   hosted on Wikimedia Commons (each file is marked "Public domain" or "CC0" there). The app loads them straight from
   Wikimedia (no copies in the repo). b = the object's box inside the photo [left, top, width, height] as 0–1, found
   automatically, so every frame can line the object up in the same place. ar = photo width / height. d = date. */
export type MCItem = { f: string; ar: number; b: [number, number, number, number]; d: string };
export type MCSet = { w: string; ja: string; e: string; img?: string; items: MCItem[] }; /* img: our own clay picture when the emoji is wrong (🫗 is a glass, not a jug) */
const I = (f: string, ar: number, b: [number, number, number, number], d: string): MCItem => ({ f, ar, b, d });

const MATCH_SETS_RAW: MCSet[] = [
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
  { w: 'frog', ja: 'かえる', e: '🐸', items: [
    I("Frog on a lotus pad, perhaps a weight MET 1970.197 rp.jpg", 1.309, [0.096, 0.251, 0.763, 0.574], "about 1550–1295 B.C. (Egypt)"),
    I("Frog Amulet MET 10.130.1928 lp.jpg", 1.285, [0.088, 0.15, 0.788, 0.668], "664–380 B.C. (Egypt)"),
    I("Jasper amulet in the form of a frog MET DP121804.jpg", 0.75, [0.129, 0.356, 0.742, 0.519], "664–30 B.C."),
    I("Frog Seal Amulet with an Ankh Hieroglyph on the Base MET 11.215.35 top.jpg", 0.92, [0.296, 0.258, 0.456, 0.531], "about 1390 B.C. (Egypt)"),
    I("Frog Amulet MET 04.2.378.jpg", 1.04, [0.16, 0.191, 0.612, 0.689], "664–332 B.C. (Egypt)"),
  ] },
  { w: 'rooster', ja: 'にわとり', e: '🐓', items: [
    I("Figure of a Rooster MET 140873.jpg", 0.914, [0.042, 0.167, 0.8, 0.833], "1830–70 (USA)"),
    I("Parrot and rooster in a group MET DP-247-021.jpg", 0.8, [0.225, 0.287, 0.55, 0.593], "about 1755 (England)"),
    I("Terracotta askos (flask) in the form of a rooster MET DP252108.jpg", 1.333, [0.113, 0.133, 0.654, 0.722], "4th century B.C. (a flask!)"),
    I("Bronze statuette of a rooster MET DP20065.jpg", 1.12, [0.188, 0.219, 0.548, 0.487], "6th century B.C."),
    I("Aquamanile in the Form of a Rooster MET LC 1989 292 s05.jpg", 0.65, [0, 0.07, 0.724, 0.886], "1200s (a water jug!)"),
  ] },
  { w: 'clock', ja: 'とけい', e: '🕰️', items: [
    I("Musical Clock with Spinet and Organ MET MI20.jpg", 0.778, [0.125, 0.129, 0.817, 0.812], "about 1625 (a music clock!)"),
    I("Mirror clock MET DP340913.jpg", 0.765, [0.142, 0.057, 0.729, 0.943], "about 1565–70 (Germany)"),
    I("Tall Clock MET 203570.jpg", 0.81, [0.052, 0, 0.944, 0.997], "1810–15"),
    I("Clock with pedestal MET DP214851.jpg", 0.8, [0.116, 0, 0.756, 0.997], "about 1690"),
    I("Longcase clock with calendar MET DP346432.jpg", 0.55, [0, 0, 0.996, 0.998], "about 1680"),
  ] },
  { w: 'chair', ja: 'いす', e: '🪑', items: [
    I("Side chair MET 83745.jpg", 0.77, [0.04, 0.012, 0.88, 0.972], "1760–90"),
    I("Side Chair MET 117901.jpg", 0.62, [0, 0.037, 0.996, 0.948], "1730–50"),
    I("Side Chair MET ADA3139.jpg", 0.82, [0.128, 0, 0.716, 0.915], "about 1770"),
    I("Side Chair MET 172132.jpg", 0.71, [0, 0, 0.996, 0.997], "1760–85"),
    I("Side Chair MET 212835.jpg", 0.83, [0.044, 0.046, 0.88, 0.95], "about 1849"),
  ] },
  { w: 'bowl', ja: 'おわん', e: '🥣', items: [
    I("Mazer Bowl MET tem1112519s2.jpg", 1.587, [0.092, 0.199, 0.779, 0.735], "early 1900s (a copy of a 1450 bowl)"),
    I("Bowl MET cop0394s1.jpg", 1.34, [0.06, 0.294, 0.688, 0.503], "4th–7th century"),
    I("Footed Bowl MET sf17-191-353s3.jpg", 0.96, [0, 0.112, 0.892, 0.885], "about 400 A.D."),
    I("Drinking Bowl MET sf27-185-214s1.jpg", 1.39, [0.092, 0.094, 0.784, 0.833], "1400s"),
    I("Footed Bowl with Eagle Emblem MET 91.1.1538(2).jpg", 1.05, [0, 0.033, 0.96, 0.921], "mid-1200s"),
  ] },
  { w: 'vase', ja: 'かびん', e: '🏺', items: [
    I("Aladdin Vase MET DP229752.jpg", 0.75, [0.225, 0.181, 0.608, 0.716], "1880–83 (USA)"),
    I("Aquamarine Water Lily Vase MET DP133530.jpg", 0.901, [0.25, 0.154, 0.75, 0.782], "about 1913 (USA)"),
    I("Vase with cover (Vase Paris enfants) MET DP102626.jpg", 1, [0.221, 0.096, 0.479, 0.867], "about 1778 (France)"),
    I("Elephant-head vase (vase à tête d'éléphant) MET 210716.jpg", 0.71, [0, 0.074, 0.956, 0.923], "1758–62 (France)"),
    I("Vase Pendant MET sf10-130-995s02.jpg", 0.67, [0.232, 0.16, 0.604, 0.643], "4th–5th century"),
  ] },
  { w: 'box', ja: 'はこ', e: '📦', items: [
    I("Writing box MET DT278288.jpg", 1.25, [0.125, 0.24, 0.875, 0.698], "about 1715–20 (Germany)"),
    I("Box MET sf41-100-178s2.jpg", 1.18, [0.06, 0.104, 0.936, 0.835], "1500s"),
    I("Box MET sf47-150-2s1.jpg", 1.21, [0.024, 0.048, 0.972, 0.918], "1400s"),
    I("Box MET sf13-55s4.jpg", 1.26, [0, 0.081, 0.936, 0.859], "late 1400s"),
    I("Box MET sf50-53-2abs1.jpg", 0.62, [0, 0.06, 0.988, 0.918], "1400s"),
  ] },
  { w: 'spoon', ja: 'スプーン', e: '🥄', items: [
    I("Cosmetic spoon MET 51.172.3 EGDP017657.jpg", 0.667, [0.388, 0.122, 0.2, 0.786], "about 1550–1295 B.C. (Egypt)"),
    I("Coffee spoon (?) or egg spoon (?) MET 17798.jpg", 2.36, [0.068, 0.311, 0.868, 0.679], "1887"),
    I("Spoon MET sf14-1-467s2.jpg", 0.47, [0.06, 0.028, 0.668, 0.951], "580–640"),
    I("Spoon with Christian Inscription MET LC 47 100 39 s01.jpg", 1.45, [0.06, 0.076, 0.892, 0.901], "4th–5th century"),
    I("Spoon MET sf13-42-1as4.jpg", 0.35, [0.244, 0.03, 0.532, 0.943], "5th–6th century"),
  ] },
  { w: 'fan', ja: 'せんす', e: '🪭', items: [
    I("Brisé fan MET 1983.281.1 F.jpg", 1.39, [0.064, 0.089, 0.852, 0.856], "1825–50"),
    I("Fan MET SF41 94 2 img2.jpg", 1.88, [0.052, 0, 0.88, 0.992], "1800s"),
    I("Fan MET DP-12912-086.jpg", 1.25, [0.064, 0.16, 0.86, 0.645], "early 1800s"),
    I("Fan MET SF43 129 2 img1.jpg", 1.75, [0.024, 0.056, 0.944, 0.937], "about 1870"),
    I("Fan MET ERT352.jpg", 1.5, [0.072, 0.138, 0.868, 0.719], "about 1821"),
    I("Fan MET 178989.jpg", 1.52, [0, 0.145, 0.92, 0.848], "1700s"),
  ] },
  { w: 'ring', ja: 'ゆびわ', e: '💍', items: [
    I("Nicolo ring stone set in a gold ring MET DP141820.jpg", 0.75, [0, 0.18, 0.996, 0.775], "1st–2nd century A.D. (Rome)"),
    I("Finger Ring MET cdi1994-40s4.jpeg", 1.09, [0.26, 0.175, 0.484, 0.659], "1300s"),
    I("Finger Ring MET DP166735.jpg", 1.39, [0.276, 0.328, 0.408, 0.361], "1000–1200"),
    I("Finger Ring MET 1719195001.jpg", 1.22, [0.208, 0.156, 0.688, 0.741], "1500s–1700s"),
    I("Finger Ring MET sf17-191-97s1.jpg", 1, [0.152, 0.108, 0.8, 0.755], "600s"),
  ] },
  { w: 'lamp', ja: 'ランプ', e: '🪔', items: [
    I("The Rothschild Lamp MET DP217106.jpg", 1.333, [0.242, 0.156, 0.529, 0.756], "about 1510–20 (Italy)"),
    I("Mosque Lamp for the Mausoleum of Amir Aydakin al-'Ala'i al-Bunduqdar MET 17.190.985.jpg", 0.792, [0.154, 0.182, 0.683, 0.719], "soon after 1285 (a glass lamp)"),
    I("\"Lotus, Pagoda\" lamp MET DP257690.jpg", 1.333, [0.058, 0.106, 0.888, 0.856], "about 1900–15 (USA)"),
    I("Oil Lamp MET cop0427s1.jpg", 1.34, [0, 0.203, 0.736, 0.701], "4th–7th century (an oil lamp)"),
    I("Fragment of an Oil Lamp MET cop0428s1.jpg", 1.34, [0, 0.182, 0.764, 0.636], "4th–7th century (an oil lamp)"),
  ] },
  { w: 'bottle', ja: 'びん', e: '🍾', items: [
    I("Enameled and Gilded Bottle MET ISL157.jpg", 0.789, [0.154, 0.099, 0.708, 0.799], "late 1200s"),
    I("Octagonal Bottle MET sf29-100-74s4.jpg", 0.928, [0.092, 0.104, 0.817, 0.822], "500–629"),
    I("Figured bottle MET 8138.jpg", 0.78, [0.212, 0.273, 0.568, 0.444], "about 1854"),
    I("Bottle Fragment MET cop0768s1.jpg", 0.75, [0.08, 0, 0.892, 0.934], "300s"),
    I("Bottle MET sf59-22-3s1.jpg", 0.66, [0, 0.072, 0.928, 0.894], "400s"),
  ] },
  { w: 'mirror', ja: 'かがみ', e: '🪞', items: [
    I("Mirror Case MET sf41-100-160s1.jpg", 1.014, [0.013, 0.008, 0.971, 0.975], "1350–75 (France)"),
    I("Dressing table mirror MET DP109211.jpg", 0.996, [0.1, 0.095, 0.8, 0.846], "about 1700 (France)"),
    I("Mirror MET DP105758.jpg", 0.77, [0, 0, 0.996, 0.997], "about 1685"),
    I("Mirror MET DP105726.jpg", 0.72, [0, 0, 0.996, 0.997], "about 1710"),
    I("Mirror with Handle MET sf47-100-35s1.jpg", 0.97, [0.032, 0.047, 0.924, 0.907], "500–700"),
  ] },
  { w: 'fish', ja: 'さかな', e: '🐟', items: [
    I("Glass flask in the form of a fish MET DP106995.jpg", 1, [0.092, 0.408, 0.758, 0.304], "3rd century A.D. (Rome)"),
    I("Lepidotus fish MET 10.130.1347 EGDP014646.jpg", 1.25, [0.138, 0.177, 0.733, 0.688], "664–30 B.C. (Egypt)"),
    I("Flying-Fish Pendant MET 1991.419.26two.jpg", 1.21, [0.064, 0.019, 0.828, 0.976], "900s–1400s"),
    I("Fish MET cop0642s2.jpg", 1.84, [0, 0.081, 0.976, 0.772], "4th–7th century"),
    I("Fish MET sf25-10-20-354s1.jpg", 1.68, [0.096, 0.228, 0.796, 0.557], "4th–7th century"),
  ] },
  { w: 'duck', ja: 'アヒル', e: '🦆', items: [
    I("Terracotta vase in the form of a duck MET DT4881.jpg", 1.25, [0.154, 0.182, 0.846, 0.667], "mid-6th century B.C. (Greece)"),
    I("Duck MET DT210550.jpg", 1.25, [0.15, 0.146, 0.85, 0.771], "2nd century B.C.–A.D. 3rd century (Mexico)"),
    I("\"Tell el-Yahudiya\" Vase in the Shape of a Duck MET 23.3.40 left.jpg", 0.75, [0.179, 0.106, 0.771, 0.794], "about 1700 B.C. (Egypt)"),
    I("Duck MET sf25-10-20-358s1.jpg", 1.46, [0.152, 0.211, 0.696, 0.55], "4th–7th century"),
    I("Duck MET cop0646s2.jpg", 1.62, [0, 0.104, 0.944, 0.766], "4th–7th century"),
  ] },
  { w: 'turtle', ja: 'かめ', e: '🐢', items: [
    I("Turtle Vessel MET 2007.345.5 b.jpeg", 1.208, [0.063, 0.07, 0.888, 0.894], "200 B.C.–A.D. 300 (Mexico)"),
    I("Palette with antelope heads and a turtle MET DP244970.jpg", 0.749, [0.088, 0.178, 0.821, 0.611], "about 3650–3500 B.C. (Egypt)"),
    I("東漢 （左）龜鈕銅印-Seal with Knob in the Shape of a Turtle MET 1994 605 13 L35694.jpg", 1.39, [0.144, 0.133, 0.764, 0.75], "1st–2nd century (China)"),
    I("Turtle-shaped box (one of a pair) MET 183966.jpg", 2.27, [0, 0.182, 0.996, 0.809], "1725–27 (a box!)"),
    I("Turtle Pendant MET DT303222.jpg", 1.25, [0, 0, 0.996, 0.995], "1000s–1500s"),
  ] },
  { w: 'mask', ja: 'おめん', e: '🎭', items: [
    I("Queen Mother Pendant Mask- Iyoba MET DP231460.jpg", 0.742, [0.096, 0.139, 0.646, 0.799], "1500s (Benin)"),
    I("Terracotta comic mask MET DP101365.jpg", 1, [0.008, 0.158, 0.983, 0.833], "late 4th–early 3rd century B.C. (Cyprus)"),
    I("Mask MET DT785.jpg", 0.8, [0, 0, 0.996, 0.997], "1745 (Japan)"),
    I("Mummy Mask MET 19.2.6 04.jpg", 0.71, [0.1, 0.029, 0.832, 0.903], "A.D. 60–70 (Egypt)"),
    I("Mummy Mask MET EG71.jpg", 0.71, [0.204, 0.107, 0.612, 0.805], "A.D. 60–70 (Egypt)"),
  ] },
  { w: 'jug', ja: 'みずさし', e: '🫗', img: '/vocab/obj-jug.svg', items: [
    I("Jug MET sf30-115-15s1.jpg", 0.71, [0, 0.048, 0.996, 0.881], "600s"),
    I("Jug MET Cop0156s2.jpg", 0.71, [0, 0.088, 0.836, 0.9], "4th–7th century"),
    I("Jug MET Cop0161s1.jpg", 0.56, [0, 0.058, 0.84, 0.911], "4th–7th century"),
    I("Jug MET Cop0163s1.jpg", 0.78, [0, 0.087, 0.924, 0.91], "4th–7th century"),
    I("Jug MET Cop0167s2.jpg", 0.79, [0, 0.091, 0.936, 0.883], "4th–7th century"),
    I("Jug MET Cop0169s2.jpg", 0.85, [0, 0.072, 0.876, 0.887], "4th–7th century"),
  ] },
  { w: 'cow', ja: 'うし', e: '🐄', items: [
    I("Amulet of a cow? MET 98-4-55.jpeg", 1.475, [0.113, 0.104, 0.813, 0.804], "306–30 B.C. (Egypt)"),
    I("Recumbant cow MET 230849.jpg", 1.28, [0.068, 0.092, 0.928, 0.892], "1849–52"),
    I("Cow MET 150877.jpg", 1.23, [0, 0, 0.94, 0.995], "about 1750"),
    I("Two-headed cow figure MET vs51 125 8.jpg", 1.25, [0.064, 0.305, 0.792, 0.66], "very old! (two heads!)"),
    I("Votive cow plaque MET 23.3.101 EGDP013623.jpg", 1.25, [0.22, 0.13, 0.6, 0.72], "about 1479 B.C. (Egypt)"),
  ] },
  { w: 'candlestick', ja: 'ろうそく立て', e: '🕯️', items: [
    I("Pricket Candlestick MET sf41-100-130s5.jpg", 0.726, [0.108, 0.06, 0.775, 0.906], "about 1300"),
    I("Chamber candlestick MET 146456.jpg", 1.47, [0.028, 0.041, 0.9, 0.847], "1740–41"),
    I("Pricket Candlestick with a Naked Youth Fighting a Dragon MET 131106.jpg", 0.76, [0.088, 0.042, 0.808, 0.927], "about 1140"),
    I("Candlestick MET sf41-100-179s1.jpg", 0.75, [0, 0.096, 0.908, 0.829], "1400s"),
    I("Candlestick, Pricket MET sf41-190-120d1.jpg", 0.75, [0, 0, 0.996, 0.868], "1400s"),
  ] },
  { w: 'helmet', ja: 'かぶと', e: '⛑️', items: [
    I("Spider Helmet MET DP22330.jpg", 1.071, [0.113, 0.054, 0.796, 0.866], "about 1650–1700"),
    I("Helmet MET 16.78 012mar2015.jpg", 0.714, [0.125, 0.092, 0.754, 0.815], "1600s–1700s (Korea)"),
    I("Helmet MET DP153237.jpg", 0.81, [0.164, 0.111, 0.636, 0.886], "about 1515"),
    I("Prototype for Helmet Model No. 2 MET DP701188.jpg", 1.32, [0.148, 0.084, 0.708, 0.911], "1917"),
    I("Helmet with Talismanic Inscriptions MET wb-91.1.179c.jpeg", 0.69, [0, 0, 0.996, 0.997], "1700s"),
  ] },
  { w: 'comb', ja: 'くし', e: '🪮', items: [
    I("Liturgical Comb MET cdi55-29-3d1.jpg", 1.25, [0.038, 0.026, 0.921, 0.906], "1100s–1200s (France)"),
    I("Woman's Comb MET DP156569.jpg", 1.34, [0.148, 0.176, 0.712, 0.652], "1400s–1500s"),
    I("Comb MET sf31-8-39s1.jpg", 1.09, [0.048, 0.039, 0.948, 0.917], "300s"),
    I("Double-Sided Comb MET sf17-191-258s2.jpg", 1.5, [0.032, 0.096, 0.904, 0.808], "600s"),
    I("One Edged Comb MET sf17-193-115s3.jpg", 1.82, [0.052, 0.234, 0.884, 0.438], "600s"),
  ] },
];
/* 🕰️ Dec 11 2026 (Renjith): the pictures of each word show oldest → newest, so the gate and Match Cut walk through
   time. yearOf() turns a label ("332–30 B.C.", "4th–7th century", "late 1400s", "about 1813") into a year to sort by;
   a label with no year ("very old!") counts as the oldest. */
export function yearOf(d: string): number {
  const bc = /B\.C\./.test(d) ? -1 : 1;
  const c = d.match(/(\d+)(?:st|nd|rd|th)\b(?:[^,(]*?century)/);
  if (c) return bc * ((Number(c[1]) - 1) * 100 + 50);
  const n = d.match(/(\d{2,4})(s?)/);
  if (!n) return -99999;
  let y = Number(n[1]);
  if (n[2]) y += /early/.test(d) ? 10 : /mid/.test(d) ? 50 : /late/.test(d) ? 80 : 0;
  return bc * y;
}
/* 🔁 Dec 11 2026 (Renjith): no object twice. The list itself was cleaned by eye (other angles of one object and
   matching pairs were replaced with new MET objects from Commons); this check is a safety net for future additions:
   the same museum number with another view suffix ("…s1/s2", "(2)/(3)", "d1") counts as the same object. */
const objectOf = (it: MCItem) => {
  const [title = '', id0 = ''] = it.f.replace(/\.jpe?g$/i, '').split(' MET ');
  const id = id0.trim().replace(/\s*\(\d+\)$/, '').replace(/[\s_]*[sd]\d{1,2}$/i, '');
  const m = id.match(/^(.*?)(\d+)$/);
  return { title: title.trim(), id, stem: m ? m[1]! : id, num: m ? Number(m[2]) : NaN, d: it.d };
};
export function sameObject(a: MCItem, b: MCItem): boolean {
  const x = objectOf(a), y = objectOf(b);
  if (x.id && x.id === y.id) return true;
  return false;
}
export const MATCH_SETS: MCSet[] = MATCH_SETS_RAW.map((set) => ({
  ...set,
  items: set.items.map((it, k) => ({ it, k, y: yearOf(it.d) })).sort((a, b) => a.y - b.y || a.k - b.k).map((x) => x.it),
}));
/** the same word with each object once (the World Gateway reel); Match Cut keeps every photo (it needs 4+) */
export function uniqueObjects(set: MCSet): MCSet {
  const kept: MCItem[] = [];
  for (const it of set.items) if (!kept.some((k) => sameObject(k, it))) kept.push(it);
  return kept.length >= 2 ? { ...set, items: kept } : set;
}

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
