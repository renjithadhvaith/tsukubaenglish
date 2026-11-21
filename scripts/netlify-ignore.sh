#!/usr/bin/env bash
# 🚀 Netlify asks this before every build (netlify.toml → [build] ignore). Exit 0 = skip, exit 1 = build.
# 21 Nov 2026: each production deploy costs 15 Netlify credits, and every GitHub upload used to start one
# (75 uploads in a week). Now uploads only save the code; the site is rebuilt only when asked:
#   • GitHub → Actions → "🚀 Deploy to Netlify" → Run workflow   (makes a "🚀 deploy" commit)
#   • or put [deploy] in the commit message of an upload            (e.g. the last of several uploads)
msg="$(git log -1 --format=%B 2>/dev/null)"
if printf '%s' "$msg" | grep -qiE '\[deploy\]|^🚀 deploy'; then
  echo "🚀 Deploy requested by the commit message: building."
  exit 1
fi
echo "⏸️  Upload saved, no deploy (costs no credits). Deploy with Actions → 🚀 Deploy to Netlify, or [deploy] in a commit message."
exit 0
