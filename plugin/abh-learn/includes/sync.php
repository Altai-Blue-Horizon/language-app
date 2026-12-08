<?php
// The account's own copy of the files the app syncs (public/js/sync.js), so a device signed in with nothing on it gets them back: progress,
// settings, the learner's own packs. This server is one more storage to sync with: it lists, reads and writes files by name, never reads
// inside one and merges nothing (the device does). Lexicommons' rules (parked/server/src/account-sync.ts), the same here:
//   - a name is lexicommons-<kind>[.<shard>].<account tag>.<device>.json, of a kind kept here; any other is refused
//   - a picture of your look (7 Dec 2026, Rafael: pictures travel too) is lexicommons-look-image.<account tag>.<sha-256>.<type>: its bytes,
//     up to 4 MB, taken only when they hash to its name, kept as they came (base64 in the table) and never opened; served back as a file
//     that can't run (a download when opened directly, no scripts)
//   - a write says the version it last saw (seen: none for a new file); if another device wrote since, it's refused (409 "clash"), and the
//     device lists again, merges and writes once more
//   - limits: 12 MB a file, 2,000 files and 400 MB an account
// Kept whole, as the app wrote it: the raw answers inside stay the truth (the rulebook's data rule).

defined( 'ABSPATH' ) || exit;

// The kinds kept (sync.js registerSync ids). highlights, reading-place and texts are the reader's (parked): kept for when it's back, as
// Lexicommons' list has them; nothing writes them meanwhile.
const ABHL_SYNC_KINDS  = array( 'progress', 'streak', 'path', 'word-bank', 'highlights', 'reading-place', 'sound', 'packs', 'texts', 'study-settings', 'look' );
// The blobs kept (sync.js ACCOUNT_BLOBS): your look's pictures, by their hash and type (lx/look-account.js; look-rules.js IMAGE_TYPES).
const ABHL_SYNC_IMAGE_TYPES = array(
	'png'  => 'image/png',
	'jpg'  => 'image/jpeg',
	'webp' => 'image/webp',
	'gif'  => 'image/gif',
	'avif' => 'image/avif',
	'svg'  => 'image/svg+xml',
);
const ABHL_SYNC_IMAGE_BYTES = 4000000;
const ABHL_SYNC_LIMITS = array(
	'fileBytes' => 12582912,
	'files'     => 2000,
	'bytes'     => 419430400,
	'name'      => 120,
);

/** A picture's file name, as { hash, type }, or null when the name isn't one. */
function abhl_sync_image( $name ) {
	if ( ! is_string( $name ) || ! preg_match( '/^lexicommons-look-image\.[0-9a-f]{8}\.([0-9a-f]{64})\.(png|jpg|webp|gif|avif|svg)$/', $name, $m ) ) {
		return null;
	}
	return array(
		'hash' => $m[1],
		'type' => ABHL_SYNC_IMAGE_TYPES[ $m[2] ],
	);
}

/** A file's kind when its name is one kept here (a picture's: look-image), else null. */
function abhl_sync_kind( $name ) {
	if ( ! is_string( $name ) || strlen( $name ) > ABHL_SYNC_LIMITS['name'] ) {
		return null;
	}
	if ( abhl_sync_image( $name ) ) {
		return 'look-image';
	}
	if ( ! preg_match( '/^lexicommons-([a-z][a-z0-9-]{1,40})(?:\.([a-z0-9][a-z0-9-]{0,63}))?\.([0-9a-f]{8})\.([0-9a-f]{8})\.json$/', $name, $m ) ) {
		return null;
	}
	return in_array( $m[1], ABHL_SYNC_KINDS, true ) ? $m[1] : null;
}

/** GET /api/account/sync: { files: [{ name, version, size }], limits }. */
function abhl_r_sync_list( ABHL_Request $r ) {
	global $wpdb;
	$user = abhl_signed_in();
	$rows = $wpdb->get_results( $wpdb->prepare( 'SELECT name, version, size FROM ' . abhl_table( 'sync' ) . ' WHERE user_id = %d ORDER BY name', $user->ID ), ARRAY_A );
	return array(
		'files'  => array_map(
			function ( $row ) {
				return array(
					'name'    => $row['name'],
					'version' => $row['version'],
					'size'    => (int) $row['size'],
				);
			},
			$rows
		),
		'limits' => ABHL_SYNC_LIMITS,
	);
}

/** GET /api/account/sync/file?name=: the file's text, or 404. */
function abhl_r_sync_read( ABHL_Request $r ) {
	global $wpdb;
	$user = abhl_signed_in();
	$name = $r->q( 'name' );
	$body = abhl_sync_kind( $name ) ? $wpdb->get_var( $wpdb->prepare( 'SELECT body FROM ' . abhl_table( 'sync' ) . ' WHERE user_id = %d AND name = %s', $user->ID, $name ) ) : null;
	if ( null === $body ) {
		throw new ABHL_Refused( 'Your account has no file by that name.', 404 );
	}
	$image = abhl_sync_image( $name );
	if ( $image ) {
		// Its bytes as they came, as a file that never runs: no scripts (an SVG's included), and a download when opened directly.
		return new ABHL_Answer(
			base64_decode( $body ),
			200,
			array(
				'Content-Type'            => $image['type'],
				'Content-Security-Policy' => "default-src 'none'; style-src 'unsafe-inline'; sandbox",
				'Content-Disposition'     => 'attachment',
			)
		);
	}
	return new ABHL_Answer( $body, 200, array( 'Content-Type' => 'application/json; charset=utf-8' ) );
}

/** PUT /api/account/sync/file?name=&seen=: writes the file over the version seen; { version }. */
function abhl_r_sync_write( ABHL_Request $r ) {
	$user = abhl_signed_in();
	$text = $r->body( ABHL_SYNC_LIMITS['fileBytes'] );
	if ( null === $text ) {
		throw new ABHL_Refused( 'That file is too big to keep with your account.', 413 );
	}
	$seen = $r->q( 'seen' );
	return abhl_write_sync( $user->ID, $r->q( 'name' ), $text, '' === $seen ? null : $seen );
}

/** Writes a file over the version the device last saw (null: none). Refused with nothing written; a clash when another write came first. */
function abhl_write_sync( $user_id, $name, $text, $seen, $now = null ) {
	global $wpdb;
	$now   = $now ?? abhl_now_ms();
	$table = abhl_table( 'sync' );
	if ( ! abhl_sync_kind( $name ) ) {
		throw new ABHL_Refused( "That isn't a file this account keeps." );
	}
	$size = strlen( $text );
	if ( ! $size ) {
		throw new ABHL_Refused( 'That file is empty.' );
	}
	if ( $size > ABHL_SYNC_LIMITS['fileBytes'] ) {
		throw new ABHL_Refused( 'That file is too big to keep with your account.', 413 );
	}
	// A picture: up to 4 MB, its bytes what its name says, kept as base64 (the table holds text); its size counts as its bytes.
	$image = abhl_sync_image( $name );
	if ( $image ) {
		if ( $size > ABHL_SYNC_IMAGE_BYTES ) {
			throw new ABHL_Refused( 'Each picture can be up to 4 MB.', 413 );
		}
		if ( hash( 'sha256', $text ) !== $image['hash'] ) {
			throw new ABHL_Refused( "That picture's bytes aren't what its name says." );
		}
		$text = base64_encode( $text );
	}
	$clash = new ABHL_Refused( 'Another device wrote that file first.', 409, 'clash' );
	$held  = $wpdb->get_results( $wpdb->prepare( "SELECT name, version, size FROM $table WHERE user_id = %d", $user_id ), ARRAY_A );
	$own   = null;
	$room  = 0;
	foreach ( $held as $row ) {
		if ( $row['name'] === $name ) {
			$own = $row;
		} else {
			$room += (int) $row['size'];
		}
	}
	if ( ( $own ? $own['version'] : null ) !== $seen ) {
		throw $clash;
	}
	if ( ! $own && count( $held ) >= ABHL_SYNC_LIMITS['files'] ) {
		throw new ABHL_Refused( 'Your account keeps as many files as it can. Nothing is lost on this device.', 429, null, array(), array( 'Retry-After' => '3600' ) );
	}
	if ( $room + $size > ABHL_SYNC_LIMITS['bytes'] ) {
		throw new ABHL_Refused( "Your account's copy is full. Nothing is lost on this device.", 429, null, array(), array( 'Retry-After' => '3600' ) );
	}
	$version = abhl_random_hex( 8 );
	// The row changes only if it's still the version seen, so two devices writing at once can't both win.
	$written = $own
		? $wpdb->query( $wpdb->prepare( "UPDATE $table SET version = %s, size = %d, body = %s, updated_at = %d WHERE user_id = %d AND name = %s AND version = %s", $version, $size, $text, $now, $user_id, $name, $own['version'] ) )
		: $wpdb->query( $wpdb->prepare( "INSERT INTO $table (user_id, name, version, size, body, updated_at) SELECT %d, %s, %s, %d, %s, %d WHERE NOT EXISTS (SELECT 1 FROM $table WHERE user_id = %d AND name = %s)", $user_id, $name, $version, $size, $text, $now, $user_id, $name ) );
	if ( ! $written ) {
		throw $clash;
	}
	return array( 'version' => $version );
}

/** For the export: every file with its size, when it was written, and its text. */
function abhl_export_sync( $user_id ) {
	global $wpdb;
	$rows = $wpdb->get_results( $wpdb->prepare( 'SELECT name, size, updated_at, body FROM ' . abhl_table( 'sync' ) . ' WHERE user_id = %d ORDER BY name', $user_id ), ARRAY_A );
	return array_map(
		function ( $row ) {
			return array(
				'name'      => $row['name'],
				'size'      => (int) $row['size'],
				'updatedAt' => (int) $row['updated_at'],
				'text'      => $row['body'],
			) + ( abhl_sync_image( $row['name'] ) ? array( 'encoding' => 'base64' ) : array() );
		},
		$rows
	);
}
