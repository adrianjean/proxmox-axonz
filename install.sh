#!/bin/bash
# Run as root on a Proxmox VE node, from this folder:  ./install.sh   (or ./install.sh remove)
set -euo pipefail
cd "$(dirname "$0")"
[ "$(id -u)" = 0 ] || { echo "run as root" >&2; exit 1; }
[ -f /usr/share/pve-manager/index.html.tpl ] || { echo "not a Proxmox VE node" >&2; exit 1; }

if [ "${1:-}" = remove ]; then
  [ -x /usr/local/sbin/axonz-theme ] && /usr/local/sbin/axonz-theme remove
  rm -rf /usr/local/share/axonz-theme /usr/local/sbin/axonz-theme
  echo "removed — hard refresh the browser"
  exit
fi

install -d /usr/local/share/axonz-theme
install -m 644 theme/axonz.css theme/axonz.js /usr/local/share/axonz-theme/
install -m 755 node/axonz-theme /usr/local/sbin/axonz-theme
/usr/local/sbin/axonz-theme install
echo "installed — hard refresh https://$(hostname -f):8006"
