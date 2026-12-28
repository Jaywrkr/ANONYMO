// Lo que Atlas sabe de cómo funciona Unmake (sistema/160): el proceso de venta, los precios, el cobro por transferencia,
// las mensualidades, el acuerdo, la facturación y el panel del cliente. Los precios salen de OFERTA y PLANES: si cambian
// allá, Atlas responde con lo nuevo. Si cambia el proceso, se cambia aquí (y en docs/oferta.md).
import { conIva, dolaresMes } from "./mensualidad.ts";
import { OFERTA, PLANES, ORDEN_PLANES } from "./oferta.ts";

/** El mismo número que TOPE_AYUDA_MES (ayuda-ia.ts): aquí solo se dice. */
const TOPE_AYUDA = 30;

export interface TemaUnmake { id: string; titulo: string; palabras: string[]; texto: string; enlace?: { texto: string; href: string } }

const web = OFERTA.web.precio, mitad = Math.round(web / 2), meses = OFERTA.plan.mesesIncluidos;
const planes = ORDEN_PLANES.map((k) => `${PLANES[k].nombre}: USD ${PLANES[k].precio} + IVA (USD ${dolaresMes(conIva(PLANES[k].precio))} al mes con IVA). ${PLANES[k].incluye.join("; ")}.`).join("\n");

export const TEMAS: TemaUnmake[] = [
  {
    id: "venta", titulo: "Cómo se vende una web, paso a paso", palabras: ["flujo", "proceso", "paso", "vender", "venta", "la quiero", "me interesa", "aceptar", "muestra", "cliente nuevo", "empezar", "iniciar"],
    enlace: { texto: "Abrir Hoy", href: "/estudio/clientes/hoy" },
    texto: `1. Imán encuentra negocios y arma una muestra de su web.
2. Hoy → Revisar: Jay o Luna aprueban la muestra.
3. Hoy → Enviar: se le manda por WhatsApp (máximo 20 nuevos al día). Todo es un toque manual, nada sale solo.
4. El negocio abre su muestra y toca «La quiero» (suena el celular). Elige entre dos caminos: «Armarla yo» (ver «El negocio arma su web él mismo») o «Que me la dejen lista», que le escribe a Unmake y sigue aquí. También puede abrir su propuesta y tocar «Aceptar».
5. Hoy → Cobrar: le escribimos con el precio y la cuenta. Él transfiere el anticipo (50 %) y puede subir el comprobante en su propuesta.
6. Confirmamos el pago con el monto que llegó («Aprobar pago»). Si llegó menos, queda como abono y no empieza el trabajo.
7. Con el anticipo completo, su web se crea sola desde la muestra que vio.
8. Hoy → Publicar: se revisa o edita, se confirma el saldo (el otro 50 %) y se publica. Se le manda su web y su panel por WhatsApp.
9. Hoy → Cuidar: informe del mes, avisos de fechas, preguntas sin responder y mensualidades.`,
  },
  {
    id: "precios", titulo: "Precios y planes", palabras: ["precio", "precios", "cuanto cuesta", "cuesta", "vale", "plan", "planes", "presencia", "atencion", "negocio", "tienda", "cuidado", "autonomo", "pro", "iva", "meses incluidos", "gratis", "extras"],
    texto: `Web: USD ${web} + IVA (USD ${dolaresMes(conIva(web))} con IVA). Se paga ${OFERTA.web.pago}: anticipo USD ${dolaresMes(conIva(mitad))} y saldo USD ${dolaresMes(conIva(web) - conIva(mitad))}, con IVA.
Incluye: ${OFERTA.web.incluye.join("; ")}. Lista en ${OFERTA.web.dias} días con ${OFERTA.web.rondas} rondas de cambios.
La web trae ${meses} meses de plan incluidos. Después se paga el plan cada mes:
${planes}
Una web nace con el plan Negocio si su muestra traía sus módulos (una forma de reservar: turnos, reserva de mesa o cupos por clase; y además catálogo con pedido y cotizador; el negocio enciende los que use en su panel, varios a la vez) y con Atención si no. En todos los planes el cliente la cambia él mismo. Los ${meses} meses incluidos valen para el plan con el que arranca.
Si el negocio arma su web él mismo, no paga los USD ${web}: paga solo su plan, desde el primer mes.
Extras: ${OFERTA.extras.map((x) => `${x.nombre} USD ${x.precio} + IVA`).join("; ")}.
Pago anual: 10 mensualidades pagan 12 meses.`,
  },
  {
    id: "autoservicio", titulo: "El negocio arma su web él mismo", palabras: ["armarla yo", "arma su web", "autoservicio", "por su cuenta", "solo", "sola", "guia", "siete pasos", "primer mes", "aprobar y publicar", "sin nosotros"],
    enlace: { texto: "Ir a Cuidar", href: "/estudio/clientes/hoy?paso=cuidar" },
    texto: `En su muestra, «La quiero» → «Armarla yo» crea su web en borrador y lo lleva a su guía de siete pasos: nombre, contacto, horario, servicios, fotos, color y plan. Nadie de Unmake hace nada.
No paga la web: en el último paso elige su plan, transfiere su primer mes y sube el comprobante. Nada es público antes de eso.
En Hoy → Cuidar se ve quién está armando su web y cuántos pasos lleva. Con su comprobante aparece «Aprobar y publicar»: se revisa en el banco, se aprueba, su web sale en vivo y queda listo el mensaje con su web y su panel.
No entra a Hoy → Cobrar. Paga desde el segundo mes, el mismo día de cada mes; no trae los ${meses} meses incluidos.
Sale en nombre.unmake.studio. Si después quiere que le dejemos algo listo (fotos, cargar su menú, dominio), se cotiza aparte por Ventas.`,
  },
  {
    id: "transferencia", titulo: "Cobrar por transferencia y aprobar el pago", palabras: ["transferencia", "comprobante", "aprobar", "aprobar pago", "confirmar pago", "llego", "no llego", "abono", "anticipo", "saldo", "cuenta", "deposito", "pagar", "pago"],
    enlace: { texto: "Ir a Cobrar", href: "/estudio/clientes/hoy?paso=cobrar" },
    texto: `Todo se cobra por transferencia, a la cuenta que está en Vercel (PAGO_TRANSFERENCIA); el cliente la ve en su propuesta y en su panel.
El mensaje de cobro lleva el enlace a su página de pago (/pagar/…), con el monto, la cuenta y el botón para subir la foto o el PDF del comprobante: suena el celular y llega un correo a hola@unmake.studio con el comprobante.
En Hoy → Cobrar sale «Subió su comprobante · Verlo». Antes de aprobar, revisa en el banco que el dinero llegó.
«Aprobar pago» pide el monto que llegó (ya escrito con lo esperado), el día y una referencia. Si llegó menos, se anota como abono y sigue en Cobrar hasta completar el anticipo; recién ahí se crea la web.
«No llegó» quita el comprobante y el negocio sigue esperando el pago.
El saldo se confirma en Hoy → Publicar con «Llegó el saldo», antes de publicar.`,
  },
  {
    id: "mensualidades", titulo: "Mensualidades", palabras: ["mensualidad", "mensualidades", "mes", "mensual", "atraso", "atrasado", "debe", "pausar", "volvemos pronto", "recordatorio", "cobro mensual"],
    enlace: { texto: "Ir a Cuidar", href: "/estudio/clientes/hoy?paso=cuidar" },
    texto: `Los primeros ${meses} meses van con la web. Después, el cliente paga el mismo día de cada mes en que se publicó su web (si se publicó el 10 de enero, el primer pago es el 10 de abril).
3 días antes, la mensualidad aparece en Hoy → Cuidar con el recordatorio listo para WhatsApp, y en el panel del cliente con la cuenta y el botón para subir su comprobante.
Se aprueba con el monto que llegó. Si debe varios meses, se aprueban juntos.
Según el acuerdo: del día 1 al 15 de atraso, solo recordatorio; del 16 al 30 se pausan cambios y asistente; del 31 al 89 la web muestra «Volvemos pronto»; desde el 90 el acuerdo termina y se le entregan sus datos. El sistema muestra la etapa, pero no pausa nada solo: eso lo decide Jay.`,
  },
  {
    id: "cobros", titulo: "La pestaña Cobros", palabras: ["cobros", "contador", "csv", "excel", "cuanto entro", "ingresos", "reporte", "facturas del mes"],
    enlace: { texto: "Abrir Cobros", href: "/estudio/clientes/cobros" },
    texto: `Clientes → Cobros junta todo: lo que entró en el mes (con gráfico de 6 meses), lo que falta cobrar (anticipos, saldos y mensualidades), lo atrasado y cuánto entra al mes por mensualidades.
Cada pago tiene su monto con IVA, quién lo confirmó, la referencia y el comprobante.
«Bajar … para el contador» descarga el mes en Excel (CSV) con base sin IVA, IVA 15 % y total: sirve para emitir las facturas.`,
  },
  {
    id: "acuerdo", titulo: "El acuerdo con el cliente", palabras: ["acuerdo", "contrato", "abogado", "legal", "clausula", "cancelar", "cancelacion", "propiedad", "datos personales", "lopdp", "firma", "aceptacion"],
    enlace: { texto: "Abrir el acuerdo", href: "https://claude.ai/artifact/Aw5SzpYsyPgjN8aodyrmx9" },
    texto: `El acuerdo de servicio lo firma Luna con su RUC, con el nombre comercial Unmake (si firma Jay, necesita un poder de ella).
El cliente lo acepta firmando, respondiendo «Acepto» por WhatsApp o correo, o pagando el anticipo (vale por la Ley de Comercio Electrónico).
Puntos clave: web en 7 días hábiles con 2 rondas; dominio a nombre del cliente; pago solo por transferencia con comprobante; mes a mes sin permanencia; al cancelar se le entregan sus textos, fotos, datos y el dominio; las plantillas, el código y el panel son de Unmake; datos personales según la LOPDP (Unmake es encargado); desacuerdos: conversación, mediación en la Cámara de Comercio de Cuenca y jueces de Cuenca.
Antes de usarlo, que lo revise un abogado y llenar los datos entre corchetes.`,
  },
  {
    id: "factura", titulo: "Facturación", palabras: ["factura", "facturar", "facturacion", "sri", "ruc", "rimpe", "nota de venta", "contifico", "firma electronica", "impuestos"],
    texto: `Se factura con el RUC de Luna. Por ahora, Luna emite la factura en el facturador gratuito del SRI (necesita firma electrónica) con los datos de cada pago de la pestaña Cobros.
Si el RUC está en RIMPE negocio popular, se emite nota de venta sin IVA y hay un tope de ingresos al año: que un contador lo confirme.
Después se puede conectar Contífico para que la factura salga sola al aprobar un pago.`,
  },
  {
    id: "panel", titulo: "El panel del cliente", palabras: ["panel", "portal", "inicio", "editar su web", "asistente", "resenas", "cliente ve", "su panel", "mi web"],
    texto: `Cada cliente tiene un panel con su enlace privado (va en el mensaje al publicar).
Inicio: cómo le fue a su web (visitas, mensajes por WhatsApp, llamadas), qué tan completa está, cómo lo ve Google, lo que se hizo y su mensualidad con la cuenta para pagar.
Editar: cambia textos, fotos, horario y precios, y lo ve al instante antes de publicar.
Asistente: responde preguntas de sus clientes en su web. Reseñas: enlace y código QR para pedir reseñas en Google.
Tu plan: ve los cuatro planes y cambia el suyo él mismo.
Lo hacemos por ti: la lista de lo que puede pedirnos (dejarle la web lista, un cambio puntual, cargar su menú, fotos, video, marca, dominio), cada cosa con su precio. Al pedir, entra a Ventas como «Lo pidió desde su panel», suena el celular y sale en la semana de quien lleva ese servicio. Nada se le manda solo: se le responde con la propuesta, y recién ahí puede aceptarla. Los precios están en la Oferta.
Ayuda: un botón siempre a la mano. Escribe qué quiere hacer y le sale la respuesta en dos o tres pasos, con «Llévame ahí». Lo que no encuentra se responde con IA (hasta ${TOPE_AYUDA} al mes por web) o le ofrece escribirnos. En el estudio, en su web, se ve lo que preguntó: sirve para saber qué no se entiende.`,
  },
  {
    id: "seo", titulo: "SEO: que la web aparezca en Google", palabras: ["seo", "google", "aparecer", "buscadores", "search console", "posicionamiento", "maps", "perfil de google", "cerca de mi", "indexar", "sitemap"],
    enlace: { texto: "Ir a Cuidar", href: "/estudio/clientes/hoy?paso=cuidar" },
    texto: `Cada web sale lista para Google y la IA: título con rubro y ciudad, datos del negocio (horario, dirección, teléfono, reseñas, preguntas), mapa del sitio, una sola dirección oficial y permiso para buscadores y para ChatGPT, Claude, Gemini y Perplexity. Las muestras y propuestas no salen en Google.
Al publicar, Hoy → Cuidar pide dos pasos, una sola vez por web:
1. Avisar a Google: en Search Console (propiedad unmake.studio) → Sitemaps, enviar la dirección del sitemap de su web. Con dominio propio, se agrega como propiedad nueva; si pide verificar, la etiqueta HTML se pega en el estudio → Su web → Google.
2. Su web en su perfil de Google: el cliente la pone en su perfil de Google Maps (el mensaje va listo por WhatsApp). Es lo que más pesa para salir en «… cerca de mí».
El panel del cliente le muestra «Registrada en Google y en tu perfil de Maps» cuando ambos están hechos. Nadie puede garantizar el primer lugar: se promete hacer todo lo que Google pide, no una posición.`,
  },
  {
    id: "dominio", titulo: "Dominio propio", palabras: ["dominio", ".com", "direccion", "subdominio", "dns"],
    texto: `Cada web vive en nombre.unmake.studio. Si el cliente quiere su propio dominio, se pone en el estudio, en su web → «Su dominio», y el sistema lo agrega solo en Vercel; después se apuntan los registros que indica la pantalla. La web incluye un dominio .com el primer año.`,
  },
  {
    id: "variables", titulo: "Lo que hay que configurar en Vercel", palabras: ["vercel", "variable", "variables", "configurar", "resend", "correo", "hola@", "aviso", "notificacion"],
    texto: `En Vercel → anonymo → Environment Variables: PAGO_TRANSFERENCIA (los datos de la cuenta; «\\n» separa líneas), RESEND_API_KEY y AVISOS_CORREO=hola@unmake.studio para que llegue el correo con cada comprobante, y AVISOS_DE con el remitente verificado en Resend. Sin las del correo, igual suena el celular.`,
  },
];

const normal = (t: string) => t.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");

/** Toda la guía, para que Atlas responda con ella. */
export const guiaUnmake = () => TEMAS.map((t) => `## ${t.titulo} [${t.id}]\n${t.texto}`).join("\n\n");

/** Los temas que más tienen que ver con la pregunta, sin IA (para cuando no hay clave o falla). */
export function temasPara(pregunta: string, max = 2): TemaUnmake[] {
  const p = normal(pregunta);
  return TEMAS.map((t) => ({ t, n: t.palabras.filter((w) => p.includes(normal(w))).length })).filter((x) => x.n > 0).sort((a, b) => b.n - a.n).slice(0, max).map((x) => x.t);
}
