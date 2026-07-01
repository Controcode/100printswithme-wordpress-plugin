<?php
/**
 * Manual input data source handler.
 *
 * @package    100Prints
 */

class Hundred_Prints_Source_Manual implements Hundred_Prints_Data_Source_Interface {

	public function get_label() {
		return 'Manual Input';
	}

	public function get_sub_options() {
		return [];
	}

	public function resolve( $sub_key, array $context ) {
		// Checks direct static value or rule context parameter
		if ( isset( $context['staticValue'] ) ) {
			return $context['staticValue'];
		}
		if ( isset( $context['rule']['staticValue'] ) ) {
			return $context['rule']['staticValue'];
		}
		return $sub_key;
	}
}
