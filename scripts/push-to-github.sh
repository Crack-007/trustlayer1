#!/usr/bin/env bash
# Push the local TrustLayer repository to a GitHub repository you own.
#
# Usage:
#   ./scripts/push-to-github.sh git@github.com:<username>/trustlayer.git
#   ./scripts/push-to-github.sh https://github.com/<username>/trustlayer.git
#
# Before running:
#   1. Create an EMPTY repository on GitHub (no README, no license, no .gitignore).
#   2. Authenticate:
#        HTTPS: use a GitHub Personal Access Token as the password, or
#        SSH:   add your SSH key to GitHub (ssh -T git@github.com).
#
# This script never stores credentials and never commits secrets.

set -euo pipefail

REPO_URL="${1:-}"

if [ -z "$REPO_URL" ]; then
  echo "Usage: $0 <github-repo-url>"
  echo "Example: $0 git@github.com:your-username/trustlayer.git"
  exit 1
fi

if ! git rev-parse --is-inside-work-tree >/dev/null 2>&1; then
  echo "Error: not inside a git repository."
  exit 1
fi

if ! git diff --quiet || ! git diff --cached --quiet; then
  echo "Error: you have uncommitted changes. Commit them first:"
  echo "  git add . && git commit -m 'Your message'"
  exit 1
fi

if git remote get-url origin >/dev/null 2>&1; then
  git remote set-url origin "$REPO_URL"
else
  git remote add origin "$REPO_URL"
fi

echo "Pushing $(git rev-parse --short HEAD) to $REPO_URL ..."
git push -u origin main
echo "Done. View your repository: $REPO_URL"
