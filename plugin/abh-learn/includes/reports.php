<?php
// Error reports and bug reports (Lexicommons' parked/server/src/errors.ts and bug-reports.ts).
//
// Error reports: what broke, counted by kind and hour, seen by nobody but the site's admins. Nothing kept says who: no account, no address,
// nothing typed, no page's address (each is cleaned again here: clean.php). Always answered 204, so a page never waits on it or sends it
// again; kept only when it's JSON from this site. Bounded so a flood can't fill the database: 500 kinds at most (past that, one overflow
// row a source), 60 written a minute.
//
// Bug reports: what someone wrote about something that went wrong, from Settings → Report a bug (or signed out, from the sign-in page), with
// what came along, shown to them before it went, and a screenshot if they chose one. An account's are in its export and go with it.
// Limits: a few a minute from one connection or account; 10 a day an account; 100 a day for everyone signed out together. Kept 90 days.

defined( 'ABSPATH' ) || exit;

const ABHL_ERRORS = array(
	'groupCap'  => 500,
	'perMinute' => 60,
);
const ABHL_BUGS   = array(
	'perAccountDay' => 10,
	'signedOutDay'  => 100,
	'keepDays'      => 90,
);

/** POST /api/errors: always 204. */
function abhl_r_error_report( ABHL_Request $r ) {
	$json = 'application/json' === strtolower( trim( explode( ';', (string) $r->header( 'Content-Type' ) )[0] ) );
	if ( $json && $r->header( 'Origin' ) === abhl_origin() && abhl_limit( 'errors:' . abhl_ip(), 120, MINUTE_IN_SECONDS ) ) {
		$text = $r->body( ABHL_ERROR_LIMITS['body'] );
		if ( null !== $text ) {
			$input  = json_decode( $text, true );
			$report = abhl_clean_report( $input );
			if ( $report ) {
				abhl_record_error( array_merge( array( 'source' => 'client' ), $report, array( 'browser' => abhl_coarse_browser( (string) $r->header( 'User-Agent' ) ) ) ) );
			}
		}
	}
	return new ABHL_Answer( null, 204 );
}

/** One of the server's own: a route and what was thrown, cleaned as a client's is. */
function abhl_record_server_error( Throwable $error, $place ) {
	$name = preg_match( '/^[A-Za-z][\w$]{0,39}$/', get_class( $error ) ) ? get_class( $error ) : 'Error';
	$stack = array();
	foreach ( $error->getTrace() as $frame ) {
		if ( isset( $frame['file'] ) && false !== strpos( $frame['file'], 'abh-learn' ) ) {
			$stack[] = ( isset( $frame['function'] ) ? $frame['function'] : '?' ) . ' (' . basename( $frame['file'] ) . ':' . ( isset( $frame['line'] ) ? $frame['line'] : 0 ) . ')';
		}
		if ( count( $stack ) >= ABHL_ERROR_LIMITS['frames'] ) {
			break;
		}
	}
	abhl_record_error(
		array(
			'source'  => 'server',
			'kind'    => 'exception',
			'name'    => $name,
			'message' => abhl_clean_message( $error->getMessage() ),
			'stack'   => implode( "\n", $stack ),
			'place'   => preg_match( '/^[\w\-\/:*. ]{1,100}$/', $place ) ? preg_replace( '/[0-9a-f]{16}/', ':id', $place ) : '?',
			'version' => ABHL_VERSION,
			'browser' => '',
		)
	);
}

/** Counts one error into its group and its hour. Never throws: a report that can't be kept is dropped. */
function abhl_record_error( $record, $now = null ) {
	global $wpdb;
	try {
		$now = $now ?? abhl_now_ms();
		if ( ! abhl_limit( 'errors-written', ABHL_ERRORS['perMinute'], MINUTE_IN_SECONDS ) ) {
			return false;
		}
		$groups      = abhl_table( 'error_groups' );
		$fingerprint = substr( hash( 'sha256', abhl_group_key( $record ) ), 0, 16 );
		$hour        = (int) ( floor( $now / 3600000 ) * 3600000 );
		$updated     = $wpdb->query( $wpdb->prepare( "UPDATE $groups SET count = count + 1, last_seen = %d, stack = %s, version = %s, browser = %s WHERE fingerprint = %s", $now, $record['stack'], $record['version'], $record['browser'], $fingerprint ) );
		if ( ! $updated ) {
			$count = (int) $wpdb->get_var( "SELECT COUNT(*) FROM $groups" ); // phpcs:ignore WordPress.DB.PreparedSQL -- the table's own name.
			if ( $count < ABHL_ERRORS['groupCap'] ) {
				$wpdb->insert(
					$groups,
					array(
						'fingerprint' => $fingerprint,
						'source'      => $record['source'],
						'kind'        => $record['kind'],
						'name'        => $record['name'],
						'message'     => $record['message'],
						'stack'       => $record['stack'],
						'place'       => $record['place'],
						'version'     => $record['version'],
						'browser'     => $record['browser'],
						'first_seen'  => $now,
						'last_seen'   => $now,
						'count'       => 1,
					)
				);
			} else {
				// Past the cap, a new kind is counted in its source's overflow row instead.
				$overflow = substr( 'overflow:' . $record['source'], 0, 16 );
				if ( ! $wpdb->query( $wpdb->prepare( "UPDATE $groups SET count = count + 1, last_seen = %d WHERE fingerprint = %s", $now, $overflow ) ) ) {
					$wpdb->insert(
						$groups,
						array(
							'fingerprint' => $overflow,
							'source'      => $record['source'],
							'kind'        => 'overflow',
							'name'        => '',
							'message'     => 'More kinds of error than are kept: these went uncounted by kind.',
							'stack'       => '',
							'place'       => '',
							'version'     => '',
							'browser'     => '',
							'first_seen'  => $now,
							'last_seen'   => $now,
							'count'       => 1,
						)
					);
				}
			}
		}
		$hours = abhl_table( 'error_hours' );
		if ( ! $wpdb->query( $wpdb->prepare( "UPDATE $hours SET count = count + 1 WHERE hour = %d AND source = %s", $hour, $record['source'] ) ) ) {
			$wpdb->insert(
				$hours,
				array(
					'hour'   => $hour,
					'source' => $record['source'],
					'count'  => 1,
				)
			);
		}
		return true;
	} catch ( Throwable $e ) {
		return false;
	}
}

/** POST /api/bug-reports: a form (text, context as JSON, an optional screenshot); { id }. */
function abhl_r_bug_report( ABHL_Request $r ) {
	global $wpdb;
	$user = abhl_user();
	$key  = $user ? 'bugs:user:' . $user->ID : 'bugs:ip:' . abhl_ip();
	if ( ! abhl_limit( $key, 5, MINUTE_IN_SECONDS ) ) {
		throw new ABHL_Refused( "That's a few reports in a minute. Wait a minute, then send it again.", 429, null, array(), array( 'Retry-After' => '60' ) );
	}
	if ( 0 !== strpos( strtolower( (string) $r->header( 'Content-Type' ) ), 'multipart/form-data' ) ) {
		throw new ABHL_Refused( 'Send the report as the app does: a form.' );
	}
	if ( isset( $_SERVER['CONTENT_LENGTH'] ) && (int) $_SERVER['CONTENT_LENGTH'] > ABHL_BUG_LIMITS['body'] ) {
		throw new ABHL_Refused( "That's too big. A screenshot can be up to " . ( ABHL_BUG_LIMITS['screenshotBytes'] / 1000000 ) . ' MB.' );
	}
	$form    = abhl_form();
	$context = json_decode( $form['context'] ?? '', true );
	return abhl_submit_bug_report( $form['text'] ?? '', is_array( $context ) ? $context : array(), $form['screenshot'], $user ? $user->ID : null, (string) $r->header( 'User-Agent' ) );
}

/** The form's fields and screenshot bytes (PHP has read the multipart body; a test sets $GLOBALS['abhl_test_form']). */
function abhl_form() {
	if ( isset( $GLOBALS['abhl_test_form'] ) ) {
		return $GLOBALS['abhl_test_form'];
	}
	$field = function ( $name ) {
		return isset( $_POST[ $name ] ) && is_string( $_POST[ $name ] ) ? wp_unslash( $_POST[ $name ] ) : ''; // phpcs:ignore WordPress.Security.NonceVerification -- guarded by the cross-site check.
	};
	$shot  = null;
	if ( isset( $_FILES['screenshot'] ) && UPLOAD_ERR_OK === $_FILES['screenshot']['error'] && $_FILES['screenshot']['size'] > 0 && is_uploaded_file( $_FILES['screenshot']['tmp_name'] ) ) {
		$shot = (string) file_get_contents( $_FILES['screenshot']['tmp_name'] );
	}
	return array(
		'text'       => $field( 'text' ),
		'context'    => $field( 'context' ),
		'screenshot' => $shot,
	);
}

/** Checks a report and keeps it: { id }. */
function abhl_submit_bug_report( $text_in, $context_in, $screenshot, $user_id, $user_agent, $now = null ) {
	global $wpdb;
	$now   = $now ?? abhl_now_ms();
	$clean = abhl_clean_text( $text_in );
	if ( $clean['length'] < ABHL_BUG_LIMITS['textMin'] ) {
		throw new ABHL_Refused( 'Write what happened first.' );
	}
	if ( $clean['length'] > ABHL_BUG_LIMITS['text'] ) {
		throw new ABHL_Refused( "That's " . number_format( $clean['length'] ) . ' characters. Keep it to ' . number_format( ABHL_BUG_LIMITS['text'] ) . '.' );
	}
	$context = abhl_clean_context( $context_in );
	$type    = null;
	if ( null !== $screenshot && '' !== $screenshot ) {
		if ( strlen( $screenshot ) > ABHL_BUG_LIMITS['screenshotBytes'] ) {
			throw new ABHL_Refused( 'The screenshot is too big. It can be up to ' . ( ABHL_BUG_LIMITS['screenshotBytes'] / 1000000 ) . ' MB.' );
		}
		$type = abhl_image_type( $screenshot );
		if ( ! $type ) {
			throw new ABHL_Refused( 'The screenshot can be a PNG, JPEG or WebP picture.' );
		}
	}
	$table = abhl_table( 'bug_reports' );
	$since = $now - ABHL_DAY_MS;
	$count = $user_id
		? (int) $wpdb->get_var( $wpdb->prepare( "SELECT COUNT(*) FROM $table WHERE user_id = %d AND created_at > %d", $user_id, $since ) )
		: (int) $wpdb->get_var( $wpdb->prepare( "SELECT COUNT(*) FROM $table WHERE user_id IS NULL AND created_at > %d", $since ) );
	if ( $count >= ( $user_id ? ABHL_BUGS['perAccountDay'] : ABHL_BUGS['signedOutDay'] ) ) {
		throw new ABHL_Refused(
			$user_id
				? "That's " . ABHL_BUGS['perAccountDay'] . ' reports today, the most an account can send in a day. Thank you for them. Try again tomorrow.'
				: "Many reports have come in today from people who aren't signed in. Try again tomorrow, or sign in and send it from Settings.",
			429,
			null,
			array(),
			array( 'Retry-After' => '3600' )
		);
	}
	$id = abhl_random_hex( 8 );
	$wpdb->insert(
		$table,
		array(
			'id'              => $id,
			'user_id'         => $user_id,
			'text'            => $clean['text'],
			'screen'          => $context['screen'],
			'version'         => $context['version'],
			'browser'         => abhl_coarse_browser( $user_agent ),
			'device'          => $context['device'],
			'installed'       => $context['installed'] ? 1 : 0,
			'learning'        => $context['learning'],
			'speaks'          => $context['speaks'],
			'screenshot_type' => $type,
			'screenshot'      => $type ? base64_encode( $screenshot ) : null,
			'created_at'      => $now,
		)
	);
	abhl_sweep_bug_reports( $now );
	return array( 'id' => $id );
}

/** Reports older than 90 days go, their screenshots with them. */
function abhl_sweep_bug_reports( $now ) {
	global $wpdb;
	$wpdb->query( $wpdb->prepare( 'DELETE FROM ' . abhl_table( 'bug_reports' ) . ' WHERE created_at < %d', $now - ABHL_BUGS['keepDays'] * ABHL_DAY_MS ) );
}

/** GET /api/me/bug-reports/<id>/screenshot: a report's screenshot, for the account that sent it. */
function abhl_r_own_screenshot( ABHL_Request $r ) {
	global $wpdb;
	$user = abhl_signed_in();
	$row  = $wpdb->get_row( $wpdb->prepare( 'SELECT screenshot_type, screenshot FROM ' . abhl_table( 'bug_reports' ) . ' WHERE id = %s AND user_id = %d', $r->params['id'], $user->ID ), ARRAY_A );
	if ( ! $row || ! $row['screenshot_type'] ) {
		throw new ABHL_Refused( 'There is no such screenshot.', 404 );
	}
	return new ABHL_Answer(
		base64_decode( $row['screenshot'] ),
		200,
		array(
			'Content-Type'            => $row['screenshot_type'],
			'Content-Disposition'     => 'attachment',
			'Content-Security-Policy' => "default-src 'none'",
		)
	);
}
