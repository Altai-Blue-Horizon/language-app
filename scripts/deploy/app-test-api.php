<?php
// The staging app's /api/ (app-test.altai-blue-horizon.org/api/…, sent here by its .htaccess): handed to the test site's WordPress
// (new.altai-blue-horizon.org), where the plugin abh-learn answers it and ends the request. The app's own address is the one whose pages
// may make changes (abhl_origin in plugin/abh-learn/includes/http.php). Uploaded as api.php by scripts/deploy-app.mjs.
$abhl_scheme = ( ! empty( $_SERVER['HTTPS'] ) && 'off' !== $_SERVER['HTTPS'] ) ? 'https' : 'http';
define( 'ABH_LEARN_APP_ORIGIN', $abhl_scheme . '://app-test.altai-blue-horizon.org' );
require '/home/altaiblue/new.altai-blue-horizon.org/wp-load.php';

// Only reached when the plugin didn't answer (not active on the test site).
http_response_code( 503 );
header( 'Content-Type: application/json' );
header( 'Cache-Control: no-store' );
echo '{"error":"The app\'s server isn\'t running on the test site."}';
