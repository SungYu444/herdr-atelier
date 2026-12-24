#!/usr/bin/env bash
set -euo pipefail

HOME_DIR="${HERDR_APP_HOME:-$HOME/.config/herdr-app}"

if command -v herdr-app >/dev/null 2>&1; then
  current="$(herdr-app status 2>/dev/null | sed -n 's/.*"layout": "\([^"]*\)".*/\1/p' | head -1)"
  if [[ "$current" == "atelier" ]]; then
    herdr-app do layout.switch '{"name":"main"}' || herdr-app do layout.switch --name main || true
  fi
fi

rm -rf "$HOME_DIR/mods/atelier"
rm -f "$HOME_DIR/layouts/atelier.json" "$HOME_DIR/themes/atelier.json"
echo "Atelier files removed from $HOME_DIR."
