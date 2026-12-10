#!/usr/bin/env bash
# A WordPress on this computer, to run the app against our own server (the abh-learn plugin) without touching the website.
# WordPress and its SQLite database plugin are downloaded at the versions below into .wp-local/ (not in the repository); the database is
# one SQLite file there. The plugin is used straight from plugin/abh-learn/, so a change to it is live at once.
#
#   scripts/wp-local.sh setup          download (once), install WordPress, activate abh-learn; ends with "ready"
#   scripts/wp-local.sh serve [port]   the app (public/), its courses (/library/) and the plugin's /api/ on http://localhost:<port> (default 8090), until Ctrl-C
#   scripts/wp-local.sh reset          an empty database, then setup again
#   scripts/wp-local.sh php <file>     runs a PHP file inside this WordPress (the plugin's tests: tests/php/)
#
# Needs PHP 8.1 or newer with pdo_sqlite, and git (the downloads come from GitHub).
set -euo pipefail

WP_VERSION="7.1.5"
SQLITE_VERSION="v2.2.23"

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
DIR="${WP_LOCAL_DIR:-$ROOT/.wp-local}"
WP="$DIR/wordpress"
PORT=8090
[ "${1:-}" = serve ] && PORT="${2:-8090}"
export WP_LOCAL_URL="${WP_LOCAL_URL:-http://localhost:$PORT}"

download() {
  mkdir -p "$DIR/src"
  if [ ! -f "$DIR/src/wordpress-$WP_VERSION/wp-load.php" ]; then
    rm -rf "$DIR/src/wordpress-$WP_VERSION"
    (cd /; git -c advice.detachedHead=false clone -q --depth 1 --branch "$WP_VERSION" https://github.com/WordPress/WordPress.git "$DIR/src/wordpress-$WP_VERSION")
  fi
  if [ ! -f "$DIR/src/sqlite-$SQLITE_VERSION/packages/plugin-sqlite-database-integration/db.copy" ]; then
    rm -rf "$DIR/src/sqlite-$SQLITE_VERSION"
    (cd /; git -c advice.detachedHead=false clone -q --depth 1 --branch "$SQLITE_VERSION" https://github.com/WordPress/sqlite-database-integration.git "$DIR/src/sqlite-$SQLITE_VERSION")
  fi
}

place() {
  # A fresh copy of WordPress each time (the downloads stay), with the SQLite plugin, its db.php, and our plugin linked in.
  rm -rf "$WP"
  cp -R "$DIR/src/wordpress-$WP_VERSION" "$WP"
  rm -rf "$WP/.git"
  # The SQLite plugin's repository holds the plugin in packages/, its driver linked in from beside it: copied with the link followed.
  cp -RL "$DIR/src/sqlite-$SQLITE_VERSION/packages/plugin-sqlite-database-integration" "$WP/wp-content/plugins/sqlite-database-integration"
  sed -e "s#{SQLITE_IMPLEMENTATION_FOLDER_PATH}#$WP/wp-content/plugins/sqlite-database-integration#" -e "s#{SQLITE_PLUGIN}#sqlite-database-integration/load.php#" \
    "$WP/wp-content/plugins/sqlite-database-integration/db.copy" > "$WP/wp-content/db.php"
  ln -s "$ROOT/plugin/abh-learn" "$WP/wp-content/plugins/abh-learn"
  mkdir -p "$DIR/database"
  cat > "$WP/wp-config.php" <<PHP
<?php
// Written by scripts/wp-local.sh: a local WordPress for tests only.
define( 'DB_NAME', 'local' );
define( 'DB_USER', '' );
define( 'DB_PASSWORD', '' );
define( 'DB_HOST', '' );
define( 'DB_CHARSET', 'utf8mb4' );
define( 'DB_COLLATE', '' );
define( 'DB_DIR', '$DIR/database/' );
define( 'DB_FILE', 'local.sqlite' );
\$url = getenv( 'WP_LOCAL_URL' ) ?: 'http://localhost:8090';
define( 'WP_HOME', \$url );
define( 'WP_SITEURL', \$url );
foreach ( array( 'AUTH_KEY', 'SECURE_AUTH_KEY', 'LOGGED_IN_KEY', 'NONCE_KEY', 'AUTH_SALT', 'SECURE_AUTH_SALT', 'LOGGED_IN_SALT', 'NONCE_SALT' ) as \$k ) {
	define( \$k, 'local-only-' . \$k );
}
define( 'WP_DEBUG', true );
define( 'WP_DEBUG_DISPLAY', false );
define( 'WP_DEBUG_LOG', '$DIR/debug.log' );
define( 'DISABLE_WP_CRON', true );
define( 'AUTOMATIC_UPDATER_DISABLED', true );
\$table_prefix = 'wp_';
if ( ! defined( 'ABSPATH' ) ) {
	define( 'ABSPATH', __DIR__ . '/' );
}
require_once ABSPATH . 'wp-settings.php';
PHP
}

install() {
  php "$ROOT/scripts/wp-local-install.php" "$WP"
}

case "${1:-}" in
  setup)
    download
    [ -f "$WP/wp-load.php" ] && [ -L "$WP/wp-content/plugins/abh-learn" ] || place
    install
    ;;
  reset)
    rm -rf "$DIR/database" "$WP"
    download
    place
    install
    ;;
  serve)
    [ -f "$WP/wp-load.php" ] || { echo "Run scripts/wp-local.sh setup first." >&2; exit 1; }
    # The courses at /library/, as the deploy puts them beside the app (scripts/build-library.mjs).
    rm -rf "$DIR/library" && node "$ROOT/scripts/build-library.mjs" "$DIR/library"
    echo "The app and its server: $WP_LOCAL_URL/app/ (Ctrl-C stops it)"
    WP_LOCAL_PUBLIC="$ROOT/public" WP_LOCAL_LIBRARY="$DIR/library" WP_LOCAL_WP="$WP" php -S "localhost:$PORT" "$ROOT/scripts/wp-local-router.php"
    ;;
  php)
    [ -f "$WP/wp-load.php" ] || { echo "Run scripts/wp-local.sh setup first." >&2; exit 1; }
    WP_LOCAL_WP="$WP" php "${2:?a PHP file}" "${@:3}"
    ;;
  *)
    sed -n '2,12p' "$0"
    exit 2
    ;;
esac
