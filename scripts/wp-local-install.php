<?php
// Installs the local WordPress of scripts/wp-local.sh (once: an installed one is left as it is) and activates the SQLite and abh-learn
// plugins. Prints "ready" when the site answers as installed. php scripts/wp-local-install.php <wordpress folder>
$abhl_wp_dir = $argv[1] ?? '';
if ( ! is_file( "$abhl_wp_dir/wp-load.php" ) ) {
	fwrite( STDERR, "No WordPress at $abhl_wp_dir\n" );
	exit( 1 );
}
define( 'WP_INSTALLING', true );
$_SERVER['HTTP_HOST'] = parse_url( getenv( 'WP_LOCAL_URL' ) ?: 'http://localhost:8090', PHP_URL_HOST );
require "$abhl_wp_dir/wp-load.php";
require_once ABSPATH . 'wp-admin/includes/upgrade.php';
require_once ABSPATH . 'wp-admin/includes/plugin.php';

if ( ! is_blog_installed() ) {
	// The admin's password is for this computer only; nothing here is reachable from outside it.
	$done = wp_install( 'Language app (local)', 'admin', 'admin@example.org', false, '', 'local-admin-password' );
	if ( empty( $done['user_id'] ) ) {
		fwrite( STDERR, "WordPress didn't install.\n" );
		exit( 1 );
	}
}
update_option( 'permalink_structure', '/%postname%/' );
// (The SQLite plugin works as the db.php drop-in; activating it adds only its admin page, so it isn't.)
foreach ( array( 'abh-learn/abh-learn.php' ) as $plugin ) {
	if ( ! is_plugin_active( $plugin ) ) {
		$result = activate_plugin( $plugin );
		if ( is_wp_error( $result ) ) {
			fwrite( STDERR, "$plugin: " . $result->get_error_message() . "\n" );
			exit( 1 );
		}
	}
}
// Read back from the database itself, not this process's memory: what the next run of WordPress will see.
wp_cache_flush();
$abhl_active = (array) maybe_unserialize( $wpdb->get_var( "SELECT option_value FROM {$wpdb->options} WHERE option_name = 'active_plugins'" ) );
$abhl_ready  = is_blog_installed() && in_array( 'abh-learn/abh-learn.php', $abhl_active, true ) && function_exists( 'abhl_table' ) && $wpdb->get_var( "SHOW TABLES LIKE '" . abhl_table( 'sync' ) . "'" );
echo $abhl_ready ? "ready\n" : "not ready\n";
exit( $abhl_ready ? 0 : 1 );
