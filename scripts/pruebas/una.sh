#!/usr/bin/env bash
# Corre UNA prueba de punta a punta con el estudio de prueba recién levantado y su semilla (sistema/249).
# Uso: bash scripts/pruebas/una.sh e2e-reservas [carpeta-capturas]   (antes: cd apps/web && npx next build)
cd "$(dirname "$0")/../.." || exit 1
n="${1%.mjs}"; n="$(basename "$n")"
bash scripts/pruebas/parar.sh >/dev/null 2>&1; sleep 2
bash scripts/pruebas/nube.sh >/dev/null 2>&1
bash scripts/pruebas/semillas.sh "$n" >/tmp/anonymo-semilla-$n.txt 2>&1 || { echo "La semilla de $n falló: mira /tmp/anonymo-semilla-$n.txt"; exit 2; }
A="${2:-/tmp/anonymo-capturas/$n}"; [ "$n" = "e2e-nuevo" ] && A="$PWD/scripts/pruebas/imagen.png"
mkdir -p "/tmp/anonymo-capturas/$n"
node "scripts/pruebas/$n.mjs" "$A"
