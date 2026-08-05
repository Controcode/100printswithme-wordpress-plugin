<?php
require_once '/var/www/html/wp-load.php';

global $wpdb;
$posts = $wpdb->get_results("SELECT ID, post_title, post_content FROM {$wpdb->posts} WHERE post_status='publish' AND post_type='post' LIMIT 5");

foreach ($posts as $p) {
    echo "Post ID: {$p->ID} | Title: {$p->post_title}\n";
    // Find templateId in block JSON comments  
    if (preg_match('/"templateId":"([^"]+)"/', $p->post_content, $m)) {
        $tid = $m[1];
        echo "  templateId: $tid\n";
        // Test the URL the JS would build
        $url = rest_url("100prints/v1/template/{$tid}");
        echo "  REST URL: $url\n";
        // Test if id matches the route regex
        $matches = preg_match('/^[a-zA-Z0-9_-]+$/', $tid);
        echo "  ID matches route regex: " . ($matches ? 'YES' : 'NO') . "\n";
    } else {
        echo "  No templateId found in block content\n";
    }
    echo "\n";
}

// Also test a manual fetch of the template endpoint
echo "=== Testing template endpoint fetch ===\n";
$test_id = 'participant-certificate';
$expires = time() + 3600;
$sig = hash_hmac('sha256', $test_id . '|' . $expires . '|fetch', wp_salt('auth'));
$url = "http://localhost/index.php?rest_route=/100prints/v1/template/{$test_id}&expires={$expires}&sig={$sig}";
echo "URL: $url\n";
$ch = curl_init($url);
curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
$response = curl_exec($ch);
$code = curl_getinfo($ch, CURLINFO_HTTP_CODE);
curl_close($ch);
echo "HTTP Code: $code\n";
if ($code !== 200) {
    echo "Response: $response\n";
} else {
    $data = json_decode($response, true);
    echo "Template name: " . ($data['name'] ?? 'n/a') . "\n";
    echo "Template ID: " . ($data['id'] ?? 'n/a') . "\n";
}
