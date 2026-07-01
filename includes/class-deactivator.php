<?php
/**
 * Fired during plugin deactivation.
 *
 * @package    100Prints
 */

class Hundred_Prints_Deactivator {

	/**
	 * Run on plugin deactivation.
	 */
	public static function deactivate() {
		flush_rewrite_rules();
	}
}
