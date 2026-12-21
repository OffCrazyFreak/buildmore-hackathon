#!/bin/sh
set -eu
cd "$(dirname "$0")"
base="$HOME/Desktop/Kormilo/node_modules"
NODE_PATH="$base" "$base/.pnpm/esbuild@0.28.2/node_modules/esbuild/bin/esbuild" main.js --bundle --minify --outfile=scene.js
