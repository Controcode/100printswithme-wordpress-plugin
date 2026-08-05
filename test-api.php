<?php
require_once '/var/www/html/wp-load.php';
$template_id = 'participant-certificate';
$expires = time() + 3600;
$sig = hash_hmac( 'sha256', $template_id . '|' . $expires . '|fetch', wp_salt( 'auth' ) );
echo "http://localhost:8080/index.php?rest_route=/100prints/v1/template/{$template_id}&expires={$expires}&sig={$sig}";
