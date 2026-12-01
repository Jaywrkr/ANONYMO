// Las secciones de una plantilla (sistema/147). Cada bloque de la web va dentro de <Sec id="…">: así se puede ordenar,
// ocultar y, en el editor, señalar. <Orden> las pone en el orden que eligió el estudio; sin orden, quedan como se diseñaron.
// Sec no agrega ninguna caja (display: contents): la plantilla se ve igual que antes.
import { Children, isValidElement, type ReactNode } from "react";
import type { ContenidoMuestra } from "@anonymo/pipeline";

export function Sec({ id, c, children }: { id: string; c: ContenidoMuestra; children?: ReactNode }) {
  // Oculta: queda solo la marca, para que el editor sepa que existe y la pueda volver a mostrar.
  if (c.secciones?.ocultas?.includes(id)) return <div data-sec={id} data-oculta="" hidden />;
  return <div data-sec={id} style={{ display: "contents" }}>{children}</div>;
}

export function Orden({ c, children }: { c: ContenidoMuestra; children?: ReactNode }) {
  const lista = Children.toArray(children);
  const orden = c.secciones?.orden;
  if (!orden?.length) return <>{lista}</>;
  // Lo que no está en el orden guardado (una sección nueva) queda donde estaba, después de las ordenadas.
  const pos = (el: ReactNode, i: number) => {
    const id = isValidElement<{ id?: string }>(el) && el.type === Sec ? el.props.id : undefined;
    const j = id ? orden.indexOf(id) : -1;
    return j >= 0 ? j : orden.length + i;
  };
  return <>{lista.map((el, i) => ({ el, k: pos(el, i) })).sort((a, b) => a.k - b.k).map((x) => x.el)}</>;
}
