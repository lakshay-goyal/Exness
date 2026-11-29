#!/usr/bin/env bash
# Mechanical repo checks on ADDED lines only (old debt is not reported).
# Usage: repo-checks.sh <worktree-or-repo-path> <base-ref>
# Prints one "FAIL <check>: <file>: <line>" per hit, or OK.
set -u
wt="${1:?path}"; base="${2:?base ref}"
tmp=$(mktemp); trap 'rm -f "$tmp"' EXIT

# Collect "file<TAB>added line" for tracked changes and untracked files.
git -C "$wt" diff -U0 "$base" | awk '
  /^\+\+\+ b\//{file=substr($0,7); next}
  /^\+\+\+ /{file=""; next}
  /^\+/{ if(file!="") print file "\t" substr($0,2) }' > "$tmp"
git -C "$wt" ls-files --others --exclude-standard | while IFS= read -r f; do
  [ -f "$wt/$f" ] && awk -v f="$f" '{print f "\t" $0}' "$wt/$f"
done >> "$tmp"
# Agent config and feature docs are not product code.
grep -vE '^([.]claude|docs/features)/' "$tmp" > "$tmp.f"; mv "$tmp.f" "$tmp"

fail=0
# check <name> <file-regex> <line-regex> [file-exclude-regex] [line-exclude-regex]
# Write regexes with [.] and [(] instead of backslashes (awk -v eats them).
check() {
  local hits
  hits=$(awk -F'\t' -v fr="$2" -v lr="$3" -v ex="${4:-^$}" -v lx="${5:-^$}" \
    '$1 ~ fr && $1 !~ ex && $2 ~ lr && $2 !~ lx {print $1 ": " $2}' "$tmp" | head -20)
  [ -n "$hits" ] && { echo "$hits" | sed "s/^/FAIL $1: /"; fail=1; }
  return 0
}

TS='[.](ts|tsx)$'
TESTS='[.](test|spec)[.]tsx?$'
check "no-console-log"      "$TS" 'console[.]log[(]' "$TESTS|^scripts/"
check "no-any"              "$TS" '(:[[:space:]]*any([^A-Za-z_]|$)|as any([^A-Za-z_]|$))' "$TESTS"
check "no-ts-ignore"        "$TS" '@ts-(ignore|nocheck)'
check "no-eslint-disable"   "$TS" 'eslint-disable'
check "no-focused-skipped"  "$TESTS" '[.](only|skip)[(]'
check "env-via-config"      "$TS" 'process[.]env[.]' "^packages/platform-config/|config[.]ts$|$TESTS|^scripts/" 'NEXT_PUBLIC_|EXPO_PUBLIC_'
check "no-error-string-map" '^apps/trading-api/.*[.]ts$' '(error|message)[.](includes|startsWith)[(]' "$TESTS"
check "no-direct-fetch-in-web-components" '^apps/web-trading-client/(app|components)/.*[.]tsx?$' '(axios[.]|fetch[(])' ''


[ "$fail" -eq 0 ] && echo "OK"
exit "$fail"
