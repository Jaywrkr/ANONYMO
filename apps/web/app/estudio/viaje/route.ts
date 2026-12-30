// La guía de decisiones vivió aquí un día (sistema/261). Ahora es una página suelta, sin clave: /decisiones/index.html
// (sistema/262). Esta dirección solo lleva allá.
import { redirect } from "next/navigation";

export const dynamic = "force-dynamic";

export function GET() {
  redirect("/decisiones/index.html");
}
