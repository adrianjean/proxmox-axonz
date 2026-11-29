# proxmox-axonz

CSS layer for the Proxmox VE web UI. It loads last, on top of whichever built-in theme is picked (Crisp or Proxmox Dark).

## Edit loop

1. Edit `theme/axonz.css`. Chart series colours are the `--ax-chart-*` variables; `theme/axonz.js` applies them (CSS can't reach canvas charts).
2. `./deploy.sh` (pve3 by default; `./deploy.sh pve1.local` for another node).
3. Hard refresh https://pve3.local:8006 (⌘⇧R). No pveproxy restart needed.

Only change colour, border, radius, shadow and font family. ExtJS measures layout in JS, so padding, font size or line-height changes break alignment.

## Remove

`./deploy.sh pve3.local remove`

## How it works on the node

- `/usr/local/share/axonz-theme/axonz.css`: the source copy, which upgrades leave alone.
- `/usr/share/pve-manager/css/axonz.css` + `js/axonz.js`: served as `/pve2/css/axonz.css` + `/pve2/js/axonz.js`.
- `/usr/share/pve-manager/index.html.tpl`: gets a `<link>` + `<script>` line tagged `<!-- axonz-theme -->` before `</head>`.
- `/etc/apt/apt.conf.d/99axonz-theme`: re-injects the line after every apt run, because a `pve-manager` upgrade overwrites the template.
- `/usr/local/sbin/axonz-theme install|inject|remove`: does the work.

The mobile UI (`/?mobile=1`) is not themed.
