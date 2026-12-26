// El negocio abrió su muestra o tocó «Quiero esta web» (sistema/72): se anota en su historial y suena el celular de Jay y Luna.
// Si quien la abre es Jay o Luna con sesión en el estudio, no cuenta.
import { anotarError, anotarRecorrido, nombreDe, anotarChat, anotarColor, esColorDeMarca, anotarAdelanto, anotarQuiere, anotarVista, buscarPorMuestra, cambiarProspectos, idMuestraValido } from "@anonymo/pipeline";
import { portalActivo, quienEsta } from "@/lib/estudio";
import { avisarCelulares } from "@/lib/avisos-celular";
import { BOT, frenar, nada } from "@/lib/freno";

export const dynamic = "force-dynamic";

// Freno (sistema/78): una muestra se anota como máximo 6 veces por minuto y una misma conexión 30 veces (lib/freno.ts).

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!portalActivo() || !idMuestraValido(id)) return nada();
  // Jay o Luna con sesión no cuentan, salvo en un negocio de prueba (sistema/146): ahí hacen de cliente.
  const conSesion = !!(await quienEsta().catch(() => undefined));
  const quien = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "?";
  if (BOT.test(req.headers.get("user-agent") ?? "") || frenar(`m:${id}`, 6) || frenar(`ip:${quien}`, 30)) return nada();
  let accion = "";
  let color: string | null = null;
  try {
    const b = (await req.json()) as { accion?: unknown; color?: unknown };
    accion = String(b.accion ?? "");
    // El color que elige el negocio (sistema/94): solo uno con color de verdad, o null para volver a blanco y negro.
    if (typeof b.color === "string" && esColorDeMarca(b.color.toUpperCase())) color = b.color.toUpperCase();
  } catch { /* vista simple */ }
  try {
    const { valor } = await cambiarProspectos((l) => {
      const p = buscarPorMuestra(l.prospectos, id);
      if (!p || p.estado === "descartado") return undefined;
      if (conSesion && !p.prueba) return undefined;
      // Probar el asistente se anota en su historial, sin sonar el celular (sistema/87).
      if (accion === "chat") { anotarChat(p); return { avisar: false, nombre: nombreDe(p), telefono: p.telefono, quiere: false }; }
      // La portada (sistema/149): pasó de ella o jugó con ella. Solo se anota para medir; no suena el celular.
      if (accion === "bajo" || accion === "toco") { anotarRecorrido(p, accion); return { avisar: false, nombre: nombreDe(p), telefono: p.telefono, quiere: false }; }
      if (accion === "color") { const r = anotarColor(p, color); return { avisar: r.avisar, nombre: nombreDe(p), telefono: p.telefono, quiere: false, color: true }; }
      // El adelanto de su estrategia (sistema/233): lo abrió, o pidió la completa.
      if (accion === "adelanto" || accion === "quiere-estrategia") { const r = anotarAdelanto(p, accion === "quiere-estrategia"); return { avisar: r.avisar, nombre: nombreDe(p), telefono: p.telefono, quiere: false, adelanto: accion === "quiere-estrategia" ? "quiere" : "vio" }; }
      const r = accion === "quiere" ? anotarQuiere(p) : anotarVista(p);
      return { ...r, nombre: nombreDe(p), telefono: p.telefono, quiere: accion === "quiere" };
    });
    if (valor?.avisar) {
      await avisarCelulares("adelanto" in valor
        ? (valor.adelanto === "quiere"
          ? { titulo: `${valor.nombre} quiere su estrategia`, texto: "Tocó «Quiero la estrategia completa». Escríbele ahora.", url: "/estudio/clientes/hoy" }
          : { titulo: `${valor.nombre} está leyendo su adelanto`, texto: "Abrió el adelanto de su estrategia. Buen momento para escribirle.", url: "/estudio/clientes/hoy" })
        : "color" in valor
        ? { titulo: `${valor.nombre} eligió su color`, texto: "Probó su muestra con su propio color. Buen momento para escribirle.", url: "/estudio/clientes/hoy" }
        : valor.quiere
        ? { titulo: `${valor.nombre} quiere su web`, texto: "Tocó «Quiero esta web» en su muestra. Escríbele ahora.", url: "/estudio/clientes/hoy?paso=cobrar" }
        : { titulo: `${valor.nombre} está viendo su muestra`, texto: "Ahora es buen momento para llamarle o escribirle.", url: "/estudio/clientes/hoy" });
    }
  } catch (e) { await anotarError("Muestra", (e as Error).message); /* la muestra se ve igual aunque no se pueda anotar */ }
  return nada();
}
