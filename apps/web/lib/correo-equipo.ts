// Correo al equipo (sistema/159): llega a hola@unmake.studio cuando un cliente sube su comprobante.
// Usa Resend si Jay puso RESEND_API_KEY y AVISOS_CORREO en Vercel (AVISOS_DE: el remitente verificado). Nunca rompe el flujo.
export async function correoEquipo(c: { asunto: string; texto: string; enlace: string; adjunto?: { nombre: string; datos: Uint8Array } }): Promise<boolean> {
  const clave = process.env.RESEND_API_KEY, para = process.env.AVISOS_CORREO;
  if (!clave || !para) return false;
  const base = process.env.ANONYMO_URL ?? "https://unmake.studio";
  const enlace = c.enlace.startsWith("http") ? c.enlace : `${base}${c.enlace}`;
  try {
    const r = await fetch("https://api.resend.com/emails", {
      signal: AbortSignal.timeout(15_000),
      method: "POST",
      headers: { authorization: `Bearer ${clave}`, "content-type": "application/json" },
      body: JSON.stringify({
        from: process.env.AVISOS_DE ?? "Unmake <avisos@resend.dev>",
        to: para.split(",").map((x) => x.trim()).filter(Boolean),
        subject: c.asunto,
        text: `${c.texto}\n\nRevisar y aprobar: ${enlace}`,
        ...(c.adjunto && c.adjunto.datos.length < 7_000_000 ? { attachments: [{ filename: c.adjunto.nombre, content: Buffer.from(c.adjunto.datos).toString("base64") }] } : {}),
      }),
    });
    return r.ok;
  } catch { return false; }
}
