#!/usr/bin/env bash
# Update the decoration from GitHub main and reinstall it.
set -euo pipefail
cd "$(dirname "$0")"
git fetch origin
git reset --hard origin/main
if [ "$(id -u)" -eq 0 ]; then
  bash install.sh
else
  sudo bash install.sh
fi