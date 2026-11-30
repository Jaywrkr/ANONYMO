// Clientes tiene dos partes (sistema/70): la cartera (los que ya son clientes o están por serlo) y los nuevos que busca Imán.
import Link from "next/link";

type Parte = "cartera" | "tablero" | "nuevos" | "muestras" | "plantillas";

export function PestanasClientes({ actual, cartera, nuevos, porRevisar }: { actual: Parte; cartera?: number; nuevos?: number; porRevisar?: number }) {
  const t = (id: Parte, href: string, nombre: string, n?: number) => (
    <Link href={href} aria-current={actual === id ? "page" : undefined}
      className={`relative inline-flex min-h-12 items-center gap-1.5 whitespace-nowrap px-3 text-[14px] transition ${actual === id ? "font-medium text-tinta after:absolute after:inset-x-2 after:bottom-0 after:h-[2px] after:rounded-full after:bg-tinta" : "text-medio hover:text-tinta"}`}>
      {nombre}{n !== undefined && <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-[#f1ede6] px-1.5 text-[11px] text-medio">{n}</span>}
    </Link>
  );
  return (
    <nav aria-label="Partes de clientes" className="-mx-5 mt-6 border-b border-borde px-5 md:-mx-10 md:px-10">
      <div className="flex gap-1 overflow-x-auto">
        {t("cartera", "/estudio/clientes", "Cartera", cartera)}
        {/* El tablero (sistema/89): todos los negocios por etapa, de «por escribir» a «cliente». */}
        {t("tablero", "/estudio/clientes/tablero", "Tablero")}
        {t("nuevos", "/estudio/clientes/nuevos", "Nuevos · Imán", nuevos)}
        {/* Revisar (sistema/136): el paso entre los que encuentra Imán y la tanda. Solo lo aprobado se manda. */}
        {t("muestras", "/estudio/clientes/muestras", "Revisar muestras", porRevisar || undefined)}
        {t("plantillas", "/estudio/clientes/plantillas", "Plantillas")}
      </div>
    </nav>
  );
}
