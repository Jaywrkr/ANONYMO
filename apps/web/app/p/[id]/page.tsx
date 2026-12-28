// La propuesta para un prospecto (sistema/80): precio, plazos, qué incluye y «Aceptar». Va en el recordatorio a los 3 días.
// Es pública (llega por WhatsApp), no se indexa y no muestra nada interno. Sale de OFERTA: si cambia el precio, cambia aquí solo.
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { conIva, datosTransferencia, PLANES, planesDeRubro, buscarPorMuestra, idMuestraValido, leerProspectos, nombreDe, numeroInternacional, OFERTA, precio, precioDe } from "@anonymo/pipeline";
import { portalActivo } from "@/lib/estudio";
import { Aceptar } from "./Aceptar";
import { Pagar } from "./Pagar";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ id: string }> };

/** Las cuatro dudas de siempre, con lo que dice el acuerdo (sistema/172). */
const DUDAS = (rondas: number, dias: number): [string, string][] => [
  ["¿Y si no me gusta?", `Partimos de la muestra que ya viste y tienes ${rondas} rondas de cambios para dejarla a tu gusto. Mientras no aceptes y transfieras, no pagas nada.`],
  ["¿Qué pasa si dejo de pagar?", "El plan es mes a mes, sin permanencia. Si te atrasas, primero te lo recordamos; a los 16 días se pausan los cambios; desde el día 31 la web muestra «Volvemos pronto». A los 90 días termina el acuerdo y te entregamos tus textos, fotos, datos y tu dominio."],
  ["¿La web es mía?", "Tu dominio va a tu nombre, y tus textos, fotos y datos son tuyos: si un día te vas, te los entregamos. El diseño y el sistema que la mantiene funcionando son de Unmake."],
  ["¿Cuánto demora?", `${dias} días hábiles desde que recibimos el primer pago. Los textos los escribimos nosotros; tú solo revisas.`],
];

async function cargar(id: string) {
  if (!portalActivo() || !idMuestraValido(id)) return undefined;
  const l = await leerProspectos();
  const p = buscarPorMuestra(l.prospectos, id);
  if (!p || p.estado === "descartado") return undefined;
  return { nombre: nombreDe(p), rubro: p.rubro, monto: precioDe(p, OFERTA.web.precio), acepto: !!p.propuesta?.acepto, numero: numeroInternacional(l.numero), comprobante: p.comprobante?.cuando, pagado: !!p.pago };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const d = await cargar(id).catch(() => undefined);
  const title = d ? `Propuesta de web para ${d.nombre}` : "Propuesta";
  return { title, description: "Precio, plazos y lo que incluye. Hecha por Unmake.", robots: { index: false, follow: false }, openGraph: d ? { title, description: "Precio, plazos y lo que incluye. Hecha por Unmake.", siteName: "Unmake" } : undefined };
}

export default async function Propuesta({ params }: Props) {
  const { id } = await params;
  const d = await cargar(id);
  if (!d) notFound();
  const { web, plan, extras } = OFERTA;
  // OFERTA habla de «el cliente»; aquí se le habla al negocio de tú.
  const deTu = (x: string) => x.replace("que ya vio el cliente", "que ya viste").replace("el cliente solo revisa", "tú solo revisas");
  const pasos = [
    ["Aceptas y transfieres", "El primer pago (50 %) por transferencia. Subes el comprobante aquí abajo y empezamos."],
    ["Te preguntamos lo justo", "Tus servicios, horarios y fotos si tienes. Los textos los escribimos nosotros."],
    [`En ${web.dias} días hábiles, tu web`, `Partimos de la muestra que viste. Tienes ${web.rondas} rondas de cambios.`],
    ["Publicamos", "Con tu dominio .com. Pagas el otro 50 % al publicar."],
  ];
  // Con la marca de la web de Unmake (sistema/129): tinta, papel, Unmake Line, Plex, ángulos rectos y mucho aire.
  const linea = "border-t border-[#F4EFE9]/15";
  const mono = "font-mono text-[12px] tracking-[.02em] text-[#A39A92]";
  return (
    <div className="min-h-screen bg-[#0E0C0C] pb-44 text-[#F4EFE9]" style={{ fontFamily: "var(--font-sans)" }}>
      <header className="mx-auto flex max-w-4xl items-center justify-between px-6 pt-7 md:px-10">
        <span className="text-[22px] lowercase leading-none" style={{ fontFamily: "'Unmake Line', var(--font-mono)" }}>unmake.</span>
        <a href={`/m/${id}`} className={`${mono} inline-flex min-h-11 items-center gap-2 text-[#F4EFE9]`}><i aria-hidden className="block h-2 w-2 bg-[#F0602A]" />Ver tu muestra</a>
      </header>

      <main className="mx-auto max-w-4xl px-6 md:px-10">
        {/* Arriba, su web en un celular (sistema/172): ve cómo le quedaría antes de leer nada. */}
        <div className="mt-16 grid items-center gap-12 md:grid-cols-[minmax(0,1fr)_auto]">
          <div>
            <p className={mono}>Propuesta de web</p>
            <h1 className="mt-4 text-[38px] font-medium leading-[1.08] md:text-[56px]">{d.nombre}</h1>
            <p className="mt-6 max-w-xl text-[17px] leading-relaxed text-[#F4EFE9]/70">Una web hecha para tu negocio, a partir de la idea que ya viste. Precio cerrado, sin sorpresas.</p>
          </div>
          <a href={`/m/${id}`} data-celular aria-label="Ver tu web completa" className="group mx-auto block w-[234px]">
            <span className="block overflow-hidden rounded-[34px] bg-[#1c1a19] p-[9px] shadow-[0_30px_80px_-30px_rgba(240,96,42,.45)]">
              <span className="relative block h-[452px] overflow-hidden rounded-[26px] bg-[#F4EFE9]">
                <iframe src={`/m/${id}?celular=1`} title={`Así se vería la web de ${d.nombre}`} tabIndex={-1} loading="eager" className="pointer-events-none absolute left-0 top-0 h-[844px] w-[390px] origin-top-left scale-[.554] border-0" />
              </span>
            </span>
            <span className={`${mono} mt-4 block text-center text-[#F4EFE9] group-hover:underline`}>Ver tu web completa</span>
          </a>
        </div>

        <section aria-label="Precio" className={`mt-16 ${linea} pt-8`}>
          <div className="grid gap-8 md:grid-cols-[1fr_1fr]">
            <div>
              <p className={mono}>{web.nombre}</p>
              <p className="mt-3 text-[48px] font-medium leading-none tabular-nums md:text-[64px]">{precio(d.monto)}</p>
              <p className="mt-4 text-[15px] leading-relaxed text-[#F4EFE9]/70">Lista en {web.dias} días hábiles · {web.rondas} rondas de cambios · {web.pago.replace(/ %/g, "\u00a0%")}</p>
            </div>
            <ul className="grid content-start gap-3 text-[15px] leading-snug">
              {web.incluye.map((x) => <li key={x} className="flex gap-3"><i aria-hidden className="mt-[7px] block h-1.5 w-1.5 shrink-0 bg-[#F0602A]" /><span>{deTu(x)}</span></li>)}
            </ul>
          </div>
        </section>

        {/* Por qué una web hoy (sistema/137): la gente le pregunta a la IA a quién ir, y la IA recomienda lo que puede leer. */}
        <section aria-labelledby="ia" data-propuesta-ia className={`mt-24 ${linea} pt-8`}>
          <h2 id="ia" className={mono}>Lista para Google y para la IA</h2>
          <p className="mt-5 max-w-2xl text-[24px] font-medium leading-snug md:text-[30px]">Hoy mucha gente le pregunta a ChatGPT, Gemini o Claude a quién ir. La IA recomienda lo que puede leer.</p>
          <p className="mt-5 max-w-2xl text-[16px] leading-relaxed text-[#F4EFE9]/70">Tu web sale con tus servicios, horario, ubicación y reseñas ordenados para que Google y la IA los entiendan, con los mismos datos que tu perfil de Google. Nadie puede garantizar que la IA te nombre, pero sin web le das muy poco de dónde leerte.</p>
        </section>

        <section aria-labelledby="como" className="mt-24">
          <h2 id="como" className={mono}>Cómo sigue</h2>
          <ol className="mt-6">
            {pasos.map(([t, x], i) => (
              <li key={t} className={`grid grid-cols-[48px_minmax(0,1fr)] gap-x-4 py-6 md:grid-cols-[64px_minmax(0,1fr)_minmax(0,1fr)] ${linea} last:border-b last:border-[#F4EFE9]/15`}>
                <span className={mono}>0{i + 1}</span>
                <p className="text-[20px] font-medium leading-snug md:text-[24px]">{t}</p>
                <p className="col-start-2 mt-1 text-[15px] leading-relaxed text-[#F4EFE9]/70 md:col-start-3 md:mt-0">{x}</p>
              </li>
            ))}
          </ol>
        </section>

        <section aria-labelledby="despues" className="mt-24 grid gap-14 md:grid-cols-2">
          <div>
            <h2 id="despues" className={mono}>Después</h2>
            <p className="mt-5 text-[17px] leading-relaxed"><span className="font-medium">Los primeros {OFERTA.plan.mesesIncluidos} meses ya van incluidos.</span> <span className="text-[#F4EFE9]/70">Después, desde {precio(PLANES.presencia.precio)} al mes, y lo dejas cuando quieras.</span></p>
            {/* Los planes con las palabras de su rubro (sistema/254). */}
            <ul className="mt-4 grid gap-3 text-[15px] text-[#F4EFE9]/70" data-planes-propuesta>{planesDeRubro(d.rubro).filter((x) => x.disponible).map((x) => <li key={x.id}><span className="flex justify-between gap-4 text-[#F4EFE9]"><span className="font-medium">{x.nombre}</span><span className="shrink-0 tabular-nums">USD {x.precio} al mes, con IVA</span></span><span className="mt-0.5 block">{x.paraTi}</span></li>)}</ul>
          </div>
          <div>
            <h2 className={mono}>Si quieres más</h2>
            <dl className="mt-5 grid text-[15px]">
              {extras.map((x) => <div key={x.nombre} className={`flex justify-between gap-6 py-4 ${linea}`}><dt>{x.nombre}</dt><dd className="shrink-0 tabular-nums">{precio(x.precio)}</dd></div>)}
            </dl>
          </div>
        </section>

        {/* Lo que siempre preguntan (sistema/172), respondido antes de que escriban. Sale del acuerdo: si cambia, cambia aquí. */}
        <section aria-labelledby="dudas" data-dudas className="mt-24">
          <h2 id="dudas" className={mono}>Lo que siempre nos preguntan</h2>
          <div className="mt-6">
            {DUDAS(web.rondas, web.dias).map(([q, r]) => (
              <details key={q} className={`group ${linea} py-5 last:border-b last:border-[#F4EFE9]/15`}>
                <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-6 text-[19px] font-medium leading-snug md:text-[22px] [&::-webkit-details-marker]:hidden">
                  {q}<i aria-hidden className="block h-3 w-3 shrink-0 rotate-45 border-b-2 border-r-2 border-[#F0602A] transition-transform group-open:-rotate-[135deg]" />
                </summary>
                <p className="mt-3 max-w-2xl text-[16px] leading-relaxed text-[#F4EFE9]/70">{r}</p>
              </details>
            ))}
          </div>
        </section>

        <Pagar id={id} anticipo={Math.round(d.monto / 2)} conIva={conIva(Math.round(d.monto / 2))} datos={datosTransferencia()} enviado={d.comprobante} pagado={d.pagado} />

        <p className={`${mono} mt-24`}>Precios en dólares, más IVA. Hecha por Unmake, Cuenca.</p>
      </main>
      <Aceptar id={id} nombre={d.nombre} numero={d.numero} yaAcepto={d.acepto} />
    </div>
  );
}
