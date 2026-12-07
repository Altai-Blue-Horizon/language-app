<?php
// Clearing progress everywhere (plugin/abh-learn/includes/clears.php), as Lexicommons' progress-clears.ts: the shape the app reads, the
// same id again, a time too far ahead, the 500 an account keeps, Undo within 7 days and not after, an Undo always later than its clear,
// and when a clear becomes final.
require __DIR__ . '/lib.php';

const ID   = '0123456789abcdef';
const DAY  = 86400000;
const NOW  = 1765000000000;

test( 'a clear is recorded at the server time and listed; the same id again gives the one recorded', function () {
	as_learner( learner( 'ana' ) );
	$GLOBALS['abhl_test_now'] = NOW;
	list( $status, $clear )   = call( 'POST', 'progress/clears', array( 'id' => ID, 'before' => NOW - 1000 ) );
	eq( $status, 200 );
	eq( $clear, array( 'id' => ID, 'before' => NOW - 1000, 'at' => NOW, 'undone' => false, 'final' => false ) );
	$GLOBALS['abhl_test_now'] = NOW + 5000;
	eq( call( 'POST', 'progress/clears', array( 'id' => ID, 'before' => NOW + 4000 ) )[1]['at'], NOW, 'the first one' );
	eq( call( 'GET', 'progress/clears' )[1], array( $clear ) );
} );

test( 'one covering a moment ahead is made at that moment, so it never covers what came after it', function () {
	as_learner( learner( 'ana' ) );
	$GLOBALS['abhl_test_now'] = NOW;
	eq( call( 'POST', 'progress/clears', array( 'id' => ID, 'before' => NOW + 60000 ) )[1]['at'], NOW + 60000 );
} );

test( 'refused: an id that is not 16 lowercase hex, a time that is not one, or more than a day ahead', function () {
	as_learner( learner( 'ana' ) );
	$GLOBALS['abhl_test_now'] = NOW;
	foreach ( array( array( 'ABCDEF0123456789', NOW ), array( '0123', NOW ), array( ID, 'soon' ), array( ID, 1.5 ), array( ID, 0 ), array( ID, NOW + DAY + 1 ) ) as list( $id, $before ) ) {
		eq( call( 'POST', 'progress/clears', array( 'id' => $id, 'before' => $before ) )[0], 400, wp_json_encode( array( $id, $before ) ) );
	}
	eq( call( 'GET', 'progress/clears' )[1], array() );
} );

test( 'an account keeps up to 500 clears', function () {
	global $wpdb;
	$ana = learner( 'ana' );
	as_learner( $ana );
	for ( $i = 0; $i < 500; $i++ ) {
		$wpdb->insert( abhl_table( 'clears' ), array( 'user_id' => $ana->ID, 'id' => sprintf( '%016x', $i ), 'before_at' => 1, 'at' => 1, 'undone' => 0 ) );
	}
	list( $status, $body ) = call( 'POST', 'progress/clears', array( 'id' => 'ffffffffffffffff', 'before' => abhl_now_ms() ) );
	eq( $status, 400 );
	ok( false !== strpos( $body['error'], '500' ), $body['error'] );
} );

test( 'Undo within 7 days: undone, and later than the clear; again changes nothing', function () {
	as_learner( learner( 'ana' ) );
	$GLOBALS['abhl_test_now'] = NOW;
	call( 'POST', 'progress/clears', array( 'id' => ID, 'before' => NOW + 30000 ) );
	// The clear is at NOW + 30 s (it covers that far ahead); Undo comes sooner by the clock, and still lands after it.
	$GLOBALS['abhl_test_now'] = NOW + 1000;
	list( $status, $undone )  = call( 'POST', 'progress/clears/' . ID . '/undo' );
	eq( $status, 200 );
	eq( $undone['undone'], true );
	eq( $undone['at'], NOW + 30001 );
	$GLOBALS['abhl_test_now'] = NOW + 2 * DAY;
	eq( call( 'POST', 'progress/clears/' . ID . '/undo' )[1]['at'], NOW + 30001, 'once' );
} );

test( 'Undo after 7 days is refused; past 7 days and an hour a clear is final', function () {
	as_learner( learner( 'ana' ) );
	$GLOBALS['abhl_test_now'] = NOW;
	call( 'POST', 'progress/clears', array( 'id' => ID, 'before' => NOW ) );
	$GLOBALS['abhl_test_now'] = NOW + 7 * DAY + 1;
	eq( call( 'POST', 'progress/clears/' . ID . '/undo' )[0], 400 );
	eq( call( 'GET', 'progress/clears' )[1][0]['final'], false, 'not final yet' );
	$GLOBALS['abhl_test_now'] = NOW + 7 * DAY + 3600001;
	eq( call( 'GET', 'progress/clears' )[1][0]['final'], true );
} );

test( "Undo of a clear that isn't there, or isn't an id: 400; another account's clears stay its own", function () {
	$ana = learner( 'ana' );
	as_learner( $ana );
	eq( call( 'POST', 'progress/clears/' . ID . '/undo' )[0], 400 );
	eq( call( 'POST', 'progress/clears/nothex/undo' )[0], 400 );
	call( 'POST', 'progress/clears', array( 'id' => ID, 'before' => abhl_now_ms() ) );
	as_learner( learner( 'ben' ) );
	eq( call( 'GET', 'progress/clears' )[1], array() );
	eq( call( 'POST', 'progress/clears/' . ID . '/undo' )[0], 400, "ben can't undo ana's" );
} );

done();
