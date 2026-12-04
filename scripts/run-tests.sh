#!/usr/bin/env bash
# Runs every scripts/test-*.mjs and reports how many passed.
# Tests that need inputs get them from scripts/test-inputs.txt.
# Usage: scripts/run-tests.sh [<log dir>]   (exit 0 = all passed)
set -u
cd "$(dirname "$0")/.."
logs="${1:-test-logs}"
mkdir -p "$logs"
passed=0; failed=0; failures=""
for t in scripts/test-*.mjs; do
  name=$(basename "$t" .mjs)
  args=$(awk -v n="$name" '$1==n { $1=""; print }' scripts/test-inputs.txt)
  if timeout 300 node "$t" $args > "$logs/$name.log" 2>&1; then
    passed=$((passed+1))
  else
    failed=$((failed+1)); failures="$failures $name"
    if [ -n "${GITHUB_ACTIONS:-}" ]; then echo "::group::FAILED $name"; else echo "FAILED $name"; fi
    tail -n 40 "$logs/$name.log"
    if [ -n "${GITHUB_ACTIONS:-}" ]; then echo "::endgroup::"; fi
  fi
done
if [ -n "${GITHUB_STEP_SUMMARY:-}" ]; then
  { echo "## Tests: $passed passed, $failed failed"; for f in $failures; do echo "- $f"; done; } >> "$GITHUB_STEP_SUMMARY"
fi
echo "passed=$passed failed=$failed"
[ "$failed" -eq 0 ]
