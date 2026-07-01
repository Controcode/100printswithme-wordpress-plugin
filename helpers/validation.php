<?php
/**
 * Validation and sanitization helper functions.
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Sanitize template ID.
 *
 * @param string $template_id The raw template ID.
 * @return string Sanitized template ID.
 */
function hundred_prints_sanitize_template_id( $template_id ) {
	return preg_replace( '/[^a-zA-Z0-9_-]/', '', $template_id );
}

/**
 * Validate variable map structure.
 *
 * @param array $variable_map The raw variable map.
 * @return array Validated and sanitized variable map.
 */
function hundred_prints_validate_variable_map( $variable_map ) {
	if ( ! is_array( $variable_map ) ) {
		return [];
	}

	$sanitized_map = [];

	foreach ( $variable_map as $var_name => $rule ) {
		$clean_var_name = sanitize_text_field( $var_name );
		
		if ( ! is_array( $rule ) ) {
			continue;
		}

		$sanitized_map[ $clean_var_name ] = [
			'source'      => isset( $rule['source'] ) ? sanitize_key( $rule['source'] ) : 'manual',
			'sub_key'     => isset( $rule['sub_key'] ) ? sanitize_text_field( $rule['sub_key'] ) : '',
			'staticValue' => isset( $rule['staticValue'] ) ? sanitize_text_field( $rule['staticValue'] ) : '',
		];
	}

	return $sanitized_map;
}
