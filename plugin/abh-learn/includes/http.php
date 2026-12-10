<?php
// The /api/ router: a request whose path starts with the API's base is answered here, before WordPress looks for a page, and ends here.
// Lexicommons' rules for every call (parked/server/src/app.ts, util.ts):
//   - a change (POST, PUT, PATCH, DELETE) comes from this site's own pages: a browser marks where a request came from (Origin,
//     Sec-Fetch-Site), and anything it marks as another site is refused 403 (crossSite). A request with neither isn't a browser's.
//   - signed in means WordPress's own login cookie, checked on every call; a call that needs it answers 401 without one.
//   - every body has a size limit, read no further than it; every answer is JSON (or a file the account owns) and never cached.
// A handler gets an ABHL_Request and returns an array (sent as JSON, 200) or an ABHL_Answer; it refuses by throwing ABHL_Refused.

defined( 'ABSPATH' ) || exit;

/** The path the API starts at: /api/ unless the site sets ABH_LEARN_API_BASE (in wp-config.php), as where the app lives decides. */
function abhl_api_base() {
	return defined( 'ABH_LEARN_API_BASE' ) ? '/' . trim( ABH_LEARN_API_BASE, '/' ) . '/' : '/api/';
}

/** A refusal: words for the person (error), a status, and a code a program can read. */
class ABHL_Refused extends Exception {
	public $status;
	public $code_name;
	public $extra;
	public $headers;
	public function __construct( $words, $status = 400, $code_name = null, $extra = array(), $headers = array() ) {
		parent::__construct( $words );
		$this->status    = $status;
		$this->code_name = $code_name;
		$this->extra     = $extra;
		$this->headers   = $headers;
	}
}

/** An answer other than plain JSON 200: a status, a body (array as JSON, string as it is, null for none), headers. */
class ABHL_Answer {
	public $status;
	public $body;
	public $headers;
	public function __construct( $body, $status = 200, $headers = array() ) {
		$this->body    = $body;
		$this->status  = $status;
		$this->headers = $headers;
	}
}

class ABHL_Request {
	public $method;
	public $path;
	public $params = array();
	public $query;
	private $raw = null;
	public function __construct( $method, $path, $query ) {
		$this->method = $method;
		$this->path   = $path;
		$this->query  = $query;
	}
	public function header( $name ) {
		$key = 'HTTP_' . strtoupper( str_replace( '-', '_', $name ) );
		if ( 'content-type' === strtolower( $name ) ) {
			$key = 'CONTENT_TYPE';
		}
		return isset( $_SERVER[ $key ] ) ? (string) $_SERVER[ $key ] : null;
	}
	public function q( $name, $default = '' ) {
		return isset( $this->query[ $name ] ) && is_string( $this->query[ $name ] ) ? $this->query[ $name ] : $default;
	}
	/** The body's bytes, at most $limit of them: null when it's bigger. */
	public function body( $limit ) {
		if ( null === $this->raw ) {
			$length = isset( $_SERVER['CONTENT_LENGTH'] ) ? (int) $_SERVER['CONTENT_LENGTH'] : -1;
			if ( $length > $limit ) {
				return null;
			}
			$stream    = fopen( abhl_input_stream(), 'rb' );
			$this->raw = $stream ? (string) stream_get_contents( $stream, $limit + 1 ) : '';
			if ( $stream ) {
				fclose( $stream );
			}
		}
		return strlen( $this->raw ) > $limit ? null : $this->raw;
	}
	/** The body as a JSON object (an array with string keys); {} for anything else. Too big is refused. */
	public function object( $limit ) {
		$text = $this->body( $limit );
		if ( null === $text ) {
			throw new ABHL_Refused( 'That request is too big.', 413 );
		}
		$value = json_decode( $text, true );
		return is_array( $value ) && ( ! $value || array_keys( $value ) !== range( 0, count( $value ) - 1 ) ) ? $value : array();
	}
}

/** Where the body is read from: php://input, or a test's file. */
function abhl_input_stream() {
	return isset( $GLOBALS['abhl_test_input'] ) ? $GLOBALS['abhl_test_input'] : 'php://input';
}

/**
 * The app's own origin, as a browser writes it in Origin: scheme://host[:port]. The site's own address, unless the app has an address of
 * its own that hands its /api/ calls to this WordPress (scripts/deploy/api.php sets ABH_LEARN_APP_ORIGIN before loading it): then only
 * the app's pages may make changes.
 */
function abhl_origin() {
	if ( defined( 'ABH_LEARN_APP_ORIGIN' ) ) {
		return rtrim( ABH_LEARN_APP_ORIGIN, '/' );
	}
	$home = wp_parse_url( home_url() );
	$port = isset( $home['port'] ) ? ':' . $home['port'] : '';
	return $home['scheme'] . '://' . $home['host'] . $port;
}

/** Whether a browser marked this request as coming from another site (Lexicommons' util.ts crossSite). */
function abhl_cross_site( ABHL_Request $r ) {
	$origin = $r->header( 'Origin' );
	if ( null !== $origin && $origin !== abhl_origin() ) {
		return true;
	}
	$site = $r->header( 'Sec-Fetch-Site' );
	return null !== $site && 'same-origin' !== $site && 'none' !== $site;
}

/** The signed-in account allowed in the app (a learner, or a site admin), or null. */
function abhl_user() {
	$user = wp_get_current_user();
	if ( ! $user || ! $user->ID ) {
		return null;
	}
	return abhl_may_use_app( $user ) ? $user : null;
}

function abhl_may_use_app( WP_User $user ) {
	return in_array( ABHL_ROLE, (array) $user->roles, true ) || user_can( $user, 'manage_options' );
}

/** The signed-in account, or a 401 (the app goes to sign-in and comes back). */
function abhl_signed_in() {
	$user = abhl_user();
	if ( ! $user ) {
		throw new ABHL_Refused( 'Sign in first.', 401, 'signed_out' );
	}
	return $user;
}

/** The routes: method, the path after the API's base (a regex with named groups), the handler. */
function abhl_routes() {
	return array(
		array( 'POST', 'auth/password/login', 'abhl_r_login' ),
		array( 'POST', 'auth/logout', 'abhl_r_logout' ),
		array( 'GET', 'me', 'abhl_r_me' ),
		array( 'POST', 'me', 'abhl_r_rename' ),
		array( 'DELETE', 'me', 'abhl_r_delete_account' ),
		array( 'GET', 'me/export', 'abhl_r_export' ),
		array( 'GET', 'me/bug-reports/(?<id>[0-9a-f]{16})/screenshot', 'abhl_r_own_screenshot' ),
		array( 'GET', 'account/sync', 'abhl_r_sync_list' ),
		array( 'GET', 'account/sync/file', 'abhl_r_sync_read' ),
		array( 'PUT', 'account/sync/file', 'abhl_r_sync_write' ),
		array( 'GET', 'progress/clears', 'abhl_r_clears' ),
		array( 'POST', 'progress/clears', 'abhl_r_add_clear' ),
		array( 'POST', 'progress/clears/(?<id>[^/]+)/undo', 'abhl_r_undo_clear' ),
		array( 'POST', 'errors', 'abhl_r_error_report' ),
		array( 'POST', 'bug-reports', 'abhl_r_bug_report' ),
	);
}

// An error report keeps its own rule (always 204, its Origin checked there), as on Lexicommons' server.
const ABHL_CROSS_SITE_EXEMPT = array( 'errors' );

/** Answers an /api/ request and ends it; anything else goes on to WordPress. */
function abhl_route_request() {
	$path = (string) wp_parse_url( isset( $_SERVER['REQUEST_URI'] ) ? wp_unslash( $_SERVER['REQUEST_URI'] ) : '/', PHP_URL_PATH );
	$base = abhl_api_base();
	if ( 0 !== strpos( $path, $base ) ) {
		return;
	}
	$answer = abhl_handle( isset( $_SERVER['REQUEST_METHOD'] ) ? strtoupper( $_SERVER['REQUEST_METHOD'] ) : 'GET', substr( $path, strlen( $base ) ), $_GET );
	abhl_send( $answer );
	exit;
}

/** The answer to one request (as an ABHL_Answer), never throwing: the tests call this directly. */
function abhl_handle( $method, $rest, $query ) {
	$request = new ABHL_Request( $method, $rest, $query );
	try {
		if ( in_array( $method, array( 'POST', 'PUT', 'PATCH', 'DELETE' ), true ) && ! in_array( $rest, ABHL_CROSS_SITE_EXEMPT, true ) && abhl_cross_site( $request ) ) {
			throw new ABHL_Refused( "That request didn't come from this site.", 403, 'cross_site' );
		}
		$known = false;
		foreach ( abhl_routes() as list( $verb, $pattern, $handler ) ) {
			if ( ! preg_match( '#^' . $pattern . '$#', $rest, $match ) ) {
				continue;
			}
			$known = true;
			if ( $verb !== $method ) {
				continue;
			}
			$request->params = array_filter( $match, 'is_string', ARRAY_FILTER_USE_KEY );
			$result          = call_user_func( $handler, $request );
			return $result instanceof ABHL_Answer ? $result : new ABHL_Answer( $result );
		}
		throw $known ? new ABHL_Refused( 'That address takes another method.', 405 ) : new ABHL_Refused( 'There is no such address.', 404, 'not_found' );
	} catch ( ABHL_Refused $refused ) {
		$body = array_merge( array( 'error' => $refused->getMessage() ), $refused->code_name ? array( 'code' => $refused->code_name ) : array(), $refused->extra );
		return new ABHL_Answer( $body, $refused->status, $refused->headers );
	} catch ( Throwable $error ) {
		abhl_record_server_error( $error, $method . ' ' . $rest );
		return new ABHL_Answer( array( 'error' => 'internal_error' ), 500 );
	}
}

function abhl_send( ABHL_Answer $answer ) {
	status_header( $answer->status );
	nocache_headers();
	header( 'Cache-Control: no-store' );
	header( 'X-Content-Type-Options: nosniff' );
	foreach ( $answer->headers as $name => $value ) {
		header( $name . ': ' . $value );
	}
	if ( null === $answer->body ) {
		return;
	}
	if ( is_string( $answer->body ) ) {
		echo $answer->body; // phpcs:ignore WordPress.Security.EscapeOutput -- a file the account owns, sent with its own type.
		return;
	}
	header( 'Content-Type: application/json; charset=utf-8' );
	echo wp_json_encode( $answer->body, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE );
}

/** A time as the app reads them: milliseconds since 1970. */
function abhl_now_ms() {
	return isset( $GLOBALS['abhl_test_now'] ) ? (int) $GLOBALS['abhl_test_now'] : (int) floor( microtime( true ) * 1000 );
}

/** Lowercase hex of n random bytes. */
function abhl_random_hex( $bytes ) {
	return bin2hex( random_bytes( $bytes ) );
}

/** A per-connection and per-key count in a window: false once max is reached. */
function abhl_limit( $key, $max, $window_seconds ) {
	$name  = 'abhl_lim_' . md5( $key );
	$count = (int) get_transient( $name );
	if ( $count >= $max ) {
		return false;
	}
	set_transient( $name, $count + 1, $window_seconds );
	return true;
}

/** The connection's address, only to count a limit by (never kept with anything). */
function abhl_ip() {
	return isset( $_SERVER['REMOTE_ADDR'] ) ? (string) $_SERVER['REMOTE_ADDR'] : 'unknown';
}
