// Las secciones de una plantilla (sistema/147). Cada bloque de la web va dentro de <Sec id="…">: así se puede ordenar,
// ocultar y, en el editor, señalar. <Orden> las pone en el orden que eligió el estudio; sin orden, quedan como se diseñaron.
// Sec no agrega ninguna caja (display: contents): la plantilla se ve igual que antes.
import { Children, isValidElement, type ReactNode } from "react";
import type { ContenidoMuestra } from "@anonymo/pipeline";
import { Catalogo, Cotizador, Estadia, ParteNota, Turnos } from "./Modulos";
import { notaVigente } from "@anonymo/pipeline/src/prospectos/notas.ts";
import { seccionFija } from "@anonymo/pipeline/src/prospectos/secciones.ts";

/** `grupo`: la caja solo junta secciones (la del rubro: cada bloque es su propia sección adentro); se ordena como una, pero
 *  el editor ve, esconde y edita cada bloque por separado (sistema/194). `nombre`: cómo la llama el editor. */
export function Sec({ id, c, grupo, nombre, children }: { id: string; c: ContenidoMuestra; grupo?: boolean; nombre?: string; children?: ReactNode }) {
  if (grupo) return <div data-sec-grupo={id} style={{ display: "contents" }}>{children}</div>;
  // Oculta: queda solo la marca, para que el editor sepa que existe y la pueda volver a mostrar.
  // La portada y el cierre (con el pie) siempre se ven (sistema/191).
  if (c.secciones?.ocultas?.includes(id) && !seccionFija(id)) return <div data-sec={id} data-nombre={nombre} data-oculta="" hidden />;
  return <div data-sec={id} data-nombre={nombre} style={{ display: "contents" }}>{children}</div>;
}

const idDe = (el: ReactNode) => (isValidElement<{ id?: string }>(el) && el.type === Sec ? el.props.id : undefined);

export function Orden({ c, children }: { c: ContenidoMuestra; children?: ReactNode }) {
  const lista = Children.toArray(children);
  // Los módulos (sistema/150) entran como una sección más, antes de «Ubicación» (o del cierre) si nadie eligió otro lugar.
  const m = c.modulos ?? {};
  const modulos = [
    m.turnos && <Sec key="turnos" id="turnos" c={c} nombre={m.turnos.tipo === "mesa" ? "Reserva de mesa" : m.turnos.tipo === "clase" ? "Cupos por clase" : m.turnos.tipo === "estadia" ? "Reserva por noches" : undefined}>{m.turnos.tipo === "estadia" ? <Estadia c={c} t={m.turnos} /> : <Turnos c={c} t={m.turnos} />}</Sec>,
    m.catalogo && <Sec key="catalogo" id="catalogo-pedido" c={c}><Catalogo c={c} k={m.catalogo} /></Sec>,
    m.cotizador && <Sec key="cotizador" id="cotizador" c={c}><Cotizador c={c} k={m.cotizador} /></Sec>,
    // Sus partes propias (sistema/250): una sección cada una, con su título como nombre. Las vencidas ya no salen.
    ...(c.notas ?? []).map((n) => (notaVigente(n)
      ? <Sec key={`nota-${n.id}`} id={`nota-${n.id}`} c={c} nombre={n.titulo}><ParteNota n={n} /></Sec>
      // Vencida: no sale, pero deja su marca para que el editor la siga viendo y pueda cambiarle la fecha.
      : <Sec key={`nota-${n.id}`} id={`nota-${n.id}`} c={{ ...c, secciones: { ocultas: [`nota-${n.id}`] } }} nombre={`${n.titulo} (ya venció)`} />)),
  ].filter(Boolean) as typeof lista;
  if (modulos.length) {
    const antes = ["ubicacion", "cierre"].map((x) => lista.findIndex((el) => idDe(el) === x)).find((i) => i >= 0) ?? lista.length;
    lista.splice(antes, 0, ...modulos);
  }
  const guardado = c.secciones?.orden;
  if (!guardado?.length) return <>{lista}</>;
  // Una sección que no está en el orden guardado (un módulo nuevo) va antes de «Ubicación» en ese orden; si no, al final.
  const orden = [...guardado];
  for (const el of lista) {
    const id = idDe(el);
    if (!id || orden.includes(id)) continue;
    const j = orden.indexOf("ubicacion");
    orden.splice(j >= 0 ? j : orden.length, 0, id);
  }
  const pos = (el: ReactNode, i: number) => {
    const id = idDe(el);
    const j = id ? orden.indexOf(id) : -1;
    return j >= 0 ? j : orden.length + i;
  };
  return <>{lista.map((el, i) => ({ el, k: pos(el, i) })).sort((a, b) => a.k - b.k).map((x) => x.el)}</>;
}
