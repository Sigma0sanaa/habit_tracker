#!/usr/bin/env bash
# FB caption must carry the link and the in-app-browser warning.
f="$(dirname "$0")/fb-caption.md"
grep -q "habit-tracker-iota-flax-37.vercel.app" "$f" && grep -q "Open in browser" "$f" && grep -q "Add to Home screen" "$f" && ! grep -qiE "app store|play store" "$f" && echo "PASS caption" || { echo "FAIL caption"; exit 1; }
