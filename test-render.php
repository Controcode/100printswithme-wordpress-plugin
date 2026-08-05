<?php
require_once '/var/www/html/wp-load.php';

// Test rendering the block directly with attributes
$attributes = [
    'templateId' => 'event-pass',
    'buttonIcon' => 'download',
    'buttonLabel' => 'Test Button'
];

$block_content = ''; // Inner blocks if any (none for this block)
$block = [
    'blockName' => 'hundredprints/document',
    'attrs' => $attributes,
    'innerBlocks' => [],
    'innerHTML' => '',
    'innerContent' => []
];

echo "=== RENDER OUTPUT ===\n";
echo render_block($block);
echo "\n=====================\n";
