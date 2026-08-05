<?php
require_once '/var/www/html/wp-load.php';

$variable_map = [
	[ 'key' => 'visitor_name', 'source' => 'manual', 'label' => 'Your Name', 'type' => 'text' ],
];

$attributes = [
	'templateId' => 'event-pass',
	'appearancePreset' => 'inherit',
	'variableMap' => $variable_map
];

$block = [
    'blockName' => 'hundredprints/document',
    'attrs' => $attributes,
    'innerBlocks' => [],
    'innerHTML' => '',
    'innerContent' => []
];

echo render_block($block);
?>
<script>
    // Simulate what variable-resolver does
    setTimeout(() => {
        const form = document.querySelector('.hundredp-manual-inputs-form');
        const input = document.createElement('input');
        input.name = 'visitor_name';
        input.value = 'John Doe';
        form.appendChild(input);
        
        const formData = new FormData(form);
        const payload = {};
        for(let [key, val] of formData.entries()) {
            payload[key] = val;
        }
        console.log("PAYLOAD:", payload);
    }, 1000);
</script>
