# La oferta de ANONYMO a negocios nuevos (sistema/72)

Decidida por Jay el 11 de noviembre de 2026; precios y cobro cambiados el 2 de diciembre de 2026 (sistema/159). En el código vive en `packages/pipeline/src/oferta.ts`: si cambia, se cambia en los dos lados.

Una sola oferta en el primer contacto. Los extras van en la propuesta, nunca en el primer mensaje.

## Web Unmake: USD 400 + IVA, con 3 meses de plan incluidos

- Una página completa: inicio, servicios, quiénes son, horarios, ubicación con mapa y botón de WhatsApp.
- Parte de la muestra que el cliente ya vio: no se empieza de cero.
- Los textos los escribe ANONYMO; el cliente solo revisa.
- Se ve bien en celular, carga rápido y tiene lo básico para Google (título, descripción, enlace a su ficha de Maps).
- Dominio .com el primer año.
- 3 meses de plan incluidos (valen USD 60): suena a gratis sin decir «gratis».
- Lista en 7 días desde que el cliente manda sus datos, con 2 rondas de cambios.
- Pago: 50 % al aceptar y 50 % al publicar, **solo por transferencia**. El cliente sube la foto del comprobante en su propuesta (`/p/<id>#pagar`); suena el celular, llega un correo a hola@unmake.studio y el equipo lo aprueba en Hoy → Cobrar («Aprobar pago»), que crea su web.

## Plan mensual: desde USD 20 + IVA

- Los 3 primeros meses van con la web; después se paga el mismo día de cada mes en que se publicó, por transferencia. El cliente sube el comprobante en su panel y el equipo lo aprueba en Hoy → Cuidar.
- Hosting, renovación del dominio, seguridad y copias.
- Un cambio pequeño al mes (precios, horarios, una foto).
- Informe mensual de visitas y clics a WhatsApp: es lo que prueba que la web trae clientes.

## Planes mensuales (sistema/242; decididos con Jay el 27 dic 2026)

Cuatro planes, todos de **autoservicio**: el cliente cambia su web y su plan él mismo, con guía. **Ningún plan incluye trabajo nuestro.** Cada plan trae lo del anterior; lo que sube es lo que la web hace por el negocio.

| Plan | La web… | Al mes, + IVA | Qué suma |
|---|---|---|---|
| Presencia | informa | USD 20 | Web en línea, editor con guía (textos, fotos, horario, precios, esconder partes), lista para Google y la IA, visitas y contactos. |
| Atención | responde | USD 30 | Asistente con sus respuestas, pedir reseñas (enlace y QR), de dónde llega la gente y el informe del mes. |
| Negocio | recibe clientes | USD 50 | El módulo de su negocio, que activa él (Turnos, Reserva de mesa o Cupos por clase, y además Catálogo con pedido y Cotizador: se pueden tener varios a la vez) y la IA que le propone respuestas. |
| Tienda | cobra | USD 85 | Cobro en línea, pedidos con comprobante, existencias. **Todavía no se vende: falta el cobro en línea.** |

El mismo plan en cada nicho:

| Nicho | Presencia | Atención | Negocio | Tienda |
|---|---|---|---|---|
| Restaurante, café | Carta, horario, mapa | Responde horarios y reservas | Pedido por WhatsApp y reserva de mesa | Pedido pagado en línea |
| Odontología, psicología | Servicios y ubicación | Responde precios y seguros | Turnos | Cita con anticipo pagado |
| Spa, estética | Servicios y fotos | Responde y pide reseñas | Turnos por servicio | Paquetes y tarjetas de regalo |
| Yoga, pilates | Clases y horario | Responde dudas de clases | Reserva de cupo por clase | Venta de paquetes de clases |
| Tienda de productos | Vitrina | Responde envíos y cambios | Catálogo con pedido por WhatsApp | Carrito con pago |
| Servicios profesionales | Qué hacen y contacto | Responde lo frecuente | Cotizador o agenda de reunión | Consulta pagada |

Lo nuestro («lo hacemos por ti») va aparte, con precio, por Ventas: dejarle la web lista, un cambio puntual, cargar su menú o productos, fotos, video, marca, estrategia.

En el código: `PLANES` en `packages/pipeline/src/oferta.ts` (`planVigente` traduce los de antes: Cuidado → Presencia, Autónomo → Atención, Pro → Negocio). El cliente cambia de plan en su panel, «Tu plan» (`cambiarPlan`). El módulo sale en la web solo si el plan lo trae; al bajar de plan se apaga sin borrarse. Una web que nace con módulo (así la vio en su muestra) nace con el plan Negocio.

## Dos caminos para tener la web (sistema/243)

| | La arma el negocio | Se la dejamos lista |
|---|---|---|
| Cómo empieza | En su muestra: «La quiero» → «Armarla yo» | En su muestra: «La quiero» → «Que me la dejen lista» (WhatsApp) |
| Qué paga | Solo su plan al mes, desde el primero | USD 400 + IVA una vez, con 3 meses de plan incluidos |
| Quién la arma | Él, con una guía de siete pasos | Nosotros, en 7 días hábiles |
| Cuándo sale en vivo | Cuando se confirma su primer mes | Cuando paga el saldo |
| Dirección | `nombre.unmake.studio` | Su dominio .com |

En los dos casos, después la cambia él mismo desde su panel. Mientras el pago sea por transferencia, el único paso nuestro
en el primer camino es confirmar que llegó su primer mes.

## Lo hacemos por ti (sistema/245)

Lo que un cliente puede pedir desde su panel. Ningún plan lo incluye; cada pedido entra a Ventas y se le responde con una propuesta.

| Qué | Precio + IVA | De dónde sale |
|---|---|---|
| Dejarte la web lista (solo mientras la arma) | USD 400 | Web Unmake |
| Un cambio puntual | USD 15 | **por confirmar** |
| Cargar tu menú o tus productos | USD 40 | **por confirmar** |
| Sesión de fotos, Video corto, Contenido del mes, Marca, Estrategia | el de la oferta | `SERVICIOS_OFERTA` |
| Tu propio dominio (.com), primer año | USD 35 | **por confirmar** |
| Otra cosa | se cotiza | — |

## Extras (en la propuesta)

- Sesión de fotos con Luna: USD 150 + IVA.
- Página extra (un servicio con su propia página): USD 60 + IVA.
- Contenido mensual para redes: cuando exista la fase 4 del mapa.

## Por qué así

- Entre el «hazlo tú» (unos USD 60) y las agencias (desde unos USD 650–1.000) hay un hueco; ANONYMO entra ahí y entrega más rápido que los dos.
- Con la muestra hecha y el sistema armando la web, deberían ser 3 a 5 horas de trabajo.
- El plan mensual es lo que hace crecer el ingreso: cada web cerrada suma renta.

## La oferta completa de Unmake (sistema/229, 25 dic 2026)

Propuesta de partida: Jay y Luna corrigen precios y alcance. En el código: `SERVICIOS_OFERTA` en `packages/pipeline/src/oferta.ts`; se ve en el estudio en Configuración → «La oferta». Precios en USD, sin IVA.

| Servicio | Precio | Tiempo | Qué entrega | Lo lleva |
|---|---|---|---|---|
| Estrategia | 180 | 5 días | Documento de estrategia, plan de 30 días, banco de 18 piezas con su marca, reunión de 45 minutos | Luna |
| Web Unmake | 400 | 7 días | La web completa con 3 meses de plan | Jay |
| Marca | 450 | 10 días | Logo en vector, colores, letras, seis aplicaciones, guía en PDF. El nombre va aparte: 150 | Jay |
| Contenido del mes | 120 al mes | 5 días | 12 piezas con su marca, textos, calendario e informe corto. El cliente publica | Luna |
| Sesión de fotos | 150 | 5 días | Hasta dos horas, 25 fotos editadas | Luna |
| Video corto | 90 cada uno | 4 días | Video vertical de hasta 45 segundos, con y sin subtítulos, y portada | Luna |
| A medida | se cotiza | según el trabajo | Propuesta con alcance, etapas, fechas y precio | Jay |

Unmake no maneja las redes del cliente ni publica por él: en Estrategia y en Contenido eso va dicho en «No incluye».

Cómo se pensaron los precios: la Estrategia es la puerta de entrada (barata, rápida, y deja al cliente listo para comprar web o contenido); la Marca vale un poco más que la web porque lleva más rondas; el Contenido del mes sale a 10 por pieza. Un negocio que compra Estrategia, Web y Contenido paga 580 una vez y 120 al mes.

