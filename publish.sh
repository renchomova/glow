#!/bin/bash
# Static PWA - publish to GitHub + enable GitHub Pages (web/)
# Set REPO below, then: chmod +x publish.sh && ./publish.sh
set -e
cd "$(dirname "$0")"

REPO="glow"   # repo name = last part of https://<owner>.github.io/<repo>/

if ! gh auth status >/dev/null 2>&1; then
  echo "Najprv sa prihlás do GitHubu:  gh auth login"
  exit 1
fi

OWNER=$(gh api user -q .login)

if ! git remote get-url origin >/dev/null 2>&1; then
  gh repo create "$REPO" --public --source=. --remote=origin --push
else
  git push -u origin main
fi

# Enable Actions-based Pages (build_type=workflow); .github/workflows/pages.yml deploys web/
if ! gh api "repos/$OWNER/$REPO/pages" >/dev/null 2>&1; then
  gh api --method POST "repos/$OWNER/$REPO/pages" \
    -f build_type=workflow >/dev/null || true
fi

# Allow the workflow GITHUB_TOKEN to deploy
gh api --method PUT "repos/$OWNER/$REPO/actions/permissions/workflow" \
  -f default_workflow_permissions=write >/dev/null 2>&1 || true

echo ""
echo "Hotovo"
echo "Web:   https://$OWNER.github.io/$REPO/   (build môže trvať ~1 min)"
echo "Repo:  https://github.com/$OWNER/$REPO"
echo "Akcie: https://github.com/$OWNER/$REPO/actions"
