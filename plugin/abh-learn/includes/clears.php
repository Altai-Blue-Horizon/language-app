<?php
// Clears of study progress everywhere: the account's record of each, which every device applies (public/js/study/progress.js). When,
// never what: no answers are kept here. Lexicommons' rules (parked/server/src/progress-clears.ts), the same here:
//   - a clear is { id: 16 lowercase hex, before: a time in ms }, at most a day past the server's clock; the same id again gives the one
//     recorded; an account keeps up to 500
//   - it's made at the server's time, or at what it covers if that's later, so it never covers what came after it
//   - Undo within 7 days; the Undo is later than the clear, so every device sees it as the newer; past 7 days and an hour a clear is final

defined( 'ABSPATH' ) || exit;

const ABHL_CLEAR_LIMITS = array(
	'undoDays'   => 7,
	'settle'     => 3600000,
	'perAccount' => 500,
	'ahead'      => 86400000,
);
const ABHL_DAY_MS       = 86400000;

/** A clear as the app reads it. */
function abhl_clear_shape( $row, $now ) {
	$undone = (bool) (int) $row['undone'];
	return array(
		'id'     => $row['id'],
		'before' => (int) $row['before_at'],
		'at'     => (int) $row['at'],
		'undone' => $undone,
		'final'  => ! $undone && $now - (int) $row['at'] > ABHL_CLEAR_LIMITS['undoDays'] * ABHL_DAY_MS + ABHL_CLEAR_LIMITS['settle'],
	);
}

function abhl_get_clear( $user_id, $id ) {
	global $wpdb;
	return $wpdb->get_row( $wpdb->prepare( 'SELECT id, before_at, at, undone FROM ' . abhl_table( 'clears' ) . ' WHERE user_id = %d AND id = %s', $user_id, $id ), ARRAY_A );
}

/** The account's clears, oldest first. */
function abhl_list_clears( $user_id ) {
	global $wpdb;
	$now  = abhl_now_ms();
	$rows = $wpdb->get_results( $wpdb->prepare( 'SELECT id, before_at, at, undone FROM ' . abhl_table( 'clears' ) . ' WHERE user_id = %d ORDER BY at, id', $user_id ), ARRAY_A );
	return array_map(
		function ( $row ) use ( $now ) {
			return abhl_clear_shape( $row, $now );
		},
		$rows
	);
}

/** GET /api/progress/clears. */
function abhl_r_clears( ABHL_Request $r ) {
	return new ABHL_Answer( abhl_list_clears( abhl_signed_in()->ID ) );
}

/** POST /api/progress/clears { id, before }. */
function abhl_r_add_clear( ABHL_Request $r ) {
	global $wpdb;
	$user   = abhl_signed_in();
	$body   = $r->object( 1024 );
	$id     = isset( $body['id'] ) && is_string( $body['id'] ) ? $body['id'] : '';
	$before = isset( $body['before'] ) ? $body['before'] : null;
	if ( ! preg_match( '/^[0-9a-f]{16}$/', $id ) ) {
		throw new ABHL_Refused( 'id must be 16 lowercase hex characters.' );
	}
	$now = abhl_now_ms();
	if ( ! is_int( $before ) || $before <= 0 || $before > $now + ABHL_CLEAR_LIMITS['ahead'] ) {
		throw new ABHL_Refused( 'before must be a time (ms), no later than a day from now.' );
	}
	$already = abhl_get_clear( $user->ID, $id );
	if ( $already ) {
		return abhl_clear_shape( $already, $now );
	}
	$table = abhl_table( 'clears' );
	// The limit is part of the write, so clears sent at once can't all pass a count taken first.
	$wpdb->query(
		$wpdb->prepare(
			"INSERT INTO $table (user_id, id, before_at, at, undone) SELECT %d, %s, %d, %d, 0 WHERE (SELECT COUNT(*) FROM $table WHERE user_id = %d) < %d AND NOT EXISTS (SELECT 1 FROM $table WHERE user_id = %d AND id = %s)",
			$user->ID,
			$id,
			$before,
			max( $now, $before ),
			$user->ID,
			ABHL_CLEAR_LIMITS['perAccount'],
			$user->ID,
			$id
		)
	);
	$row = abhl_get_clear( $user->ID, $id );
	if ( ! $row ) {
		throw new ABHL_Refused( 'An account keeps up to ' . ABHL_CLEAR_LIMITS['perAccount'] . ' clears.' );
	}
	return abhl_clear_shape( $row, $now );
}

/** POST /api/progress/clears/<id>/undo. */
function abhl_r_undo_clear( ABHL_Request $r ) {
	global $wpdb;
	$user = abhl_signed_in();
	$id   = $r->params['id'];
	if ( ! preg_match( '/^[0-9a-f]{16}$/', $id ) ) {
		throw new ABHL_Refused( "That isn't a clear's id." );
	}
	$row = abhl_get_clear( $user->ID, $id );
	if ( ! $row ) {
		throw new ABHL_Refused( "There's no such clear." );
	}
	$now = abhl_now_ms();
	if ( (int) $row['undone'] ) {
		return abhl_clear_shape( $row, $now );
	}
	$too_late = 'A clear can be undone for ' . ABHL_CLEAR_LIMITS['undoDays'] . ' days; this one is older.';
	$window   = ABHL_CLEAR_LIMITS['undoDays'] * ABHL_DAY_MS;
	if ( $now - (int) $row['at'] > $window ) {
		throw new ABHL_Refused( $too_late );
	}
	$wpdb->query( $wpdb->prepare( 'UPDATE ' . abhl_table( 'clears' ) . ' SET undone = 1, at = %d WHERE user_id = %d AND id = %s AND undone = 0 AND at >= %d', max( $now, (int) $row['at'] + 1 ), $user->ID, $id, $now - $window ) );
	$after = abhl_get_clear( $user->ID, $id );
	if ( ! $after || ! (int) $after['undone'] ) {
		throw new ABHL_Refused( $too_late );
	}
	return abhl_clear_shape( $after, $now );
}
