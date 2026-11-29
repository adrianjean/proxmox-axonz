#!/bin/bash
# Push the theme to a node. Default pve3 (dev). ./deploy.sh [host] [remove]
set -euo pipefail
cd "$(dirname "$0")"
HOST=${1:-pve3.local}

if [ "${2:-}" = remove ]; then
  ssh "root@$HOST" /usr/local/sbin/axonz-theme remove
  exit
fi

ssh "root@$HOST" mkdir -p /usr/local/share/axonz-theme
scp -q theme/axonz.css theme/axonz.js "root@$HOST:/usr/local/share/axonz-theme/"
scp -q node/axonz-theme "root@$HOST:/usr/local/sbin/axonz-theme"
ssh "root@$HOST" 'chmod 755 /usr/local/sbin/axonz-theme && /usr/local/sbin/axonz-theme install'
echo "deployed to https://$HOST:8006 — hard refresh (⌘⇧R)"
