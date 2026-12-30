#!/usr/bin/env bash
# La semilla que necesita cada prueba de punta a punta, con el estudio de prueba ya levantado (sistema/249).
# Antes cada prueba decía en su encabezado «antes corre tal .ts» y `todas.sh` no lo hacía: por eso varias fallaban
# sin que el estudio tuviera nada malo. Uso: bash scripts/pruebas/semillas.sh e2e-banco
cd "$(dirname "$0")/../.." || exit 1
export ANONYMO_NUBE=1 SUPABASE_URL=http://127.0.0.1:54321 SUPABASE_SERVICE_KEY=x SUPABASE_BUCKET=proyectos ANONYMO_PROYECTOS=/tmp/anonymo-pruebas/semilla
export ANTHROPIC_API_KEY=sk-ant-prueba-falsa ANTHROPIC_BASE_URL=http://127.0.0.1:45888
sembrar() { node --experimental-strip-types "scripts/pruebas/$1.ts"; }
case "$1" in
  e2e-miweb) sembrar miweb ;;
  e2e-banco) sembrar banco ;;
  e2e-oficio) sembrar oficio ;;
  e2e-atlas) sembrar operaciones ;;
  e2e-memoria) sembrar memoria ;;
  e2e-ciclo) sembrar ciclo ;;
  e2e-calidad-movil|e2e-estandar) sembrar calidad ;;
  # El arranque perdido parte de un proyecto creado por la prueba de «nuevo».
  e2e-rescate) node scripts/pruebas/e2e-nuevo.mjs "$PWD/scripts/pruebas/imagen.png" && sembrar perdido && sleep 22 ;;
esac
