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

## Planes mensuales (sistema/98; precios del 2 dic 2026)

| Plan | Precio + IVA | Qué incluye |
|---|---|---|
| Cuidado | USD 20 | Hosting, dominio, seguridad, copias, informe mensual y un cambio pequeño al mes hecho por nosotros. |
| Autónomo | USD 30 | Lo de Cuidado, más «Mi web»: el cliente cambia textos, fotos, horario y precios cuando quiera, y tiene un asistente en su web que responde con sus propias respuestas. |
| Pro | USD 50 | Lo de Autónomo, más la IA que le propone las respuestas a lo que sus clientes preguntan (él las aprueba; con tope al mes), un módulo y dos cambios al mes hechos por nosotros. |

En el código: `PLANES` en `packages/pipeline/src/oferta.ts`. La IA del Pro propone respuestas desde el panel (sistema/162).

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

