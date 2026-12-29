// Clientes en tres partes (sistema/154), por lo que haces en cada una:
//   Hoy      → lo que te toca hoy, en orden (vender y cuidar).
//   Negocios → todos los que encontró Imán: la lista, por etapa, sus muestras y qué plantilla funciona.
//   Cartera  → los que ya son clientes, cada uno con todo lo suyo.
//   Cobros   → lo que entró y lo que falta cobrar (sistema/159).
// Antes eran seis pestañas al mismo nivel (Hoy, Embudo, Cartera, Lista de Imán, Muestras, Plantillas) y no se sabía cuál usar.
import Link from "next/link";

type Parte = "hoy" | "cobros" | "cartera" | "tablero" | "nuevos" | "muestras" | "plantillas" | "ventas";
const DE_NEGOCIOS: Parte[] = ["nuevos", "tablero", "muestras", "plantillas"];

export function PestanasClientes({ actual, cartera, nuevos, porRevisar }: { actual: Parte; cartera?: number; nuevos?: number; porRevisar?: number }) {
  const enNegocios = DE_NEGOCIOS.includes(actual);
  const t = (on: boolean, href: string, nombre: string, n?: number) => (
    <Link href={href} aria-current={on ? "page" : undefined}
      className={`relative inline-flex min-h-12 items-center gap-1.5 whitespace-nowrap px-3 text-[15px] transition ${on ? "font-medium text-tinta after:absolute after:inset-x-2 after:bottom-0 after:h-[2px] after:rounded-full after:bg-tinta" : "text-medio hover:text-tinta"}`}>
      {nombre}{n !== undefined && <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-[#f1ede6] px-1.5 text-[11px] text-medio">{n}</span>}
    </Link>
  );
  const vista = (id: Parte, href: string, nombre: string, n?: number) => (
    <Link href={href} aria-current={actual === id ? "page" : undefined} data-vista={id}
      className={`inline-flex min-h-10 items-center gap-1.5 whitespace-nowrap rounded-full px-3.5 text-[13px] transition ${actual === id ? "bg-tinta text-white" : "text-medio hover:bg-white hover:text-tinta"}`}>
      {nombre}{n ? <span className={`text-[11px] ${actual === id ? "text-white/70" : "text-[#c2410c]"}`}>{n}</span> : null}
    </Link>
  );
  return (
    <>
      <nav aria-label="Partes de clientes" className="-mx-5 mt-6 border-b border-borde px-5 md:-mx-10 md:px-10">
        <div className="flex items-center gap-1 overflow-x-auto">
          {t(actual === "hoy", "/estudio/clientes/hoy", "Hoy")}
          {t(enNegocios, "/estudio/clientes/nuevos", "Negocios", nuevos)}
          {t(actual === "cartera", "/estudio/clientes", "Cartera", cartera)}
          {/* Cobros (sistema/159): lo que entró y lo que falta cobrar, de todos. */}
          {/* Ventas (sistema/257): lo vendido que no es una web de muestra — contenido, fotos, video, marca. Antes era una entrada aparte del menú. */}
          {t(actual === "ventas", "/estudio/ventas", "Ventas")}
          {t(actual === "cobros", "/estudio/clientes/cobros", "Cobros")}
        </div>
      </nav>
      {/* Las vistas de Negocios: la misma gente vista de cuatro maneras. */}
      {enNegocios && (
        <nav aria-label="Vistas de negocios" className="mt-4 flex items-center gap-1 overflow-x-auto">
          {vista("nuevos", "/estudio/clientes/nuevos", "Lista")}
          {vista("tablero", "/estudio/clientes/tablero", "Por etapa")}
          {vista("muestras", "/estudio/clientes/muestras", "Muestras", porRevisar)}
          {vista("plantillas", "/estudio/clientes/plantillas", "Qué plantilla funciona")}
        </nav>
      )}
    </>
  );
}
