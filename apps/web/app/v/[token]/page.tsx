// La propuesta que recibe el cliente (sistema/234): qué incluye cada servicio, en cuánto tiempo, cuánto cuesta y un
// botón para aceptarla. Con la marca de Unmake, pública por enlace, sin indexar y sin nada interno.
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { detallePedido, leerVentas, NOMBRE_DIA, produccionDe, tieneProduccion, totalesVenta, ventaPorToken } from "@anonymo/pipeline";
import { portalActivo } from "@/lib/estudio";
import { CSS_DOCUMENTO } from "@/components/estrategia/DocumentoEstrategia";
import { AceptarPropuesta } from "@/components/ventas/AceptarPropuesta";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Tu propuesta · Unmake", robots: { index: false, follow: false } };
const usd = (n: number) => `USD ${n.toLocaleString("es-EC", { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 })}`;

export default async function Propuesta({ params, searchParams }: { params: Promise<{ token: string }>; searchParams: Promise<{ previa?: string }> }) {
  const { token } = await params;
  const { previa } = await searchParams;
  if (!portalActivo()) notFound();
  const v = ventaPorToken(await leerVentas(), token);
  if (!v || v.estado === "perdida") notFound();
  const t = totalesVenta(v);
  const fecha = new Date(v.creada).toLocaleDateString("es-EC", { day: "numeric", month: "long", year: "numeric", timeZone: "America/Guayaquil" });
  return (
    <div className="de" data-propuesta-venta>
      <style dangerouslySetInnerHTML={{ __html: CSS_DOCUMENTO }} />
      <div className="luz" aria-hidden />
      <div className="de-hoja">
        <header className="cab"><span className="marca">unmake.</span><span>{fecha}</span></header>
        <div className="de-portada">
          <p className="que">Propuesta</p>
          <h1>{v.cliente}</h1>
          <p className="de-quien">Qué vamos a hacer, en cuánto tiempo y cuánto cuesta. Si está bien, se acepta al final.</p>
        </div>
        {v.lineas.map((x, i) => {
          const s = detallePedido(v.pedido?.item, x.servicio);
          // Lo que ya se coordinó (sistema/237): el día, el lugar, lo que debe tener listo y, al final, sus archivos.
          const pr = v.estado !== "propuesta" && tieneProduccion(x.servicio) ? produccionDe(v, x.servicio) : undefined;
          const cuando = pr?.fecha ? new Date(`${pr.fecha}T12:00:00Z`).toLocaleDateString("es-EC", { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" }) : "";
          return (
            <section className="parte" key={x.servicio} data-linea={x.servicio}>
              <div className="num" aria-hidden>{String(i + 1).padStart(2, "0")}</div>
              <div>
                <h2>{s?.para}</h2>
                <p className="grande">{x.nombre}{x.cantidad > 1 ? ` × ${x.cantidad}` : ""}</p>
                <ul className="simple" style={{ marginTop: 22 }}>{(s?.entrega ?? []).map((e) => <li key={e}>{e}</li>)}</ul>
                <div className="filas">
                  <div className="fila tema"><b>Precio</b><span data-precio-linea>{usd(x.precio * x.cantidad)} + IVA{x.cobro === "al mes" ? " cada mes" : ""}</span></div>
                  {s?.dias && <div className="fila tema"><b>Tiempo</b><span>{s.dias} días hábiles desde que tenemos lo tuyo{s.rondas ? `, con ${s.rondas} ${s.rondas === 1 ? "ronda" : "rondas"} de cambios` : ""}</span></div>}
                  <div className="fila tema"><b>Necesitamos</b><span>{(s?.necesita ?? []).join(" · ")}</span></div>
                  {!!s?.noIncluye.length && <div className="fila tema"><b>No incluye</b><span style={{ color: "var(--medio)" }}>{s.noIncluye.join(" · ")}</span></div>}
                  {pr?.fecha && <div className="fila tema" data-dia-produccion><b>Día de {NOMBRE_DIA[x.servicio]}</b><span>{cuando}{pr.hora ? `, ${pr.hora}` : ""}{pr.lugar ? ` · ${pr.lugar}` : ""}</span></div>}
                  {pr?.fecha && pr.cliente.some((c) => !c.listo) && <div className="fila tema" data-ten-listo><b>{x.servicio === "evento" ? "Falta que decidas" : "Ten listo"}</b><span>{pr.cliente.filter((c) => !c.listo).map((c) => c.texto).join(" · ")}</span></div>}
                  {pr?.entrega && <div className="fila tema" data-tus-archivos><b>Tus archivos</b><span><a href={pr.entrega} target="_blank" rel="noreferrer" style={{ textDecoration: "underline", textUnderlineOffset: 4 }}>Abrir la carpeta</a></span></div>}
                </div>
              </div>
            </section>
          );
        })}
        {v.nota && <section className="parte"><div className="num" aria-hidden /><div><h2>Lo que acordamos</h2><p className="nota" style={{ whiteSpace: "pre-line", color: "var(--tinta)", fontSize: 18 }}>{v.nota}</p></div></section>}
        <section className="sigue" aria-label="Total">
          <h2>Total</h2>
          <p className="grande" data-total-propuesta>{t.unaVez ? `${usd(t.unaVezConIva)}` : ""}{t.unaVez && t.alMes ? " y " : ""}{t.alMes ? `${usd(t.alMesConIva)} al mes` : ""}</p>
          <p className="precio">Con IVA incluido{t.unaVez ? ` (${usd(t.unaVez)} + IVA)` : ""}. Para empezar: {usd(t.anticipo)} por transferencia. El resto, al entregar.</p>
          <AceptarPropuesta token={v.token} previa={previa === "1"} yaAceptada={v.estado !== "propuesta"} anticipo={usd(t.anticipo)} />
        </section>
        <footer className="pie"><span>unmake.studio</span><span>Esta propuesta es solo para {v.cliente}.</span></footer>
      </div>
    </div>
  );
}
