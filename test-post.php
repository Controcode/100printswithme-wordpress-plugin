<?php
require_once '/var/www/html/wp-load.php';

$variable_map = [
	[ 'key' => 'name', 'source' => 'manual', 'manualOptions' => [ 'label' => 'Your Name', 'type' => 'text' ] ],
	[ 'key' => 'designation', 'source' => 'manual', 'manualOptions' => [ 'label' => 'Title', 'type' => 'text' ] ]
];

$attributes = [
	'templateId' => 'event-pass',
	'templateSource' => 'bundled',
	'variableMap' => $variable_map,
	'buttonLabel' => 'Download Event Pass',
	'showPreview' => true
];

$block_content = '<!-- wp:hundredprints/document ' . wp_json_encode($attributes) . ' /-->';

$post_id = wp_insert_post([
	'post_title' => 'Test Document Form',
	'post_content' => $block_content,
	'post_status' => 'publish',
	'post_type' => 'post'
]);

echo get_permalink($post_id);
