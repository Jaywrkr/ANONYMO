// Los casos de la portada (web/186): una sola fuente para sus páginas propias, el mapa del sitio y lo que lee la IA.
// La portada (public/unmake.html) tiene su copia en CASES; si cambias un texto aquí, cámbialo allá también.

export interface Caso {
  slug: string;
  a: string; // primera mitad del nombre
  b: string; // segunda mitad, en cursiva
  anio: string;
  servicios: string[];
  sector: string;
  texto: string;
  texto_en: string;
  sector_en: string;
  servicios_en: string[];
  hero?: string;
  imagenes: string[];
  web?: string; // la web del cliente, si está en línea («ver la web»)
  luz: [string, string];
}

export const CASOS: Caso[] = [
  {
    slug: "unmake", a: "Un", b: "make", anio: "2026",
    servicios: ["Identidad", "Tipografía propia", "Movimiento", "Web"], sector: "Agencia creativa · Ecuador",
    servicios_en: ["Identity", "Custom typeface", "Motion", "Web"], sector_en: "Creative agency · Ecuador",
    texto: "Nuestra propia marca fue el primer encargo: un logo que se desarma y se vuelve a armar, una tipografía de línea hecha a mano y una forma de luz en cinco colores en lugar de un color fijo.",
    texto_en: "Our own brand was the first job: a logo that comes apart and goes back together, a hand-made line typeface and a light in five colors instead of one fixed color.",
    imagenes: [], luz: ["#F0602A", "#FF3D8B"],
  },
  {
    slug: "jaywrkr", a: "Jay", b: "wrkr", anio: "2026",
    servicios: ["Marca personal", "Web", "Contenido", "Apps"], sector: "Creador · Ecuador",
    servicios_en: ["Personal brand", "Web", "Content", "Apps"], sector_en: "Creator · Ecuador",
    texto: "Una marca personal de diseño y tecnología: una web que se escribe sola, un sistema de contenido para redes y pequeñas apps con la misma voz. Mínima, con mucho aire y una sola tipografía.",
    texto_en: "A personal brand about design and technology: a website that writes itself, a content system for social media and small apps with the same voice. Minimal, with plenty of air and a single typeface.",
    hero: "/trabajo/jay.webp", imagenes: ["/jay/instagram.webp"], luz: ["#3D5BFF", "#1FCF8F"],
  },
  {
    slug: "coresolutions", a: "Core", b: "solutions", anio: "2026",
    servicios: ["Web", "Herramientas internas", "Contenido"], sector: "Tecnología e infraestructura · Ecuador",
    servicios_en: ["Web", "Internal tools", "Content"], sector_en: "Technology and infrastructure · Ecuador",
    texto: "Una empresa de infraestructura y ciberseguridad que necesitaba explicar algo complejo en una pantalla. Hicimos su web y las herramientas con las que el equipo trabaja cada día.",
    texto_en: "An infrastructure and cybersecurity company that needed to explain something complex on one screen. We made its website and the tools the team uses every day.",
    hero: "/trabajo/coresolutions.webp", imagenes: [], luz: ["#3D5BFF", "#FFB21A"],
  },
  {
    slug: "whitedot", a: "White", b: "dot", anio: "2026",
    servicios: ["Videojuego", "Identidad", "Mundo"], sector: "Juego propio · En desarrollo",
    servicios_en: ["Video game", "Identity", "World"], sector_en: "Own game · In development",
    texto: "Un píxel blanco en un mundo negro que va creciendo. Un juego sobre empezar de cero, con reglas simples y un solo color. Está en desarrollo.",
    texto_en: "A white pixel in a black world that keeps growing. A game about starting from zero, with simple rules and a single color. In development.",
    imagenes: [], luz: ["#1FCF8F", "#3D5BFF"],
  },
  {
    slug: "infinito", a: "In", b: "finito", anio: "2026",
    servicios: ["Identidad", "Sistema de diseño", "Web", "App"], sector: "Visuales en vivo · Ecuador",
    servicios_en: ["Identity", "Design system", "Web", "App"], sector_en: "Live visuals · Ecuador",
    texto: "Un VJ que dibuja sus visuales en vivo con un motor propio. Le hicimos la marca, un infinito de píxeles con el centro en tomate, el sistema de diseño de todas sus pantallas de show y una web donde los visuales escuchan la música de quien la visita.",
    texto_en: "A VJ who draws his visuals live with his own engine. We made the brand, an infinity sign in pixels with a tomato center, the design system for all his show screens and a website where the visuals listen to the visitor’s music.",
    hero: "/trabajo/infinito.webp", imagenes: ["/trabajo/infinito-marca.webp"], luz: ["#F0602A", "#3D5BFF"],
  },
  {
    slug: "chula", a: "Chu", b: "la", anio: "2026",
    servicios: ["Web", "Galería", "Movimiento"], sector: "Streetwear · Ecuador",
    servicios_en: ["Web", "Gallery", "Motion"], sector_en: "Streetwear · Ecuador",
    texto: "Chula es streetwear hecho en Ecuador. Le hicimos una web de galería, no de tienda: sus tres sesiones de fotos tal cual, el logo rojo enorme encima y sus dibujos moviéndose detrás al bajar.",
    texto_en: "Chula is streetwear made in Ecuador. We made it a gallery website, not a store: its three photo shoots as they are, the huge red logo on top and its drawings moving behind as you scroll.",
    hero: "/trabajo/chula.webp", imagenes: [], web: "https://chulastreetwear.vercel.app", luz: ["#E8341C", "#FF3D8B"],
  },
];

export const casoPorSlug = (s: string) => CASOS.find((c) => c.slug === s);
