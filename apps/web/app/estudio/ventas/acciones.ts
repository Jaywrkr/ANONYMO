"use server";
// Las ventas (sistema/234): crear una propuesta, aceptarla, llevar sus pasos y anotar sus pagos.
import { redirect, RedirectType } from "next/navigation";
import { revalidatePath } from "next/cache";
import { marcarRespondido, ponerPrecio, aceptarVenta, cambiarVentas, crearVenta, editarPaso, marcarEntregada, marcarPaso, marcarPerdida, quitarCobroVenta, quitarPaso, reabrirVenta, registrarCobroVenta, SERVICIOS_OFERTA } from "@anonymo/pipeline";
import { exigirEstudio } from "@/lib/estudio";

const numero = (x: FormDataEntryValue | null) => { const n = Number(String(x ?? "").replace(",", ".").trim()); return String(x ?? "").trim() && Number.isFinite(n) ? n : undefined; };

export async function accionCrearVenta(f: FormData) {
  const yo = await exigirEstudio();
  let id = "";
  try {
    const servicios = SERVICIOS_OFERTA.filter((s) => f.get(`s-${s.id}`) === "si").map((s) => ({ id: s.id, precio: numero(f.get(`precio-${s.id}`)), cantidad: numero(f.get(`cantidad-${s.id}`)) }));
    const { valor } = await cambiarVentas((l) => crearVenta(l, { cliente: String(f.get("cliente") ?? ""), ficha: String(f.get("ficha") ?? "") || undefined, celular: String(f.get("celular") ?? ""), nota: String(f.get("nota") ?? ""), servicios }, yo));
    id = valor.id;
  } catch (e) {
    // Lo que ya eligió no se pierde por un error: vuelve con su cliente puesto.
    const q = new URLSearchParams({ error: (e as Error).message });
    for (const k of ["cliente", "ficha"]) { const v = String(f.get(k) ?? "").trim(); if (v) q.set(k, v); }
    redirect(`/estudio/ventas/nueva?${q}`, RedirectType.replace);
  }
  revalidatePath("/estudio/ventas");
  redirect(`/estudio/ventas/${id}?ok=${encodeURIComponent("Propuesta lista. Cópiale el mensaje y envíasela.")}`);
}

export async function accionVenta(f: FormData) {
  const yo = await exigirEstudio();
  const id = String(f.get("id") ?? "");
  const accion = String(f.get("accion") ?? "");
  const paso = String(f.get("paso") ?? "");
  let aviso = "";
  try {
    await cambiarVentas((l) => {
      const v = l.ventas[id];
      if (!v) throw new Error("Esa venta ya no existe.");
      if (accion === "aceptar") { aceptarVenta(v, yo); aviso = "Aceptada: ya tiene sus pasos, con dueño y fecha."; }
      else if (accion === "hecho" || accion === "deshacer") { marcarPaso(v, paso, accion === "hecho", yo); aviso = accion === "hecho" ? "Paso hecho." : "Paso reabierto."; }
      else if (accion === "paso-editar") { editarPaso(v, paso, { quien: String(f.get("quien") ?? ""), fecha: String(f.get("fecha") ?? ""), texto: f.has("texto") ? String(f.get("texto")) : undefined }, yo); aviso = "Paso guardado."; }
      else if (accion === "paso-nuevo") { editarPaso(v, undefined, { texto: String(f.get("texto") ?? ""), quien: String(f.get("quien") ?? ""), fecha: String(f.get("fecha") ?? "") }, yo); aviso = "Paso agregado."; }
      else if (accion === "paso-quitar") { quitarPaso(v, paso); aviso = "Paso quitado."; }
      else if (accion === "cobro") { registrarCobroVenta(v, { monto: numero(f.get("monto")) ?? 0, fecha: String(f.get("fecha") ?? ""), nota: String(f.get("nota") ?? "") }, yo); aviso = "Pago anotado."; }
      else if (accion === "cobro-quitar") { quitarCobroVenta(v, String(f.get("cuando") ?? ""), yo); aviso = "Pago quitado."; }
      else if (accion === "entregada") { marcarEntregada(v, yo); aviso = "Entregada. Queda en el historial del cliente."; }
      else if (accion === "perdida") { marcarPerdida(v, String(f.get("motivo") ?? ""), yo); aviso = "Anotada como «no se dio»."; }
      else if (accion === "precio") { ponerPrecio(v, numero(f.get("precio")) ?? 0, yo); aviso = "Precio guardado. Ya puedes mandarle la propuesta."; }
      else if (accion === "respondido") { marcarRespondido(v, yo); aviso = "Anotado: ya le escribiste. En tres días te recordamos preguntarle."; }
      else if (accion === "reabrir") { reabrirVenta(v, yo); aviso = "Abierta de nuevo."; }
      else throw new Error("Esa acción no existe.");
    });
  } catch (e) {
    redirect(`/estudio/ventas/${id}?error=${encodeURIComponent((e as Error).message)}`, RedirectType.replace);
  }
  revalidatePath("/estudio/ventas");
  redirect(`/estudio/ventas/${id}?ok=${encodeURIComponent(aviso)}`, RedirectType.replace);
}
