<?php
/**
 * Internationalization helper class.
 *
 * @package    100Prints
 */

class Hundred_Prints_i18n {

	/**
	 * Load the plugin textdomain for translation.
	 */
	public function load_textdomain() {
		load_plugin_textdomain(
			'100prints',
			false,
			dirname( dirname( plugin_basename( __FILE__ ) ) ) . '/languages/'
		);
	}
}
