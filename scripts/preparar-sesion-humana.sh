#!/bin/sh
# Prepara un proyecto limpio para una sesión humana de maquetación DESY.
#
# Cada página va en su PROPIO directorio. Así la sesión anterior no puede
# escribir en el proyecto nuevo: el fallo de la sesión 2 fue que la sesión de
# menubar seguía viva y reescribió HANDOFF.md después del reset.
#
# Uso:  sh scripts/preparar-sesion-humana.sh <slug> [<destino>]
#
# Por defecto: /root/work/desy-skills-human-<slug>
#
# Copia los 12 skills del pin como DIRECTORIOS REALES (no symlinks: `find` no
# sigue symlinks y la sesión 2 acabó leyendo un styles-reference viejo de la
# Papelera), y deja la config de aislamiento con denies de lectura fuera del
# proyecto.
set -e

SLUG="${1:-}"
if [ -z "$SLUG" ]; then
  echo "Uso: sh scripts/preparar-sesion-humana.sh <slug> [<destino>]" >&2
  echo "Ejemplo: sh scripts/preparar-sesion-humana.sh tablas" >&2
  exit 1
fi
case "$SLUG" in
  *[!a-z0-9-]*)
    echo "El slug solo puede tener minúsculas, números y guiones: $SLUG" >&2
    exit 1
    ;;
esac

RAIZ=$(CDPATH= cd -- "$(dirname -- "$0")/.." && pwd)
SKILLS="$RAIZ/vendor/desy-skills/skills"
PLANTILLA="$RAIZ/.scratch/bucle-de-refinamiento/plantillas/opencode-sesion-humana.json"
DESTINO="${2:-/root/work/desy-skills-human-$SLUG}"

if [ ! -d "$SKILLS" ]; then
  echo "No existe $SKILLS. ¿Está el pin bajado?" >&2
  exit 1
fi
if [ ! -f "$PLANTILLA" ]; then
  echo "No existe la plantilla $PLANTILLA" >&2
  exit 1
fi
if [ -e "$DESTINO" ] && [ -n "$(ls -A "$DESTINO" 2>/dev/null)" ]; then
  echo "Ya existe y no está vacío: $DESTINO" >&2
  echo "Bórralo o elige otro destino." >&2
  exit 1
fi

PIN=$(sed -n 's/.*"ref": "\([^"]*\)".*/\1/p' "$RAIZ/pin.json" | head -n 1)
[ -n "$PIN" ] || PIN="desconocido"

mkdir -p "$DESTINO/.opencode/skills" "$DESTINO/referencia" "$DESTINO/.tmp"
cp "$PLANTILLA" "$DESTINO/.opencode/opencode.json"

N=0
for SKILL in "$SKILLS"/*/; do
  [ -d "$SKILL" ] || continue
  cp -R "$SKILL" "$DESTINO/.opencode/skills/"
  N=$((N + 1))
done

cat > "$DESTINO/TAREA.md" <<EOF
# Tarea

Maqueta la página de las dos capturas:

- \`referencia/$SLUG-mobile.png\` — versión mobile (360 px).
- \`referencia/$SLUG-desktop.png\` — versión desktop (1900 px).

La página debe ser responsive y coincidir con las dos.

Regla: no busques la página original ni su código. Usa solo las capturas y la
librería DESY del starter.

Los skills DESY están en \`.opencode/skills\` ($N skills del pin \`$PIN\`).
Cárgalos con la herramienta de skills cuando toque.

Presupuesto de imágenes: no leas más de 20 imágenes en toda la sesión. Si llegas
a 20, deja de leer imágenes y cierra con lo que tengas. Guarda los recortes en
\`.tmp/\`; no uses \`/tmp/opencode\`.
EOF

echo "Proyecto limpio: $DESTINO"
echo "Skills: $N copiados del pin $PIN (directorios reales, no symlinks)"
echo ""
echo "Antes de abrir la sesión:"
echo "  1. Copia las capturas a $DESTINO/referencia/ con los nombres de TAREA.md."
echo "  2. Cierra la sesión anterior. No la dejes viva: escribió HANDOFF.md tras el reset."
echo "  3. No uses /tmp/opencode: los recortes van en $DESTINO/.tmp."
echo "  4. Presupuesto: 20 imágenes. Si llega, paras y cierras."
echo "  5. No le des al SUT la URL del gold."

if command -v pgrep >/dev/null 2>&1 && pgrep -f "vite" >/dev/null 2>&1; then
  echo ""
  echo "AVISO: hay un vite/preview corriendo. Ciérralo o no lo uses en la sesión."
fi
