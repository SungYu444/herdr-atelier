#!/usr/bin/env bash
set -euo pipefail

ROOT="$(cd "$(dirname "$0")" && pwd)"
HOME_DIR="${HERDR_APP_HOME:-$HOME/.config/herdr-app}"

if [[ ! -d "$HOME_DIR" ]]; then
  echo "Herdr app folder not found: $HOME_DIR" >&2
  echo "Start Herdr once, then run this installer again." >&2
  exit 1
fi

copy_file() {
  local src="$1"
  local dest="$2"
  mkdir -p "$(dirname "$dest")"
  if [[ -e "$dest" ]] && ! cmp -s "$src" "$dest"; then
    cp "$dest" "$dest.bak-$(date +%Y%m%d%H%M%S)"
  fi
  cp "$src" "$dest"
}

copy_file "$ROOT/layouts/atelier.json" "$HOME_DIR/layouts/atelier.json"
copy_file "$ROOT/themes/atelier.json" "$HOME_DIR/themes/atelier.json"

mkdir -p "$HOME_DIR/mods/atelier"
for file in main.js mod.json room.jpg preview.png statue-1.jpg statue-2.jpg statue-3.jpg statue-4.jpg statue-5.jpg statue-6.jpg statue-7.jpg statue-8.jpg; do
  copy_file "$ROOT/mods/atelier/$file" "$HOME_DIR/mods/atelier/$file"
done

if command -v herdr-app >/dev/null 2>&1; then
  herdr-app check "$HOME_DIR/mods/atelier"
  herdr-app do layout.switch '{"name":"atelier"}' || herdr-app do layout.switch --name atelier
  echo "Atelier is installed and selected."
else
  echo "Files copied to $HOME_DIR."
  echo "Start Herdr, then run: herdr-app do layout.switch --name atelier"
fi
