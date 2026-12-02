// El mismo encabezado en todas las pestañas de Clientes (sistema/153): dónde estás, el título y, a la derecha,
// una sola acción secundaria si hace falta. Sin caritas: el título ya dice qué es.
import { titulo as estiloTitulo } from "@/lib/estudio";

export function EncabezadoClientes({ donde, titulo, ayuda, children }: { donde: string; titulo: string; ayuda?: string; children?: React.ReactNode }) {
  return (
    <header className="flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
      <div className="min-w-0">
        <p className="text-[13px] text-suave">{donde}</p>
        <h1 className={`${estiloTitulo} mt-1`}>{titulo}</h1>
        {ayuda && <p className="mt-1 max-w-2xl text-[14px] text-medio">{ayuda}</p>}
      </div>
      {children && <div className="flex flex-wrap items-center gap-2">{children}</div>}
    </header>
  );
}
