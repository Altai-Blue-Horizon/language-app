<?php
// The server's cleaning of reports (plugin/abh-learn/includes/clean.php) gives what the app's gives (public/js/lx/error-clean.js,
// lx/bug-rules.js) on every case of scripts/fixtures/clean-cases.json: a report cleaned on the device and again here comes out the same.
require __DIR__ . '/lib.php';

$cases = json_decode( file_get_contents( __DIR__ . '/../../scripts/fixtures/clean-cases.json' ), true );

$rules = array(
	'message'  => 'abhl_clean_message',
	'stack'    => function ( $in ) {
		return abhl_clean_stack( $in, 'abhl_app_own' );
	},
	'browser'  => 'abhl_coarse_browser',
	'place'    => 'abhl_clean_place',
	'report'   => 'abhl_clean_report',
	'groupKey' => 'abhl_group_key',
	'text'     => 'abhl_clean_text',
	'context'  => 'abhl_clean_context',
	'image'    => function ( $bytes ) {
		return abhl_image_type( implode( '', array_map( 'chr', $bytes ) ) );
	},
);

foreach ( $rules as $rule => $fn ) {
	test(
		"$rule: the same as the app's on its " . count( $cases[ $rule ] ) . ' cases',
		function () use ( $cases, $rule, $fn ) {
			$wrong = array();
			foreach ( $cases[ $rule ] as $i => $case ) {
				$got = $fn( $case['input'] );
				if ( $got !== $case['output'] ) {
					$wrong[] = "#$i " . wp_json_encode( $case['input'], JSON_UNESCAPED_UNICODE ) . "\n        app: " . wp_json_encode( $case['output'], JSON_UNESCAPED_UNICODE ) . "\n        php: " . wp_json_encode( $got, JSON_UNESCAPED_UNICODE );
				}
			}
			ok( ! $wrong, implode( "\n      ", $wrong ) );
		}
	);
}

done();
