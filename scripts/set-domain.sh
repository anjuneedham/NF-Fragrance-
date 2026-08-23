#!/usr/bin/env bash
# Point the site at your real domain.
#
# The canonical tags, sitemap.xml and robots.txt ship with a placeholder
# domain. Until you run this, those URLs point somewhere that doesn't exist.
#
#   ./scripts/set-domain.sh https://your-site.netlify.app
#   ./scripts/set-domain.sh https://nffragrance.com
set -euo pipefail

NEW="${1:-}"
if [[ -z "$NEW" ]]; then
  echo "usage: $0 https://your-domain.com" >&2
  exit 1
fi
NEW="${NEW%/}"   # strip any trailing slash

CURRENT=$(grep -oE 'https://[a-zA-Z0-9.-]+' sitemap.xml | head -1)
if [[ -z "$CURRENT" ]]; then
  echo "could not detect the current domain in sitemap.xml" >&2
  exit 1
fi

echo "rewriting $CURRENT -> $NEW"
grep -rl "$CURRENT" --include='*.html' --include='*.xml' --include='*.txt' . \
  | xargs sed -i.bak "s|$CURRENT|$NEW|g"
find . -name '*.bak' -delete

echo "done. files updated:"
grep -rl "$NEW" --include='*.html' --include='*.xml' --include='*.txt' . | sort
