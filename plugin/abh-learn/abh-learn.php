<?php
/**
 * Plugin Name: ABH Learn
 * Description: The language app's server: accounts, the account's copy of your progress and own packs, the app's look, error and bug reports. The app calls it at /api/ (docs/backend-api.md in Altai-Blue-Horizon/language-app).
 * Version: 0.4.0
 * Requires at least: 6.8
 * Requires PHP: 8.1
 * Author: Altai Blue Horizon
 * License: AGPL-3.0-or-later
 *
 * The app does all its learning on the phone; this keeps only what has to outlive one phone. It answers the calls Lexicommons' server
 * answered (parked/server/ in the repository), with the same answers, so the app is the same. Each job is a file in includes/:
 *   http.php      the /api/ router: who is signed in, the cross-site guard, bodies and answers
 *   install.php   the plugin's tables and the learner role
 *   accounts.php  sign in and out, who you are, your name, export, deleting the account
 *   sync.php      the account's copy of the files the app syncs (progress, settings, own packs)
 *   clears.php    clearing progress on every device, with Undo
 *   reports.php   error reports and bug reports
 */

defined( 'ABSPATH' ) || exit;

const ABHL_VERSION = '0.4.0';
// The learner role the old beta made too, so an account from it signs in here.
const ABHL_ROLE = 'abh_learner';

require_once __DIR__ . '/includes/http.php';
require_once __DIR__ . '/includes/install.php';
require_once __DIR__ . '/includes/clean.php';
require_once __DIR__ . '/includes/accounts.php';
require_once __DIR__ . '/includes/sync.php';
require_once __DIR__ . '/includes/clears.php';
require_once __DIR__ . '/includes/reports.php';

register_activation_hook( __FILE__, 'abhl_install' );
add_action( 'plugins_loaded', 'abhl_maybe_upgrade' );
// Early, before WordPress looks for a page: an /api/ request is answered here and ends here.
add_action( 'init', 'abhl_route_request', 0 );
