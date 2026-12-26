#!/usr/bin/env bash
# Corre todas las pruebas de punta a punta, cada una con el estudio de prueba recién levantado (sistema/241).
# Uso: bash scripts/pruebas/todas.sh [archivo-de-resultados]   (antes: cd apps/web && npx next build)
# No corre e2e-diseno (levanta su propio estudio). Tarda casi dos horas. Al final imprime cuáles pasaron y cuáles no.
cd "$(dirname "$0")/../.." || exit 1
R="${1:-/tmp/anonymo-pruebas-todas.txt}"; : > "$R"
E="ANONYMO_NUBE=1 SUPABASE_URL=http://127.0.0.1:54321 SUPABASE_SERVICE_KEY=x SUPABASE_BUCKET=proyectos ANONYMO_PROYECTOS=/tmp/anonymo-pruebas/semilla"
for f in scripts/pruebas/e2e-*.mjs; do
  n=$(basename "$f" .mjs)
  [ "$n" = "e2e-diseno" ] && continue
  A="/tmp/anonymo-capturas/$n"; [ "$n" = "e2e-nuevo" ] && A="$PWD/scripts/pruebas/imagen.png"
  bash scripts/pruebas/parar.sh >/dev/null 2>&1; sleep 2
  bash scripts/pruebas/nube.sh >/dev/null 2>&1
  [ "$n" = "e2e-miweb" ] && env $E node --experimental-strip-types scripts/pruebas/miweb.ts >/dev/null 2>&1
  mkdir -p "/tmp/anonymo-capturas/$n"
  if timeout 420 node "$f" "$A" > "/tmp/anonymo-salida-$n.txt" 2>&1; then echo "OK   $n" >> "$R"; else echo "FALLA $n: $(grep -m3 -E '^✗|Timeout|Error' "/tmp/anonymo-salida-$n.txt" | sed 's/\x1b\[[0-9;]*m//g' | tr '\n' ' ' | cut -c1-220)" >> "$R"; fi
done
bash scripts/pruebas/parar.sh >/dev/null 2>&1
echo "── $(grep -c '^OK' "$R") pasaron, $(grep -c '^FALLA' "$R") fallaron ──" >> "$R"
cat "$R"
