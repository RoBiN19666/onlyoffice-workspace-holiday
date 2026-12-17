#!/usr/bin/env bash
#
# Removes the New Year decoration and restores the portal to stock looks.
#
set -euo pipefail

WEB_DIR="/var/www/onlyoffice/holiday"
NGINX_INCLUDE="/etc/nginx/includes/onlyoffice-communityserver-98-holiday.conf"

die() { echo "error: $*" >&2; exit 1; }
[ "$(id -u)" -eq 0 ] || die "run as root (sudo ./uninstall.sh)"

echo "==> removing nginx include"
rm -f "$NGINX_INCLUDE"
nginx -t
systemctl reload nginx

echo "==> removing files"
rm -rf "$WEB_DIR"

echo "Done. Portal looks as before the decoration."
