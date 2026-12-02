// Vigilar las webs de los clientes (sistema/166): una vez por hora, una consulta liviana a cada web en vivo.
// Si falla dos veces seguidas suena el celular, y otra vez cuando vuelve. También avisa los errores nuevos del sistema,
// juntos en un solo aviso por hora. Nada corre más seguido ni con servicios de afuera: cuesta casi nada.
export interface EstadoVigilancia { fallas: Record<string, number>; caidas: Record<string, string>; ultimoError?: string }
export interface Revision { id: string; nombre: string; ok: boolean }
export interface AvisoVigilancia { titulo: string; texto: string; url: string }

export const vigilanciaVacia = (): EstadoVigilancia => ({ fallas: {}, caidas: {} });

/** Con lo que pasó en esta revisión, el estado nuevo y los avisos que hay que mandar. */
export function decidirVigilancia(antes: EstadoVigilancia, revisiones: Revision[], errores: { cuando: string; donde: string; que: string }[] = [], ahora = new Date()): { estado: EstadoVigilancia; avisos: AvisoVigilancia[] } {
  const estado: EstadoVigilancia = { fallas: {}, caidas: {}, ultimoError: antes.ultimoError };
  const avisos: AvisoVigilancia[] = [];
  for (const r of revisiones) {
    const caida = antes.caidas[r.id];
    if (r.ok) {
      if (caida) avisos.push({ titulo: `La web de ${r.nombre} volvió`, texto: "Ya abre de nuevo.", url: `/estudio/${r.id}/web` });
      continue;
    }
    const n = (antes.fallas[r.id] ?? 0) + 1;
    estado.fallas[r.id] = n;
    if (caida) estado.caidas[r.id] = caida;
    else if (n >= 2) {
      estado.caidas[r.id] = ahora.toISOString();
      avisos.push({ titulo: `La web de ${r.nombre} no abre`, texto: "Falló dos revisiones seguidas. Revísala antes de que el cliente se dé cuenta.", url: `/estudio/${r.id}/web` });
    }
  }
  // Errores del sistema más nuevos que el último avisado: un solo aviso con el primero y cuántos más.
  const nuevos = errores.filter((e) => !antes.ultimoError || e.cuando > antes.ultimoError).sort((a, b) => b.cuando.localeCompare(a.cuando));
  if (nuevos.length) {
    estado.ultimoError = nuevos[0]!.cuando;
    // La primera vez solo se toma nota: no se avisa todo lo viejo.
    if (antes.ultimoError) avisos.push({ titulo: nuevos.length === 1 ? `Un error en ${nuevos[0]!.donde}` : `${nuevos.length} errores nuevos en el sistema`, texto: `${nuevos[0]!.donde}: ${nuevos[0]!.que}`.slice(0, 140), url: "/estudio/estado" });
  }
  return { estado, avisos };
}
