<?php
require_once '/var/www/html/wp-load.php';
$template_id = 'participant-certificate';
$expires = time() + 3600;
$sig = hash_hmac( 'sha256', $template_id . '|' . $expires . '|fetch', wp_salt( 'auth' ) );
$url = "http://localhost/index.php?rest_route=/100prints/v1/template/{$template_id}&expires={$expires}&sig={$sig}";

echo "Testing URL: $url\n\n";

$ch = curl_init($url);
curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
$response = curl_exec($ch);
$http_code = curl_getinfo($ch, CURLINFO_HTTP_CODE);
$error = curl_error($ch);
curl_close($ch);

echo "HTTP Code: $http_code\n";
echo "Response: $response\n";
if ($error) {
    echo "Error: $error\n";
}
