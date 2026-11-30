// Fotos de ejemplo elegidas a mano para cada rubro (sistema/131). Jay vio que las de Google Maps se ven mal y que las de
// la búsqueda de Unsplash salen disparejas: estas diez por rubro tienen el mismo tono y se piden directo a Unsplash (licencia
// Unsplash: uso libre, enlazadas desde su servidor, con crédito al fotógrafo). No pesan nada en el servidor.
import type { FotoLibre } from "./fotos-lugar.ts";

const normal = (t: string) => t.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
const url = (id: string) => `https://images.unsplash.com/photo-${id}?w=1600&q=80&fit=crop&auto=format`;
const ENLACE = "https://unsplash.com/?utm_source=unmake&utm_medium=referral";

/** Por rubro: [id de la foto en images.unsplash.com, fotógrafo]. */
export const FOTOS_RUBRO: Record<string, [string, string][]> = {
  odontologia: [
    ["1629909613654-28e377c37b09", "Benyamin Bohlouli"],
    ["1777331903190-341a3dd0441b", "Harold Hisona"],
    ["1704455306251-b4634215d98f", "Kari Bjorn Photography"],
    ["1629909615184-74f495363b67", "Benyamin Bohlouli"],
    ["1606811841689-23dfddce3e95", "Caroline LM"],
    ["1606811842243-af7e16970c1f", "Caroline LM"],
    ["1663755489920-5e09f66d011a", "D Dental Office"],
    ["1489278353717-f64c6ee8a4d2", "Lesly Juarez"],
    ["1777445826358-f95518f49b44", "Harold Hisona"],
    ["1600170311833-c2cf5280ce49", "Quang Tri NGUYEN"],
  ],
  dermatologia: [
    ["1728727267814-792db55ce678", "Look Studio"],
    ["1629732047356-30c7e14e712b", "Poko Skincare"],
    ["1786020631235-d2cf3e80400d", "Madalozzo"],
    ["1654969038161-ebd30ff4f73d", "CRYSTALWEED cannabis"],
    ["1761819920857-7edc5e808fd3", "Patient Perfect"],
    ["1787145124769-d89bd840bfcc", "mehak mehla"],
    ["1618479955358-5f8e5ab7d630", "Angelina"],
    ["1618480066690-8457ab2b766e", "Angelina"],
    ["1629380150561-5fe77dab7fc6", "Poko Skincare"],
    ["1789135840250-dd3b69ffaa2e", "Nico Wagemans"],
  ],
  psicologia: [
    ["1502672260266-1c1ef2d93688", "Patrick Perkins"],
    ["1487700160041-babef9c3cb55", "Sarah Dorweiler"],
    ["1533090161767-e6ffed986c88", "Samantha Gades"],
    ["1720671847847-0b127f440aa3", "Ionela Mat"],
    ["1493663284031-b7e3aefcae8e", "Nathan Fertig"],
    ["1464288550599-43d5a73451b8", "Lauren Mancke"],
    ["1780946101636-00004978f8c1", "The Ridge Ohio"],
    ["1520605728164-b6a5c6814203", "MINDY JACOBS"],
    ["1488901512066-cd403111aeb2", "Dan Gold"],
    ["1776886099265-6366478b341b", "Amelia Lowell"],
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

const RUBROS: [RegExp, string][] = [
  [/odont|dent|ortodon|endodon|implant|sonris/, "odontologia"],
  [/dermat|piel|estetic|cosmet/, "dermatologia"],
  [/psic|terapeut|mental|coach/, "psicologia"],
  [/pediat|nino|infantil|neonat/, "pediatria"],
  [/fisio|rehabil|kinesi|quiropr|osteop|deport/, "fisioterapia"],
  [/medic|clinic|doctor|salud|consultorio|ginec|cardio|nutri|laborator|oftalm|optic/, "medicina"],
];

/** El grupo de fotos de un rubro («odontólogo» → odontologia), o ninguno si no hay fotos elegidas para él. */
export const grupoFotos = (rubro: string) => RUBROS.find(([re]) => re.test(normal(rubro)))?.[1];

/** Las fotos elegidas para un rubro, como fotos libres (con su crédito). Vacío si el rubro no tiene. */
export function fotosDeRubro(rubro: string): FotoLibre[] {
  const g = grupoFotos(rubro);
  return g ? FOTOS_RUBRO[g]!.map(([id, autor]) => ({ url: url(id), ancho: 1600, alto: 1067, autor, enlace: ENLACE, fuente: "Unsplash" as const })) : [];
}
