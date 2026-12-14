#!/usr/bin/env bash
# Starts an AshlarUI release. Two steps, each a pull request:
#
#   scripts/release.sh X.Y.Z [--dry-run] [--since <ref>]
#       Drafts the notes from the PR titles squashed into dev since the last vX.Y.Z tag, writes them
#       as "## vX.Y.Z — date" at the top of apps/docs/src/routes/docs/changelog.mdx, opens $EDITOR on
#       it, and opens a "docs(changelog): add vX.Y.Z" pull request into dev.
#       --dry-run prints the draft and changes nothing. --since overrides the start of the range
#       (needed for the first release, when there is no tag yet).
#
#   scripts/release.sh X.Y.Z --open-release
#       Once that is merged, opens the release pull request "chore(release): vX.Y.Z" from dev to
#       main, with the entry as its body. Merge it with a merge commit; .github/workflows/release.yml
#       then tags main and publishes the GitHub release.
set -euo pipefail

cd "$(git rev-parse --show-toplevel)"
notes() { node scripts/release-notes.mjs "$@"; }
die() { echo "release: $*" >&2; exit 1; }

version="${1:-}"; shift || true
[[ "$version" =~ ^[0-9]+\.[0-9]+\.[0-9]+$ ]] || die "usage: scripts/release.sh X.Y.Z [--dry-run] [--since <ref>] | X.Y.Z --open-release"
dry=false; open_release=false; since=""
while [ $# -gt 0 ]; do
  case "$1" in
    --dry-run) dry=true ;;
    --open-release) open_release=true ;;
    --since) since="${2:?--since needs a ref}"; shift ;;
    *) die "unknown option $1" ;;
  esac
  shift
done

git fetch -q --tags origin dev main
git rev-parse -q --verify "refs/tags/v$version" >/dev/null && die "tag v$version already exists"
last=$(git tag -l 'v[0-9]*.[0-9]*.[0-9]*' --sort=-v:refname | head -1)
if [ -n "$last" ]; then
  newest=$(printf '%s\n%s\n' "${last#v}" "$version" | sort -V | tail -1)
  [ "$newest" = "$version" ] || die "v$version is not newer than $last"
fi

if $open_release; then
  on_dev=$(mktemp); trap 'rm -f "$on_dev"' EXIT
  git show origin/dev:apps/docs/src/routes/docs/changelog.mdx > "$on_dev"
  entry=$(CHANGELOG="$on_dev" notes extract "$version" 2>/dev/null) \
    || die "origin/dev has no v$version changelog entry yet: merge the changelog pull request first"
  [ "$(git rev-list --count origin/main..origin/dev)" -gt 0 ] || die "dev has nothing that main lacks"
  # shellcheck disable=SC2016 # the backticks are Markdown
  gh pr create --base main --head dev --title "chore(release): v$version" \
    --body "$(printf '%s\n\n---\nMerge with a **merge commit**. The release workflow then tags `v%s` on main with these notes and publishes the GitHub release; ashlar-ui-pro deploys it to https://ashlarui.com.\n' "$entry" "$version")"
  exit 0
fi

from="${since:-$last}"
range="${from:+$from..}origin/dev"
draft=$(notes draft "$range")
echo "Notes for v$version from ${from:-the first commit} to origin/dev:"
echo
echo "$draft"
$dry && exit 0

[ -z "$(git status --porcelain)" ] || die "the working tree has changes; commit or set them aside first"
branch="docs/changelog-v$version"
git switch -q -c "$branch" origin/dev
draft_file=$(mktemp); trap 'rm -f "$draft_file"' EXIT
printf '%s\n' "$draft" > "$draft_file"
notes insert "$version" "$draft_file"
echo
echo "Edit the entry: plain sentences, what someone can now do, most important first; name Pro items but never show their source."
"${EDITOR:-vi}" apps/docs/src/routes/docs/changelog.mdx
notes extract "$version" > /dev/null
git add apps/docs/src/routes/docs/changelog.mdx
git commit -q -m "docs(changelog): add v$version"
git push -q -u origin "$branch"
gh pr create --base dev --head "$branch" --title "docs(changelog): add v$version" \
  --body "Release notes for v$version. After this merges, run \`scripts/release.sh $version --open-release\`."
