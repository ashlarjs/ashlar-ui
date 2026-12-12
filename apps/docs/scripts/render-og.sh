#!/usr/bin/env bash
# Renders scripts/og-image.html to public/og.png (1200×630) with headless Chrome.
set -euo pipefail
cd "$(dirname "$0")/.."
CHROME="${CHROME:-/Applications/Google Chrome.app/Contents/MacOS/Google Chrome}"
FONT="$(ls ../../node_modules/.pnpm/@fontsource-variable+geist@*/node_modules/@fontsource-variable/geist/files/geist-latin-wght-normal.woff2 | head -1)"
FONT="$(cd "$(dirname "$FONT")" && pwd)/$(basename "$FONT")"
TMP="$(mktemp -d)"
trap 'rm -rf "$TMP"' EXIT
sed -e "s#__GEIST__#file://$FONT#" -e "s#__COUNT__#${COUNT:-160+}#" scripts/og-image.html > "$TMP/og.html"
"$CHROME" --headless=new --disable-gpu --hide-scrollbars --force-device-scale-factor=1 \
  --window-size=1200,630 --virtual-time-budget=3000 \
  --screenshot="$PWD/public/og.png" "file://$TMP/og.html" >/dev/null 2>&1
echo "wrote public/og.png"
