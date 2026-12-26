// Configuración (sistema/175): todo lo que no es del día a día en una sola pantalla, en vez de un menú largo.
// La barra de la izquierda queda con lo que más se usa: Inicio, Clientes, Contenido y los proyectos.
import Link from "next/link";
import { leerEstado } from "@anonymo/pipeline";
import { exigirEstudio, titulo } from "@/lib/estudio";

export const dynamic = "force-dynamic";
export const metadata = { title: "Configuración — Estudio", robots: { index: false } };

type Opcion = { href: string; nombre: string; para: string; dato?: string; alerta?: boolean };

export default async function Configuracion() {
  await exigirEstudio();
  const estado = await leerEstado().catch(() => undefined);
  const errores = estado?.errores?.length ?? 0;
  const copia = estado?.respaldo;

  const grupos: { titulo: string; opciones: Opcion[] }[] = [
    {
      titulo: "Para revisar de vez en cuando",
      opciones: [
        { href: "/estudio/estado", nombre: "Estado del sistema", para: "Si algo falló, la copia de seguridad y el cupo de Google.", dato: errores ? `${errores} ${errores === 1 ? "error" : "errores"} anotados` : copia?.comprobada ? "Todo en orden" : undefined, alerta: errores > 0 },
        { href: "/estudio/gasto", nombre: "Gasto en IA", para: "Cuánto va gastando el equipo este mes." },
        { href: "/estudio/conexiones", nombre: "Conexiones", para: "Google, la nube, Vercel y los avisos al celular." },
        { href: "/estudio/papelera", nombre: "Papelera", para: "Proyectos borrados: se pueden recuperar." },
      ],
    },
    {
      titulo: "Para afinar el estudio",
      opciones: [
        { href: "/estudio/casos", nombre: "Casos", para: "Lo que Unmake muestra: los que están en la web y los borradores de cada trabajo terminado." },
        { href: "/estudio/oferta", nombre: "La oferta", para: "Lo que vende Unmake: cada servicio con su precio, su alcance y su tiempo." },
        { href: "/estudio/criterio", nombre: "Criterio de la casa", para: "Lo que el equipo debe hacer y evitar siempre." },
        { href: "/estudio/banco", nombre: "Banco de calibración", para: "Ejemplos buenos y malos con los que aprende el equipo." },
        { href: "/estudio/biblioteca", nombre: "Biblioteca", para: "Todo lo que se ha entregado, para buscar y reutilizar." },
        { href: "/estudio/atlas-web", nombre: "Atlas de la web", para: "El chat de unmake.studio: sus reglas y la prueba con 40 conversaciones." },
        { href: "/estudio/analitica", nombre: "Métricas de la web", para: "Visitas a unmake.studio." },
        { href: "/estudio/oficina", nombre: "La oficina", para: "El equipo trabajando, proyecto por proyecto." },
      ],
    },
  ];

  return (
    <div className="px-5 pb-24 pt-7 md:px-10">
      <h1 className={titulo}>Configuración</h1>
      <p className="mt-2 max-w-xl text-[15px] text-medio">Lo que no es del día a día. Atlas está siempre abajo a la derecha.</p>
      {grupos.map((g) => (
        <section key={g.titulo} className="mt-8 max-w-4xl" aria-label={g.titulo}>
          <h2 className="text-[13px] text-suave">{g.titulo}</h2>
          <ul className="mt-3 grid gap-2 sm:grid-cols-2">
            {g.opciones.map((o) => (
              <li key={o.href}>
                <Link href={o.href} data-opcion={o.nombre} className="flex h-full min-h-[76px] flex-col justify-center gap-1 rounded-2xl bg-white px-4 py-3 shadow-[0_0_0_1px_rgba(26,24,22,.06)] transition hover:shadow-[0_0_0_1px_rgba(26,24,22,.3)]">
                  <span className="flex items-center gap-2 text-[15px] font-medium">
                    {o.nombre}
                    {o.dato && <span className={`ml-auto flex items-center gap-1.5 text-[12px] font-normal ${o.alerta ? "text-urgente" : "text-medio"}`}><i aria-hidden className={`h-2 w-2 rounded-full ${o.alerta ? "bg-urgente" : "bg-[#2bb673]"}`} />{o.dato}</span>}
                  </span>
                  <span className="text-[13px] text-medio">{o.para}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
