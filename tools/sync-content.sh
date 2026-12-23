#!/bin/sh
# Copies the shared study material from Fall Line, which is where it gets edited.
# extras.js belongs to First Chair and is left alone.
set -e
here="$(cd "$(dirname "$0")/.." && pwd)"
for f in levels.js level2.js other-levels.js; do
  cp "$here/../Ski-Cert-Study/content/$f" "$here/content/$f"
done
echo "Study material copied. Now run: node tests/run-tests.js"
