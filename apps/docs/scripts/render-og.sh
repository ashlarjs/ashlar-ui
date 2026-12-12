#!/usr/bin/env bash
# Renders scripts/og-image.html to public/og.png (1200×630) with headless Chrome.
set -euo pipefail
cd "$(dirname "$0")/.."
CHROME="${CHROME:-/Applications/Google Chrome.app/Contents/MacOS/Google Chrome}"
FONT="$PWD/../../packages/tokens/node_modules/@fontsource-variable/onest/files/onest-latin-wght-normal.woff2"
DISPLAY_FONT="$PWD/node_modules/@fontsource-variable/plus-jakarta-sans/files/plus-jakarta-sans-latin-wght-normal.woff2"
test -r "$FONT" && test -r "$DISPLAY_FONT" || exit 1
TMP="$(mktemp -d)"
trap 'rm -rf "$TMP"' EXIT
sed -e "s#__ONEST__#file://$FONT#" -e "s#__JAKARTA__#file://$DISPLAY_FONT#" -e "s#__COUNT__#${COUNT:-160+}#" scripts/og-image.html > "$TMP/og.html"
"$CHROME" --headless=new --disable-gpu --hide-scrollbars --force-device-scale-factor=1 \
  --window-size=1200,630 --virtual-time-budget=3000 \
  --screenshot="$PWD/public/og.png" "file://$TMP/og.html" >/dev/null 2>&1
echo "wrote public/og.png"
