// Clientes tiene dos partes (sistema/70): la cartera (los que ya son clientes o están por serlo) y los nuevos que busca Imán.
import Link from "next/link";

type Parte = "hoy" | "cartera" | "tablero" | "nuevos" | "muestras" | "plantillas";

export function PestanasClientes({ actual, cartera, nuevos, porRevisar }: { actual: Parte; cartera?: number; nuevos?: number; porRevisar?: number }) {
  const t = (id: Parte, href: string, nombre: string, n?: number) => (
    <Link href={href} aria-current={actual === id ? "page" : undefined}
      className={`relative inline-flex min-h-12 items-center gap-1.5 whitespace-nowrap px-3 text-[14px] transition ${actual === id ? "font-medium text-tinta after:absolute after:inset-x-2 after:bottom-0 after:h-[2px] after:rounded-full after:bg-tinta" : "text-medio hover:text-tinta"}`}>
      {nombre}{n !== undefined && <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-[#f1ede6] px-1.5 text-[11px] text-medio">{n}</span>}
    </Link>
  );
  return (
    <nav aria-label="Partes de clientes" className="-mx-5 mt-6 border-b border-borde px-5 md:-mx-10 md:px-10">
      {/* Tres para el día a día (sistema/144): Hoy (lo que te toca, en orden), el embudo y la cartera.
          A la derecha y en gris, lo de vez en cuando: la lista completa de Imán (buscar, ajustes), todas las muestras y las plantillas. */}
      <div className="flex items-center gap-1 overflow-x-auto">
        {t("hoy", "/estudio/clientes/hoy", "Hoy")}
        {/* El embudo (sistema/89): todos los negocios por etapa, de «por escribir» a «cliente». */}
        {t("tablero", "/estudio/clientes/tablero", "Embudo")}
        {t("cartera", "/estudio/clientes", "Cartera", cartera)}
        <span aria-hidden className="mx-2 h-5 w-px shrink-0 bg-borde md:ml-auto" />
        <span className="contents text-[13px] [&>a]:text-[13px] [&>a]:text-suave">
          {t("nuevos", "/estudio/clientes/nuevos", "Lista de Imán", nuevos)}
          {/* Revisar (sistema/136): todas, no solo las de hoy. */}
          {t("muestras", "/estudio/clientes/muestras", "Muestras", porRevisar || undefined)}
          {t("plantillas", "/estudio/clientes/plantillas", "Plantillas")}
        </span>
      </div>
    </nav>
  );
}
