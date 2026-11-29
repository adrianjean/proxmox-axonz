# Promox Axonz Theme

A cleaner, Tailwind-inspired theme for the Proxmox VE web UI: slate greys, an indigo accent, Inter for text and JetBrains Mono for values and charts.

It's one CSS file plus a small JS file, loaded on top of Proxmox's own theme. Nothing in Proxmox is replaced.

Tested on Proxmox VE 9.3.1

<table>
  <tr>
    <td><img src="docs/screenshot-before.png" alt="Proxmox VE with the stock theme"></td>
    <td><img src="docs/screenshot.png" alt="Proxmox VE with the Axonz theme"></td>
  </tr>
  <tr>
    <td align="center">Stock Theme</td>
    <td align="center">Axonz Theme</td>
  </tr>
</table>

### Includes a Colour Access picker!
Pick from trendy indigo, or on-brand Orange, or choose your own colour and match the charts while you are at it!
<img width="389" height="254" alt="Screenshot 2026-11-29 at 2 20 50 PM" src="https://github.com/user-attachments/assets/9924e890-4083-4db2-b3ed-7617e775ab9d" />

### Beta: Rounded Tiles
A softer look: the Summary tiles become floating cards with rounded corners and more space between them, plus pill buttons, gradient chart fills and toggle switches. Turn it on in the user menu (top right) → **Rounded Tiles (beta)**; saved per browser.

![Proxmox VE with the Axonz theme and Rounded Tiles](docs/screenshot-rounded-tiles.png)

## Install

On the node, as root:

```sh
curl -L https://github.com/adrianjean/proxmox-axonz/archive/refs/heads/main.tar.gz | tar xz
cd proxmox-axonz-main
./install.sh
```

Then hard refresh the browser (⌘⇧R / Ctrl+Shift+R). No restart needed.

In a cluster, every node serves its own UI, so install on each one.

From your own machine instead (needs root SSH to the node):

```sh
git clone https://github.com/adrianjean/proxmox-axonz.git
cd proxmox-axonz
./deploy.sh pve1.example.lan
```

Proxmox updates overwrite the page template; an apt hook puts the theme back after every `apt upgrade`.

## Uninstall

```sh
./install.sh remove            # on the node
./deploy.sh <host> remove      # or from your machine
```

## Customise

- Accent colour: user menu (top right) → **Accent Colour**. Pick a preset or any colour; saved per browser. Untick *Charts follow accent* for the fixed chart palette.
- Rounded Tiles (beta): user menu → **Rounded Tiles (beta)**. Its settings (`--ax-radius-card`, `--ax-tile-gap`, …) are in the Beta block at the end of `theme/axonz.css`.
- Colours, radius, fonts and sizes are CSS variables at the top of `theme/axonz.css`. `--ax-accent` there is the default accent.
- Chart line colours are `--ax-chart-1` … `--ax-chart-5` (the first follows the accent unless unticked).
- After editing, run `./install.sh` (or `./deploy.sh <host>`) again.
- Safe to change: colour, border, radius, shadow, font. Padding, font size and line height can break the layout, because ExtJS measures it in JavaScript.

## Notes

- Fonts load from Google Fonts, so the browser needs internet access. Without it, the UI falls back to system fonts.
- Light theme is the tested one. Dark (Proxmox's "Dark" color theme) has values but hasn't been checked closely.
- The mobile UI (`/?mobile=1`) isn't themed.

## What it changes on the node

| File | Purpose |
|---|---|
| `/usr/local/share/axonz-theme/` | the theme files |
| `/usr/share/pve-manager/css/axonz.css`, `js/axonz.js` | served copies |
| `/usr/share/pve-manager/index.html.tpl` | two lines tagged `<!-- axonz-theme -->` |
| `/etc/apt/apt.conf.d/99axonz-theme` | re-applies after upgrades |
| `/usr/local/sbin/axonz-theme` | `install` / `inject` / `remove` |

## License

[PolyForm Noncommercial 1.0.0](LICENSE.md). Free to use and modify for non-commercial purposes; keep the `Required Notice` line (credit) with any copy.
