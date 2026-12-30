// Un proyecto de contenido de prueba (sistema/258): Casa Lirio publica 3 veces por semana; este mes y el que viene
// están armados, con todo listo para los próximos diez días, lo demás por revisar y una pieza con cambio pedido.
// Con nube.sh levantado (lo corre semillas.sh).
const pl: any = await import("../../packages/pipeline/src/index.ts");
const hoy: string = pl.hoyCuencaISO();
const mas = (n: number) => new Date(Date.parse(`${hoy}T12:00:00Z`) + n * 864e5).toISOString().slice(0, 10);
const frecuencia = "3 veces por semana";
await pl.guardarFicha("casa-lirio", { nombre: "Casa Lirio", saber: { frecuencia, canales: "Instagram" } }, "jay");
const [a, m] = hoy.split("-").map(Number);
const viene = m === 12 ? `${a + 1}-01` : `${a}-${String(m + 1).padStart(2, "0")}`;
const meses: Record<string, unknown> = {};
let cambio = false;
for (const mes of [hoy.slice(0, 7), viene]) {
  const id = pl.idMes("casa-lirio", mes);
  meses[id] = {
    id, cliente: "casa-lirio", nombre: "Casa Lirio", mes, canales: "Instagram", frecuencia, series: [{ nombre: "La casa", para: "Mostrar el lugar" }], historia: [], creado: new Date().toISOString(), actualizado: new Date().toISOString(),
    piezas: pl.fechasDelMes(mes, frecuencia).map((fecha: string, i: number) => {
      let estado = fecha <= mas(10) ? "aprobada" : "propuesta";
      if (estado === "propuesta" && !cambio && fecha > mas(14)) { estado = "cambio"; cambio = true; }
      return { id: `p${i + 1}`, fecha, serie: "La casa", formato: "post", idea: `Un rincón de la casa (${fecha})`, texto: "Ven a conocerla.", visual: "Foto del patio", estado };
    }),
  };
}
await pl.subirSuelto("_contenido/lista/meses.json", new TextEncoder().encode(JSON.stringify({ actualizado: new Date().toISOString(), meses })), "application/json");
console.log("Sembrado: Casa Lirio con", Object.keys(meses).length, "meses");
