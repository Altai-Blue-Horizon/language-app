<?php
// The router of scripts/wp-local.sh serve (PHP's built-in server): a file of the app (public/) is served as it is, as the hosting serves
// static files; a WordPress file (wp-admin, wp-includes, wp-content) runs or is served from WordPress; everything else, the plugin's
// /api/ included, goes to WordPress's index.php.
$path   = rawurldecode( parse_url( $_SERVER['REQUEST_URI'], PHP_URL_PATH ) ?? '/' );
$public = getenv( 'WP_LOCAL_PUBLIC' );
$wp_dir = getenv( 'WP_LOCAL_WP' );
if ( str_contains( $path, '..' ) ) {
	http_response_code( 400 );
	return true;
}

// The address itself opens the app, as the hosting's rules have it (scripts/deploy/app-test.htaccess).
if ( '/' === $path ) {
	header( 'Location: /app/', true, 302 );
	return true;
}

// The legal pages at the addresses the app links, as the hosting's rules have them.
if ( preg_match( '#^/(privacy|terms)/?$#', $path, $page ) ) {
	header( 'Content-Type: text/html; charset=utf-8' );
	readfile( $public . '/' . $page[1] . '.html' );
	return true;
}

// The courses (scripts/build-library.mjs, built by serve), at /library/ as on the server.
$library = getenv( 'WP_LOCAL_LIBRARY' );
if ( $library && str_starts_with( $path, '/library/' ) ) {
	$file = $library . substr( $path, strlen( '/library' ) );
	if ( is_file( $file ) ) {
		header( 'Content-Type: application/json' );
		readfile( $file );
		return true;
	}
	http_response_code( 404 );
	return true;
}

// The app's own files: a folder's index.html for a folder (/app/ → app/index.html), as the hosting does.
$file = $public . $path;
if ( is_dir( $file ) && is_file( rtrim( $file, '/' ) . '/index.html' ) ) {
	if ( ! str_ends_with( $path, '/' ) ) {
		// The query goes along, as Apache's own redirect keeps it (/login?next=… → /login/?next=…).
		$query = parse_url( $_SERVER['REQUEST_URI'], PHP_URL_QUERY );
		header( 'Location: ' . $path . '/' . ( null !== $query && '' !== $query ? '?' . $query : '' ), true, 301 );
		return true;
	}
	$file = rtrim( $file, '/' ) . '/index.html';
}
function serve_file( $file ) {
	$types = array(
		'html' => 'text/html; charset=utf-8', 'js' => 'text/javascript; charset=utf-8', 'mjs' => 'text/javascript; charset=utf-8',
		'css' => 'text/css; charset=utf-8', 'json' => 'application/json', 'webmanifest' => 'application/manifest+json',
		'svg' => 'image/svg+xml', 'png' => 'image/png', 'jpg' => 'image/jpeg', 'webp' => 'image/webp', 'ico' => 'image/x-icon',
		'woff2' => 'font/woff2', 'woff' => 'font/woff', 'mp3' => 'audio/mpeg', 'ogg' => 'audio/ogg', 'wasm' => 'application/wasm',
	);
	header( 'Content-Type: ' . ( $types[ strtolower( pathinfo( $file, PATHINFO_EXTENSION ) ) ] ?? 'application/octet-stream' ) );
	readfile( $file );
	return true;
}
if ( is_file( $file ) ) {
	return serve_file( $file );
}

// WordPress's own files.
if ( preg_match( '#^/(wp-admin|wp-includes|wp-content)(/|$)#', $path ) || preg_match( '#^/wp-[a-z-]+\.php$#', $path ) ) {
	$target = $wp_dir . $path;
	if ( is_dir( $target ) ) {
		$target = rtrim( $target, '/' ) . '/index.php';
	}
	if ( is_file( $target ) ) {
		if ( str_ends_with( $target, '.php' ) ) {
			chdir( dirname( $target ) );
			$_SERVER['SCRIPT_FILENAME'] = $target;
			$_SERVER['SCRIPT_NAME']     = $path;
			require $target;
			return true;
		}
		return serve_file( $target );
	}
}

chdir( $wp_dir );
$_SERVER['SCRIPT_FILENAME'] = $wp_dir . '/index.php';
$_SERVER['SCRIPT_NAME']     = '/index.php';
require $wp_dir . '/index.php';
return true;
