// Una plantilla con un negocio de ejemplo (sistema/79): para verla en el estudio y para mostrarla sin datos reales.
import { notFound } from "next/navigation";
import { fotosDeGrupo, fotosDePlantilla, FOTOS_RUBRO, hoySegun, type PlantillaMuestra, type Tono } from "@anonymo/pipeline";
import { MuestraVariante } from "@/components/muestra/MuestraVariante";
import { Asistente } from "@/components/muestra/Asistente";
import { ejemploMuestra, TONOS, VARIANTES } from "@/lib/ejemplos-muestra";

export const metadata = { title: "Plantilla de ejemplo — Unmake", robots: { index: false, follow: false } };

/** Negocios ficticios por rubro, para ver cada plantilla con sus textos. */
const EJEMPLO_RUBRO: Record<string, { nombre: string; rubro: string }> = {
  odontologia: { nombre: "Clínica Dental Sonrisa", rubro: "Odontólogo" },
  psicologia: { nombre: "Espacio Raíz Psicología", rubro: "Psicóloga" },
  dermatologia: { nombre: "Dermaclínica Lumen", rubro: "Dermatóloga" },
  spa: { nombre: "Casa Alba", rubro: "Spa facial" },
  yoga: { nombre: "Estudio Raíz", rubro: "Estudio de pilates y yoga" },
  pediatria: { nombre: "Pediatría Brotes", rubro: "Pediatra" },
  fisioterapia: { nombre: "Fisio Movimiento", rubro: "Fisioterapia" },
  medicina: { nombre: "Consultorio Médico Andes", rubro: "Médico especialista" },
  guarderia: { nombre: "Guardería Pequeños Pasos", rubro: "Guardería" },
  comida: { nombre: "Brasa & Pan", rubro: "Hamburguesas" },
  restaurante: { nombre: "Casa Olivo", rubro: "Restaurante" },
  belleza: { nombre: "Salón Ámbar", rubro: "Salón de belleza" },
  barberia: { nombre: "Barbería El Filo", rubro: "Barbería" },
  gimnasio: { nombre: "Fuerza Andina", rubro: "Gimnasio" },
  legal: { nombre: "Vega & Asociados", rubro: "Abogados" },
  // Las fotos del grupo son de forja y mecánica (sistema/203): el ejemplo de carpintería no les cuadraba.
  taller: { nombre: "Taller Norte", rubro: "Metalmecánica" },
};

export default async function Ejemplo({ params, searchParams }: { params: Promise<{ tono: string; variante: string }>; searchParams: Promise<{ fotos?: string; nota?: string; horario?: string }> }) {
  const { tono, variante } = await params;
  if (!TONOS.includes(tono as Tono) || !VARIANTES.includes(variante as PlantillaMuestra)) notFound();
  // Con «?fotos=psicologia» el negocio de ejemplo también es de ese rubro (sistema/132): así se leen sus textos.
  const g = (await searchParams).fotos;
  const base = ejemploMuestra(tono as Tono, variante as PlantillaMuestra, g ? EJEMPLO_RUBRO[g] : undefined);
  // Con «?nota=0», como un negocio sin nota en Google (sistema/134): para ver que ninguna sección quede vacía.
  const sinNota = (await searchParams).nota === "0" ? { ...base, estrellas: undefined, resenas: 0 } : base;
  // La portada viva (sistema/149): el negocio de ejemplo abre de lunes a sábado, para ver «Abierto ahora». Con «?horario=0», sin horario.
  const HOR: [string, string][] = [["Lunes a viernes", "9:00 – 19:00"], ["Sábado", "9:00 – 14:00"]];
  // Lo de hoy sale del mismo horario (sistema/188): la tarjeta y «abierto ahora» no se contradicen.
  const c = (await searchParams).horario === "0" ? sinNota : { ...sinNota, horario: HOR, horarioReal: true, hoy: hoySegun(HOR) };
  // Con «?fotos=odontologia» (o psicologia, pediatria…) se ve con las fotos elegidas de ese rubro (sistema/131).
  const grupo = (await searchParams).fotos;
  // Con serie propia (sistema/215), la plantilla usa la suya.
  const libres = grupo && grupo in FOTOS_RUBRO ? (fotosDePlantilla(c.plantilla).length ? fotosDePlantilla(c.plantilla) : fotosDeGrupo(grupo)).slice(0, 10) : [];
  const creditos = libres.length ? [{ fuente: "Unsplash", enlace: "https://unsplash.com/?utm_source=unmake&utm_medium=referral", autores: [...new Set(libres.map((x) => x.autor))] }] : [];
  // El asistente de demostración también se puede probar en los ejemplos (sistema/87).
  return <><MuestraVariante c={c} fotos={libres.map((x) => x.url)} creditos={creditos} portada saludo={!!g} /><Asistente c={c} /></>;
}
