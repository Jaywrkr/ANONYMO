// Las partes de una sección del estudio (sistema/257). El menú tiene cinco entradas; lo que antes eran entradas sueltas
// (Producción, Contenido, Dinero, Oferta, Casos) ahora son pestañas dentro de Proyectos o de Empresa.
import Link from "next/link";

const PARTES = {
  proyectos: [
    ["proyectos", "/estudio/proyectos", "Todos los proyectos"],
    ["contenido", "/estudio/contenido", "Calendarios de contenido"],
    ["produccion", "/estudio/produccion", "Sesiones y grabaciones"],
  ],
  empresa: [
    ["dinero", "/estudio/dinero", "Dinero"],
    ["oferta", "/estudio/oferta", "Oferta y precios"],
    ["casos", "/estudio/casos", "Casos"],
  ],
} as const;

export function Seccion({ de, actual }: { de: keyof typeof PARTES; actual: string }) {
  return (
    <nav aria-label={de === "proyectos" ? "Partes de proyectos" : "Partes de empresa"} data-seccion-estudio={de} className="border-b border-borde px-5 md:px-10">
      <div className="barras-finas -mb-px flex items-center gap-1 overflow-x-auto">
        {PARTES[de].map(([id, href, nombre]) => (
          <Link key={id} href={href} aria-current={actual === id ? "page" : undefined} data-parte={id}
            className={`relative inline-flex min-h-12 items-center whitespace-nowrap px-3 text-[15px] transition ${actual === id ? "font-medium text-tinta after:absolute after:inset-x-2 after:bottom-0 after:h-[2px] after:bg-tinta" : "text-medio hover:text-tinta"}`}>
            {nombre}
          </Link>
        ))}
      </div>
    </nav>
  );
}
