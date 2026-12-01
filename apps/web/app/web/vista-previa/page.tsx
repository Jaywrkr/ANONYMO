// La vista previa del editor (sistema/147): dibuja la web en el navegador con lo que manda el editor, sin guardar nada.
// Vive dentro de un marco del estudio. Cada cambio se ve al instante; no mide visitas ni lleva nada de Unmake.
import { VistaPrevia } from "./VistaPrevia";

export const metadata = { title: "Vista previa", robots: { index: false, follow: false } };

export default function Pagina() {
  return <VistaPrevia />;
}
