<?php
// The app at an address of its own (app-test.altai-blue-horizon.org), its /api/ calls handed to the test site's WordPress by
// scripts/deploy/api.php, which sets ABH_LEARN_APP_ORIGIN first: changes from the app's pages are accepted, changes marked as coming
// from anywhere else (the website's own address included) are refused, and signing in works from there.
define( 'ABH_LEARN_APP_ORIGIN', 'https://app-test.example.org' );
require __DIR__ . '/lib.php';

test( 'the app answers as the app’s address, not the site’s', function () {
	eq( abhl_origin(), 'https://app-test.example.org' );
} );

test( 'a change from the app’s pages is accepted; from the website’s address or elsewhere, refused', function () {
	learner( 'ana' );
	list( $status ) = call( 'POST', 'auth/password/login', array( 'login' => 'ana', 'password' => 'a long test password' ), array(), array( 'Origin' => 'https://app-test.example.org' ) );
	eq( $status, 200, 'sign-in from the app' );
	$home = wp_parse_url( home_url() );
	$site = $home['scheme'] . '://' . $home['host'] . ( isset( $home['port'] ) ? ':' . $home['port'] : '' );
	list( $status, $body ) = call( 'POST', 'me', array( 'name' => 'Mallory' ), array(), array( 'Origin' => $site ) );
	eq( $status, 403, 'from the website’s own address' );
	eq( $body['code'], 'cross_site' );
	eq( call( 'POST', 'me', array( 'name' => 'Mallory' ), array(), array( 'Origin' => 'https://evil.example' ) )[0], 403, 'from elsewhere' );
} );

done();
