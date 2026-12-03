// Formatos de siempre (sistema/173), en un solo lugar: antes cada pantalla tenía su propia copia.
// Sin nada del servidor: lo usan también las pantallas del navegador.

/** «103,5» → «103,50»; «1234» → «1.234,00». */
export const montoComa = (n: number) => n.toLocaleString("es-EC", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
/** «USD 103,50». */
export const usdComa = (n: number) => `USD ${montoComa(n)}`;
/** Segundos como «m:ss». */
export const mmss = (s: number) => `${Math.floor(Math.max(0, s) / 60)}:${String(Math.floor(Math.max(0, s) % 60)).padStart(2, "0")}`;
/** Sin tildes y en minúscula, para comparar lo que alguien escribe. */
export const sinTildes = (t: string) => t.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
