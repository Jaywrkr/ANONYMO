// Las plantillas de la muestra (sistema/79): 2 variantes por rubro, con un negocio de ejemplo.
import Link from "next/link";
import { leerJuradoPlantillas, leerProspectos, PLANTILLAS_JURADO, PLANTILLAS_MUESTRA, plantillaRetirada, resultadosMensaje, resultadosPlantillas, resultadosPortada } from "@anonymo/pipeline";
import { exigirEstudio } from "@/lib/estudio";
import { EncabezadoClientes } from "@/components/estudio/clientes/Encabezado";
import { PestanasClientes } from "@/components/estudio/clientes/PestanasClientes";
import { TONOS, VARIANTES } from "@/lib/ejemplos-muestra";
import { JuradoPlantillas } from "@/components/estudio/clientes/JuradoPlantillas";
import { conNube } from "@/lib/nube";

export const dynamic = "force-dynamic";
export const metadata = { title: "Plantillas de la muestra — Estudio", robots: { index: false } };

const NOMBRE_TONO: Record<string, string> = { salud: "Salud", legal: "Legal y contable", belleza: "Belleza y bienestar", otro: "Otros rubros" };
const TABLERO: Record<string, string | undefined> = {
  salud: "https://savee.com/thejaywrkr/boards/anonymo/muestras-salud/",
  legal: "https://savee.com/thejaywrkr/boards/anonymo/muestras-legal/",
  belleza: "https://savee.com/thejaywrkr/boards/anonymo/muestras-belleza/",
};

export default async function Plantillas() {
  await exigirEstudio();
  // Cómo le va a cada una (sistema/81). Si la nube no responde, la página se ve igual sin la tabla.
  const todos = await leerProspectos().then((l) => Object.values(l.prospectos).filter((p) => !p.prueba), () => undefined);
  const res = todos && resultadosPlantillas(todos);
  // Por versión del mensaje (sistema/145): para ver si el mensaje nuevo abre y convierte más que el anterior.
  const porMensaje = todos ? resultadosMensaje(todos) : [];
  // Por versión de la portada (sistema/149): de las que abrieron, cuántos pasaron de la portada y cuántos jugaron con ella.
  const porPortada = todos ? resultadosPortada(todos) : [];
  const total = res ? VARIANTES.reduce((n, v) => n + res[v].enviadas, 0) : 0;
  // La nota del Jurado (sistema/195). Si la nube no responde, el panel sale sin notas.
  const jurado = await conNube(["_plantillas"], () => leerJuradoPlantillas()).catch(() => ({}) as ReturnType<typeof leerJuradoPlantillas>);
  const filasJurado = PLANTILLAS_JURADO.map((id) => ({ id, nombre: PLANTILLAS_MUESTRA[id].nombre, ...jurado[id] }));
  const pct = (n: number, de: number) => (de ? `${Math.round((n / de) * 100)} %` : "—");
  return (
    <div className="px-5 pb-20 pt-7 md:px-10">
      <EncabezadoClientes donde="Clientes · los que encontró Imán" titulo="Negocios." ayuda="Qué plantilla de muestra responde mejor: cuántos la abren, pasan la portada y dicen «la quiero»." />
      <PestanasClientes actual="plantillas" />
      <JuradoPlantillas filas={filasJurado} />
      <p className="mt-4 max-w-3xl text-[13px] text-suave">Cada negocio recibe una al azar entre las de su rubro, con sus colores si los conocemos. Para cambiarla: Lista → el negocio → «Más» → «Plantilla».</p>

      {res && (
        <section aria-label="Cuál funciona mejor" className="mt-8 max-w-3xl rounded-[22px] bg-white p-5 shadow-[0_0_0_1px_rgba(26,24,22,.06)]">
          <h2 className="text-[15px] font-medium">Cuál funciona mejor</h2>
          <p className="text-[12px] text-suave">De las muestras enviadas: cuántas abrieron, cuántos pasaron de la portada, cuántos tocaron «Quiero esta web» y cuántos aceptaron la propuesta.</p>
          {total === 0 ? (
            <p className="mt-2 text-[14px] text-medio">Todavía no hay muestras enviadas. Cuando mandes la primera tanda, aquí se ve cuál plantilla abren más y cuál consigue más «Quiero esta web».</p>
          ) : (
            <>
              <div className="mt-3 overflow-x-auto">
                <table className="w-full text-left text-[13px] sm:text-[14px]">
                  <thead className="text-[12px] text-suave"><tr><th className="py-1.5 font-normal">Plantilla</th><th className="font-normal">Enviadas</th><th className="font-normal">Abiertas</th><th className="font-normal">Pasaron la portada</th><th className="font-normal">Quieren</th><th className="font-normal">Aceptaron</th></tr></thead>
                  <tbody>
                    {VARIANTES.map((v) => { const f = res[v]; return (
                      <tr key={v} className="border-t border-black/5">
                        <th scope="row" className="py-2.5 font-medium">{PLANTILLAS_MUESTRA[v].nombre}</th>
                        <td>{f.enviadas}</td>
                        <td>{f.abiertas} <span className="whitespace-nowrap text-suave">· {pct(f.abiertas, f.enviadas)}</span></td>
                        <td>{f.bajaron} <span className="whitespace-nowrap text-suave">· {pct(f.bajaron, f.abiertas)}</span></td>
                        <td>{f.quieren} <span className="whitespace-nowrap text-suave">· {pct(f.quieren, f.enviadas)}</span></td>
                        <td>{f.aceptaron} <span className="whitespace-nowrap text-suave">· {pct(f.aceptaron, f.enviadas)}</span></td>
                      </tr>
                    ); })}
                  </tbody>
                </table>
              </div>
              {total < 40 && <p className="mt-2 text-[12px] text-suave">Con {total} {total === 1 ? "enviada" : "enviadas"} todavía es pronto para decidir: espera a unas 40 antes de quedarte con una.</p>}
              {porPortada.length > 0 && (
                <div data-por-portada className="mt-5 overflow-x-auto">
                  <p className="text-[12px] text-suave">Por versión de la portada (v2: portada viva, con «abierto ahora» y algo que se mueve con el dedo), sobre las que abrieron</p>
                  <table className="mt-1 w-full text-left text-[13px] sm:text-[14px]">
                    <thead className="text-[12px] text-suave"><tr><th className="py-1.5 font-normal">Portada</th><th className="font-normal">Abiertas</th><th className="font-normal">Pasaron la portada</th><th className="font-normal">Jugaron con ella</th><th className="font-normal">Quieren</th></tr></thead>
                    <tbody>
                      {porPortada.map(([v, f]) => (
                        <tr key={v} className="border-t border-black/5">
                          <th scope="row" className="py-2.5 font-medium">{v}</th>
                          <td>{f.abiertas}</td>
                          <td>{f.bajaron} <span className="whitespace-nowrap text-suave">· {pct(f.bajaron, f.abiertas)}</span></td>
                          <td>{f.tocaron} <span className="whitespace-nowrap text-suave">· {pct(f.tocaron, f.abiertas)}</span></td>
                          <td>{f.quieren} <span className="whitespace-nowrap text-suave">· {pct(f.quieren, f.abiertas)}</span></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
              {porMensaje.length > 0 && (
                <div data-por-mensaje className="mt-5 overflow-x-auto">
                  <p className="text-[12px] text-suave">Por versión del mensaje (v2: más corto, su nombre primero y su nombre en la imagen de WhatsApp)</p>
                  <table className="mt-1 w-full text-left text-[13px] sm:text-[14px]">
                    <thead className="text-[12px] text-suave"><tr><th className="py-1.5 font-normal">Mensaje</th><th className="font-normal">Enviadas</th><th className="font-normal">Abiertas</th><th className="font-normal">Quieren</th><th className="font-normal">Aceptaron</th></tr></thead>
                    <tbody>
                      {porMensaje.map(([v, f]) => (
                        <tr key={v} className="border-t border-black/5">
                          <th scope="row" className="py-2.5 font-medium">{v}</th>
                          <td>{f.enviadas}</td>
                          <td>{f.abiertas} <span className="whitespace-nowrap text-suave">· {pct(f.abiertas, f.enviadas)}</span></td>
                          <td>{f.quieren} <span className="whitespace-nowrap text-suave">· {pct(f.quieren, f.enviadas)}</span></td>
                          <td>{f.aceptaron} <span className="whitespace-nowrap text-suave">· {pct(f.aceptaron, f.enviadas)}</span></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </>
          )}
        </section>
      )}
      <div className="mt-8 grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
        {/* Las que llegan a 8 primero; las retiradas al final, marcadas (sistema/192). */}
        {[...VARIANTES.filter((x) => !plantillaRetirada(x)), ...VARIANTES.filter(plantillaRetirada)].map((v, i) => {
          // Cada plantilla se enseña con un rubro distinto; los demás se abren con los enlaces.
          const t = TONOS[i % TONOS.length]!;
          return (
            <figure key={v} className="m-0">
              <div className="relative h-[520px] overflow-hidden rounded-2xl bg-white shadow-[0_0_0_1px_rgba(26,24,22,.08)]">
                {/* Vista de celular a escala: 390 px de ancho. */}
                <iframe title={`${PLANTILLAS_MUESTRA[v].nombre} · ${NOMBRE_TONO[t]}`} src={`/m/ejemplo/${t}/${v}`} loading="lazy" className="absolute left-1/2 top-0 h-[1040px] w-[390px] origin-top -translate-x-1/2 scale-50 border-0" />
              </div>
              <figcaption className="mt-2 text-[14px]">
                <span className="font-medium">{PLANTILLAS_MUESTRA[v].nombre}</span>{plantillaRetirada(v) && <span data-retirada className="ml-2 rounded-full bg-[#fdf0dc] px-2 py-0.5 text-[12px] text-[#8a4a06]">Retirada · no se reparte</span>} <span className="text-medio">· {PLANTILLAS_MUESTRA[v].idea}</span>
                <span className="mt-1 flex flex-wrap gap-x-3 text-[13px]">
                  {TONOS.map((x) => <Link key={x} href={`/m/ejemplo/${x}/${v}`} target="_blank" className="inline-flex min-h-11 items-center text-medio underline underline-offset-4 md:min-h-0">{NOMBRE_TONO[x]} ↗</Link>)}
                </span>
              </figcaption>
            </figure>
          );
        })}
      </div>
      <p className="mt-8 text-[13px] text-medio">Referencias en Savee: {Object.entries(TABLERO).map(([t, u]) => <a key={t} href={u} target="_blank" rel="noreferrer" className="mr-3 inline-flex min-h-11 items-center underline underline-offset-4 md:min-h-0">{NOMBRE_TONO[t]} ↗</a>)}</p>
    </div>
  );
}
