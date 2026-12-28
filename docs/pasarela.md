# Cobro en línea: qué pasarela usar (investigación del 27 dic 2026)

Hace falta para dos cosas distintas:

1. **Cobrarles a nuestros clientes la mensualidad sin trabajo nuestro.** Hoy es transferencia y Jay o Luna aprueban cada pago a mano. Mientras sea así, ningún plan es de verdad «sin trabajo nuestro».
2. **El plan Tienda:** que la web del cliente cobre a *sus* clientes. Aquí la cuenta de la pasarela es del negocio, no de Unmake.

## Lo que se encontró (con su fuente)

| Pasarela | Lo que dice su fuente | Fuente |
|---|---|---|
| Payphone | La puede usar una persona o un negocio. Comisión del 5 % con su «cajita de pagos» (un medio dice 5 % más IVA). Tiene API de enlaces de cobro; en esa página dice que las tarjetas deben ser emitidas en Ecuador. Empresa de Cuenca. | payphone.app/en-ec/how-payphone-works · payphone.app/en-ec/solutions/checkout · payphone.app/en-ec/b2b-payments · primicias.ec (métodos de pago digitales) |
| Kushki | Tiene cobros recurrentes y «One Click and Scheduled Payments» documentados para Ecuador. Afiliarse pide RUC y depende del banco adquirente. Su página de tarifas de Ecuador habla de una mensualidad mínima. | kushkipagos.com/solutions/recurring-payments · api-docs.kushkipagos.com/ecuador/one-click-and-scheduled-payments · soporte.kushkipagos.com (afiliación) · kushkipagos.com/en/pricing/ec |
| Otras en el país | Datafast, Pago Plux, Nuvei (Paymentez), Place To Pay, Alignet. | primicias.ec (botones de pago) |

## Lo que NO se pudo confirmar

- Si Payphone permite **cobro automático cada mes** con la tarjeta guardada (sin que el cliente apruebe cada vez). Es la pregunta que decide.
- La mensualidad mínima de Kushki y su comisión exacta para un comercio chico.
- Si se puede cobrar con el RUC de Luna como persona natural en cada una.

## Recomendación de partida

- **Para el plan Tienda (la web del cliente cobra):** Payphone primero. Lo abre cualquier persona o negocio, no pide contrato con banco, y el cliente lo conecta con sus propias claves. Es lo único que encaja con «autoservicio».
- **Para cobrar nuestras mensualidades:** depende de la pregunta de arriba. Si Payphone no cobra solo cada mes, el camino intermedio es un **enlace de pago que se manda solo** cada mes y marca el pago al cobrarse: quita la aprobación a mano aunque el cliente deba tocar «pagar». Kushki queda para cuando haya volumen que justifique su mensualidad mínima.

## Lo que le toca a Jay o a Luna

1. Abrir la cuenta de Payphone de Unmake (con el RUC de Luna).
2. Preguntarle a Payphone: «¿puedo cobrar una suscripción mensual automática con tarjeta guardada?».
3. Pasarle a Claude la respuesta; las claves van en Vercel, nunca en el repo.
