<?php
// The plugin's tables and the learner role. Made on activation and brought up to date when the plugin's schema changes (abhl_schema
// option); never dropped here: learner data goes only with an account (accounts.php) or by a deliberate uninstall.
// The old beta's tables (wp_abh_learn_profiles, invites, reports, content, content_log) are left as they are: none of these names is one.

defined( 'ABSPATH' ) || exit;

const ABHL_SCHEMA = 1;

function abhl_table( $name ) {
	global $wpdb;
	return $wpdb->prefix . 'abh_learn_' . $name;
}

function abhl_maybe_upgrade() {
	if ( (int) get_option( 'abhl_schema' ) !== ABHL_SCHEMA ) {
		abhl_install();
	}
}

function abhl_install() {
	global $wpdb;
	if ( ! get_role( ABHL_ROLE ) ) {
		add_role( ABHL_ROLE, 'Learner', array( 'read' => true ) );
	}
	require_once ABSPATH . 'wp-admin/includes/upgrade.php';
	$c = $wpdb->get_charset_collate();
	// The account's copy of the files the app syncs (sync.php): one row a file, its text kept whole.
	dbDelta(
		'CREATE TABLE ' . abhl_table( 'sync' ) . " (
		user_id bigint(20) unsigned NOT NULL,
		name varchar(120) NOT NULL,
		version char(16) NOT NULL,
		size int(10) unsigned NOT NULL,
		body longtext NOT NULL,
		updated_at bigint(20) unsigned NOT NULL,
		PRIMARY KEY  (user_id,name)
	) $c;"
	);
	// Clears of progress everywhere (clears.php): when, never what.
	dbDelta(
		'CREATE TABLE ' . abhl_table( 'clears' ) . " (
		user_id bigint(20) unsigned NOT NULL,
		id char(16) NOT NULL,
		before_at bigint(20) unsigned NOT NULL,
		at bigint(20) unsigned NOT NULL,
		undone tinyint(1) NOT NULL DEFAULT 0,
		PRIMARY KEY  (user_id,id)
	) $c;"
	);
	// Error reports, counted by kind and hour (reports.php): nothing in them says who.
	dbDelta(
		'CREATE TABLE ' . abhl_table( 'error_groups' ) . " (
		fingerprint char(16) NOT NULL,
		source varchar(10) NOT NULL,
		kind varchar(20) NOT NULL,
		name varchar(40) NOT NULL,
		message text NOT NULL,
		stack text NOT NULL,
		place varchar(160) NOT NULL,
		version varchar(24) NOT NULL,
		browser varchar(60) NOT NULL,
		first_seen bigint(20) unsigned NOT NULL,
		last_seen bigint(20) unsigned NOT NULL,
		count bigint(20) unsigned NOT NULL,
		PRIMARY KEY  (fingerprint)
	) $c;"
	);
	dbDelta(
		'CREATE TABLE ' . abhl_table( 'error_hours' ) . " (
		hour bigint(20) unsigned NOT NULL,
		source varchar(10) NOT NULL,
		count bigint(20) unsigned NOT NULL,
		PRIMARY KEY  (hour,source)
	) $c;"
	);
	// Bug reports (reports.php): what someone wrote, and what came along with it, shown to them before it went.
	dbDelta(
		'CREATE TABLE ' . abhl_table( 'bug_reports' ) . " (
		id char(16) NOT NULL,
		user_id bigint(20) unsigned NULL,
		text text NOT NULL,
		screen varchar(120) NOT NULL,
		version varchar(32) NOT NULL,
		browser varchar(60) NOT NULL,
		device varchar(10) NOT NULL,
		installed tinyint(1) NOT NULL,
		learning varchar(12) NOT NULL,
		speaks varchar(12) NOT NULL,
		screenshot_type varchar(20) NULL,
		screenshot longtext NULL,
		created_at bigint(20) unsigned NOT NULL,
		PRIMARY KEY  (id),
		KEY user_id (user_id)
	) $c;"
	);
	update_option( 'abhl_schema', ABHL_SCHEMA );
}
