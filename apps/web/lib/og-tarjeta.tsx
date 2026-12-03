// Las tarjetas que se ven al mandar un enlace por WhatsApp (sistema/172): su nombre en grande y, abajo, qué es el enlace.
// Una sola forma para la web en vivo (con sus colores y sin Unmake), la propuesta y la página de pago (con Unmake).
import { ImageResponse } from "next/og";
import { fuente, tamano } from "@/lib/og";

export interface Tarjeta {
  fondo: string;
  tinta: string;
  acento: string;
  /** La línea chica de arriba («Propuesta de web para»). */
  arriba?: string;
  nombre: string;
  /** Lo que se lee debajo del nombre (su rubro y ciudad, el monto…). */
  linea?: string;
  /** La línea de abajo del todo. */
  abajo?: string;
  /** Con «unmake.» arriba a la izquierda. La web de un cliente va sin. */
  marca?: boolean;
  estrella?: boolean;
}

export function tarjeta(t: Tarjeta) {
  const grande = t.nombre.length > 30 ? 68 : t.nombre.length > 18 ? 88 : 112;
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", background: t.fondo, color: t.tinta, padding: "64px 88px", fontFamily: "Geist" }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", fontSize: 34, letterSpacing: -1, opacity: 0.8 }}>{t.marca ? "unmake." : ""}</div>
          <div style={{ display: "flex", width: 96, height: 8, background: t.acento }} />
        </div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          {t.arriba && <div style={{ display: "flex", fontSize: 34, opacity: 0.72 }}>{t.arriba}</div>}
          <div style={{ display: "flex", fontSize: grande, lineHeight: 1.02, letterSpacing: -3, marginTop: 14, maxWidth: 1020 }}>{t.nombre}</div>
          {t.linea && (
            <div style={{ display: "flex", alignItems: "center", gap: 14, fontSize: 34, marginTop: 28 }}>
              {t.estrella && <svg width="34" height="34" viewBox="0 0 24 24"><path fill={t.acento} d="M12 2.5l2.9 6.1 6.6.8-4.9 4.6 1.3 6.6L12 17.3 6.1 20.6l1.3-6.6L2.5 9.4l6.6-.8z" /></svg>}
              <span style={{ opacity: 0.92 }}>{t.linea}</span>
            </div>
          )}
        </div>
        <div style={{ display: "flex", fontSize: 28, opacity: 0.7 }}>{t.abajo ?? ""}</div>
      </div>
    ),
    { ...tamano, fonts: [{ name: "Geist", data: fuente("geist-sans/Geist-Regular.ttf"), weight: 400 }] },
  );
}

/** Los colores de Unmake para la propuesta y el pago (los mismos de esas páginas). */
export const UNMAKE = { fondo: "#0E0C0C", tinta: "#F4EFE9", acento: "#F0602A" };
export const usdTexto = (n: number) => `USD ${n.toFixed(2).replace(".", ",").replace(",00", "")}`;
