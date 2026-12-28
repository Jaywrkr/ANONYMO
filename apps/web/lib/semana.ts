// Lo que el estudio pone solo en la semana (sistema/236): nadie lo anota y desaparece cuando se hace.
// De las ventas: preguntar por una propuesta, cobrar anticipo o saldo, entregar. De la venta diaria de webs: la tanda
// de hoy, los seguimientos que tocan y lo que falta cobrar (anticipo, saldo y mensualidades). Lo de las webs no tiene
// un dueño fijo: le sale a quien entra.
import { cosasDeVentas, hoyEcuador, leerProspectos, TANDA_DIARIA, type Cosa, type ListaVentas, type Socio } from "@anonymo/pipeline";
import { baseUrl } from "@/lib/base";
import { vistaLista } from "@/lib/clientes";
import { leerCobros } from "@/lib/cobros";
import { armarTanda } from "@/lib/tanda";

const usd = (n: number) => `USD ${n.toLocaleString("es-EC", { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 })}`;
const menos = (dia: string, n: number) => new Date(Date.parse(`${dia}T12:00:00Z`) - n * 86_400_000).toISOString().slice(0, 10);
const CONCEPTO = { anticipo: "el anticipo de la web", saldo: "el saldo de la web", mensualidad: "la mensualidad" } as const;

export async function cosasDelEstudio(yo: Socio, ventas: ListaVentas): Promise<Cosa[]> {
  const hoy = hoyEcuador();
  const cosas = cosasDeVentas(ventas, hoy);
  try {
    const l = await leerProspectos();
    const lista = vistaLista(l, await baseUrl(), yo).prospectos;
    const t = armarTanda(lista, TANDA_DIARIA);
    const web = { quien: yo, marcable: false, fecha: hoy } as const;
    if (t.propuestos.length) cosas.push({ ...web, clave: "web:tanda", origen: "web", texto: `Mandar los mensajes de hoy · ${t.propuestos.length} ${t.propuestos.length === 1 ? "negocio listo" : "negocios listos"}`, href: "/estudio/clientes/hoy" });
    if (t.seguimientos.length) cosas.push({ ...web, clave: "web:seguir", origen: "seguir", texto: t.seguimientos.length === 1 ? `Escribirle otra vez: no respondió` : `Escribirles otra vez a ${t.seguimientos.length} que no respondieron`, cliente: t.seguimientos.length === 1 ? t.seguimientos[0]!.nombreMuestra : undefined, href: "/estudio/clientes/hoy" });
    const c = await leerCobros(lista, l.prospectos);
    for (const x of c.porCobrar) cosas.push({ ...web, clave: `web:cobro:${x.concepto}:${x.cliente}`, origen: "cobro", texto: `Cobrar ${CONCEPTO[x.concepto]} · ${usd(x.monto)}`, cliente: x.cliente, fecha: x.atraso && x.atraso > 0 ? menos(hoy, x.atraso) : hoy, href: x.ir });
  } catch (e) { console.error("[semana] sin lo de las webs:", (e as Error).message); }
  return cosas;
}
