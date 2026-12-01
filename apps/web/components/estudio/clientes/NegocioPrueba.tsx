"use client";

// Crear un negocio de prueba (sistema/142): nombre, rubro y tu WhatsApp. Aparece arriba, marcado «Prueba»,
// listo para revisar su muestra, mandarla, aceptarla y recorrer todo como si fueras el cliente.
import { useState } from "react";
import type { VistaProspecto } from "@/lib/clientes";

const RUBROS = ["barbería", "odontólogo", "psicóloga", "restaurante", "hamburguesas", "salón de belleza", "gimnasio", "abogado", "pediatra", "guardería", "fisioterapia", "dermatóloga", "taller mecánico"];
const campo = "min-h-11 min-w-0 flex-1 basis-[160px] rounded-full bg-white px-4 text-[14px] shadow-[inset_0_0_0_1px_var(--color-borde)] outline-none md:min-h-10";

export function NegocioPrueba({ alCrear }: { alCrear: (lista: VistaProspecto[], id: string) => void }) {
  const [d, setD] = useState({ nombre: "", rubro: "barbería", telefono: "" });
  const [trabajando, setTrabajando] = useState(false);
  const [aviso, setAviso] = useState<{ ok: boolean; texto: string } | null>(null);
  async function crear() {
    if (trabajando) return;
    setTrabajando(true); setAviso(null);
    try {
      const r = await fetch("/estudio/clientes/prueba", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(d) });
      const j = (await r.json().catch(() => ({}))) as { id?: string; prospectos?: VistaProspecto[]; error?: string };
      if (!r.ok || !j.prospectos || !j.id) throw new Error(j.error ?? "No se pudo crear. Vuelve a intentarlo.");
      alCrear(j.prospectos, j.id);
      setAviso({ ok: true, texto: `Listo: «${d.nombre}» está arriba, marcado Prueba. Sigue en Revisar muestras.` });
      setD({ ...d, nombre: "" });
    } catch (e) {
      setAviso({ ok: false, texto: (e as Error).message });
    } finally {
      setTrabajando(false);
    }
  }
  return (
    <section id="negocio-prueba" aria-label="Negocio de prueba" className="grid gap-3 rounded-2xl bg-white p-4 shadow-[0_0_0_1px_rgba(26,24,22,.06)]">
      <p className="text-[14px] text-medio">Un negocio inventado para recorrer todo como si fueras el cliente: su muestra, la tanda, la propuesta, su web y su panel. Pon tu WhatsApp: ahí te llega todo. No cuenta en el tope del día ni en el marcador, y lo borras al terminar.</p>
      <div className="flex flex-wrap gap-2">
        <input value={d.nombre} onChange={(e) => setD({ ...d, nombre: e.target.value })} maxLength={60} placeholder="Barbería Prueba Unmake" aria-label="Nombre del negocio de prueba" className={campo} />
        <input value={d.rubro} onChange={(e) => setD({ ...d, rubro: e.target.value })} list="rubros-prueba" maxLength={40} aria-label="Rubro" className={campo} />
        <datalist id="rubros-prueba">{RUBROS.map((r) => <option key={r} value={r} />)}</datalist>
        <input value={d.telefono} onChange={(e) => setD({ ...d, telefono: e.target.value })} inputMode="tel" maxLength={20} placeholder="Tu WhatsApp: 099 123 4567" aria-label="Tu WhatsApp" className={campo} />
        <button type="button" onClick={() => void crear()} disabled={trabajando} className="inline-flex min-h-11 items-center rounded-full bg-tinta px-5 text-[14px] font-medium text-white disabled:opacity-50 md:min-h-10">{trabajando ? "Creando…" : "Crear negocio de prueba"}</button>
      </div>
      {aviso && <p role="status" className={`text-[13.5px] ${aviso.ok ? "text-[#17714a]" : "text-[#a33a0b]"}`}>{aviso.texto}</p>}
    </section>
  );
}
