<?php
require_once '/var/www/html/wp-load.php';

// Test fetching the event-pass template (which is in post ID 5)
$test_id = 'event-pass';
$expires = time() + 3600;
$sig = hash_hmac('sha256', $test_id . '|' . $expires . '|fetch', wp_salt('auth'));

echo "=== Testing 'event-pass' template (bundled) ===\n";
$url = "http://localhost/index.php?rest_route=/100prints/v1/template/{$test_id}&expires={$expires}&sig={$sig}";
echo "URL: $url\n";
$ch = curl_init($url);
curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
$response = curl_exec($ch);
$code = curl_getinfo($ch, CURLINFO_HTTP_CODE);
curl_close($ch);
echo "HTTP Code: $code\n";
$data = json_decode($response, true);
echo "Template name: " . ($data['name'] ?? ($data['message'] ?? 'n/a')) . "\n";
echo "Template ID in file: " . ($data['id'] ?? 'n/a') . "\n";

echo "\n=== Checking JSON file for event-pass ===\n";
$file = HUNDRED_PRINTS_PATH . 'templates/bundled/event-pass.json';
echo "File exists: " . (file_exists($file) ? 'YES' : 'NO') . "\n";
if (file_exists($file)) {
    $json = json_decode(file_get_contents($file), true);
    echo "Template name from file: " . ($json['name'] ?? 'n/a') . "\n";
    echo "Template ID from file: " . ($json['id'] ?? 'n/a') . "\n";
    echo "Has template_data key: " . (isset($json['template_data']) ? 'YES' : 'NO') . "\n";
    echo "Keys: " . implode(', ', array_keys($json)) . "\n";
}

echo "\n=== What the JS gets vs what SDK needs ===\n";
// The template-loader.js does:
// const template = data.template_data ? data.template_data : data;
// Then sdk.preview({ template: template.template_data || template, ... })
// And sdk.generate({ template: template, ... })
$response_data = json_decode($response, true);
echo "Has template_data in response: " . (isset($response_data['template_data']) ? 'YES' : 'NO') . "\n";
echo "Top-level keys from API: " . implode(', ', array_keys($response_data ?? [])) . "\n";
