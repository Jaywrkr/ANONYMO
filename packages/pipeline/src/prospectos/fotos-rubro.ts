// Fotos de ejemplo elegidas a mano para cada rubro (sistema/131; más rubros en sistema/133). Las de Google Maps se veían mal
// y las de la búsqueda de Unsplash salían disparejas: estas diez por rubro tienen el mismo tono y se piden directo a Unsplash
// (licencia Unsplash: uso libre, enlazadas desde su servidor, con crédito al fotógrafo). No pesan nada en el servidor.
import type { FotoLibre } from "./fotos-lugar.ts";

const normal = (t: string) => t.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
const url = (id: string) => `https://images.unsplash.com/photo-${id}?w=1600&q=80&fit=crop&auto=format`;
const ENLACE = "https://unsplash.com/?utm_source=unmake&utm_medium=referral";

/** Por rubro: [id de la foto en images.unsplash.com, fotógrafo]. */
export const FOTOS_RUBRO: Record<string, [string, string][]> = {
  // Yoga, pilates y movimiento (sistema/211): estudios con luz natural y gente en movimiento; varias de una misma serie (eran design).
  yoga: [
    // Pausa (sistema/213): primero una misma sesión de pilates reformer con la misma luz (Roxana Popovici).
    ["1747239069226-55382c570116", "Roxana Popovici"],
    ["1747238415033-b74eec07eb59", "Roxana Popovici"],
    ["1747239685045-fcbcf98985db", "Roxana Popovici"],
    ["1747239202356-764770773c9a", "Roxana Popovici"],
    ["1747240549807-fc3962949818", "Roxana Popovici"],
    ["1747237602396-20cb5331ee7b", "Roxana Popovici"],
    ["1747240031720-dced770be260", "Roxana Popovici"],
    ["1552196563-55cd4e45efb3", "Dane Wetton"],
    ["1761971975724-31001b4de0bf", "eran design"],
    ["1506126613408-eca07ce68773", "Jared Rice"],
  ],
  // Estética, spa y faciales (sistema/210): tratamientos de piel con la misma luz suave; varias de una misma sesión (kimia kazemi).
  spa: [
    ["1570172619644-dfd03ed5d881", "Rosa Rafael"],
    ["1761718210089-ba3bb5ccb54f", "kimia kazemi"],
    ["1643684391140-c5056cfd3436", "Dominique Rivas"],
    ["1731514771613-991a02407132", "kimia kazemi"],
    ["1552693673-1bf958298935", "karelys Ruiz"],
    ["1761718209835-c8586b7dcac0", "kimia kazemi"],
    ["1706795033728-9232ef548a16", "Anna Keibalo"],
    ["1761718209708-9ab9ba1c7252", "kimia kazemi"],
    ["1683408640631-2c99fff964d7", "Masum Rahimi"],
    ["1630595271375-5073a6c0638b", "Usen Parmanov"],
  ],
  odontologia: [
    // Sonrisa (sistema/213): una misma luz clínica; desde sistema/220 con más personas y sin repetir el alineador en guante azul.
    ["1777793636393-a0fec488f3fb", "Harold Hisona"],
    ["1695275857301-19e5a9995108", "Katarzyna Zygnerska"],
    ["1785860817740-c95735ba03b1", "Sum Sum"],
    ["1698749778813-ad5f2814e50f", "Katarzyna Zygnerska"],
    ["1777331903190-341a3dd0441b", "Harold Hisona"],
    ["1663755489920-5e09f66d011a", "D Dental Office"],
    ["1629909613654-28e377c37b09", "Benyamin Bohlouli"],
    ["1606811971618-4486d14f3f99", "Caroline LM"],
    ["1704455306251-b4634215d98f", "Kari Bjorn Photography"],
    ["1681939282781-341ac4f61996", "SoyBreno"],
  ],
  dermatologia: [
    ["1728727267814-792db55ce678", "Look Studio"],
    ["1761819920857-7edc5e808fd3", "Patient Perfect"],
    ["1637851496668-9310c745c3dc", "Reece van der Merwe"],
    ["1713207524097-596f3c17afc3", "Look Studio"],
    ["1674932668403-33398b81c92f", "Yoad Shejtman"],
    ["1643932919088-53349a7c3385", "see plus"],
    ["1765607476376-9574ea76b2ee", "Eze Joseph"],
    ["1695990190064-e8ca2ca16af6", "Mohamed hamdi"],
    ["1675773051474-55c4b7d2cf53", "omid armin"],
    ["1581182815808-b6eb627a8798", "Fleur Kaan"],
  ],
  // Tienda (sistema/251): interiores de tiendas y percheros, elegidas por su descripción en Unsplash.
  tienda: [
    ["1441986300917-64674bd600d8", "Clark Street Mercantile"],
    ["1441984904996-e0b6ba687e04", "Clark Street Mercantile"],
    ["1718985342149-7178154e0aee", "Laura Peruchi"],
    ["1567958451986-2de427a4a0be", "Alexander Faé"],
    ["1573612664822-d7d347da7b80", "Social Cut"],
    ["1767968037382-8eb9c564339f", "Polina Kuzovkova"],
    ["1573879500655-98f2012dd1db", "Highlight ID"],
    ["1771033834141-023d630b3965", "Zooey Li"],
    ["1780798464793-be53ffd37b79", "Kamara Rahmat"],
    ["1605217613423-0a61bd725c8a", "Anna Sullivan"],
  ],
  // Hospedaje (sistema/251): habitaciones, balcones y rincones de hoteles chicos y cabañas.
  // sistema/254: cuatro rubros más, con fotos elegidas por su descripción en Unsplash.
  veterinaria: [
    ["1770836037793-95bdbf190f71", "Alexander Mass"],
    ["1596272875729-ed2ff7d6d9c5", "Werzk Luuuuuuu"],
    ["1770836037289-e00e5f351d11", "Alexander Mass"],
    ["1654895716780-b4664497420d", "Anya Prygunova"],
    ["1628009368231-7bb7cfcb0def", "Parker Coffman"],
    ["1700665537604-412e89a285c3", "Jonatan Bustos"],
    ["1725409796872-8b41e8eca929", "Judy Beth Morris"],
    ["1733783489145-f3d3ee7a9ccf", "Sueda Güzeldere"],
    ["1700665537650-1bf37979aae0", "Jonatan Bustos"],
    ["1770836037275-38b44e4b101f", "Alexander Mass"],
  ],
  inmobiliaria: [
    ["1560448204-e02f11c3d0e2", "Francesca Tosolini"],
    ["1613545325278-f24b0cae1224", "Zac Gudakov"],
    ["1649083048337-4aeb6dda80bb", "Bailey Alexander"],
    ["1560185009-dddeb820c7b7", "Francesca Tosolini"],
    ["1502005229762-cf1b2da7c5d6", "Jason Briscoe"],
    ["1613545325268-9265e1609167", "Zac Gudakov"],
    ["1611048267451-e6ed903d4a38", "Huy Nguyen"],
    ["1560185009-5bf9f2849488", "Francesca Tosolini"],
    ["1598928506311-c55ded91a20c", "Lotus Design N Print"],
    ["1560448205-17d3a46c84de", "Francesca Tosolini"],
  ],
  cursos: [
    ["1758270704262-ecc82b23dc37", "Vitaly Gariev"],
    ["1757085242641-d829ddde7191", "ANYA RICHTER"],
    ["1638957835514-224c57ffe617", "Juli Kosolapova"],
    ["1682868067843-11fbc221174a", "Sander Breneman"],
    ["1755718669790-cf531b19622a", "Frederick Shaw"],
    ["1649252504196-4aca12ecc644", "Giu Vicente"],
    ["1758270704925-fa59d93119c1", "Vitaly Gariev"],
    ["1711636091907-5038a1f4434d", "G + L"],
    ["1755718669459-a8691dd613de", "Frederick Shaw"],
    ["1758270704021-361c165d68fd", "Vitaly Gariev"],
  ],
  domicilio: [
    ["1676210133055-eab6ef033ce3", "Timur Shakerzianov"],
    ["1758101755915-462eddc23f57", "Toolmash Expo"],
    ["1676210134190-3f2c0d5cf58d", "Timur Shakerzianov"],
    ["1660330589693-99889d60181e", "Raze Solar"],
    ["1625148230889-8195e85aae6b", "Kevin Grieve"],
    ["1676210134050-6f12c6898395", "Timur Shakerzianov"],
    ["1615774925655-a0e97fc85c14", "colsan ltda"],
    ["1601462904263-f2fa0c851cb9", "Frames For Your Heart"],
    ["1660330589827-da8ab7dd3c02", "Raze Solar"],
    ["1553873002-785d775854c9", "Hobi industri"],
  ],
  hospedaje: [
    ["1590381105924-c72589b9ef3f", "Rod Long"],
    ["1757417983938-2c2a931d41aa", "Clay Banks"],
    ["1761591671997-b0e2eb24a53b", "Caroline Badran"],
    ["1578683010236-d716f9a3f461", "Roberto Nickson"],
    ["1621293954908-907159247fc8", "Frames For Your Heart"],
    ["1761897190177-2a911c0c76a6", "Benjamin Chambon"],
    ["1782226796423-8d72656a332c", "Jonathan Adams"],
    ["1595526051245-4506e0005bd0", "Lotus Design N Print"],
    ["1757851704368-3ae8d337943d", "Clay Banks"],
    ["1549294413-26f195200c16", "Christian Lambert"],
  ],
  guarderia: [
    ["1588075592446-265fd1e6e76f", "CDC"],
    ["1761208663281-619e6532aff3", "Rewired Digital"],
    ["1777480285971-b8c2291aae43", "Anna Khromova"],
    ["1555448049-f8657e9fc8f3", "Vanessa Bucceri"],
    ["1578349035260-9f3d4042f1f7", "BBC Creative"],
    ["1761208663763-c4d30657c910", "Rewired Digital"],
    ["1786292949404-084cbd10c7b1", "AMONWAT DUMKRUT"],
    ["1763310225230-6e15b125935a", "Camila Mofsovich"],
    ["1795545612927-fe46fe89b7e4", "Oleksandr K"],
    ["1786667395574-8121327f52c8", "Far Chinberdiev"],
  ],
  psicologia: [
    // Refugio (sistema/213): primero una misma persona en una misma sesión (Vitaly Gariev), para que se lea como quien atiende.
    ["1758691737605-69a0e78bd193", "Vitaly Gariev"],
    ["1758600587728-9bde755354ad", "Vitaly Gariev"],
    ["1758599543111-36ce5c34fceb", "Vitaly Gariev"],
    ["1502672260266-1c1ef2d93688", "Patrick Perkins"],
    ["1487700160041-babef9c3cb55", "Sarah Dorweiler"],
    ["1533090161767-e6ffed986c88", "Samantha Gades"],
    ["1720671847847-0b127f440aa3", "Ionela Mat"],
    ["1493663284031-b7e3aefcae8e", "Nathan Fertig"],
    ["1464288550599-43d5a73451b8", "Lauren Mancke"],
    ["1780946101636-00004978f8c1", "The Ridge Ohio"],
  ],
  pediatria: [
    ["1632053002928-1919605ee6f7", "CDC"],
    ["1632053002434-b203dc8efb37", "CDC"],
    ["1708687045030-26702e62fc65", "Ortopediatri Çocuk Ortopedi Akademisi"],
    ["1758691462322-be12d399df01", "Vitaly Gariev"],
    ["1576766125535-b04e15fd0273", "CDC"],
    ["1676313027775-a5a3dca6f98b", "Bermix Studio"],
    ["1632053001332-2268cc09f738", "CDC"],
    ["1632052999485-d748103abf98", "CDC"],
    ["1758691463331-2ac00e6f676f", "Vitaly Gariev"],
    ["1632052998134-ee83afa9cced", "CDC"],
  ],
  fisioterapia: [
    ["1649751361457-01d3a696c7e6", "yury kirillov"],
    ["1706353399656-210cca727a33", "Marc Zeman"],
    ["1699523229212-c25a2fadeb12", "Edward Muntinga"],
    ["1645005512968-0c1fe99f0093", "Sincerely Media"],
    ["1645005513713-9e2b92a687d3", "Sincerely Media"],
    ["1645005512942-a17817fb7c11", "Sincerely Media"],
    ["1645005513751-e22717a66ae6", "Sincerely Media"],
    ["1630226040750-d934f017f0e4", "Nightingale Home nurse"],
    ["1763982811968-14e8aba3be09", "ika ika"],
    ["1645005513709-77336f075dc8", "Sincerely Media"],
  ],
  gimnasio: [
    ["1517836357463-d25dfeac3438", "Victor Freitas"],
    ["1605296867304-46d5465a13f1", "Anastase Maragos"],
    ["1581009146145-b5ef050c2e1e", "Anastase Maragos"],
    ["1434682772747-f16d3ea162c3", "Scott Webb"],
    ["1599058917212-d750089bc07e", "Karsten Winegeart"],
    ["1554284126-aa88f22d8b74", "Sven Mieke"],
    ["1517838277536-f5f99be501cd", "Victor Freitas"],
    ["1734630341082-0fec0e10126c", "Jason Grant"],
    ["1574680096145-d05b474e2155", "Sven Mieke"],
    ["1554344728-77cf90d9ed26", "Valery Sysoev"],
  ],
  comida: [
    ["1568901346375-23c9450c58cd", "amirali mirhashemian"],
    ["1571091718767-18b5b1457add", "Ilya Mashkov"],
    ["1594212699903-ec8a3eca50f5", "Mike"],
    ["1625683257212-116d74981941", "Israel Albornoz"],
    ["1550317138-10000687a72b", "amirali mirhashemian"],
    ["1572802419224-296b0aeee0d9", "amirali mirhashemian"],
    ["1571091655789-405eb7a3a3a8", "Ilya Mashkov"],
    ["1554306297-0c86e837d24b", "Joshua Kantarges"],
    ["1553979459-d2229ba7433b", "amirali mirhashemian"],
    ["1561758033-d89a9ad46330", "Jonathan Borba"],
  ],
  restaurante: [
    ["1414235077428-338989a2e8c0", "Jay Wennington"],
    ["1731941465921-eb4285693713", "Kamilla Isalieva"],
    ["1615887147319-77c2c0a4deb0", "Rick Barrett"],
    ["1509710279439-9d856fa07d75", "bady abbas"],
    ["1574966739987-65e38db0f7ce", "Ronan"],
    ["1703565426315-4209c2e88eea", "Zoshua Colah"],
    ["1560130934-590b85fc08e7", "Igor Rand"],
    ["1744776411221-702f2848b0b2", "Sara"],
    ["1552960226-639240203497", "takahiro taguchi"],
    ["1608816042754-d69cb2271bea", "Vitor Paladini"],
  ],
  barberia: [
    ["1585747860715-2ba37e788b70", "Nathon Oski"],
    ["1493256338651-d82f7acb2b38", "Hai Phung"],
    ["1705976062088-5433328c2dcd", "César Badilla Miranda"],
    ["1781455793310-8427c96454c7", "Barney Goodman"],
    ["1621605815971-fbc98d665033", "Andrea Donato"],
    ["1596728325488-58c87691e9af", "Antonio Reynoso"],
    ["1532710093739-9470acff878f", "Arthur Humeau"],
    ["1592647420148-bfcc177e2117", "André Reis"],
    ["1503951914875-452162b0f3f1", "Allef Vinicius"],
    ["1635531748077-54c8d53283f4", "Stefan Schauberger"],
  ],
  belleza: [
    ["1626379501846-0df4067b8bb9", "Giorgio Trovato"],
    ["1634449571010-02389ed0f9b0", "Lindsay Cash"],
    ["1570172619644-dfd03ed5d881", "Rosa Rafael"],
    ["1629397685944-7073f5589754", "Giorgio Trovato"],
    ["1632345031435-8727f6897d53", "Giorgio Trovato"],
    ["1562322140-8baeececf3df", "Adam Winger"],
    ["1521590832167-7bcbfaa6381f", "Guilherme Petri"],
    ["1616394584738-fc6e612e71b9", "engin akyurt"],
    ["1519415387722-a1c3bbef716c", "Rune Enstad"],
    ["1527799820374-dcf8d9d4a388", "Shari Sirotnak"],
  ],
  legal: [
    ["1450101499163-c8848c66ca85", "Scott Graham"],
    ["1758518731462-d091b0b4ed0d", "Vitaly Gariev"],
    ["1505664194779-8beaceb93744", "Giammarco Boscaro"],
    ["1423592707957-3b212afa6733", "Mikhail Pavstyuk"],
    ["1505664063603-28e48ca204eb", "Giammarco Boscaro"],
    ["1473186505569-9c61870c11f9", "Álvaro Serrano"],
    ["1479142506502-19b3a3b7ff33", "Clarisse Meyer"],
    ["1562564055-71e051d33c19", "Gabrielle Henderson"],
    ["1571624436279-b272aff752b5", "SOCIAL.CUT"],
    ["1505547828843-176834e42154", "Patrick Fore"],
  ],
  taller: [
    ["1528717384022-f8d665c86909", "Malcolm Lightbody"],
    ["1597960194599-22929afc25b1", "Devin Berko"],
    ["1547609434-b732edfee020", "Will Suddreth"],
    ["1473621038790-b778b4750efe", "Clark Young"],
    ["1583126162406-643011b3f69f", "Unsplash"],
    ["1426927308491-6380b6a9936f", "Barn Images"],
    ["1669582389450-67a661bccde0", "Jeff Caron-Robert"],
    ["1570129476815-ba368ac77013", "todd kent"],
    ["1560801124-4a95dc193b94", "Michaela"],
    ["1661446600373-125cfeadf275", "Alex Gruber"],
  ],
  medicina: [
    ["1532938911079-1b06ac7ceec7", "Online Marketing"],
    ["1758273240360-76b908e7582a", "Vitaly Gariev"],
    ["1631217868264-e5b90bb7e133", "National Cancer Institute"],
    ["1758273241078-8eec353836be", "Vitaly Gariev"],
    ["1758691462430-81160850496c", "Vitaly Gariev"],
    ["1758691462123-8a17ae95d203", "Vitaly Gariev"],
    ["1758691461990-03b49d969495", "Vitaly Gariev"],
    ["1758691462071-757bca955439", "Vitaly Gariev"],
    ["1758691462878-6edc3d3da1be", "Vitaly Gariev"],
    ["1589279003513-467d320f47eb", "Johny Georgiadis"],
  ],
};

/** El orden importa: «psicóloga infantil» es de guardería antes que de psicología; «dermatólogo» antes que estética. */
const RUBROS: [RegExp, string][] = [
  // Antes que restaurante («hotel») y que belleza («boutique» no, pero «hotel spa» sí): quien da alojamiento es hospedaje.
  [/hotel|hostal|hosped|hoster|caban|alojamiento|glamping|posada|lodge/, "hospedaje"],
  // sistema/254. Antes que medicina («clínica veterinaria»), que belleza («peluquería canina») y que gimnasio («academia de box»).
  [/veterin/, "veterinaria"],
  [/inmobili|bienes raices|corredor de propiedades|arriendos/, "inmobiliaria"],
  [/academia|\bcursos?\b|capacitaci|instituto|clases de|idiomas|\bingles\b|tutori/, "cursos"],
  [/tienda|boutique|\bropa\b|zapat|calzado|joyer|bisuter|regalos|libreri|papeler|ferreter|bazar|jugueter|floris/, "tienda"],
  [/odont|dent|ortodon|endodon|implant|sonris/, "odontologia"],
  [/dermat|piel|laser/, "dermatologia"],
  [/guarder|kinder|parvul|preescolar|estimulaci|infantil/, "guarderia"],
  [/psic|terapeut|mental|coach/, "psicologia"],
  [/pediat|nino|neonat/, "pediatria"],
  [/fisio|rehabil|kinesi|quiropr|osteop/, "fisioterapia"],
  [/gimnas|gym|crossfit|entrenad|fitness|funcional|box|deport/, "gimnasio"],
  [/hamburgues|burger|pizz|food ?truck|comida rapida|sanduch|alitas|hot ?dog|cervecer|tacos/, "comida"],
  [/restaurant|bistr|vinoteca|vino|gourmet|marisquer|parrilla|catering/, "restaurante"],
  [/barber|tatu/, "barberia"],
  [/yoga|pilates|meditaci|mindful|barre|stretch/, "yoga"],
  [/\bspa\b|facial|estetic|cosmet|masaj|skin ?care|cuidado de la piel/, "spa"],
  [/salon|belleza|peluquer|estetic|cosmet|spa|unas|manicur|maquill|ceja|pestan|estilis/, "belleza"],
  [/abogad|jurid|legal|bufete|notar|contad|contab|tribut|auditor|consultor|seguros/, "legal"],
  // Quien va a la casa del cliente (sistema/254). Después de comida y restaurante («a domicilio») y antes que taller.
  [/a domicilio|plomer|gasfit|electricista|cerrajer|fumig|jardiner|mudanza|limpieza|reparacion de|tecnico/, "domicilio"],
  [/mecanic|automotr|taller|carpinter|muebl|ebanist|construc|remodel|arquitect|electric|plomer|gasfit|pint|cerrajer|soldad|vidrier|limpieza/, "taller"],
  [/medic|clinic|doctor|salud|consultorio|ginec|cardio|nutri|laborator|oftalm|optic|optom/, "medicina"],
];

/** El grupo de un rubro («odontólogo» → odontologia), o ninguno si no lo conocemos. */
export const grupoFotos = (rubro: string) => RUBROS.find(([re]) => re.test(normal(rubro)))?.[1];

/** Las fotos de un grupo por su nombre («comida», «legal»…), para los ejemplos del estudio. */
/** La serie propia de las plantillas que comparten rubro con otra (sistema/215): así dos negocios vecinos no ven las mismas
 *  fotos. Cada serie tiene una misma luz: Ocaso, hora dorada; Esmalte, cepillos sobre colores; Piedra, masaje y piedras calientes;
 *  Arcilla, yoga en la arena. */
export const FOTOS_PLANTILLA: Partial<Record<string, [string, string][]>> = {
  ocaso: [
    ["1786520995825-2d3dd480bf6a", "Zulfugar Karimov"], ["1786517815282-5c805f79943e", "Zulfugar Karimov"], ["1784922468325-28f1fbdf5781", "maks_d"],
    ["1619896849560-f92c4330f1a6", "Marek Rucinski"], ["1526835746352-0b9da4054862", "Guillaume Bolduc"], ["1780281066305-973ccdbe2d93", "Jonathan Majam"],
    ["1519334066009-dc443acc1f65", "Richard Jaimes"], ["1589413365132-06d13054c25d", "Sinitta Leunen"], ["1763063015751-c280800bfc48", "zahra rahimzadeh"],
    ["1788882681094-49f78dda4ed8", "Yegor Makarenko"],
  ],
  esmalte: [
    // Del 3 al 6 van con los tratamientos del mosaico, en su orden: limpieza, ortodoncia, blanqueamiento, implantes (sistema/218).
    ["1763048819607-ea55217cff34", "Tosan Dudun"],
    ["1667133295308-9ef24f71952e", "Filip Rankovic Grobgaard"],
    ["1532120308961-b163b7ae0791", "Pawel Czerwinski"],
    ["1588473659682-911dca65e676", "amirhosein esmaeili"],
    ["1683349370055-7eba66a404c6", "SoyBreno"],
    ["1650803075918-efbee311735d", "Amir Seilsepour"],
    ["1777793389944-f7165259a05c", "Harold Hisona"],
    ["1704455306925-1401c3012117", "Kari Bjorn Photography"],
    ["1559592892-19db4235d786", "Goby"],
    ["1575325342632-92615b50d3e2", "Goby"],
  ],
  piedra: [
    ["1712638932314-e2b185ca0930", "Mat Kilkeary"], ["1544161515-4ab6ce6db874", "alan caishan"], ["1662467191853-dcb403313f16", "olga volkovitskaia"],
    ["1639162906614-0603b0ae95fd", "Simon HUMLER"], ["1696841212541-449ca29397cc", "Taylor Heery"], ["1611073615830-9f76902c10fe", "THLT LCX"],
    ["1591343395082-e120087004b4", "Ale Romo"], ["1741522509438-a120c0bb5e88", "Massage a Domicile"], ["1745327883348-8d78cb4661b0", "Jakub Klucký"],
    ["1745327883508-b6cd32e5dde5", "Jakub Klucký"],
  ],
  arcilla: [
    // sistema/221: estudio con luz cálida y gente en clase (sin la playa ni la ropa de baño); la 1, la pared de arcilla del fondo.
    ["1761034114091-6d30447e25aa", "Christian Harb"],
    ["1645148284392-e2b0fae3262d", "Samantha Sheppard"],
    ["1599447421430-976c0f776d43", "Alex Shaw"],
    ["1599447421382-437e6fb32fb8", "Alex Shaw"],
    ["1636990628724-cb59f83326d7", "Julia"],
    ["1763403921315-f2ef8697199f", "Jan Suchánek"],
    ["1761971975973-cbb3e59263de", "eran design"],
    ["1651077920873-ac1be1b82290", "David Whipple"],
    ["1761034114072-9ec9c3d2fbb2", "Christian Harb"],
    ["1761971975962-9cc397e2ba2a", "eran design"],
  ],
};

/** Las fotos de una plantilla con serie propia, o vacío. */
export function fotosDePlantilla(pl: string | undefined): FotoLibre[] {
  const xs = pl ? FOTOS_PLANTILLA[pl] : undefined;
  return xs ? xs.map(([id, autor]) => ({ url: url(id), ancho: 1600, alto: 1067, autor, enlace: ENLACE, fuente: "Unsplash" as const })) : [];
}

export function fotosDeGrupo(g: string): FotoLibre[] {
  return FOTOS_RUBRO[g] ? FOTOS_RUBRO[g].map(([id, autor]) => ({ url: url(id), ancho: 1600, alto: 1067, autor, enlace: ENLACE, fuente: "Unsplash" as const })) : [];
}

/** Las fotos elegidas para un rubro, como fotos libres (con su crédito). Vacío si el rubro no tiene. */
export function fotosDeRubro(rubro: string): FotoLibre[] {
  const g = grupoFotos(rubro);
  return g && FOTOS_RUBRO[g] ? FOTOS_RUBRO[g].map(([id, autor]) => ({ url: url(id), ancho: 1600, alto: 1067, autor, enlace: ENLACE, fuente: "Unsplash" as const })) : [];
}
