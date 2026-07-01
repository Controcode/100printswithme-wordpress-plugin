<?php
/**
 * Fired when the plugin is uninstalled.
 *
 * @package    100Prints
 */

// If uninstall not called from WordPress, exit.
if ( ! defined( 'WP_UNINSTALL_PLUGIN' ) ) {
	exit;
}

// Drop the custom table
global $wpdb;
$table_name = $wpdb->prefix . '100p_generation_log';
$wpdb->query( "DROP TABLE IF EXISTS $table_name" );

// Delete plugin options
delete_option( '100p_settings' );
delete_option( '100prints_api_key' );
delete_option( '100p_template_index' );
delete_option( '100p_last_sync_error' );

// Delete template caches from options
$options_to_delete = $wpdb->get_col(
	$wpdb->prepare(
		"SELECT option_name FROM $wpdb->options WHERE option_name LIKE %s",
		'100p_template_cache_%'
	)
);

if ( ! empty( $options_to_delete ) ) {
	foreach ( $options_to_delete as $option ) {
		delete_option( $option );
	}
}

// Clear transients
$transients_to_delete = $wpdb->get_col(
	$wpdb->prepare(
		"SELECT option_name FROM $wpdb->options WHERE option_name LIKE %s",
		'_transient_100p_template_%'
	)
);

if ( ! empty( $transients_to_delete ) ) {
	foreach ( $transients_to_delete as $transient_option ) {
		$transient_name = str_replace( '_transient_', '', $transient_option );
		delete_transient( $transient_name );
	}
}
