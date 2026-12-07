<?php
// What the plugin's tests share: a WordPress with the plugin (scripts/wp-local.sh's, or the one GitHub Actions sets up), each test's own
// fresh tables, learners to act as, and calls made as the app makes them (abhl_handle, in this process: the same code a request runs).
// Run one: scripts/wp-local.sh php tests/php/test-<name>.php (exit 0 = pass). All: scripts/run-php-tests.sh.

$abhl_wp_dir = getenv( 'WP_LOCAL_WP' );
if ( ! $abhl_wp_dir || ! is_file( "$abhl_wp_dir/wp-load.php" ) ) {
	fwrite( STDERR, "Run through scripts/wp-local.sh php (it says where WordPress is).\n" );
	exit( 2 );
}
$_SERVER['HTTP_HOST']   = parse_url( getenv( 'WP_LOCAL_URL' ) ?: 'http://localhost:8090', PHP_URL_HOST );
$_SERVER['REQUEST_URI'] = '/';
require "$abhl_wp_dir/wp-load.php";
require_once ABSPATH . 'wp-admin/includes/user.php';
if ( ! function_exists( 'abhl_table' ) ) {
	$plugin = WP_PLUGIN_DIR . '/abh-learn/abh-learn.php';
	fwrite( STDERR, "The plugin isn't loaded in this WordPress. Active: " . wp_json_encode( get_option( 'active_plugins' ) ) . '; its file ' . ( is_file( $plugin ) ? 'is there' : 'is missing' ) . " ($plugin → " . realpath( $plugin ) . ")\n" );
	exit( 2 );
}

$GLOBALS['abhl_passed'] = 0;
$GLOBALS['abhl_failed'] = 0;

/** One test: a name and a function that throws (or fails an assertion) when it doesn't hold. */
function test( $name, $fn ) {
	abhl_fresh();
	try {
		$note = $fn();
		$GLOBALS['abhl_passed']++;
		echo 'ok    ' . $name . ( is_string( $note ) ? ': ' . $note : '' ) . "\n";
	} catch ( Throwable $e ) {
		$GLOBALS['abhl_failed']++;
		echo 'FAIL  ' . $name . "\n      " . $e->getMessage() . ' (' . basename( $e->getFile() ) . ':' . $e->getLine() . ")\n";
	}
}

function done() {
	$p = $GLOBALS['abhl_passed'];
	$f = $GLOBALS['abhl_failed'];
	echo "\n$p passed, $f failed\n";
	exit( $f ? 1 : 0 );
}

function ok( $value, $message = 'expected true' ) {
	if ( ! $value ) {
		throw new Exception( $message );
	}
}

function eq( $actual, $expected, $message = '' ) {
	if ( $actual !== $expected ) {
		throw new Exception( ( $message ? $message . ': ' : '' ) . 'got ' . var_export( $actual, true ) . ', expected ' . var_export( $expected, true ) );
	}
}

/** The plugin's tables emptied, its limits forgotten, nobody signed in, the clock real, no Origin. */
function abhl_fresh() {
	global $wpdb;
	foreach ( array( 'sync', 'clears', 'error_groups', 'error_hours', 'bug_reports' ) as $t ) {
		$wpdb->query( 'DELETE FROM ' . abhl_table( $t ) );
	}
	$wpdb->query( "DELETE FROM {$wpdb->options} WHERE option_name LIKE '\\_transient\\_%abhl\\_lim\\_%' OR option_name LIKE '\\_transient\\_timeout\\_%abhl\\_lim\\_%'" );
	// Every learner of an earlier test goes (the plugin's delete_user hook takes their rows too).
	foreach ( get_users( array( 'role' => ABHL_ROLE, 'fields' => 'ID' ) ) as $id ) {
		wp_delete_user( (int) $id );
	}
	wp_cache_flush();
	$GLOBALS['current_user'] = null;
	wp_set_current_user( 0 );
	unset( $GLOBALS['abhl_test_now'], $GLOBALS['abhl_test_input'], $GLOBALS['abhl_test_form'] );
	foreach ( array( 'HTTP_ORIGIN', 'HTTP_SEC_FETCH_SITE', 'CONTENT_TYPE', 'CONTENT_LENGTH', 'HTTP_USER_AGENT' ) as $h ) {
		unset( $_SERVER[ $h ] );
	}
}

/** A learner (made once, by nickname), with this password. */
function learner( $nickname, $password = 'a long test password' ) {
	$user = get_user_by( 'login', $nickname );
	if ( ! $user ) {
		$id = wp_insert_user(
			array(
				'user_login' => $nickname,
				'user_pass'  => $password,
				'user_email' => $nickname . '@example.org',
				'role'       => ABHL_ROLE,
			)
		);
		$user = get_user_by( 'id', $id );
	}
	return $user;
}

/**
 * A call as the app makes it, from this site: method, the path after /api/, a JSON body (array) or raw text, query. Answers
 * [status, body as decoded JSON (or the raw text when it isn't JSON), headers].
 */
function call( $method, $path, $body = null, $query = array(), $headers = array() ) {
	$_SERVER['HTTP_ORIGIN']    = array_key_exists( 'Origin', $headers ) ? $headers['Origin'] : abhl_origin();
	$_SERVER['CONTENT_TYPE']   = isset( $headers['Content-Type'] ) ? $headers['Content-Type'] : 'application/json';
	$text                      = null === $body ? '' : ( is_string( $body ) ? $body : wp_json_encode( $body ) );
	$_SERVER['CONTENT_LENGTH'] = (string) strlen( $text );
	$file                      = tempnam( sys_get_temp_dir(), 'abhl' );
	file_put_contents( $file, $text );
	$GLOBALS['abhl_test_input'] = $file;
	if ( null === $_SERVER['HTTP_ORIGIN'] ) {
		unset( $_SERVER['HTTP_ORIGIN'] );
	}
	if ( isset( $headers['Sec-Fetch-Site'] ) ) {
		$_SERVER['HTTP_SEC_FETCH_SITE'] = $headers['Sec-Fetch-Site'];
	} else {
		unset( $_SERVER['HTTP_SEC_FETCH_SITE'] );
	}
	if ( isset( $headers['User-Agent'] ) ) {
		$_SERVER['HTTP_USER_AGENT'] = $headers['User-Agent'];
	}
	$answer = abhl_handle( $method, $path, $query );
	unlink( $file );
	unset( $GLOBALS['abhl_test_input'] );
	$decoded = is_string( $answer->body ) ? json_decode( $answer->body, true ) : $answer->body;
	return array( $answer->status, null === $decoded && is_string( $answer->body ) ? $answer->body : $decoded, $answer->headers );
}

/** Signed in as this learner (as the cookie would make it). */
function as_learner( $user ) {
	// As a new request would: read afresh (WordPress keeps the signed-in user's object for the rest of a request).
	$GLOBALS['current_user'] = null;
	clean_user_cache( $user ? $user->ID : 0 );
	wp_set_current_user( $user ? $user->ID : 0 );
}
