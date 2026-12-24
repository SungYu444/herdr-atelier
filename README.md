# Atelier

Oil-painted agent dashboard for [Herdr](https://herdr.dev). Each running agent sits at a desk as a painted statue. The live terminal stays underneath.

The painted office screenshot is stored as `preview.png.b64` and restored by the installer.

## Install

Herdr must already be installed and running.

```sh
git clone https://github.com/SungYu444/herdr-atelier.git
cd herdr-atelier
bash install.sh
```

The installer copies the layout, theme, and dashboard mod into `~/.config/herdr-app` (or `$HERDR_APP_HOME`), checks the mod, and switches Herdr to the Atelier layout.

Your previous layout stays available with `ctrl-shift-l`.

## What it adds

- `layouts/atelier.json` — sidebar, tab bar, painted office, then the active terminal
- `themes/atelier.json` — umber, ochre, and bone colors
- `mods/atelier/` — the agent dashboard

The mod does not use the network, `exec`, `hc`, or files outside its own folder. Close asks for confirmation through Herdr’s shipped `confirm` dialog.

## Use

- Click a statue to focus that agent
- Hover for pin, rename, and close
- Right-click for Focus, Peek, Pin, Rename, and Close
- Scroll, drag, or use the arrows when the desks overflow
- `ctrl-shift-l` cycles layouts

## Uninstall

```sh
bash uninstall.sh
```

This removes the Atelier files and switches back to the `main` layout if Atelier is showing.
