<?php
// Accounts (plugin/abh-learn/includes/accounts.php and http.php): signing in with a nickname or an email and a password, what a wrong one
// says, the limit on tries, who may use the app, /api/me, a new name, the export, deleting the account and everything with it, signing
// out, and the guards every call has: signed in, and from this site.
require __DIR__ . '/lib.php';

test( 'a learner signs in with the nickname, or the email, and the password', function () {
	learner( 'ana' );
	list( $status, $body ) = call( 'POST', 'auth/password/login', array( 'login' => 'ana', 'password' => 'a long test password' ) );
	eq( $status, 200 );
	eq( $body['user']['name'], 'ana' );
	eq( get_current_user_id(), get_user_by( 'login', 'ana' )->ID, 'signed in afterwards' );
	as_learner( null );
	list( $status ) = call( 'POST', 'auth/password/login', array( 'login' => 'ana@example.org', 'password' => 'a long test password' ) );
	eq( $status, 200, 'by email' );
} );

test( 'a wrong password, an unknown name and a website-only account all get the same answer', function () {
	learner( 'ana' );
	wp_insert_user( array( 'user_login' => 'editor1', 'user_pass' => 'an editor password', 'user_email' => 'ed@example.org', 'role' => 'editor' ) );
	$answers = array();
	foreach ( array( array( 'ana', 'wrong' ), array( 'nobody', 'whatever' ), array( 'editor1', 'an editor password' ) ) as list( $login, $password ) ) {
		list( $status, $body ) = call( 'POST', 'auth/password/login', array( 'login' => $login, 'password' => $password ) );
		$answers[]             = $status . ' ' . $body['error'];
	}
	eq( count( array_unique( $answers ) ), 1, implode( ' / ', $answers ) );
	ok( 0 === strpos( $answers[0], '401 ' ), $answers[0] );
	eq( get_current_user_id(), 0, 'nobody signed in' );
	$editor = get_user_by( 'login', 'editor1' );
	wp_delete_user( $editor->ID );
} );

test( 'ten tries in 15 minutes from one connection, then 429 even with the right password', function () {
	learner( 'ana' );
	for ( $i = 0; $i < 10; $i++ ) {
		call( 'POST', 'auth/password/login', array( 'login' => 'ana', 'password' => 'wrong ' . $i ) );
	}
	list( $status, $body, $headers ) = call( 'POST', 'auth/password/login', array( 'login' => 'ana', 'password' => 'a long test password' ) );
	eq( $status, 429 );
	eq( $headers['Retry-After'], '900' );
	eq( get_current_user_id(), 0 );
} );

test( 'a call that needs an account answers 401 signed out, and /api/me says who you are signed in', function () {
	list( $status, $body ) = call( 'GET', 'me' );
	eq( $status, 401 );
	eq( $body['code'], 'signed_out' );
	$ana = learner( 'ana' );
	as_learner( $ana );
	list( $status, $me ) = call( 'GET', 'me' );
	eq( $status, 200 );
	eq( $me['user'], array( 'id' => (string) $ana->ID, 'name' => 'ana' ) );
	eq( $me['accountSync'], true );
	eq( array( $me['mayShare'], $me['aiConnected'], $me['stores'], $me['passkeys'] ), array( false, false, array(), array() ), 'nothing this server lacks' );
} );

test( 'a change from another site is refused 403 and does nothing; a read from anywhere is a read', function () {
	$ana = learner( 'ana' );
	as_learner( $ana );
	list( $status, $body ) = call( 'POST', 'me', array( 'name' => 'Mallory' ), array(), array( 'Origin' => 'https://evil.example' ) );
	eq( $status, 403 );
	eq( $body['code'], 'cross_site' );
	list( $status ) = call( 'POST', 'me', array( 'name' => 'Mallory' ), array(), array( 'Origin' => null, 'Sec-Fetch-Site' => 'cross-site' ) );
	eq( $status, 403, 'marked cross-site with no Origin' );
	eq( get_user_by( 'id', $ana->ID )->display_name, 'ana', 'the name as it was' );
	list( $status ) = call( 'GET', 'me', null, array(), array( 'Origin' => 'https://evil.example' ) );
	eq( $status, 200 );
} );

test( 'a new name: 1 to 40 characters, no control characters', function () {
	as_learner( learner( 'ana' ) );
	eq( call( 'POST', 'me', array( 'name' => '' ) )[0], 400 );
	eq( call( 'POST', 'me', array( 'name' => str_repeat( 'a', 41 ) ) )[0], 400 );
	eq( call( 'POST', 'me', array( 'name' => "a\nb" ) )[0], 400 );
	list( $status, $body ) = call( 'POST', 'me', array( 'name' => '  Ana María  ' ) );
	eq( $status, 200 );
	eq( $body['user']['name'], 'Ana María' );
	as_learner( get_user_by( 'login', 'ana' ) );
	eq( call( 'GET', 'me' )[1]['user']['name'], 'Ana María', 'the next request' );
} );

test( 'deleting the account needs its words, takes its files, clears and reports with it, and signs out', function () {
	$ana = learner( 'ana' );
	as_learner( $ana );
	abhl_write_sync( $ana->ID, 'lexicommons-progress.0123abcd.89abcdef.json', '{"rows":[]}', null );
	call( 'POST', 'progress/clears', array( 'id' => '0123456789abcdef', 'before' => abhl_now_ms() ) );
	eq( call( 'DELETE', 'me', array( 'confirm' => 'yes' ) )[0], 400 );
	ok( get_user_by( 'id', $ana->ID ), 'still there after the wrong words' );
	list( $status, $body ) = call( 'DELETE', 'me', array( 'confirm' => 'delete my account' ) );
	eq( $status, 200 );
	eq( array( $body['files'], $body['clears'] ), array( 1, 1 ) );
	ok( ! get_user_by( 'id', $ana->ID ), 'the user is gone' );
	eq( get_current_user_id(), 0, 'signed out' );
	global $wpdb;
	eq( (int) $wpdb->get_var( 'SELECT COUNT(*) FROM ' . abhl_table( 'sync' ) ), 0 );
} );

test( "a site admin's account isn't deleted from the app", function () {
	$admin = get_user_by( 'login', 'admin' );
	as_learner( $admin );
	eq( call( 'DELETE', 'me', array( 'confirm' => 'delete my account' ) )[0], 403 );
	ok( get_user_by( 'id', $admin->ID ) );
} );

test( 'the export holds the account, its files with their text, its clears and its reports', function () {
	$ana = learner( 'ana' );
	as_learner( $ana );
	abhl_write_sync( $ana->ID, 'lexicommons-streak.0123abcd.89abcdef.json', '{"days":3}', null );
	list( $status, $export ) = call( 'GET', 'me/export' );
	eq( $status, 200 );
	eq( $export['account']['nickname'], 'ana' );
	eq( $export['sync'][0]['text'], '{"days":3}' );
	eq( $export['clears'], array() );
} );

test( 'signing out ends the session', function () {
	as_learner( learner( 'ana' ) );
	eq( call( 'POST', 'auth/logout' )[0], 200 );
	eq( get_current_user_id(), 0 );
	eq( call( 'GET', 'me' )[0], 401 );
} );

test( 'an address the server has no answer for is 404, a known one asked the wrong way 405', function () {
	eq( call( 'GET', 'nothing/here' )[0], 404 );
	eq( call( 'PUT', 'me' )[0], 405 );
} );

done();
