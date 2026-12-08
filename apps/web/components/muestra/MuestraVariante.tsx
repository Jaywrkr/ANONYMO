// La muestra completa: la variante que le toca (rehechas en sistema/84). Lo de Unmake (quién la hizo, el color, «Quiero esta web»)
// vive desde sistema/137 en una sola barra mínima y su hoja (app/m/[id]/Visto.tsx): la web ocupa toda la pantalla.
import type { ContenidoMuestra } from "@anonymo/pipeline";
import { kVars, varsDe } from "./colores";
import { EstilosMuestra } from "./Cielo";
import { Sonrisa } from "./pro/Sonrisa";
import { Refugio } from "./pro/Refugio";
import { Rocio } from "./pro/Rocio";
import { Pausa } from "./pro/Pausa";
import { Ocaso } from "./pro/Ocaso";
import { Esmalte } from "./pro/Esmalte";
import { Piedra } from "./pro/Piedra";
import { Arcilla } from "./pro/Arcilla";
import { Bruma } from "./pro/Bruma";
import { Brotes } from "./pro/Brotes";
import { Brasa } from "./pro/Brasa";
import { Mantel } from "./pro/Mantel";
import { Atelier } from "./pro/Atelier";
import { Navaja } from "./pro/Navaja";
import { Pulso } from "./pro/Pulso";
import { Toga } from "./pro/Toga";
import { Taller } from "./pro/Taller";
import { Suiza } from "./pro/Suiza";
import { Color } from "./pro/Color";
import { Sereno } from "./pro/Sereno";
import { Mosaico } from "./pro/Mosaico";
import { Revista } from "./pro/Revista";
import { Noche } from "./pro/Noche";
import { Saludo } from "./Saludo";
import { Opiniones } from "./Opiniones";

/** Quién hizo las fotos de ejemplo y dónde están. */
export interface Credito { fuente: string; autores: string[]; enlace: string }

const VARIANTE = { sonrisa: Sonrisa, refugio: Refugio, rocio: Rocio, pausa: Pausa, ocaso: Ocaso, esmalte: Esmalte, piedra: Piedra, arcilla: Arcilla, bruma: Bruma, brotes: Brotes, brasa: Brasa, mantel: Mantel, atelier: Atelier, navaja: Navaja, pulso: Pulso, toga: Toga, taller: Taller, nitido: Suiza, grafico: Color, sereno: Sereno, mosaico: Mosaico, revista: Revista, noche: Noche } as const;

/** `fotos`: las direcciones de las fotos que subió el negocio (sistema/82). Sin fotos, un cielo de color hace de imagen. */
/** `saludo`: la cortina de entrada con su nombre (sistema/87). Solo en la muestra de verdad, no en los ejemplos del estudio. */
export function MuestraVariante({ c, fotos = [], saludo = false, creditos = [], enVivo = false }: { c: ContenidoMuestra; fotos?: string[]; saludo?: boolean; creditos?: Credito[]; portada?: boolean; enVivo?: boolean }) {
  // Los colores van como variables (sistema/94): así el negocio puede cambiar su color y toda la página cambia al instante.
  const k = kVars;
  const Variante = VARIANTE[c.plantilla];
  // «Nítida» ya abre con su foto grande: no lleva la portada aparte.
  const conPortada = false; // Desde sistema/135 todas las plantillas traen su propia portada.
  return (
    <div className="font-sans" data-plantilla={c.plantilla} data-muestra style={varsDe(c.paleta)}>
      <EstilosMuestra />
      {saludo && <Saludo c={c} />}
      {/* Lo que dicen de ellos en Google, lo primero que se lee (sistema/171). */}
      <Opiniones c={c} />
      {/* Con fotos (sistema/130): lo primero que ve es su local, grande, con su nombre encima. */}
      {conPortada && <Portada c={c} foto={fotos[0]!} />}
      <Variante c={c} k={k} fotos={conPortada ? fotos.slice(1) : fotos} />
      {/* El crédito a los fotógrafos, con enlace a donde salen las fotos (sistema/131). */}
      {/* En su web en vivo, en la misma línea y discreto: «Web hecha por unmake.» (sistema/156). Nada de Unmake arriba. */}
      {(creditos.length > 0 || enVivo) && (
        <div data-creditos className={`relative px-5 pt-6 text-center text-[11px] ${enVivo ? "pb-8" : "-mt-28 pb-28"}`} style={{ background: "var(--m-fondo)", color: "var(--m-texto)" }}>
          {creditos.map((x, i) => <span key={x.fuente}>{i ? " · " : ""}{enVivo ? "Fotos" : "Fotos de ejemplo"} de {x.autores.length > 3 ? `${x.autores.slice(0, 3).join(", ")} y ${x.autores.length - 3} más` : x.autores.join(", ")} en <a href={x.enlace} target="_blank" rel="noreferrer" className="underline underline-offset-2">{x.fuente}</a></span>)}{creditos.length > 0 && "."}
          {enVivo && <Privacidad c={c} />}
          {enVivo && <span data-credito-unmake className="mt-2 block opacity-70"><a href="https://unmake.studio" target="_blank" rel="noopener" className="underline-offset-2 hover:underline">Web hecha por unmake.</a></span>}
        </div>
      )}
    </div>
  );
}

/** La portada con su foto (sistema/130): con márgenes, esquinas suaves, su nombre y su nota encima, y un acercamiento lento. */
function Portada({ c, foto }: { c: ContenidoMuestra; foto: string }) {
  return (
    <section data-portada aria-label={c.nombre} className="px-3 pt-3 md:px-6 md:pt-6" style={{ background: "var(--m-fondo-pagina, transparent)" }}>
      <div className="relative mx-auto aspect-[4/5] max-h-[78svh] w-full max-w-6xl overflow-hidden rounded-[28px] sm:aspect-[16/10] md:aspect-[21/9] md:rounded-[36px]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={foto} alt={`${c.nombre}, ${c.ciudad}`} data-foto className="muestra-zoom absolute inset-0 h-full w-full object-cover" />
        <div aria-hidden className="absolute inset-0" style={{ background: "linear-gradient(180deg, rgba(0,0,0,0) 35%, rgba(0,0,0,.62) 100%)" }} />
        <div className="muestra-entra absolute inset-x-0 bottom-0 p-6 text-white md:p-10" style={{ animationDelay: ".5s" }}>
          <p className="text-[14px] opacity-85">{c.rubro} en {c.ciudad}{c.estrellas ? ` · ★ ${String(c.estrellas).replace(".", ",")} en Google` : ""}</p>
          <p className="mt-2 max-w-[18ch] text-balance text-[40px] font-semibold leading-[.95] tracking-[-0.03em] md:text-[72px]">{c.nombre}</p>
        </div>
      </div>
    </section>
  );
}

/** El aviso de privacidad de su web (sistema/163): lo pide la Ley Orgánica de Protección de Datos Personales cuando la web
 *  recibe mensajes, turnos o pedidos. Corto, en palabras simples, con el nombre del negocio y cómo pedir sus datos. */
function Privacidad({ c }: { c: { nombre: string; telefono?: string } }) {
  const contacto = c.telefono ? `escribiendo al ${c.telefono}` : "escribiendo al negocio";
  return (
    <details data-privacidad className="mx-auto mt-2 max-w-xl text-left">
      <summary className="mx-auto w-fit cursor-pointer list-none text-center opacity-70 underline-offset-2 hover:underline [&::-webkit-details-marker]:hidden">Aviso de privacidad</summary>
      <div className="mt-2 grid gap-1.5 text-[12px] leading-relaxed opacity-80">
        <p>{c.nombre} es responsable de los datos que dejes en esta web (tu nombre, teléfono, mensaje, turno o pedido). Los usa solo para responderte y atenderte, y no los vende ni los comparte.</p>
        <p>Unmake mantiene esta web por encargo de {c.nombre} y guarda esos datos en servidores fuera del Ecuador, con acceso solo para el negocio.</p>
        <p>Si solo visitas la web, no se guardan tus datos personales ni se usan cookies de seguimiento.</p>
        <p>Puedes pedir ver, corregir o borrar tus datos {contacto}. Ley Orgánica de Protección de Datos Personales del Ecuador.</p>
      </div>
    </details>
  );
}
