<?php
// The account's copy of the files the app syncs (plugin/abh-learn/includes/sync.php), as Lexicommons' account-sync.ts kept them: names
// of the kinds kept and no other, the text kept byte for byte, a write over another device's refused as a clash (two devices writing
// at once: one wins, the other merges and writes again), the limits, and each account seeing only its own files.
require __DIR__ . '/lib.php';

const NAME  = 'lexicommons-progress.2026-12.0123abcd.89abcdef.json';
const OTHER = 'lexicommons-progress.2026-12.0123abcd.fedcba98.json';

test( 'a file written is listed with its version and size, and read back byte for byte', function () {
	as_learner( learner( 'ana' ) );
	$text                  = '{"rows":[{"item":"w:casa","grade":3,"at":1765000000000,"note":"ü € 漢"}]}';
	list( $status, $body ) = call( 'PUT', 'account/sync/file', $text, array( 'name' => NAME ) );
	eq( $status, 200 );
	ok( preg_match( '/^[0-9a-f]{16}$/', $body['version'] ), 'a version' );
	list( , $list ) = call( 'GET', 'account/sync' );
	eq( $list['files'], array( array( 'name' => NAME, 'version' => $body['version'], 'size' => strlen( $text ) ) ) );
	eq( $list['limits']['files'], 2000 );
	list( $status, $read, $headers ) = call( 'GET', 'account/sync/file', null, array( 'name' => NAME ) );
	eq( $status, 200 );
	eq( wp_json_encode( $read, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES ), $text, 'the same text' );
	ok( 0 === strpos( $headers['Content-Type'], 'application/json' ) );
} );

test( 'only names of the kinds kept: anything else is refused and never kept', function () {
	as_learner( learner( 'ana' ) );
	foreach ( array( 'lexicommons-secrets.0123abcd.89abcdef.json', 'progress.json', '../lexicommons-progress.0123abcd.89abcdef.json', 'lexicommons-progress.0123ABCD.89abcdef.json', str_repeat( 'x', 200 ) ) as $bad ) {
		eq( call( 'PUT', 'account/sync/file', '{}', array( 'name' => $bad ) )[0], 400, $bad );
	}
	eq( call( 'GET', 'account/sync' )[1]['files'], array() );
	eq( call( 'GET', 'account/sync/file', null, array( 'name' => 'lexicommons-secrets.0123abcd.89abcdef.json' ) )[0], 404 );
} );

test( "a write over a version another device wrote since is a clash (409), and changes nothing", function () {
	as_learner( learner( 'ana' ) );
	$first = call( 'PUT', 'account/sync/file', '{"v":1}', array( 'name' => NAME ) )[1]['version'];
	// Another device saw the first version too and wrote first.
	$second = call( 'PUT', 'account/sync/file', '{"v":2}', array( 'name' => NAME, 'seen' => $first ) )[1]['version'];
	list( $status, $body ) = call( 'PUT', 'account/sync/file', '{"v":"late"}', array( 'name' => NAME, 'seen' => $first ) );
	eq( $status, 409 );
	eq( $body['code'], 'clash' );
	eq( call( 'GET', 'account/sync/file', null, array( 'name' => NAME ) )[1], array( 'v' => 2 ) );
	// A device that thinks the file is new, when it isn't, clashes too.
	eq( call( 'PUT', 'account/sync/file', '{"v":"new?"}', array( 'name' => NAME ) )[0], 409 );
	// Having merged, it writes over the version it now sees.
	eq( call( 'PUT', 'account/sync/file', '{"v":3}', array( 'name' => NAME, 'seen' => $second ) )[0], 200 );
} );

test( 'two devices writing the same file at once: exactly one wins', function () {
	global $wpdb;
	$ana   = learner( 'ana' );
	$v     = abhl_write_sync( $ana->ID, NAME, '{"v":1}', null )['version'];
	$table = abhl_table( 'sync' );
	// Both have checked the version (v) when the other device's write lands, just before this one's UPDATE: its UPDATE must then change nothing.
	$race = function ( $query ) use ( $wpdb, $table, $ana ) {
		static $once = false;
		if ( ! $once && 0 === strpos( $query, "UPDATE $table SET version" ) ) {
			$once = true;
			$wpdb->query( $wpdb->prepare( "UPDATE $table SET version = %s, body = %s WHERE user_id = %d", 'cccccccccccccccc', '{"v":"other device"}', $ana->ID ) );
		}
		return $query;
	};
	add_filter( 'query', $race );
	$refused = null;
	try {
		abhl_write_sync( $ana->ID, NAME, '{"v":"this device"}', $v );
	} catch ( ABHL_Refused $e ) {
		$refused = $e->status;
	}
	remove_filter( 'query', $race );
	eq( $refused, 409 );
	eq( $wpdb->get_var( $wpdb->prepare( "SELECT body FROM $table WHERE name = %s", NAME ) ), '{"v":"other device"}', "the other device's write stands" );
} );

test( 'limits: an empty file, a file over 12 MB, an account past 2,000 files; nothing written', function () {
	$ana = learner( 'ana' );
	as_learner( $ana );
	eq( call( 'PUT', 'account/sync/file', '', array( 'name' => NAME ) )[0], 400 );
	eq( call( 'PUT', 'account/sync/file', str_repeat( 'x', 12582913 ), array( 'name' => NAME ) )[0], 413 );
	global $wpdb;
	for ( $i = 0; $i < 2000; $i++ ) {
		$wpdb->insert( abhl_table( 'sync' ), array( 'user_id' => $ana->ID, 'name' => sprintf( 'lexicommons-packs.p%d.0123abcd.89abcdef.json', $i ), 'version' => 'bbbbbbbbbbbbbbbb', 'size' => 2, 'body' => '{}', 'updated_at' => 1 ) );
	}
	list( $status, , $headers ) = call( 'PUT', 'account/sync/file', '{}', array( 'name' => OTHER ) );
	eq( $status, 429 );
	eq( $headers['Retry-After'], '3600' );
	eq( (int) $wpdb->get_var( 'SELECT COUNT(*) FROM ' . abhl_table( 'sync' ) ), 2000 );
} );

test( "an account reads and lists only its own files", function () {
	$ana = learner( 'ana' );
	$ben = learner( 'ben' );
	abhl_write_sync( $ana->ID, NAME, '{"ana":true}', null );
	as_learner( $ben );
	eq( call( 'GET', 'account/sync' )[1]['files'], array() );
	eq( call( 'GET', 'account/sync/file', null, array( 'name' => NAME ) )[0], 404 );
	eq( call( 'PUT', 'account/sync/file', '{"ben":true}', array( 'name' => NAME ) )[0], 200, "ben's own file of the same name" );
	as_learner( $ana );
	eq( call( 'GET', 'account/sync/file', null, array( 'name' => NAME ) )[1], array( 'ana' => true ) );
} );

// Your look (7 Dec 2026): its records as any kind's file, and its pictures as files of their own, by hash and type.
test( "the look's file is kept like any kind's", function () {
	as_learner( learner( 'ana' ) );
	eq( call( 'PUT', 'account/sync/file', '{"records":{}}', array( 'name' => 'lexicommons-look.0123abcd.89abcdef.json' ) )[0], 200 );
} );

test( 'a picture: kept byte for byte when its bytes hash to its name, listed with its own size, served as a file that never runs', function () {
	as_learner( learner( 'ana' ) );
	$bytes = "\x89PNG\r\n\x1a\n" . random_bytes( 3000 ) . "\x00\xff";
	$name  = 'lexicommons-look-image.0123abcd.' . hash( 'sha256', $bytes ) . '.png';
	list( $status, $body ) = call( 'PUT', 'account/sync/file', $bytes, array( 'name' => $name ), array( 'Content-Type' => 'image/png' ) );
	eq( $status, 200, wp_json_encode( $body ) );
	$listed = call( 'GET', 'account/sync' )[1]['files'];
	eq( $listed[0]['size'], strlen( $bytes ), 'its size is its bytes' );
	list( $status, $read, $headers ) = call( 'GET', 'account/sync/file', null, array( 'name' => $name ) );
	eq( $status, 200 );
	ok( $read === $bytes, 'the same bytes' );
	eq( $headers['Content-Type'], 'image/png' );
	ok( false !== strpos( $headers['Content-Security-Policy'], 'sandbox' ) && 'attachment' === $headers['Content-Disposition'], 'never runs, a download when opened' );
	// An SVG the same way: its scripts can never run from here.
	$svg     = '<svg xmlns="http://www.w3.org/2000/svg"><script>alert(1)</script></svg>';
	$svgname = 'lexicommons-look-image.0123abcd.' . hash( 'sha256', $svg ) . '.svg';
	eq( call( 'PUT', 'account/sync/file', $svg, array( 'name' => $svgname ), array( 'Content-Type' => 'image/svg+xml' ) )[0], 200 );
	$headers = call( 'GET', 'account/sync/file', null, array( 'name' => $svgname ) )[2];
	ok( false !== strpos( $headers['Content-Security-Policy'], "default-src 'none'" ) && false !== strpos( $headers['Content-Security-Policy'], 'sandbox' ), 'an SVG is sandboxed' );
} );

test( "a picture whose bytes aren't its name, one past 4 MB, or one of another type: refused, nothing kept", function () {
	as_learner( learner( 'ana' ) );
	$bytes = random_bytes( 500 );
	$wrong = 'lexicommons-look-image.0123abcd.' . hash( 'sha256', 'something else' ) . '.png';
	eq( call( 'PUT', 'account/sync/file', $bytes, array( 'name' => $wrong ), array( 'Content-Type' => 'image/png' ) )[0], 400, 'bytes not its name' );
	$big     = str_repeat( 'x', 4000001 );
	$bigname = 'lexicommons-look-image.0123abcd.' . hash( 'sha256', $big ) . '.png';
	eq( call( 'PUT', 'account/sync/file', $big, array( 'name' => $bigname ), array( 'Content-Type' => 'image/png' ) )[0], 413, 'past 4 MB' );
	foreach ( array( '.exe', '.html', '.PNG', '' ) as $ext ) {
		eq( call( 'PUT', 'account/sync/file', $bytes, array( 'name' => 'lexicommons-look-image.0123abcd.' . hash( 'sha256', $bytes ) . $ext ) )[0], 400, "type $ext" );
	}
	eq( call( 'GET', 'account/sync' )[1]['files'], array() );
} );

test( "the kinds kept here are the app's own list (public/js/sync.js ACCOUNT_KINDS, ACCOUNT_BLOBS): a kind the app syncs is never refused", function () {
	$js = file_get_contents( dirname( __DIR__, 2 ) . '/public/js/sync.js' );
	ok( preg_match( '/export const ACCOUNT_KINDS = \[([^\]]*)\]/', $js, $kinds ) && preg_match( '/export const ACCOUNT_BLOBS = \[([^\]]*)\]/', $js, $blobs ), 'the lists are in sync.js' );
	$list = function ( $text ) {
		preg_match_all( '/"([a-z0-9-]+)"/', $text, $m );
		return $m[1];
	};
	eq( ABHL_SYNC_KINDS, $list( $kinds[1] ), 'the same kinds, in the same order' );
	eq( array( 'look-image' ), $list( $blobs[1] ), 'the blobs kept: the look\'s pictures' );
} );

test( 'signed out: every call 401', function () {
	eq( call( 'GET', 'account/sync' )[0], 401 );
	eq( call( 'GET', 'account/sync/file', null, array( 'name' => NAME ) )[0], 401 );
	eq( call( 'PUT', 'account/sync/file', '{}', array( 'name' => NAME ) )[0], 401 );
} );

done();
