#!/bin/sh
set -eu
cd "$(dirname "$0")"
../node_modules/.bin/esbuild main.js --bundle --minify --outfile=scene.js
