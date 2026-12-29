// El editor de su web (sistema/147): secciones a la izquierda, su web en vivo a la derecha. Se edita en borrador y se
// publica de una vez. Es el del estudio: además de textos y fotos, mueve y oculta secciones y cambia la plantilla.
import Link from "next/link";
import { notFound } from "next/navigation";
import { existe, leerMiWeb, opcionesDe, ORDEN_PLANTILLAS, PLANTILLAS_MUESTRA, plantillaRetirada } from "@anonymo/pipeline";
import { exigirEstudio } from "@/lib/estudio";
import { traer } from "@/lib/nube";
import { EditorWeb } from "@/components/estudio/EditorWeb";
import { AlPublicar } from "@/components/estudio/AlPublicar";

export const dynamic = "force-dynamic";
export const metadata = { title: "Editar su web — Estudio", robots: { index: false } };

export default async function Pagina({ params }: { params: Promise<{ id: string }> }) {
  await exigirEstudio();
  const { id } = await params;
  if (!/^[a-z0-9_-]+$/.test(id)) notFound();
  await traer(id);
  if (!existe(id)) notFound();
  const estado = leerMiWeb(id);
  const w = estado?.plantilla;
  if (!w) {
    return (
      <div className="px-5 pt-8 md:px-10">
        <p className="text-[15px]">Este proyecto todavía no tiene su web desde la muestra. <Link href={`/estudio/${id}/web`} className="underline underline-offset-4">Ir a «Su web»</Link></p>
      </div>
    );
  }
  const propias = opcionesDe(w.contenido.rubro);
  const plantillas = [...propias, ...ORDEN_PLANTILLAS.filter((x) => !propias.includes(x))].map((x) => ({ id: x, nombre: `${PLANTILLAS_MUESTRA[x].nombre}${plantillaRetirada(x) ? " · retirada" : ""}`, deSuRubro: propias.includes(x) }));
  return <><AlPublicar id={id} v={estado!.actualizado} /><EditorWeb id={id} inicial={w} plantillas={plantillas} verWeb={estado!.activa ? `/web/${id}` : undefined} /></>;
}
