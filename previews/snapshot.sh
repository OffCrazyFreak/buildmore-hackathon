#!/bin/sh
set -eu
cd "$(dirname "$0")"
rsync -a --exclude=.wrangler --exclude=__pycache__ --exclude=share/key --exclude=share/public/_redirects ../../landing-five ../../pet-zelenih ./
rsync -a ../../official-worker/public ../../official-worker/teaser-backup ./official-worker/
