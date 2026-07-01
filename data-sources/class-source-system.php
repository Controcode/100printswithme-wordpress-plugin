<?php
/**
 * System values data source handler.
 *
 * @package    100Prints
 */

class Hundred_Prints_Source_System implements Hundred_Prints_Data_Source_Interface {

	public function get_label() {
		return 'System Values';
	}

	public function get_sub_options() {
		return [
			'current_date'      => 'Current Date (YYYY-MM-DD)',
			'current_date_long' => 'Current Date (Month DD, YYYY)',
			'current_year'      => 'Current Year (YYYY)',
			'current_time'      => 'Current Time (HH:MM)',
			'unique_id'         => 'Unique UUIDv4 ID',
		];
	}

	public function resolve( $sub_key, array $context ) {
		switch ( $sub_key ) {
			case 'current_date':
				return date_i18n( 'Y-m-d' );
			case 'current_date_long':
				return date_i18n( 'F j, Y' );
			case 'current_year':
				return date_i18n( 'Y' );
			case 'current_time':
				return date_i18n( 'H:i' );
			case 'unique_id':
				return wp_generate_uuid4();
			default:
				return '';
		}
	}
}
