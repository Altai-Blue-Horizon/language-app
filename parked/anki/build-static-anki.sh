# The part of scripts/build-static.sh that vendored the Anki parser's two libraries into public/vendor/anki/ (parked 4 Dec 2026).
# The Anki parser's two libraries (both MIT), from their npm packages at pinned versions, checked against the hashes they were
# vendored with. Loaded only when someone adds a deck (public/js/anki/), never in the app's shell. sql.js's plain-script build, as a
# worker's importScripts runs it (it isn't strict-mode code, so it can't load as a module).
SQLJS_VERSION=1.15.2
SQLJS_JS_SHA256=17e880ef4c40827f93ead7766ab960937259368a8341b9d231984a7d8f9fbd41
SQLJS_WASM_SHA256=0dfeecda2070b36da0cd4f6afa250af9453de528a983770f85b13d5d6b667572
FZSTD_VERSION=0.1.1
FZSTD_SHA256=1a901fc5a58c349bbdb4f2aa1e688637ef56891ec58243a9f0cd863166b0d2a4
anki_tmp=$(mktemp -d "${TMPDIR:-/tmp}/anki-vendor.XXXXXX")
(cd "$anki_tmp" && npm pack "sql.js@$SQLJS_VERSION" --silent >/dev/null && mkdir sqljs && tar xzf "sql.js-$SQLJS_VERSION.tgz" -C sqljs && npm pack "fzstd@$FZSTD_VERSION" --silent >/dev/null && mkdir fzstd && tar xzf "fzstd-$FZSTD_VERSION.tgz" -C fzstd)
echo "$SQLJS_JS_SHA256  $anki_tmp/sqljs/package/dist/sql-wasm-browser.js" | shasum -a 256 -c - >/dev/null
echo "$SQLJS_WASM_SHA256  $anki_tmp/sqljs/package/dist/sql-wasm-browser.wasm" | shasum -a 256 -c - >/dev/null
echo "$FZSTD_SHA256  $anki_tmp/fzstd/package/esm/index.mjs" | shasum -a 256 -c - >/dev/null
mkdir -p public/vendor/anki
cp "$anki_tmp/sqljs/package/dist/sql-wasm-browser.js" public/vendor/anki/sql-wasm.js
cp "$anki_tmp/sqljs/package/dist/sql-wasm-browser.wasm" public/vendor/anki/sql-wasm.wasm
cp "$anki_tmp/sqljs/package/LICENSE" public/vendor/anki/LICENSE.sql.js
cp "$anki_tmp/fzstd/package/esm/index.mjs" public/vendor/anki/fzstd.mjs
cp "$anki_tmp/fzstd/package/LICENSE" public/vendor/anki/LICENSE.fzstd
rm -rf "$anki_tmp"
