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
		wp_clear_scheduled_hook( 'hundred_prints_prune_generation_logs' );
		flush_rewrite_rules();
	}
}
