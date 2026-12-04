// Política de privacidad de unmake.studio (web/187), en español e inglés. HTML puro como la portada y los casos.
// Texto en lenguaje simple, pensado para la Ley Orgánica de Protección de Datos Personales del Ecuador.
// Antes de cambiar algo de fondo, que lo revise alguien que sepa de leyes.

const ACTUALIZADA = { es: "4 de diciembre de 2026", en: "December 4, 2026" };

const ES = [
  ["Quiénes somos", "Unmake es una agencia de estrategia, diseño y tecnología con base en Ecuador. Somos responsables de los datos que nos dejas en unmake.studio. Para cualquier cosa sobre tus datos, escríbenos a <a href=\"mailto:hola@unmake.studio\">hola@unmake.studio</a>."],
  ["Qué datos guardamos", "<b>Si nos escribes por el formulario:</b> tu nombre, tu correo, lo que necesitas y lo que nos cuentas de tu proyecto.<br><b>Si hablas con nuestro asistente o nos escribes por WhatsApp:</b> lo que escribes en la conversación y el número desde el que nos escribes.<br><b>Si solo visitas la web:</b> datos anónimos de uso (qué página viste, hasta dónde bajaste, si abriste un caso, si es celular o computadora y desde qué sitio llegaste). No usamos cookies para esto y no guardamos tu IP ni nada que te identifique."],
  ["Para qué los usamos", "Para responderte, preparar una propuesta y, si trabajamos juntos, hacer el proyecto. Los datos anónimos de uso nos sirven para saber qué partes de la web funcionan y mejorarla. No vendemos tus datos ni te mandamos publicidad que no pediste."],
  ["Por qué podemos usarlos", "Porque tú nos los das al escribirnos (tu consentimiento) y porque los necesitamos para lo que nos pides."],
  ["Con quién los compartimos", "Solo con los servicios que usamos para que la web funcione: el alojamiento de la web, el almacenamiento de archivos, nuestro correo y, cuando hablas con el asistente, el servicio de inteligencia artificial que lo hace responder. Algunos de estos servicios están fuera de Ecuador. Ninguno puede usar tus datos para otra cosa."],
  ["Cuánto tiempo", "Los pedidos y conversaciones, hasta dos años desde el último contacto, o menos si nos pides borrarlos. Si trabajamos juntos, lo que la ley nos pida guardar por el contrato y las facturas. Los datos anónimos de uso, hasta trece meses."],
  ["Tus derechos", "Puedes pedirnos ver tus datos, corregirlos, actualizarlos, borrarlos, oponerte a que los usemos o llevártelos. Escríbenos a <a href=\"mailto:hola@unmake.studio\">hola@unmake.studio</a> y te respondemos en un máximo de 15 días. Si crees que no cuidamos bien tus datos, también puedes acudir a la Superintendencia de Protección de Datos Personales."],
  ["Cambios", "Si cambiamos esta política, la fecha de abajo cambia. Si el cambio es importante, lo diremos en la portada."],
];

const EN = [
  ["Who we are", "Unmake is a strategy, design and technology agency based in Ecuador. We are responsible for the data you leave on unmake.studio. For anything about your data, write to <a href=\"mailto:hola@unmake.studio\">hola@unmake.studio</a>."],
  ["What we keep", "<b>If you write to us through the form:</b> your name, your email, what you need and what you tell us about your project.<br><b>If you talk to our assistant or write to us on WhatsApp:</b> what you write in the conversation and the number you write from.<br><b>If you only visit the site:</b> anonymous usage data (which page you saw, how far you scrolled, whether you opened a case, phone or computer, and which site you came from). We don’t use cookies for this and we don’t keep your IP or anything that identifies you."],
  ["What we use it for", "To reply, prepare a proposal and, if we work together, do the project. Anonymous usage data tells us which parts of the site work so we can improve it. We don’t sell your data or send you advertising you didn’t ask for."],
  ["Why we can use it", "Because you give it to us when you write (your consent) and because we need it for what you ask."],
  ["Who we share it with", "Only with the services that keep the site running: website hosting, file storage, our email and, when you talk to the assistant, the artificial intelligence service that lets it reply. Some of these services are outside Ecuador. None of them can use your data for anything else."],
  ["How long", "Requests and conversations, up to two years after the last contact, or less if you ask us to delete them. If we work together, whatever the law requires us to keep for contracts and invoices. Anonymous usage data, up to thirteen months."],
  ["Your rights", "You can ask us to see, correct, update or delete your data, object to its use or take it with you. Write to <a href=\"mailto:hola@unmake.studio\">hola@unmake.studio</a> and we’ll reply within 15 days. If you think we don’t take good care of your data, you can also go to Ecuador’s Superintendence of Personal Data Protection."],
  ["Changes", "If we change this policy, the date below changes. If the change is important, we’ll say so on the home page."],
];

const CSS = `@font-face{font-family:'Instrument Serif';src:url(/fuentes/instrument-serif-latin-400-normal.woff2) format('woff2');font-display:swap}
@font-face{font-family:'IBM Plex Sans';src:url(/fuentes/ibm-plex-sans-latin-400-normal.woff2) format('woff2');font-display:swap}
@font-face{font-family:'IBM Plex Sans';src:url(/fuentes/ibm-plex-sans-latin-500-normal.woff2) format('woff2');font-weight:500;font-display:swap}
@font-face{font-family:'IBM Plex Mono';src:url(/fuentes/ibm-plex-mono-latin-400-normal.woff2) format('woff2');font-display:swap}
@font-face{font-family:'Unmake Line';src:url(/fuentes/UnmakeLine-Regular.woff2) format('woff2');font-display:swap}
*{box-sizing:border-box}body{margin:0;background:radial-gradient(55% 40% at 100% 0%,#3D5BFF26,transparent 70%),radial-gradient(50% 40% at 0% 100%,#1FCF8F22,transparent 70%),#F4EFE9;color:#0E0C0C;font:400 17px/1.6 'IBM Plex Sans',system-ui,sans-serif;min-height:100vh}
a{color:inherit;text-underline-offset:3px}.m{font:13px/1.4 'IBM Plex Mono',monospace;color:#6E6660}
nav{display:flex;justify-content:space-between;align-items:center;gap:16px;padding:28px clamp(20px,6vw,100px)}
nav .lt{font:400 24px/1 'Unmake Line',sans-serif;text-decoration:none}
.btn{display:inline-flex;align-items:center;min-height:44px;padding:0 16px;border:1px solid #0E0C0C;text-decoration:none;font:13px/1 'IBM Plex Mono',monospace}.btn:hover{background:#0E0C0C;color:#F4EFE9}
main{max-width:760px;padding:clamp(32px,8vh,96px) clamp(20px,6vw,100px) 80px}
h1{margin:0 0 40px;font:400 clamp(52px,8vw,104px)/.95 'Instrument Serif',serif}
section{display:grid;gap:8px;padding:22px 0;border-top:1px solid rgba(14,12,12,.16)}
h2{margin:0;font:500 15px/1.4 'IBM Plex Sans',sans-serif}p{margin:0}b{font-weight:500}`;

export function htmlPrivacidad(en = false): string {
  const t = (es: string, ing: string) => (en ? ing : es);
  const url = en ? "https://unmake.studio/en/privacy" : "https://unmake.studio/privacidad";
  const titulo = t("Política de privacidad — Unmake", "Privacy policy — Unmake");
  return `<!DOCTYPE html><html lang="${en ? "en" : "es"}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="theme-color" content="#F4EFE9">
<title>${titulo}</title><meta name="description" content="${t("Qué datos guarda Unmake, para qué y cómo pedir que los veamos, corrijamos o borremos.", "What data Unmake keeps, why, and how to ask us to see, correct or delete it.")}">
<link rel="canonical" href="${url}"><link rel="alternate" hreflang="es" href="https://unmake.studio/privacidad"><link rel="alternate" hreflang="en" href="https://unmake.studio/en/privacy">
<link rel="icon" href="/favicon.ico" sizes="any"><link rel="icon" href="/icon.svg" type="image/svg+xml"><style>${CSS}</style></head><body>
<nav><a class="lt" href="${en ? "/en" : "/"}">unmake.</a><a class="btn" href="${en ? "/privacidad" : "/en/privacy"}" hreflang="${en ? "es" : "en"}">${en ? "español" : "english"}</a></nav>
<main><span class="m">${t("unmake.studio", "unmake.studio")}</span><h1>${t("Tus datos", "Your data")}</h1>
${(en ? EN : ES).map(([h, p]) => `<section><h2>${h}</h2><p>${p}</p></section>`).join("\n")}
<section><p class="m">${t("Actualizada el", "Updated on")} ${en ? ACTUALIZADA.en : ACTUALIZADA.es}.</p></section>
<p style="margin-top:32px"><a class="btn" href="${en ? "/en" : "/"}#contacto">${t("volver a la portada", "back to home")}</a></p></main>
</body></html>`;
}
