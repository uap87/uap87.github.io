#!/bin/sh
# Run after editing, before committing:   sh tools/prepare.sh
# Checks data.js for mistakes, updates the page title and link preview, and makes
# sure visitors get your new version instead of a saved old one.
cd "$(dirname "$0")/.." || exit 1
if msg=$(osascript -l JavaScript tools/prepare.js 2>&1); then
  echo "✓ $msg"
else
  echo "✗ $(printf '%s' "$msg" | sed -e 's/^.*execution error: Error: //' -e 's/Error: //' -e 's/ (-[0-9]*)$//')"
  exit 1
fi
