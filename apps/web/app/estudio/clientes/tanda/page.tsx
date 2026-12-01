// La tanda vive ahora dentro de Hoy (sistema/144), en su paso «Enviar». Esta dirección se queda para los enlaces viejos.
import { redirect } from "next/navigation";

export const dynamic = "force-dynamic";

export default function Pagina() {
  redirect("/estudio/clientes/hoy?paso=enviar");
}
