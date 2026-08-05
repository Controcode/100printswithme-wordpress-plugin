<?php
require_once '/var/www/html/wp-load.php';

// 1. Show cloud templates
$cloud = get_option('100p_template_index', []);
echo "=== CLOUD TEMPLATES (" . count($cloud) . ") ===\n";
foreach ($cloud as $t) {
    echo "ID: " . $t['id'] . "\n";
    echo "Name: " . ($t['name'] ?? 'no name') . "\n";
    echo "---\n";
}

// 2. Show bundled templates
$bundled_ids = ['admission-ticket','course-completion','event-pass','membership-card','participant-certificate'];
echo "\n=== BUNDLED TEMPLATES (" . count($bundled_ids) . ") ===\n";
foreach ($bundled_ids as $id) {
    echo "ID: $id\n";
}

// 3. Check registered REST routes
$server = rest_get_server();
$routes = array_keys($server->get_routes());
$our_routes = array_filter($routes, function($r) { return strpos($r, '100prints') !== false; });
echo "\n=== REGISTERED 100PRINTS ROUTES ===\n";
foreach ($our_routes as $r) {
    echo $r . "\n";
}

// 4. Check what hundredPrintsData.restUrl would be
echo "\n=== REST URL ===\n";
echo rest_url('100prints/v1/') . "\n";
echo "Site URL: " . get_site_url() . "\n";
