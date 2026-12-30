# Instrucciones para agentes de código (Codex, Claude, etc.)

Lee [PENDIENTES.md](PENDIENTES.md) y [HANDOFF.md](HANDOFF.md) antes de empezar: estado actual, prioridades de Jay y cómo probar. [README.md](README.md) explica el proyecto.

## Flujo
- Trabaja en una rama nueva por mejora: `sistema/NN-nombre` (estudio, pipeline) o `web/NN-nombre` (web pública), saliendo de `main` actualizado. La última fue `sistema/262-decisiones-sin-clave` (`public/decisiones/`, página suelta que abre sin clave y sin internet; antes, el dinero por cliente y tipo: `porProyecto` en `lib/dinero-proyecto.ts`; el contenido de un cliente es un ciclo: `cicloContenido` en `video/ciclo.ts`; el orden del Inicio por persona está en `lib/inicio.ts`). **El estudio se ordena por proyectos con tipo (web o contenido)**: el plan de cinco pasos está en HANDOFF, en esa rama. **Por defecto el negocio no arma ni paga su web solo**: «La quiero» abre el WhatsApp de Unmake y el editor es para después del pago (se cambia en Oferta). Para correr una prueba de punta a punta: `bash scripts/pruebas/una.sh e2e-nombre` (levanta el estudio de prueba y carga su semilla). **Desde ahí el plan vigente es la versión 2: [docs/v2.md](docs/v2.md).** La estrategia de un cliente se lee con `leerEstrategia` / `textoEstrategia` (`estrategia.ts`): el contenido y el informe salen de ahí. Lo que vende Unmake y a qué precio está en `SERVICIOS_OFERTA` (`oferta.ts`): ningún agente inventa un precio. Su banco de piezas se lee con `leerContenido` (`banco-contenido.ts`) y se dibuja en el navegador con `components/contenido/dibujar.ts` (un componente de cliente nunca importa valores de `@anonymo/pipeline`, solo tipos). **Toda ruta que use el navegador del servidor va bajo `/trabajo/`** (ahí viaja Chromium). **Ninguna plantilla escribe listas a mano**: van en bloques (ver HANDOFF, Trabajo 1.95). Cada agente tiene su ficha en `packages/pipeline/src/fichas-agentes.ts` (`textoFicha`): todo prompt de un agente la incluye. Todo agente que trabaje para un cliente lee su Dirección con `contextoConDireccion` / `textoDireccionCliente` (`clientes/direccion.ts`), nunca de otro lado. **El plan vigente son las 11 fases de [docs/mapa-agencia.md](docs/mapa-agencia.md)** (25 nov 2026). Antes de proponer algo nuevo, lee [docs/mapa-agencia.md](docs/mapa-agencia.md) y cumple [docs/experiencia.md](docs/experiencia.md).
- Haz commit y push a esa rama y dale a Jay el enlace para abrir el PR. **No hagas merge a `main`**: lo hace Jay.
- La portada en inglés (`public/unmake-en.html`) sale de `unmake.html` con `python3 scripts/web-en.py`: córrelo después de cambiar un texto de la portada.
- Los títulos de pantalla usan `titulo` de `lib/estudio.ts`, nunca un tamaño propio. En cada rama: sube `VERSION` en `apps/web/lib/version.ts` (0.45, 0.46…) y agrega una fila en `docs/mejoras.md` que diga qué cambia en palabras simples y dónde se ve.

## Antes de entregar (obligatorio)
```bash
npm run probar
npx tsc -p apps/web --noEmit && npx tsc -p packages/pipeline --noEmit
cd apps/web && npx next build
```
Y las pruebas de punta a punta de `scripts/pruebas/` que toquen lo que cambiaste (ver HANDOFF.md, «Cómo probar»). Si cambias el flujo de trabajo, la nube o el estudio, córrelas todas.

- Si tocaste varias pantallas o el menú: `bash scripts/pruebas/todas.sh` corre todas las pruebas de punta a punta con el servidor limpio (más de una hora), y `node scripts/pruebas/auditar-pantallas.mjs` (con `scripts/pruebas/semilla-ventas.ts` sembrado) captura cada pantalla en computadora y celular y lista desbordes, toques chicos y selectores nativos.

## No se puede
- Subir proyectos de clientes (`proyectos/*/`) ni datos de clientes: el repo es público. Hay un hook en `.githooks/pre-commit`.
- Escribir claves o tokens en el código, en los commits o en los registros. Las pone Jay en Vercel.
- Publicar, desplegar sitios de clientes, mandar correos o mensajes sin que Jay lo pida.
- Borrar proyectos o mandarlos a la papelera sin confirmar con Jay.

## Estilo
- Interfaz y comentarios en español, frases simples, sin jerga técnica en lo que ven Jay, Luna o el cliente.
- Toda acción en la interfaz tiene que mostrar al instante que está trabajando, bloquear mientras responde y decir qué pasó.
- Node 22 con `--experimental-strip-types` para el pipeline (TypeScript sin compilar: imports con `.ts`).
