"use client";

// Cobros dentro del proyecto (sistema/176): en una línea, cuánto pagó y cuánto falta de la web y de la mensualidad,
// con «Registrar pago» ahí mismo. Es el mismo dato que Clientes → Cobros: se anota una vez y se ve en los dos.
import { useRouter } from "next/navigation";
import { useState } from "react";
import { usdComa } from "@anonymo/pipeline/src/formato.ts";
import { RegistrarPago } from "./clientes/RegistrarPago";

export interface DatosCobro {
  prospecto?: string;
  pagado: number;
  total: number;
  /** Lo que falta de la web: primero el anticipo, después el saldo. */
  falta?: { concepto: "anticipo" | "saldo"; monto: number };
  mensualidad?: { meses: string[]; total: number; texto: string; atrasada: boolean };
  proxima?: string;
}

export function CobroProyecto({ id, d }: { id: string; d: DatosCobro }) {
  const router = useRouter();
  const [abierto, setAbierto] = useState<"" | "web" | "mes">("");
  const [ocupado, setOcupado] = useState(false);
  const [nota, setNota] = useState<{ ok: boolean; texto: string } | null>(null);

  async function enviar(url: string, cuerpo: Record<string, unknown>, hecho: string) {
    setOcupado(true);
    setNota(null);
    try {
      const r = await fetch(url, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(cuerpo) });
      const j = (await r.json().catch(() => ({}))) as { error?: string };
      if (!r.ok) throw new Error(j.error ?? "No se pudo anotar el pago. Intenta de nuevo.");
      setAbierto("");
      setNota({ ok: true, texto: hecho });
      router.refresh();
    } catch (e) {
      setNota({ ok: false, texto: (e as Error).message });
    } finally {
      setOcupado(false);
    }
  }

  const alDia = !d.falta && !d.mensualidad;
  return (
    <section aria-label="Cobros" data-cobro-proyecto className="rounded-[20px] bg-white p-5 shadow-[0_0_0_1px_rgba(26,24,22,.06)] md:p-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="min-w-0 flex-[1_1_320px]">
          <p className="flex items-center gap-2 text-[15px] font-medium">
            <i aria-hidden className={`h-2.5 w-2.5 rounded-full ${alDia ? "bg-[#17714a]" : d.mensualidad?.atrasada ? "bg-urgente" : "bg-[#c7811b]"}`} />
            {alDia ? "Al día" : d.falta ? `Falta el ${d.falta.concepto === "anticipo" ? "anticipo" : "saldo"} de la web` : "Toca la mensualidad"}
          </p>
          <p data-resumen-cobro className="mt-1 text-[13.5px] text-medio tabular-nums">
            Web: pagó {usdComa(d.pagado)} de {usdComa(d.total)}{d.falta ? ` · falta ${usdComa(d.falta.monto)}` : ""}
            {d.mensualidad ? ` · Mensualidad: ${d.mensualidad.texto}` : d.proxima ? ` · Próxima mensualidad: ${d.proxima}` : ""}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {d.falta && d.prospecto && <button type="button" data-pago-web disabled={ocupado} onClick={() => setAbierto(abierto === "web" ? "" : "web")} className="inline-flex min-h-11 items-center bg-tinta px-5 text-[14px] font-medium text-white disabled:opacity-50">Registrar pago de la web</button>}
          {d.mensualidad && <button type="button" data-pago-mes disabled={ocupado} onClick={() => setAbierto(abierto === "mes" ? "" : "mes")} className="inline-flex min-h-11 items-center bg-tinta px-5 text-[14px] font-medium text-white disabled:opacity-50">Registrar mensualidad</button>}
          <a href="/estudio/clientes/cobros" className="inline-flex min-h-11 items-center px-5 text-[14px] shadow-[inset_0_0_0_1px_var(--color-borde)]">Ver todos los cobros</a>
        </div>
      </div>
      {abierto === "web" && d.falta && d.prospecto && (
        <div className="mt-4 max-w-md">
          <RegistrarPago esperado={d.falta.monto} que={d.falta.concepto === "anticipo" ? "Anticipo de la web" : "Saldo de la web"} ocupado={ocupado} alCancelar={() => setAbierto("")}
            alConfirmar={(r) => void enviar(`/estudio/clientes/${encodeURIComponent(d.prospecto!)}/venta`, { accion: d.falta!.concepto === "anticipo" ? "pago" : "saldo", ...r }, "Pago anotado.")} />
        </div>
      )}
      {abierto === "mes" && d.mensualidad && (
        <div className="mt-4 max-w-md">
          <RegistrarPago esperado={d.mensualidad.total} que={`Mensualidad (${d.mensualidad.meses.length} ${d.mensualidad.meses.length === 1 ? "mes" : "meses"})`} ocupado={ocupado} alCancelar={() => setAbierto("")}
            alConfirmar={(r) => void enviar(`/estudio/${encodeURIComponent(id)}/cuidado`, { clave: `pago:${d.mensualidad!.meses.join(",")}`, monto: r.monto, fecha: r.fecha, nota: r.nota }, "Mensualidad anotada.")} />
        </div>
      )}
      {nota && <p role={nota.ok ? "status" : "alert"} className={`mt-3 text-[13.5px] ${nota.ok ? "text-[#17714a]" : "text-[#a33a0b]"}`}>{nota.texto}</p>}
    </section>
  );
}
