#!/bin/sh
set -eu
cd "$(dirname "$0")"
exec python3 -m http.server 8743 --bind 127.0.0.1 --directory share/public
