<?php
// Error and bug reports (plugin/abh-learn/includes/reports.php): an error report is always 204, kept only when it's JSON from this site,
// cleaned and counted by kind (the same error twice is one group, counted twice), never saying who; past 500 kinds, an overflow row. A bug
// report: what's written and what came along, cleaned; refused in words when it says nothing, is too long, or its screenshot isn't a
// picture; an account's day limit; signed out names no one; in the account's export, its screenshot only its own.
require __DIR__ . '/lib.php';

const REPORT = array(
	'kind'    => 'error',
	'name'    => 'TypeError',
	'message' => 'ana@example.org typed "my secret" at 1234567',
	'stack'   => "TypeError: x\n    at drawCards (https://app.example.org/js/know/today.js:120:15)",
	'place'   => '/app/#study/session/123?q=secret',
	'version' => '0.4.0',
);

function groups() {
	global $wpdb;
	return $wpdb->get_results( 'SELECT * FROM ' . abhl_table( 'error_groups' ), ARRAY_A );
}

test( 'an error report from this site is kept cleaned, says nobody, and the same one again is counted in its group', function () {
	as_learner( learner( 'ana' ) );
	$ua = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Mobile/15E148 Safari/604.1';
	list( $status, $body ) = call( 'POST', 'errors', REPORT, array(), array( 'User-Agent' => $ua ) );
	eq( $status, 204 );
	eq( $body, null );
	call( 'POST', 'errors', REPORT, array(), array( 'User-Agent' => $ua ) );
	$g = groups();
	eq( count( $g ), 1 );
	eq( (int) $g[0]['count'], 2 );
	eq( $g[0]['message'], '[email] typed "…" at #' );
	eq( $g[0]['place'], '/app/#study/session' );
	eq( $g[0]['browser'], 'Safari 18 · iOS' );
	$all = wp_json_encode( $g );
	ok( false === strpos( $all, 'secret' ) && false === strpos( $all, 'ana' ) && false === strpos( $all, (string) get_current_user_id() . '"' ), 'nothing of who: ' . $all );
} );

test( 'not kept, still 204: from another site, not JSON, too big, or not ours', function () {
	eq( call( 'POST', 'errors', REPORT, array(), array( 'Origin' => 'https://evil.example' ) )[0], 204 );
	eq( call( 'POST', 'errors', REPORT, array(), array( 'Origin' => null ) )[0], 204 );
	eq( call( 'POST', 'errors', REPORT, array(), array( 'Content-Type' => 'text/plain' ) )[0], 204 );
	eq( call( 'POST', 'errors', array_merge( REPORT, array( 'message' => str_repeat( 'x', 9000 ) ) ) )[0], 204 );
	eq( call( 'POST', 'errors', array( 'kind' => 'error', 'message' => 'Script error.' ) )[0], 204 );
	eq( groups(), array() );
} );

test( 'past 500 kinds, a new kind is counted in its overflow row', function () {
	global $wpdb;
	for ( $i = 0; $i < 500; $i++ ) {
		$wpdb->insert( abhl_table( 'error_groups' ), array( 'fingerprint' => sprintf( '%016x', $i ), 'source' => 'client', 'kind' => 'error', 'name' => 'E', 'message' => "m$i", 'stack' => '', 'place' => '', 'version' => '', 'browser' => '', 'first_seen' => 1, 'last_seen' => 1, 'count' => 1 ) );
	}
	call( 'POST', 'errors', REPORT );
	call( 'POST', 'errors', array_merge( REPORT, array( 'name' => 'RangeError' ) ) );
	$overflow = $wpdb->get_row( "SELECT * FROM " . abhl_table( 'error_groups' ) . " WHERE kind = 'overflow'", ARRAY_A );
	eq( (int) $overflow['count'], 2 );
	eq( count( groups() ), 501 );
} );

test( 'a bug report from an account: kept cleaned, with its context, in its export', function () {
	$ana                   = learner( 'ana' );
	as_learner( $ana );
	$GLOBALS['abhl_test_form'] = array(
		'text'       => "  The button\r\ndidn't work \x07 ",
		'context'    => wp_json_encode( array( 'screen' => '/app/#settings/report/xyz', 'version' => '0.4.0', 'device' => 'phone', 'installed' => true, 'learning' => 'it', 'speaks' => 'en' ) ),
		'screenshot' => "\x89PNG\r\n\x1a\n" . str_repeat( 'x', 100 ),
	);
	list( $status, $body ) = call( 'POST', 'bug-reports', null, array(), array( 'Content-Type' => 'multipart/form-data; boundary=x' ) );
	eq( $status, 200 );
	ok( preg_match( '/^[0-9a-f]{16}$/', $body['id'] ) );
	$export = call( 'GET', 'me/export' )[1]['bugReports'][0];
	eq( $export['text'], "The button\ndidn't work" );
	eq( array( $export['screen'], $export['device'], $export['installed'], $export['learning'] ), array( '/app/#settings/report', 'phone', true, 'it' ) );
	eq( $export['screenshot'], '/api/me/bug-reports/' . $body['id'] . '/screenshot' );
	list( $status, $shot, $headers ) = call( 'GET', 'me/bug-reports/' . $body['id'] . '/screenshot' );
	eq( $status, 200 );
	eq( $headers['Content-Type'], 'image/png' );
	as_learner( learner( 'ben' ) );
	eq( call( 'GET', 'me/bug-reports/' . $body['id'] . '/screenshot' )[0], 404, "not ben's" );
} );

test( 'a bug report is refused in words: nothing written, too long, not a form, a screenshot that is not a picture', function () {
	as_learner( learner( 'ana' ) );
	$form = array( 'Content-Type' => 'multipart/form-data; boundary=x' );
	foreach ( array( array( 'hi', null ), array( str_repeat( 'x', 2001 ), null ), array( 'It broke', '<?php evil' ) ) as list( $text, $shot ) ) {
		$GLOBALS['abhl_test_form'] = array( 'text' => $text, 'context' => '', 'screenshot' => $shot );
		list( $status, $body )     = call( 'POST', 'bug-reports', null, array(), $form );
		eq( $status, 400, $text );
		ok( is_string( $body['error'] ) && '' !== $body['error'] );
	}
	$GLOBALS['abhl_test_form'] = array( 'text' => 'It broke', 'context' => '', 'screenshot' => null );
	eq( call( 'POST', 'bug-reports', array( 'text' => 'It broke' ) )[0], 400, 'JSON, not a form' );
	global $wpdb;
	eq( (int) $wpdb->get_var( 'SELECT COUNT(*) FROM ' . abhl_table( 'bug_reports' ) ), 0 );
} );

test( 'an account sends 10 a day; signed out, a report names no one', function () {
	global $wpdb;
	$ana = learner( 'ana' );
	as_learner( $ana );
	for ( $i = 0; $i < 10; $i++ ) {
		abhl_submit_bug_report( "report $i", array(), null, $ana->ID, '' );
	}
	$refused = null;
	try {
		abhl_submit_bug_report( 'one more', array(), null, $ana->ID, '' );
	} catch ( ABHL_Refused $e ) {
		$refused = $e->status;
	}
	eq( $refused, 429 );
	as_learner( null );
	$GLOBALS['abhl_test_form'] = array( 'text' => 'Signed out and stuck', 'context' => '', 'screenshot' => null );
	list( $status, $body )     = call( 'POST', 'bug-reports', null, array(), array( 'Content-Type' => 'multipart/form-data; boundary=x' ) );
	eq( $status, 200 );
	eq( $wpdb->get_var( $wpdb->prepare( 'SELECT user_id FROM ' . abhl_table( 'bug_reports' ) . ' WHERE id = %s', $body['id'] ) ), null );
} );

test( 'reports older than 90 days go', function () {
	$ana = learner( 'ana' );
	abhl_submit_bug_report( 'an old one', array(), null, $ana->ID, '', 1000 );
	abhl_submit_bug_report( 'a new one', array(), null, $ana->ID, '', 1000 + 91 * ABHL_DAY_MS );
	global $wpdb;
	eq( $wpdb->get_col( 'SELECT text FROM ' . abhl_table( 'bug_reports' ) ), array( 'a new one' ) );
} );

done();
