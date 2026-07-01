<?php
/**
 * Site settings data source handler.
 *
 * @package    100Prints
 */

class Hundred_Prints_Source_Site_Settings implements Hundred_Prints_Data_Source_Interface {

	public function get_label() {
		return 'Site Settings';
	}

	public function get_sub_options() {
		return [
			'blogname'        => 'Site Name',
			'siteurl'         => 'Site URL',
			'admin_email'     => 'Admin Email',
			'blogdescription' => 'Tagline / Description',
		];
	}

	public function resolve( $sub_key, array $context ) {
		switch ( $sub_key ) {
			case 'blogname':
				return get_bloginfo( 'name' );
			case 'siteurl':
				return get_bloginfo( 'url' );
			case 'admin_email':
				return get_option( 'admin_email' );
			case 'blogdescription':
				return get_bloginfo( 'description' );
			default:
				return '';
		}
	}
}
