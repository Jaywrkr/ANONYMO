// Calidad del 3D según el equipo: se decide una vez, antes de crear el lienzo.
export type Calidad = "alta" | "media" | "baja";

let actual: Calidad = "alta";

export const calidad = () => actual;

/** Con ahorro de datos el 3D no se carga: se quedan los óvalos de respaldo. */
export const sin3D = () => typeof navigator !== "undefined" && !!(navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
