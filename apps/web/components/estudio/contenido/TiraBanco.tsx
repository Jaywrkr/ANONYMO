// Las próximas tres semanas de un cliente, día por día (sistema/258): se ve de un vistazo hasta dónde llega el banco.
import type { DiaCiclo } from "@anonymo/pipeline";

const DIA = ["L", "M", "X", "J", "V", "S", "D"];
const NOMBRE: Record<string, string> = { aprobada: "lista", propuesta: "por revisar", cambio: "con un cambio pedido", falta: "sin pieza" };
const CAJA: Record<string, string> = {
  aprobada: "bg-tinta text-white",
  propuesta: "bg-white text-tinta shadow-[inset_0_0_0_1.5px_var(--color-tinta)]",
  cambio: "bg-urgente text-white",
  falta: "bg-transparent text-medio shadow-[inset_0_0_0_1.5px_var(--color-linea)] [background-image:repeating-linear-gradient(135deg,transparent_0_5px,rgba(26,24,22,.07)_5px_6px)]",
};

export function TiraBanco({ tira, chica = false }: { tira: DiaCiclo[]; chica?: boolean }) {
  const dias = chica ? tira.slice(0, 14) : tira;
  return (
    <ol data-tira-banco aria-label={`Los próximos ${dias.length} días`} className={chica ? "flex gap-[3px]" : "grid grid-cols-7 gap-1 md:grid-cols-[repeat(21,minmax(0,1fr))]"}>
      {dias.map((d, i) => {
        const f = new Date(`${d.fecha}T12:00:00Z`);
        const sem = DIA[(f.getUTCDay() + 6) % 7];
        const que = d.publica ? NOMBRE[d.estado ?? "falta"] : "no se publica";
        if (chica) return <li key={d.fecha} title={`${sem} ${f.getUTCDate()}: ${que}`} className={`h-5 w-2.5 ${d.publica ? CAJA[d.estado ?? "falta"] : "bg-[#efeae2]"}`}><span className="sr-only">{sem} {f.getUTCDate()}: {que}</span></li>;
        return (
          <li key={d.fecha} data-dia={d.fecha} data-estado={d.publica ? d.estado : "libre"} title={que}
            className={`flex aspect-square min-h-10 flex-col items-center justify-center text-[13px] tabular-nums md:aspect-auto md:h-14 ${d.publica ? CAJA[d.estado ?? "falta"] : "bg-[#efeae2]/70 text-suave"}`}>
            <span className={`text-[10.5px] leading-none ${d.publica && (d.estado === "aprobada" || d.estado === "cambio") ? "text-white/70" : "text-suave"}`}>{i === 0 ? "hoy" : sem}</span>
            <span className="mt-1 font-medium leading-none">{f.getUTCDate()}</span>
            <span className="sr-only">: {que}</span>
          </li>
        );
      })}
    </ol>
  );
}

export function LeyendaBanco() {
  const item = (clase: string, texto: string) => <span className="inline-flex items-center gap-1.5"><i aria-hidden className={`h-3 w-3 ${clase}`} />{texto}</span>;
  return (
    <p className="flex flex-wrap gap-x-4 gap-y-1 text-[12.5px] text-medio" data-leyenda-banco>
      {item(CAJA.aprobada!, "Lista")}{item(CAJA.propuesta!, "Por revisar")}{item(CAJA.cambio!, "Cambio pedido")}{item(CAJA.falta!, "Sin pieza")}
    </p>
  );
}
