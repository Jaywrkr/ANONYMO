# Pendientes

Lo que sigue, en orden. El plan completo está en [docs/mapa-agencia.md](docs/mapa-agencia.md).

## Versión 2 (decidida el 25 dic 2026): el plan vigente es [docs/v2.md](docs/v2.md)
La versión 1 da una web; la 2, un sistema para conseguir clientes: estrategia, contenido, sus clientes y el mes en decisiones.
- [x] **Pilar 1 · Estrategia** (`sistema/227-estrategia`): se arma sola, se corrige y se le muestra al cliente en su panel.
- [x] **Pilar 2 · Contenido, primera parte** (`sistema/228-contenido-cliente`): su banco de piezas con sus colores y su letra; el cliente guarda la imagen, copia el texto y marca lo publicado.
- [ ] **Pilar 2 · Contenido, segunda parte** (`sistema/229-planner-cliente`): la cola (una pieza por día), «me gusta», pedir cambio y descartar.
- [ ] **Pilar 3 · Sus clientes** (`sistema/230` y `231`): quién escribió, quién volvió, reseñas.
- [ ] **Pilar 4 · El mes en decisiones** (`sistema/232`).
- [ ] **Planes y precios de la versión 2** (`sistema/233`): los deciden Jay y Luna.
- [ ] Jay: probar la estrategia con un negocio de prueba (armar, corregir, mostrar, verla en su panel desde el celular).
- [ ] Jay: probar el contenido con ese mismo negocio (armar el banco, corregir una pieza, mostrarlo, y en el celular guardar una imagen y marcarla publicada). Falta verlo con la IA real y en un iPhone de verdad.

## Anotado por Jay el 2 dic 2026 (hacer solo cuando diga «hazlo»)
- [ ] **Barra lateral del estudio, reorganizada según cómo la usamos**: mejorar su UI/UX y mostrar arriba lo importante del día (Inicio, Clientes y lo que espera decisión), lo de producción después, y el Taller y lo raro al fondo. Ya se puede plegar (sistema/156); falta la reorganización.

## Jueves 26 nov 2026

**Jay**
- [ ] Probar la rama `sistema/116-ordenar-interfaz` (v1.17) en celular y computadora y fusionarla si está bien.
- [ ] **No fusionar** `sistema/115-plantillas-unmake`: su motor se reusa en la fase 5.
- [x] Las dos webs: https://coresolutions-web.vercel.app/ (Coresolutions es empresa de Jay: se muestra sin pedir permiso) y https://jayjaramillo.vercel.app/. Entran a «qué es bueno» de Unmake al tocar «Buscar datos» en su ficha (`TRABAJOS_UNMAKE`).
- [ ] Armar enero de Unmake para probar el planner nuevo (diciembre se armó con el código viejo).

**Claude (estudio)**
- [x] **Fase 2, primera parte (rama `sistema/117-direccion`)**: la Dirección en la ficha (guía PDF, web, lo de ustedes, «esto entendí», qué es bueno), todos los agentes la leen, los cambios pedidos enseñan y las redes le llegan a Luna.
- [x] Referencias vivas (rama `sistema/118-referencias-vivas`): capturas de cada web de la Dirección, Faro las ve, plantilla «Trabajo».
- [x] Capturas en la nube (rama `sistema/119-capturas-servidor`): el navegador de Vercel ya no se cae; motivo real si una web no deja entrar.
- [x] La vara con imágenes (rama `sistema/120-vara-con-imagenes`): cada pieza del mes con nota frente a las capturas y rehecha sola si no llega; los agentes de proyectos y su revisión ven las capturas.
- [x] Portafolio (rama `sistema/121-portafolio`): Faro decide el enfoque de la cuenta; plantillas caso, detalle y espacio; volver a armar un mes.
- [x] Material para publicar (rama `sistema/122-obra-sin-marco`): tramos, logo y video del recorrido de cada web; piezas a pantalla completa sin marco de Unmake.
- [x] Faro diseña cada pieza (rama `sistema/123-faro-disena`), con imágenes de referencia y revisión que rehace sola.
- [ ] Con Jay: un post de Core y uno de @jaywrkr hechos por Faro, hasta aprobarlos.
- [x] Los meses los diseña Faro (rama `sistema/127-mes-con-faro`): feed, reels con portada y video, lo aprendido aparte, vista de perfil y paquete para el celular.
- [ ] Ficha de Dirección con el estilo personal de Jay (para sus piezas).
- [x] Fichas de los 22 agentes, sparring de Nova antes de diseñar, consultas directas, «registro:» y «cliché:» (rama `sistema/124-fichas-agentes`).
- [ ] Radar semanal automático de Sonda; Tempo mandando las tomas a Luna; Trofeo guardando el caso como página de la web.
- [ ] Video de la web en uso (cursor, clics) hecho por el sistema; pedido de tomas a Luna.
- [ ] Subir material que no es una web (logos, videos, fotos de un proyecto) a «Su trabajo real».
- [ ] Productos propios de Unmake en «Su trabajo real»: WhiteDot, Kubono y otros (Jay da los enlaces).
- [ ] Fase 2, lo que falta: fundir Banco y Criterio en la Dirección; guías de más de 4 MB (subida directa a la nube).
- [ ] Cargar las webs de Coresolutions y @jaywrkr como referencia de calidad y trabajo real de Unmake.
- [x] Que cada trabajo le llegue a quien le toca: los meses de contenido a Luna en «Te toca» (las webs ya eran de Jay por fase). Falta confirmar el aviso al celular para los meses.
- [ ] Probar los tres casos de punta a punta (IA falsa) y dejarlos listos para que Jay los lance desde el chat al final del día: web de Coresolutions, web de @jaywrkr y, con esas, las redes de Unmake.
- [ ] Después: rehacer **Video** y seguir con las otras pantallas en el orden del mapa.

## Por definir con Luna
- Cómo se pasan trabajo dentro del chat.
- Calendario compartido (shootings, entregas, reuniones).
- Archivo de material de cada cliente.

## Mensualidades y cobro (después de sistema/159)
- Pago anual (10 meses pagan 12): hoy «Aprobar pago» marca mes a mes.
- Pausar solo según el acuerdo (cambios y asistente desde el día 16, «Volvemos pronto» desde el 31): hoy solo se muestra la etapa; lo hace Jay a mano.
- El saldo (50 % al publicar) todavía no tiene comprobante propio: se cobra por WhatsApp al publicar.
- Factura electrónica automática (Contífico) al aprobar un pago.
- Leer los correos que lleguen a hola@unmake.studio (si el cliente manda el comprobante por correo en vez de subirlo): necesita recepción de correos (MX) hacia la app.
