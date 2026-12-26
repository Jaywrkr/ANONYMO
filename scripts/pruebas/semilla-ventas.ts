// Ventas, tareas y producciones de prueba para recorrer el estudio como empresa (sistema/241). Con nube.sh levantado:
// ANONYMO_NUBE=1 SUPABASE_URL=http://127.0.0.1:54321 SUPABASE_SERVICE_KEY=x SUPABASE_BUCKET=proyectos \
//   ANONYMO_PROYECTOS=/tmp/anonymo-pruebas/semilla node --experimental-strip-types scripts/pruebas/semilla-ventas.ts
const pl: any = await import("../../packages/pipeline/src/index.ts");
const dia = (n: number) => new Date(Date.now() + n * 86_400_000);
const f = (n: number) => pl.hoyEcuador(dia(n));

await pl.cambiarVentas((l: any) => {
  // Una propuesta que espera hace cinco días.
  pl.crearVenta(l, { cliente: "Óptica Central", celular: "099 555 0101", nota: "Quieren empezar en enero.", servicios: [{ id: "marca" }, { id: "estrategia", precio: 150 }] }, "jay", dia(-5));
  // Fotos y video en trabajo, con fecha de sesión y el anticipo cobrado.
  const a = pl.crearVenta(l, { cliente: "Spa Azul", celular: "099 555 0102", servicios: [{ id: "fotos" }, { id: "video", cantidad: 2 }] }, "luna", dia(-6));
  pl.aceptarVenta(a, "cliente", dia(-5));
  pl.registrarCobroVenta(a, { monto: pl.totalesVenta(a).anticipo, nota: "Pichincha 4471" }, "luna", dia(-4));
  pl.marcarPaso(a, "fotos-1", true, "luna", dia(-3)); pl.marcarPaso(a, "fotos-2", true, "luna", dia(-2));
  pl.guardarProduccion(a, "fotos", { fecha: f(3), hora: "10:00", lugar: "Av. Solano 3-20 y Av. del Estadio", contacto: "Ana, 099 111 2233", notas: "Luz natural por la mañana. Quieren la cabina nueva." }, "luna");
  for (const id of ["c1", "c2"]) pl.cambiarItem(a, "fotos", "cliente", { accion: "marcar", id, listo: true });
  // Contenido del mes: mensualidad que corre, sin cobrar el anticipo y con un paso atrasado.
  const b = pl.crearVenta(l, { cliente: "Casa Lirio", servicios: [{ id: "contenido" }, { id: "estrategia" }] }, "jay", dia(-12));
  pl.aceptarVenta(b, "jay", dia(-10));
  // Un evento con proveedores y cuenta.
  const c = pl.crearVenta(l, { cliente: "Bodega Sur", celular: "099 555 0104", servicios: [{ id: "evento", precio: 600 }] }, "luna", dia(-9));
  pl.aceptarVenta(c, "cliente", dia(-8));
  pl.registrarCobroVenta(c, { monto: 345 }, "luna", dia(-7));
  pl.guardarProduccion(c, "evento", { fecha: f(21), hora: "19:00", lugar: "Casa Patrimonial, Calle Larga", presupuesto: "1800", invitados: "80" }, "luna");
  const pr = pl.produccionDe(c, "evento").proveedores;
  pl.cambiarProveedor(c, { accion: "editar", id: pr[0].id, nombre: "Casa Patrimonial", costo: "700", confirmado: true, pagado: true });
  pl.cambiarProveedor(c, { accion: "editar", id: pr[1].id, nombre: "Audio Cuenca", celular: "098 222 3344", costo: "380", confirmado: true });
  pl.cambiarProveedor(c, { accion: "editar", id: pr[2].id, costo: "560" });
  // Una entregada y pagada el mes pasado, y otra que no se dio.
  const d = pl.crearVenta(l, { cliente: "Estudio Raíz", servicios: [{ id: "marca" }] }, "jay", dia(-50));
  pl.aceptarVenta(d, "cliente", dia(-48));
  pl.registrarCobroVenta(d, { monto: 258.75 }, "jay", dia(-47));
  for (const p of d.pasos) pl.marcarPaso(d, p.id, true, p.quien, dia(-35));
  pl.marcarEntregada(d, "jay", dia(-34));
  pl.registrarCobroVenta(d, { monto: 258.75 }, "jay", dia(-33));
  const e = pl.crearVenta(l, { cliente: "Panadería El Horno", servicios: [{ id: "web" }] }, "luna", dia(-20));
  pl.marcarPerdida(e, "Prefirió esperar a marzo", "luna", dia(-14));
});
await pl.cambiarTareas((l: any) => {
  pl.crearTarea(l, { texto: "Renovar el dominio unmake.studio", quien: "jay", fecha: f(-1) }, "jay");
  pl.crearTarea(l, { texto: "Llamar a la imprenta por las tarjetas", quien: "luna", fecha: f(0), cliente: "Estudio Raíz" }, "jay");
  pl.crearTarea(l, { texto: "Subir las fotos de Chula al drive", quien: "luna", fecha: f(2) }, "luna");
  pl.crearTarea(l, { texto: "Revisar los precios de la oferta con Luna", quien: "jay", fecha: f(0) }, "jay");
  pl.crearTarea(l, { texto: "Pensar el nombre del taller de marzo", quien: "jay" }, "jay");
});
console.log("ventas, tareas y producciones de prueba: listas");
