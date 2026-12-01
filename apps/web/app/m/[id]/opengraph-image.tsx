// La imagen de su muestra en WhatsApp (sistema/145): lo primero que ve el negocio, antes de abrir nada.
// Su nombre en grande, con el color de su web y su nota de Google. Así el enlace no parece uno más: se ve que es para él.
import { ImageResponse } from "next/og";
import { buscarPorMuestra, contenidoMuestra, idMuestraValido, leerProspectos } from "@anonymo/pipeline";
import { fuente, tamano, tipo } from "@/lib/og";
import { portalActivo } from "@/lib/estudio";

export const size = tamano;
export const contentType = tipo;
export const alt = "Una idea de web hecha por Unmake";

export default async function Imagen({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  let c: ReturnType<typeof contenidoMuestra> | undefined;
  try {
    if (portalActivo() && idMuestraValido(id)) {
      const p = buscarPorMuestra((await leerProspectos()).prospectos, id);
      if (p && p.estado !== "descartado") c = contenidoMuestra(p);
    }
  } catch { /* sin datos, va la genérica */ }
  const nombre = c?.nombre ?? "Tu negocio";
  const fondo = c?.paleta.bloque ?? "#141414";
  const tinta = c?.paleta.sobreBloque ?? "#F4F4F2";
  const nota = c?.estrellas ? `${String(c.estrellas).replace(".", ",")} en Google · ${c.resenas} reseñas` : "";
  const acento = c?.paleta.acento && c.paleta.acento !== fondo ? c.paleta.acento : tinta;
  const grande = nombre.length > 26 ? 76 : nombre.length > 16 ? 96 : 120;
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", background: fondo, color: tinta, padding: "64px 88px", fontFamily: "Geist" }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", fontSize: 34, letterSpacing: -1, opacity: 0.8 }}>unmake.</div>
          <div style={{ display: "flex", width: 96, height: 8, background: acento }} />
        </div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontSize: 36, opacity: 0.75 }}>Una idea de web para</div>
          <div style={{ fontSize: grande, fontWeight: 400, lineHeight: 1, letterSpacing: -3, marginTop: 14, maxWidth: 1000 }}>{nombre}</div>
          {nota && (
            <div style={{ display: "flex", alignItems: "center", gap: 14, fontSize: 32, marginTop: 28 }}>
              <svg width="34" height="34" viewBox="0 0 24 24"><path fill={acento} d="M12 2.5l2.9 6.1 6.6.8-4.9 4.6 1.3 6.6L12 17.3 6.1 20.6l1.3-6.6L2.5 9.4l6.6-.8z" /></svg>
              <span style={{ opacity: 0.9 }}>{nota}</span>
            </div>
          )}
        </div>
        <div style={{ display: "flex", fontSize: 28, opacity: 0.7 }}>Ábrela en tu celular · sin compromiso</div>
      </div>
    ),
    {
      ...tamano,
      fonts: [
        { name: "Geist", data: fuente("geist-sans/Geist-Regular.ttf"), weight: 400 },
      ],
    },
  );
}
