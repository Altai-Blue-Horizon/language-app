#!/usr/bin/env bash
# Runs every scripts/test-*.mjs, then the server's tests (tests/php/test-*.php, in the local WordPress of scripts/wp-local.sh, when it is
# set up), and reports how many passed. Tests that need inputs get them from scripts/test-inputs.txt.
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
# The server's tests: each in the local WordPress (scripts/wp-local.sh setup makes it; GitHub Actions does that first).
if [ -f .wp-local/wordpress/wp-load.php ]; then
  for t in tests/php/test-*.php; do
    name="php-$(basename "$t" .php)"
    if timeout 300 scripts/wp-local.sh php "$t" > "$logs/$name.log" 2>&1; then
      passed=$((passed+1))
    else
      failed=$((failed+1)); failures="$failures $name"
      if [ -n "${GITHUB_ACTIONS:-}" ]; then echo "::group::FAILED $name"; else echo "FAILED $name"; fi
      tail -n 40 "$logs/$name.log"
      # WordPress's own words for a failure that never reached the test (its "critical error" page says nothing).
      [ -f .wp-local/debug.log ] && { echo "--- .wp-local/debug.log:"; tail -n 15 .wp-local/debug.log; }
      if [ -n "${GITHUB_ACTIONS:-}" ]; then echo "::endgroup::"; fi
    fi
  done
else
  echo "The server's tests didn't run: scripts/wp-local.sh setup first."
  if [ -n "${GITHUB_ACTIONS:-}" ]; then failed=$((failed+1)); failures="$failures php-not-set-up"; fi
fi
if [ -n "${GITHUB_STEP_SUMMARY:-}" ]; then
  { echo "## Tests: $passed passed, $failed failed"; for f in $failures; do echo "- $f"; done; } >> "$GITHUB_STEP_SUMMARY"
fi
echo "passed=$passed failed=$failed"
[ "$failed" -eq 0 ]
