<?php
/**
 * User meta data source handler.
 *
 * @package    100Prints
 */

class Hundred_Prints_Source_User_Meta implements Hundred_Prints_Data_Source_Interface {

	public function get_label() {
		return 'User Meta';
	}

	public function get_sub_options() {
		// Custom field input represents the key
		return [];
	}

	public function resolve( $sub_key, array $context ) {
		$user_id = isset( $context['user_id'] ) ? absint( $context['user_id'] ) : get_current_user_id();
		if ( ! $user_id || empty( $sub_key ) ) {
			return '';
		}

		return get_user_meta( $user_id, sanitize_key( $sub_key ), true );
	}
}
