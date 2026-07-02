<?php
/**
 * Fired during plugin activation.
 *
 * @package    100Prints
 */

class Hundred_Prints_Activator {

	/**
	 * Run on plugin activation.
	 */
	public static function activate() {
		require_once HUNDRED_PRINTS_PATH . 'helpers/settings.php';

		// 1. Create DB tables
		self::create_tables();

		// 2. Set default settings
		self::set_default_settings();

		// 3. Set redirect transient for welcome screen
		set_transient( '100prints_welcome', true, 30 );

		if ( ! wp_next_scheduled( 'hundred_prints_prune_generation_logs' ) ) {
			wp_schedule_event( time() + HOUR_IN_SECONDS, 'daily', 'hundred_prints_prune_generation_logs' );
		}
	}

	/**
	 * Create the custom DB table for generation logs.
	 */
	private static function create_tables() {
		global $wpdb;
		$table_name = $wpdb->prefix . '100p_generation_log';
		$charset_collate = $wpdb->get_charset_collate();

		$sql = "CREATE TABLE $table_name (
			id bigint(20) unsigned NOT NULL AUTO_INCREMENT,
			template_id varchar(255) NOT NULL,
			template_name varchar(255) NOT NULL,
			page_id bigint(20) unsigned NOT NULL,
			format enum('pdf','png') NOT NULL DEFAULT 'pdf',
			status enum('success','error') NOT NULL DEFAULT 'success',
			user_id bigint(20) unsigned NULL,
			created_at datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
			PRIMARY KEY  (id),
			KEY idx_template (template_id),
			KEY idx_created (created_at)
		) $charset_collate;";

		require_once ABSPATH . 'wp-admin/includes/upgrade.php';
		dbDelta( $sql );
	}

	/**
	 * Set default options for settings.
	 */
	private static function set_default_settings() {
		if ( ! get_option( '100p_settings' ) ) {
			update_option( '100p_settings', hundred_prints_default_settings() );
		}
	}
}
