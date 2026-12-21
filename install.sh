#!/usr/bin/env bash
#
# New Year decoration for ONLYOFFICE Workspace.
# Copies static files and adds one nginx include; nothing in the portal changes.
#
set -euo pipefail

WEB_DIR="/var/www/onlyoffice/holiday"
NGINX_INCLUDE="/etc/nginx/includes/onlyoffice-communityserver-98-holiday.conf"
PORTAL_DIR="/var/www/onlyoffice/WebStudio"

die() { echo "error: $*" >&2; exit 1; }
[ "$(id -u)" -eq 0 ] || die "run as root (sudo ./install.sh)"
[ -d "$PORTAL_DIR" ] || die "ONLYOFFICE portal not found at $PORTAL_DIR"
command -v nginx >/dev/null || die "nginx is required"
nginx -V 2>&1 | grep -q -- "--with-http_sub_module" || die "nginx is built without http_sub_module"

echo "==> installing static files"
install -d -m 755 "$WEB_DIR"
install -m 644 "$(dirname "$0")/holiday.css" "$WEB_DIR/holiday.css"
install -m 644 "$(dirname "$0")/holiday.js" "$WEB_DIR/holiday.js"
install -m 644 "$(dirname "$0")/mascot.svg" "$WEB_DIR/mascot.svg"
sed -i '1s/^\xEF\xBB\xBF//' "$WEB_DIR/holiday.css" "$WEB_DIR/holiday.js"

echo "==> configuring nginx"
install -m 644 "$(dirname "$0")/nginx/onlyoffice-communityserver-98-holiday.conf" "$NGINX_INCLUDE"
sed -i '1s/^\xEF\xBB\xBF//' "$NGINX_INCLUDE"
nginx -t
systemctl reload nginx

cat <<'EOF'

Installed.

Reload the portal with Ctrl+F5. You should see:
  - snow, a garland strip on top, a Christmas tree in the bottom-left corner;
  - a snowflake button in the bottom-right corner to turn it off for yourself;
  - a one-time greeting "С Наступающим Новым Годом!" with a salute on the first visit.

Per-user state: localStorage xinNYOff = "1" (off), xinNYGreet = "1" (greeting seen).
To see the greeting again in a browser: localStorage.removeItem('xinNYGreet') and reload.

Full removal: sudo ./uninstall.sh
EOF
