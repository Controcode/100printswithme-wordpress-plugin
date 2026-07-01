<?php
/**
 * Custom fields and ACF data source handler.
 *
 * @package    100Prints
 */

class Hundred_Prints_Source_Custom_Fields implements Hundred_Prints_Data_Source_Interface {

	public function get_label() {
		return 'Custom Fields (ACF-aware)';
	}

	public function get_sub_options() {
		return [];
	}

	public function resolve( $sub_key, array $context ) {
		$post_id = isset( $context['post_id'] ) ? absint( $context['post_id'] ) : 0;
		if ( ! $post_id || empty( $sub_key ) ) {
			return '';
		}

		// If Advanced Custom Fields (ACF) is active, prioritize it
		if ( function_exists( 'get_field' ) ) {
			$acf_value = get_field( $sub_key, $post_id );
			if ( $acf_value !== null && $acf_value !== false ) {
				if ( is_array( $acf_value ) && isset( $acf_value['url'] ) ) {
					// ACF Image array structure fallback
					return $acf_value['url'];
				}
				return (string) $acf_value;
			}
		}

		// Fallback to standard post meta
		return get_post_meta( $post_id, sanitize_key( $sub_key ), true );
	}
}
