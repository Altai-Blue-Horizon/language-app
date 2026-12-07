<?php
// Accounts: WordPress's own users and passwords (hashed by WordPress; this file never keeps or logs one) and WordPress's login cookie.
// A learner has the abh_learner role and no rights on the website; a site admin may use the app too. Sign-up, password change and reset,
// and an email on the account come in phase 1 (docs/backend-api.md).

defined( 'ABSPATH' ) || exit;

const ABHL_BODY_SMALL = 4096;

/** The account as the app knows it (Lexicommons' SessionUser): { id, name }. */
function abhl_public_user( WP_User $user ) {
	return array(
		'id'   => (string) $user->ID,
		'name' => $user->display_name !== '' ? $user->display_name : $user->user_login,
	);
}

/** POST /api/auth/password/login { login, password }: a nickname or an email, and the password. */
function abhl_r_login( ABHL_Request $r ) {
	$body     = $r->object( ABHL_BODY_SMALL );
	$login    = isset( $body['login'] ) && is_string( $body['login'] ) ? trim( $body['login'] ) : '';
	$password = isset( $body['password'] ) && is_string( $body['password'] ) ? $body['password'] : '';
	$slow     = array( 'Retry-After' => '900' );
	// Ten tries in 15 minutes from one connection, and ten for one account from anywhere.
	if ( ! abhl_limit( 'login-ip:' . abhl_ip(), 10, 15 * MINUTE_IN_SECONDS ) || ( '' !== $login && ! abhl_limit( 'login-account:' . strtolower( $login ), 10, 15 * MINUTE_IN_SECONDS ) ) ) {
		throw new ABHL_Refused( 'Too many tries. Try again in 15 minutes.', 429, 'rate_limited', array(), $slow );
	}
	if ( '' === $login || '' === $password ) {
		throw new ABHL_Refused( 'Write your nickname or email, and your password.', 400 );
	}
	$user = wp_authenticate( $login, $password );
	// One answer for every way it can fail, so it never says which accounts exist.
	if ( is_wp_error( $user ) || ! abhl_may_use_app( $user ) ) {
		throw new ABHL_Refused( 'That nickname or email and password don’t match an account.', 401, 'wrong_login' );
	}
	wp_set_auth_cookie( $user->ID, true, is_ssl() );
	wp_set_current_user( $user->ID );
	return array(
		'ok'   => true,
		'user' => abhl_public_user( $user ),
	);
}

/** POST /api/auth/logout: this device's session ends. */
function abhl_r_logout( ABHL_Request $r ) {
	if ( is_user_logged_in() ) {
		wp_logout();
	}
	return array( 'ok' => true );
}

/** GET /api/me: who you are, and what this server offers (the fields of Lexicommons' answer the app reads, each as this server has it). */
function abhl_r_me( ABHL_Request $r ) {
	$user = abhl_signed_in();
	return array(
		'user'        => abhl_public_user( $user ),
		'roles'       => user_can( $user, 'manage_options' ) ? array( 'admin' ) : array(),
		// Sharing, the AI, cloud storage, passkeys, Google and GitHub, the plan: none on this server (parked, or not in the strategy yet).
		'mayShare'    => false,
		'stores'      => array(),
		'accountSync' => true,
		'features'    => array(
			'ownKey'   => false,
			'plan'     => false,
			'hostedAi' => false,
			'sharing'  => 'admins',
		),
		'plan'        => null,
		'passkeys'    => array(),
		'email'       => array(
			'offered'    => false,
			'email'      => null,
			'verifiedAt' => null,
		),
		'signins'     => array(),
		'providers'   => array(
			'google' => false,
			'github' => false,
			'apple'  => false,
		),
		'aiConnected' => false,
	);
}

/** POST /api/me { name }: the name the app shows. */
function abhl_r_rename( ABHL_Request $r ) {
	$user = abhl_signed_in();
	$body = $r->object( ABHL_BODY_SMALL );
	$name = isset( $body['name'] ) && is_string( $body['name'] ) ? trim( $body['name'] ) : '';
	$size = mb_strlen( $name );
	if ( $size < 1 || $size > 40 || preg_match( '/[\x00-\x1f\x7f]/', $name ) ) {
		throw new ABHL_Refused( 'Pick a name between 1 and 40 characters.' );
	}
	wp_update_user(
		array(
			'ID'           => $user->ID,
			'display_name' => $name,
		)
	);
	return array( 'user' => abhl_public_user( get_user_by( 'id', $user->ID ) ) );
}

/** GET /api/me/export: everything this server keeps about the account, as one document (the app adds what's on the device). */
function abhl_r_export( ABHL_Request $r ) {
	global $wpdb;
	$user  = abhl_signed_in();
	$base  = abhl_api_base();
	$bugs  = $wpdb->get_results( $wpdb->prepare( 'SELECT id, text, screen, version, browser, device, installed, learning, speaks, screenshot_type, created_at FROM ' . abhl_table( 'bug_reports' ) . ' WHERE user_id = %d ORDER BY created_at', $user->ID ), ARRAY_A );
	$clears = abhl_list_clears( $user->ID );
	return array(
		'account'    => array(
			'id'        => (string) $user->ID,
			'nickname'  => $user->user_login,
			'name'      => abhl_public_user( $user )['name'],
			'email'     => $user->user_email,
			'createdAt' => strtotime( $user->user_registered . ' UTC' ) * 1000,
		),
		'sync'       => abhl_export_sync( $user->ID ),
		'clears'     => $clears,
		'bugReports' => array_map(
			function ( $row ) use ( $base ) {
				return array(
					'id'         => $row['id'],
					'text'       => $row['text'],
					'screen'     => $row['screen'],
					'version'    => $row['version'],
					'browser'    => $row['browser'],
					'device'     => $row['device'],
					'installed'  => (bool) $row['installed'],
					'learning'   => $row['learning'],
					'speaks'     => $row['speaks'],
					'createdAt'  => (int) $row['created_at'],
					'screenshot' => $row['screenshot_type'] ? $base . 'me/bug-reports/' . $row['id'] . '/screenshot' : null,
				);
			},
			$bugs
		),
	);
}

/** DELETE /api/me { confirm: "delete my account" }: the account and everything this server keeps of it. */
function abhl_r_delete_account( ABHL_Request $r ) {
	$user = abhl_signed_in();
	$body = $r->object( ABHL_BODY_SMALL );
	if ( ! isset( $body['confirm'] ) || 'delete my account' !== $body['confirm'] ) {
		throw new ABHL_Refused( 'Confirm by sending { confirm: "delete my account" }.' );
	}
	// A site admin's account runs the website too: it's deleted in WordPress itself, never from the app.
	if ( user_can( $user, 'manage_options' ) ) {
		throw new ABHL_Refused( "An admin's account is deleted in WordPress, not in the app.", 403, 'admin_account' );
	}
	$removed = abhl_forget_account( $user->ID );
	wp_logout();
	require_once ABSPATH . 'wp-admin/includes/user.php';
	wp_delete_user( $user->ID );
	return array_merge( array( 'ok' => true ), $removed );
}

/** Everything of an account's in the plugin's tables, gone: { files, clears, bugReports } as counts. Also when WordPress deletes a user. */
function abhl_forget_account( $user_id ) {
	global $wpdb;
	return array(
		'files'      => (int) $wpdb->delete( abhl_table( 'sync' ), array( 'user_id' => $user_id ) ),
		'clears'     => (int) $wpdb->delete( abhl_table( 'clears' ), array( 'user_id' => $user_id ) ),
		'bugReports' => (int) $wpdb->delete( abhl_table( 'bug_reports' ), array( 'user_id' => $user_id ) ),
	);
}
// An account deleted in WordPress's own screens takes its data with it, as one deleted from the app does.
add_action( 'delete_user', 'abhl_forget_account' );
