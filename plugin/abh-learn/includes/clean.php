<?php
// Reports, cleaned again on the server, as the app cleans them before they leave the device: a report can come from anything that can send
// a request. A port of public/js/lx/error-clean.js and lx/bug-rules.js, rule for rule; tests/php/test-clean.php checks it gives what the
// JavaScript gives on the same inputs (scripts/fixtures/clean-cases.json, written by scripts/clean-cases.mjs), so the two can't drift.

defined( 'ABSPATH' ) || exit;

const ABHL_ERROR_LIMITS = array(
	'message' => 300,
	'frames'  => 10,
	'perPage' => 10,
	'body'    => 8192,
);
const ABHL_ELLIPSIS     = '…';
// JavaScript's \s, which takes in Unicode's spaces (PCRE's takes ASCII's alone), for the patterns that read around spaces.
const ABHL_JS_SPACE = '\s\x{00a0}\x{1680}\x{2000}-\x{200a}\x{2028}\x{2029}\x{202f}\x{205f}\x{3000}\x{feff}';

/** A string's length and slice in UTF-16 code units, as JavaScript counts them. */
function abhl_js_len( $s ) {
	return (int) ( strlen( mb_convert_encoding( $s, 'UTF-16LE', 'UTF-8' ) ) / 2 );
}
function abhl_js_slice( $s, $start, $length = null ) {
	$u     = mb_convert_encoding( $s, 'UTF-16LE', 'UTF-8' );
	$units = (int) ( strlen( $u ) / 2 );
	$end   = null === $length ? $units : min( $units, $start + $length );
	if ( $start >= $end ) {
		return '';
	}
	// A cut through a surrogate pair leaves half of it, as JavaScript's slice does; it can't be written as UTF-8, so it goes.
	$part = substr( $u, $start * 2, ( $end - $start ) * 2 );
	if ( strlen( $part ) >= 2 && ord( $part[ strlen( $part ) - 1 ] ) >= 0xd8 && ord( $part[ strlen( $part ) - 1 ] ) <= 0xdb ) {
		$part = substr( $part, 0, -2 );
	}
	if ( strlen( $part ) >= 2 && ord( $part[1] ) >= 0xdc && ord( $part[1] ) <= 0xdf ) {
		$part = substr( $part, 2 );
	}
	return (string) mb_convert_encoding( $part, 'UTF-8', 'UTF-16LE' );
}

/** A URL as what's safe to keep: one of our own assets' paths, or nothing of it. */
function abhl_clean_url( $text ) {
	if ( preg_match( '/^data:/i', $text ) ) {
		return '[data]';
	}
	$parts = abhl_parse_url( $text );
	if ( $parts && in_array( $parts['scheme'], array( 'http', 'https' ), true ) && preg_match( '#^/(?:js|css|fonts|icons|library|audio)/[\w\-./]{1,160}$#', $parts['path'] ) ) {
		return $parts['path'];
	}
	return '[link]';
}

/** scheme and path of an absolute URL with a host, as the WHATWG parser gives them for the cases the rules read; null when it isn't one. */
function abhl_parse_url( $text ) {
	if ( ! preg_match( '#^([a-z][a-z0-9+.\-]*):(//[^/?\#]*)?([^?\#]*)#i', $text, $m ) ) {
		return null;
	}
	$scheme = strtolower( $m[1] );
	$special = in_array( $scheme, array( 'http', 'https', 'ws', 'wss', 'ftp', 'file' ), true );
	if ( $special && ( ! isset( $m[2] ) || '' === $m[2] ) && 'file' !== $scheme ) {
		return null;
	}
	$path = isset( $m[3] ) ? $m[3] : '';
	if ( $special ) {
		$path = str_replace( '\\', '/', $path );
		if ( '' === $path ) {
			$path = '/';
		}
		$path = abhl_dot_segments( $path );
	}
	return array(
		'scheme' => $scheme,
		'path'   => $path,
	);
}

function abhl_dot_segments( $path ) {
	$out = array();
	foreach ( explode( '/', $path ) as $i => $seg ) {
		if ( '..' === $seg ) {
			if ( count( $out ) > 1 ) {
				array_pop( $out );
			}
		} elseif ( '.' !== $seg || 0 === $i ) {
			$out[] = $seg;
		}
	}
	$joined = implode( '/', $out );
	if ( preg_match( '#/\.\.?$#', $path ) ) {
		$joined .= '/';
	}
	return '' === $joined ? '/' : $joined;
}

/** An error message with everything that could be someone's replaced. */
function abhl_clean_message( $value ) {
	if ( is_string( $value ) ) {
		$text = $value;
	} elseif ( null === $value ) {
		$text = '';
	} elseif ( is_bool( $value ) ) {
		$text = $value ? 'true' : 'false';
	} elseif ( is_int( $value ) || is_float( $value ) ) {
		$text = abhl_js_number( $value );
	} elseif ( is_array( $value ) ) {
		$text = array_keys( $value ) === range( 0, count( $value ) - 1 ) || ! $value ? abhl_js_join( $value ) : '[object Object]';
	} else {
		$text = '';
	}
	$text = abhl_js_slice( $text, 0, 2000 );
	$text = preg_replace_callback(
		'/\b(?:https?|wss?|blob|data|file|ftp|chrome-extension|moz-extension|safari-web-extension|webkit-masked-url):[^' . ABHL_JS_SPACE . '"\'`<>)\]]*/iu',
		function ( $m ) {
			$end = preg_match( '/[.,;:!?]+$/', $m[0], $e ) ? $e[0] : '';
			return abhl_clean_url( substr( $m[0], 0, strlen( $m[0] ) - strlen( $end ) ) ) . $end;
		},
		$text
	);
	$text = preg_replace( '/[^' . ABHL_JS_SPACE . '@"\'`<>()]+@[^' . ABHL_JS_SPACE . '@"\'`<>()]+\.[A-Za-z]{2,}/u', '[email]', $text );
	$text = preg_replace( '/"[^"\n]*"/u', '"' . ABHL_ELLIPSIS . '"', $text );
	$text = preg_replace( '/“[^”\n]*”/u', '“' . ABHL_ELLIPSIS . '”', $text );
	$text = preg_replace( '/«[^»\n]*»/u', '«' . ABHL_ELLIPSIS . '»', $text );
	$text = preg_replace( '/`[^`\n]*`/u', '`' . ABHL_ELLIPSIS . '`', $text );
	$text = preg_replace_callback(
		'/(^|[^A-Za-z0-9])\'([^\'\n]*)\'(?![A-Za-z])/u',
		function ( $m ) {
			return preg_match( '/^[A-Za-z_$][\w$.\-]{0,40}$/', $m[2] ) ? $m[0] : $m[1] . "'" . ABHL_ELLIPSIS . "'";
		},
		$text
	);
	$text = preg_replace_callback(
		'/[A-Za-z0-9_\-+\/=]{20,}/',
		function ( $m ) {
			return preg_match( '/\d/', $m[0] ) ? ABHL_ELLIPSIS : $m[0];
		},
		$text
	);
	$text = preg_replace( '/\d{5,}/', '#', $text );
	$text = abhl_js_trim( preg_replace( '/[' . ABHL_JS_SPACE . ']+/u', ' ', $text ) );
	return abhl_js_len( $text ) > ABHL_ERROR_LIMITS['message'] ? abhl_js_slice( $text, 0, ABHL_ERROR_LIMITS['message'] - 1 ) . ABHL_ELLIPSIS : $text;
}

function abhl_js_trim( $s ) {
	return preg_replace( '/^[' . ABHL_JS_SPACE . ']+|[' . ABHL_JS_SPACE . ']+$/u', '', $s );
}

function abhl_js_number( $n ) {
	if ( is_int( $n ) ) {
		return (string) $n;
	}
	if ( is_nan( $n ) ) {
		return 'NaN';
	}
	if ( floor( $n ) === $n && abs( $n ) < 1e21 ) {
		return (string) (int) $n;
	}
	return rtrim( rtrim( sprintf( '%.17g', $n ), '0' ), '.' );
}

function abhl_js_join( $list ) {
	return implode(
		',',
		array_map(
			function ( $v ) {
				return null === $v ? '' : ( is_array( $v ) ? ( array_keys( $v ) === range( 0, count( $v ) - 1 ) || ! $v ? abhl_js_join( $v ) : '[object Object]' ) : ( is_bool( $v ) ? ( $v ? 'true' : 'false' ) : ( is_string( $v ) ? $v : abhl_js_number( $v ) ) ) );
			},
			$list
		)
	);
}

/** One stack line read in any engine's format (error-clean.js readFrame): { fn, full, path, line, col }, or null. */
function abhl_read_frame( $line ) {
	$text = abhl_js_trim( $line );
	if ( '' === $text ) {
		return null;
	}
	$sp = ABHL_JS_SPACE;
	if ( ! preg_match( "/((?:[a-z][\\w+.-]*:\\/\\/[^{$sp}()]*?)|(?:\\/[^{$sp}():]*?)|(?:[\\w.-]+\\.(?:js|mjs|ts)))(?::(\\d+))(?::(\\d+))?\\)?[{$sp}]*$/iu", $text, $place, PREG_OFFSET_CAPTURE ) ) {
		return null;
	}
	$index = $place[0][1];
	$head  = substr( $text, 0, $index );
	$fn    = '';
	if ( 0 === strpos( $text, 'at ' ) ) {
		$h  = abhl_js_trim( preg_replace( '/\($/', '', substr( $text, 3, max( 0, $index - 3 ) ) ) );
		$fn = preg_replace( '/ \[as [^\]]*\]$/', '', preg_replace( '/^async /', '', $h ) );
	} elseif ( false !== strpos( $text, '@' ) ) {
		$fn = substr( $text, 0, strpos( $text, '@' ) );
	} elseif ( preg_match( '/ \($/', $head ) ) {
		$fn = abhl_js_trim( preg_replace( '/\($/', '', $head ) );
	}
	if ( ! preg_match( '/^[\w$.<>[\] ]{1,80}$/', $fn ) ) {
		$fn = '';
	}
	$full = $place[1][0];
	if ( preg_match( '/^[a-z][\w+.-]*:\/\//i', $full ) ) {
		$parts = abhl_parse_url( $full );
		if ( $parts ) {
			$full = $parts['path'];
			if ( in_array( $parts['scheme'], array( 'http', 'https' ), true ) ) {
				$path = $full;
			} else {
				$bits = explode( '/', $full );
				$last = end( $bits );
				$path = '' !== $last ? $last : '?';
			}
		} else {
			$full = '?';
			$path = '?';
		}
	} else {
		$full = preg_replace( '/[?#].*$/', '', $full );
		if ( 0 === strpos( $full, '/' ) ) {
			$path = $full;
		} else {
			$bits = explode( '/', $full );
			$path = end( $bits );
		}
	}
	return array(
		'fn'   => $fn,
		'full' => $full,
		'path' => $path,
		'line' => (int) $place[2][0],
		'col'  => isset( $place[3] ) && '' !== $place[3][0] && -1 !== $place[3][1] ? (int) $place[3][0] : null,
	);
}

function abhl_frame_text( $f ) {
	return ( '' !== $f['fn'] ? $f['fn'] : '?' ) . ' (' . $f['path'] . ':' . $f['line'] . ( null === $f['col'] ? '' : ':' . $f['col'] ) . ')';
}

function abhl_app_own( $path ) {
	return (bool) preg_match( '#^/js/[\w\-./]+\.m?js$#', $path );
}

/** A stack's frames of our own code, as "fn (path:line:col)" lines. */
function abhl_clean_stack( $stack, $own ) {
	if ( ! is_string( $stack ) ) {
		return array();
	}
	$frames = array();
	foreach ( explode( "\n", abhl_js_slice( $stack, 0, 16000 ) ) as $line ) {
		$frame = abhl_read_frame( $line );
		if ( $frame && $own( $frame['full'] ) ) {
			$frames[] = $frame;
		}
		if ( count( $frames ) >= ABHL_ERROR_LIMITS['frames'] ) {
			break;
		}
	}
	return array_map( 'abhl_frame_text', $frames );
}

/** The browser's name and major version, and the system, from a user agent: "Safari 26 · iOS". Nothing finer. */
function abhl_coarse_browser( $ua ) {
	if ( ! is_string( $ua ) || '' === $ua ) {
		return 'unknown';
	}
	$major = function ( $re ) use ( $ua ) {
		return preg_match( $re, $ua, $m ) ? $m[1] : '';
	};
	$name    = 'other';
	$version = '';
	if ( preg_match( '/Edg(?:A|iOS)?\//', $ua ) ) {
		$name    = 'Edge';
		$version = $major( '/Edg(?:A|iOS)?\/(\d+)/' );
	} elseif ( preg_match( '/OPR\//', $ua ) ) {
		$name    = 'Opera';
		$version = $major( '/OPR\/(\d+)/' );
	} elseif ( preg_match( '/SamsungBrowser\//', $ua ) ) {
		$name    = 'Samsung Internet';
		$version = $major( '/SamsungBrowser\/(\d+)/' );
	} elseif ( preg_match( '/Firefox\/|FxiOS\//', $ua ) ) {
		$name    = 'Firefox';
		$version = $major( '/(?:Firefox|FxiOS)\/(\d+)/' );
	} elseif ( preg_match( '/CriOS\//', $ua ) ) {
		$name    = 'Chrome';
		$version = $major( '/CriOS\/(\d+)/' );
	} elseif ( preg_match( '/Chrome\//', $ua ) ) {
		$name    = 'Chrome';
		$version = $major( '/Chrome\/(\d+)/' );
	} elseif ( preg_match( '/Safari\//', $ua ) && preg_match( '/Version\//', $ua ) ) {
		$name    = 'Safari';
		$version = $major( '/Version\/(\d+)/' );
	}
	$systems = array(
		'/iPhone|iPad|iPod/'   => 'iOS',
		'/Android/'            => 'Android',
		'/CrOS/'               => 'ChromeOS',
		'/Mac OS X|Macintosh/' => 'macOS',
		'/Windows/'            => 'Windows',
		'/Linux/'              => 'Linux',
	);
	$system = 'other';
	foreach ( $systems as $re => $label ) {
		if ( preg_match( $re, $ua ) ) {
			$system = $label;
			break;
		}
	}
	return $name . ( '' !== $version ? ' ' . $version : '' ) . ' · ' . $system;
}

/** Where in the app it happened: the path, and the screen by at most two of its route's names. */
function abhl_clean_place( $value ) {
	if ( ! is_string( $value ) ) {
		return '';
	}
	$split = explode( '#', $value );
	$path  = $split[0];
	$hash  = isset( $split[1] ) ? $split[1] : '';
	if ( ! preg_match( '/^(?:[A-Z]+ )?[\w\-\/:*.]{1,80}$/', $path ) ) {
		return '?';
	}
	$names = array();
	foreach ( array_slice( explode( '/', $hash ), 0, 2 ) as $part ) {
		if ( ! preg_match( '/^[a-z][a-z-]{0,23}$/', $part ) ) {
			break;
		}
		$names[] = $part;
	}
	return $names ? $path . '#' . implode( '/', $names ) : $path;
}

const ABHL_RELOAD = array(
	'name'    => 'Reload',
	'message' => 'The app started again by itself, on this screen.',
);
const ABHL_PROBES = array(
	'webgpu-adapter'   => 'asking the GPU for an adapter (WebGPU)',
	'speech-available' => 'asking the recognizer whether it has the language on the device',
);

function abhl_probe_message( $probe ) {
	return 'The page ended while ' . ABHL_PROBES[ $probe ] . ': ' . $probe . ', never asked again on this device.';
}

function abhl_clean_version( $value ) {
	return is_string( $value ) && preg_match( '/^[\w.\-]{1,24}$/', $value ) ? $value : '';
}

/** A report from the app as it's kept, or null for one not worth keeping (error-clean.js cleanReport). */
function abhl_clean_report( $input ) {
	if ( ! is_array( $input ) || ( $input && array_keys( $input ) === range( 0, count( $input ) - 1 ) ) ) {
		return null;
	}
	$get  = function ( $k ) use ( $input ) {
		return array_key_exists( $k, $input ) ? $input[ $k ] : null;
	};
	$kind = in_array( $get( 'kind' ), array( 'error', 'rejection', 'reload', 'probe-crash' ), true ) ? $get( 'kind' ) : 'error';
	if ( 'reload' === $kind ) {
		return array(
			'kind'    => $kind,
			'name'    => ABHL_RELOAD['name'],
			'message' => ABHL_RELOAD['message'],
			'stack'   => '',
			'place'   => abhl_clean_place( $get( 'place' ) ),
			'version' => abhl_clean_version( $get( 'version' ) ),
		);
	}
	if ( 'probe-crash' === $kind ) {
		$probe = null;
		foreach ( array_keys( ABHL_PROBES ) as $name ) {
			if ( $get( 'message' ) === $name || $get( 'message' ) === abhl_probe_message( $name ) ) {
				$probe = $name;
				break;
			}
		}
		if ( ! $probe ) {
			return null;
		}
		return array(
			'kind'    => $kind,
			'name'    => 'ProbeCrash',
			'message' => abhl_probe_message( $probe ),
			'stack'   => '',
			'place'   => abhl_clean_place( $get( 'place' ) ),
			'version' => abhl_clean_version( $get( 'version' ) ),
		);
	}
	$name    = is_string( $get( 'name' ) ) && preg_match( '/^[A-Za-z][\w$]{0,39}$/', $get( 'name' ) ) ? $get( 'name' ) : 'Error';
	$message = abhl_clean_message( $get( 'message' ) );
	$stack   = abhl_clean_stack( $get( 'stack' ), 'abhl_app_own' );
	$file    = is_string( $get( 'file' ) ) ? $get( 'file' ) : '';
	if ( ! $stack && '' !== $file ) {
		$frame = abhl_read_frame( $file . ':' . abhl_js_int( $get( 'line' ) ) . ':' . abhl_js_int( $get( 'col' ) ) );
		if ( $frame && abhl_app_own( $frame['full'] ) ) {
			$stack = array( abhl_frame_text( $frame ) );
		} else {
			return null;
		}
	}
	if ( ! $stack && ( 'error' === $kind || ( is_string( $get( 'stack' ) ) && '' !== abhl_js_trim( $get( 'stack' ) ) ) ) ) {
		return null;
	}
	if ( '' === $message && ! $stack ) {
		return null;
	}
	return array(
		'kind'    => $kind,
		'name'    => $name,
		'message' => $message,
		'stack'   => implode( "\n", $stack ),
		'place'   => abhl_clean_place( $get( 'place' ) ),
		'version' => abhl_clean_version( $get( 'version' ) ),
	);
}

/** Number(value) || 0, for a frame's line and column. */
function abhl_js_int( $v ) {
	if ( is_int( $v ) ) {
		return (string) $v;
	}
	if ( is_float( $v ) && ! is_nan( $v ) && $v != 0 ) {
		return abhl_js_number( $v );
	}
	if ( is_string( $v ) && is_numeric( trim( $v ) ) && (float) trim( $v ) != 0 ) {
		return abhl_js_number( 0 + trim( $v ) );
	}
	if ( true === $v ) {
		return '1';
	}
	return '0';
}

/** The text two reports share when they're the same error: digits made alike, the first frame without its line. */
function abhl_group_key( $r ) {
	$stack = isset( $r['stack'] ) ? (string) $r['stack'] : '';
	$first = preg_replace( '/:\d+(?::\d+)?\)$/', ')', explode( "\n", $stack )[0] );
	return implode( '|', array( $r['source'], $r['kind'], $r['name'], preg_replace( '/\d+/', '0', (string) $r['message'] ), $first, '' !== $first ? '' : $r['place'] ) );
}

// ---------- bug reports (lx/bug-rules.js) ----------

const ABHL_BUG_LIMITS = array(
	'text'            => 2000,
	'textMin'         => 3,
	'screenshotBytes' => 2000000,
	'body'            => 2000000 + 2000 * 6 + 16 * 1024,
);

/** What a file's own first bytes say it is (PNG, JPEG or WebP), or null. */
function abhl_image_type( $bytes ) {
	if ( strlen( $bytes ) >= 8 && 0 === strncmp( $bytes, "\x89PNG\r\n\x1a\n", 8 ) ) {
		return 'image/png';
	}
	if ( strlen( $bytes ) >= 3 && 0 === strncmp( $bytes, "\xff\xd8\xff", 3 ) ) {
		return 'image/jpeg';
	}
	if ( strlen( $bytes ) >= 12 && 'RIFF' === substr( $bytes, 0, 4 ) && 'WEBP' === substr( $bytes, 8, 4 ) ) {
		return 'image/webp';
	}
	return null;
}

/** What's written, as it's kept: line breaks as \n, no control characters, trimmed; and its length in characters. */
function abhl_clean_text( $value ) {
	$text = is_string( $value ) ? $value : '';
	$text = preg_replace( '/\r\n?/', "\n", $text );
	$text = preg_replace( '/[\x{0000}-\x{0008}\x{000b}-\x{001f}\x{007f}\x{200b}-\x{200d}\x{2028}\x{2029}\x{feff}]/u', '', $text );
	$text = abhl_js_trim( (string) $text );
	return array(
		'text'   => $text,
		'length' => mb_strlen( $text, 'UTF-8' ),
	);
}

/** What comes along with a bug report, as it's kept; anything that isn't what it should be is left blank. */
function abhl_clean_context( $input ) {
	$value  = is_array( $input ) ? $input : array();
	$text   = function ( $k ) use ( $value ) {
		return isset( $value[ $k ] ) && is_string( $value[ $k ] ) ? $value[ $k ] : '';
	};
	$screen = abhl_clean_place( abhl_js_slice( $text( 'screen' ), 0, 200 ) );
	$lang   = '/^[a-z]{2,3}(?:-[A-Za-z]{2,4})?$/';
	return array(
		'screen'    => '?' === $screen ? '' : abhl_js_slice( $screen, 0, 120 ),
		'version'   => preg_match( '/^[\w.-]{1,32}$/', $text( 'version' ) ) ? $text( 'version' ) : '',
		'device'    => in_array( isset( $value['device'] ) ? $value['device'] : null, array( 'phone', 'tablet', 'computer' ), true ) ? $value['device'] : '',
		'installed' => isset( $value['installed'] ) && true === $value['installed'],
		'learning'  => preg_match( $lang, $text( 'learning' ) ) ? $text( 'learning' ) : '',
		'speaks'    => preg_match( $lang, $text( 'speaks' ) ) ? $text( 'speaks' ) : '',
	);
}
