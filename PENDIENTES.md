# Pendientes

Lo que sigue, en orden. El plan completo está en [docs/mapa-agencia.md](docs/mapa-agencia.md).

## Versión 2 (redecidida el 25 dic 2026, noche): el plan vigente es [docs/v2.md](docs/v2.md)
La versión 1 vende y entrega una web. La 2 hace que Unmake ande como agencia: oferta, material real, casos, estrategia como entregable y venta diaria.
- [x] La estrategia de un cliente (`sistema/227-estrategia`) y su banco de piezas (`sistema/228-contenido-cliente`): se reutilizan.
- [x] **La oferta de Unmake** (`sistema/229-oferta-unmake`): siete servicios con alcance, precio y tiempo; Configuración → «La oferta».
- [x] **El material real del cliente** (`sistema/230-material-real`): «Sus fotos» en el banco; portadas con foto y listas como carrusel. Falta: logos y videos en el mismo material, y verlo con fotos de un negocio real.
- [x] **De proyecto a caso** (`sistema/231-casos`): Configuración → «Casos». Falta: que el caso listo salga solo a la web (hoy es una rama `web/NN` con `codigoCaso`) y sus piezas para el planner de Unmake.
- [x] **La estrategia como entregable** (`sistema/232-estrategia-entregable`): documento completo del cliente (`/portal/<id>/estrategia`) y adelanto de cada prospecto (`/e/<id>`). Falta: estrategia para un cliente que no tiene web Unmake, y saber si el prospecto abrió su adelanto.
- [x] **La venta diaria con el adelanto** (`sistema/233-venta-diaria`): el seguimiento lleva el adelanto de estrategia y suena el celular cuando lo abren.
- [x] **Vender cualquier servicio** (`sistema/234-vender-servicios`): Ventas, propuesta con enlace, pasos por servicio y cobro. Falta que Jay y Luna corrijan los pasos de cada servicio (`PASOS_SERVICIO` en `ventas.ts`) y los precios.
- [x] **La semana de cada uno** (`sistema/235-la-semana`): tareas a mano y pasos de ventas, en Inicio y en Semana.
- [x] **Las tareas que se crean solas** (`sistema/236-tareas-solas`). Falta decidir si las de webs (tanda, seguimientos, cobros) tienen dueño fijo: hoy le salen a quien entra.
- [x] **El trabajo de Luna: fotos y video** (`sistema/237-fotos-y-video`). Falta que Luna corrija las listas de base (`BASE` en `produccion.ts`): son un punto de partida escrito por Claude.
- [x] **El trabajo de Luna: eventos** (`sistema/238-eventos`). Los proveedores, la lista y el guion de base son un punto de partida: Luna los corrige en `produccion.ts`.
- [x] **El dinero en una pantalla** (`sistema/239-dinero`). No incluye gastos que no sean IA (dominios, herramientas, proveedores): si se quieren, hay que anotarlos en algún lado.
- [x] **Menú ordenado y ficha con servicios** (`sistema/240-ordenar`).
- [x] **Revisión de toda la interfaz** (`sistema/241-revision-interfaz`).
- [x] **Cuatro planes de autoservicio** (`sistema/242-cuatro-planes`), paso 1 de 6 del plan del 27 dic.
- [x] **La web nace sola de la muestra** (`sistema/243-web-nace-sola`), paso 2 de 6: «Armarla yo», guía de siete pasos, primer mes y «Aprobar y publicar».
- [x] **Ayuda dentro del panel del cliente** (`sistema/244-ayuda-en-el-panel`), paso 4 de 6: 24 temas con «Llévame ahí», IA para lo que no calza, y en el estudio lo que preguntó cada cliente.
- [x] **«Lo hacemos por ti», con precios** (`sistema/245-lo-hacemos-por-ti`), paso 5 de 6: la lista en el panel, el pedido entra a Ventas y sale en la semana.
- [x] **Reserva de mesa y cupos por clase** (`sistema/246-mesas-y-clases`), paso 6 de 6, la parte del plan Negocio: el módulo de turnos con tres formas (cita, mesa, clase), cupos contados y la muestra de yoga y gimnasio con clases.
- [ ] **Decide Jay con Luna:** los tres precios de arranque de «Lo hacemos por ti» (cambio puntual USD 15, cargar menú o productos USD 40, dominio propio USD 35 el primer año); y si lo que tiene precio fijo lo puede aceptar el cliente solo, sin esperar que le manden la propuesta.
- [ ] **Plan de autoservicio, lo que sigue** (en orden): 3) cobro mensual automático (ver `docs/pasarela.md`; falta que Jay o Luna abran la cuenta y pregunten por el cobro recurrente); 6) el plan Tienda (cobrar en línea): depende de la misma pasarela.
- [ ] **Decide Jay (autoservicio):** si la web que arma el negocio sale en vivo al pagar (como quedó) o con unos días de prueba gratis; si puede tener dominio propio y cuánto cuesta (hoy sale en `nombre.unmake.studio`); si «Armarla yo» se le ofrece a todos o solo a ciertos rubros.
- [x] **Las reservas, completas** (`sistema/247-reservas-completas`): mesas por tamaño, días cerrados, clase de un solo día, cancelar desde la web, lista de espera y la forma recomendada por rubro.
- [ ] **Reservas, lo que queda:** quien reservó solo puede cancelar desde el mismo celular o navegador con que reservó (la llave vive ahí; desde otro, escribe por WhatsApp); la lista de espera es solo para clases (no para mesas ni turnos) y no avisa sola: el negocio manda el WhatsApp; no hay paquetes de clases prepagadas (eso es el plan Tienda, espera la pasarela); la muestra de un restaurante sigue naciendo sin módulo.
- [x] **El autoservicio, completo** (`sistema/248-autoservicio-completo`): empezar sin muestra por un enlace que encienden Jay o Luna, pedir el enlace perdido, ordenar las partes y elegir diseño.
- [ ] **Autoservicio, lo que queda:** casi todos los rubros tienen un solo diseño vigente (solo psicología y dermatología tienen dos), así que la elección de diseño casi nunca aparece: hace falta decidir qué plantillas retiradas vuelven; el enlace «Empieza tu web» no pide confirmar el WhatsApp (cualquiera puede escribir un número ajeno: por eso nace apagado y con tope de 25 al día); el enlace perdido no se manda solo, lo manda Jay o Luna desde Cuidar.
- [ ] **Decide Jay:** con qué plan van los 3 meses incluidos (hoy la web nace en Negocio si su muestra tenía módulo, y en Atención si no; la oferta dice que los 3 meses «valen USD 60», que es Presencia); el precio de Tienda (USD 85 es propuesta); con qué nichos se sale (el 6 dic quedó solo wellness).
- [x] **Módulos juntos, equipo y partes propias** (`sistema/250-modulos-juntos`).
- [x] **Tienda y hospedaje** (`sistema/251-tienda-y-hospedaje`): dos rubros nuevos y la reserva por noches.
- [ ] **Diseño propio para los rubros que usan uno prestado.** Las palabras ya salen del rubro (sistema/252), pero restaurante, comida, taller, barbería, salón, gimnasio, guardería, tienda y hospedaje siguen con Rocío (tono de spa: letra fina, fotos cálidas); abogados siguen con Toga, que está retirada. Falta decidir con Jay qué plantillas vuelven o hacer nuevas.
- [ ] **Revisar a ojo las fotos de tienda y hospedaje.** Se eligieron por su descripción en Unsplash, sin poder verlas desde el entorno de trabajo: hay que abrir una muestra de cada rubro y cambiar en `fotos-rubro.ts` las que no vayan.
- [ ] **Revisar a ojo las fotos de veterinaria, inmobiliaria, cursos y arreglos a domicilio** (sistema/254): también se eligieron por su descripción en Unsplash.
- [ ] **Precio del módulo extra** (sistema/255): «Un módulo más en tu web» sale en «Lo hacemos por ti» sin precio («Te lo cotizamos»). Lo definen Jay y Luna.
- [x] **Qué paga para empezar** (decidido por Jay el 28 dic): pago de arranque (USD 400 + IVA, mitad y mitad, con 3 meses incluidos) y después la mensualidad. Hecho en sistema/256.
- [ ] **Los 3 meses incluidos valen distinto según el plan** (sistema/256): hoy se regalan 3 meses del plan que elija, sea Presencia (USD 60) o Negocio (USD 150). Decidir si el arranque cambia con el plan o si los meses incluidos son siempre del plan Presencia.
- [ ] **La web se siente lenta** (lo dijo Jay el 28 dic): no se revisó con datos de Vercel en la 255.
- [ ] **Diseño propio de los otros tres diseños con el color del negocio** (sistema/255): Arcilla, Ocaso y Refugio ya tiñen toda la web; Sonrisa, Rocío y Bruma se revisaron solo con sus pruebas de contraste, no a ojo con un color ajeno.
- [ ] **Banco de webs para clientes pro** (idea de Jay, 28 dic): usar el editor para configurar webs de clientes que no entran por la muestra. No está empezado.
- [ ] **Reseñas pedidas dos veces, a veces.** En una corrida de `e2e-muestra` (28 dic) la muestra pidió las reseñas a Google dos veces en vez de una; al repetir pasó. Parece una carrera entre dos pedidos simultáneos de la misma muestra. No rompe nada, pero gasta una llamada de más.
- [ ] **Para cubrir más nichos, lo que queda:** un listado de propiedades para inmobiliaria (hoy agenda visitas); un diseño propio para tienda y para hospedaje (hoy usan Rocío, pensado para spa, con sus textos y fotos); más de un diseño por rubro y poder cambiar la letra; por noches no hay precio distinto por temporada ni por fin de semana, ni mínimo de noches, ni cobro del anticipo (eso es Tienda); el catálogo de una tienda no tiene fotos por producto, tallas ni existencias; el equipo es solo para turnos con cita; las partes propias son de un solo formato; cobrar en línea sigue esperando la pasarela.
- [x] **Las pruebas viejas, al día** (`sistema/249-pruebas-al-dia`). El 28 dic se corrió la batería completa con `todas.sh`: 58 de 59 pasaron, y la que faltaba (`e2e-navegacion`) pasó después de arreglarla. `e2e-diseno` sigue aparte: levanta su propio estudio y `todas.sh` no la corre.
- [ ] Interfaz, lo que quedó: cambiar los selectores nativos que ya existían (Contenido, Video, Clientes nuevos, Atlas, Calidad, Banco, plantilla del pedido web) por el buscador propio; acortar la galería de plantillas y la ficha del cliente en el celular.
- [ ] **Barrido nocturno** (pendiente de que Jay decida): que el estudio busque negocios nuevos cada noche. Gasta cupo de Google Places: hace falta que Jay diga cuántos por noche y en qué rubros y ciudades.
- [ ] Dos pruebas de punta a punta ya fallaban en `main` antes de la versión 2 y siguen igual: `e2e-seguimiento.mjs` («la tabla compara las 16 plantillas», hoy son 23) y `e2e-hoy.mjs` («3 meses de USD 34,50», de cuando el plan costaba otra cosa). Son pruebas desactualizadas, no fallas del estudio; hay que ponerlas al día.
- [ ] Jay y Luna: corregir los precios y el alcance de la oferta (`docs/oferta.md`); son una propuesta de partida.
- [ ] Jay: probar la estrategia y el contenido con un negocio de prueba. Falta verlo con la IA real y en un iPhone de verdad.
- Queda quieto hasta tener diez webs en vivo: la cola del planner del cliente, «sus clientes» y pedir reseñas en el panel.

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
