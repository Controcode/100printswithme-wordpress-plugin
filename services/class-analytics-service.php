<?php
/**
 * Analytics service class.
 *
 * Handles recording and reading log data for dashboards, reports, and charts.
 *
 * @package    100Prints
 */

class Hundred_Prints_Analytics_Service {

	/**
	 * Log a generation event.
	 */
	public function log_generation( $template_id, $page_id, $format, $status, $template_name = '' ) {
		global $wpdb;
		$table_name = $wpdb->prefix . '100p_generation_log';

		if ( $wpdb->get_var( $wpdb->prepare( 'SHOW TABLES LIKE %s', $table_name ) ) !== $table_name ) {
			return false;
		}

		$template_name = ! empty( $template_name ) ? $template_name : 'Unknown Template';
		if ( $template_name === 'Unknown Template' ) {
			$template_service = new Hundred_Prints_Template_Service();
			$template = $template_service->get_template( $template_id );
			if ( is_array( $template ) && isset( $template['name'] ) ) {
				$template_name = $template['name'];
			}
		}

		return (bool) $wpdb->insert(
			$table_name,
			[
				'template_id'   => $template_id,
				'template_name' => sanitize_text_field( $template_name ),
				'page_id'       => absint( $page_id ),
				'format'        => sanitize_key( $format ) === 'png' ? 'png' : 'pdf',
				'status'        => sanitize_key( $status ) === 'error' ? 'error' : 'success',
				'user_id'       => get_current_user_id() ?: null,
			],
			[ '%s', '%s', '%d', '%s', '%s', '%d' ]
		);
	}

	/**
	 * Delete generation logs older than the configured retention period.
	 *
	 * @param int|null $days Retention window in days.
	 * @return int|false Number of rows deleted, or false on failure.
	 */
	public function prune_old_logs( $days = null ) {
		global $wpdb;
		$table_name = $wpdb->prefix . '100p_generation_log';

		if ( $wpdb->get_var( $wpdb->prepare( 'SHOW TABLES LIKE %s', $table_name ) ) !== $table_name ) {
			return false;
		}

		if ( null === $days ) {
			$settings = function_exists( 'hundred_prints_get_settings' ) ? hundred_prints_get_settings() : [];
			$days = isset( $settings['log_retention_days'] ) ? absint( $settings['log_retention_days'] ) : 30;
		}

		$days = min( 365, max( 1, absint( $days ) ) );
		$cutoff = gmdate( 'Y-m-d H:i:s', current_time( 'timestamp', true ) - ( $days * DAY_IN_SECONDS ) );

		return $wpdb->query(
			$wpdb->prepare(
				"DELETE FROM $table_name WHERE created_at < %s",
				$cutoff
			)
		);
	}

	/**
	 * Get total count of generations.
	 */
	public function get_total_generations() {
		global $wpdb;
		$table_name = $wpdb->prefix . '100p_generation_log';
		
		if ( $wpdb->get_var( "SHOW TABLES LIKE '$table_name'" ) !== $table_name ) {
			return 0;
		}

		return (int) $wpdb->get_var( "SELECT COUNT(*) FROM $table_name" );
	}

	/**
	 * Get count of active blocks.
	 */
	public function get_active_blocks_count() {
		global $wpdb;
		// Count published posts containing our Gutenberg block
		$query = "SELECT COUNT(*) FROM $wpdb->posts 
			WHERE post_status = 'publish' 
			AND post_content LIKE '%wp-block-100prints-document%'";
		return (int) $wpdb->get_var( $query );
	}

	/**
	 * Get recent activity log entries.
	 */
	public function get_recent_activity( $limit = 10 ) {
		global $wpdb;
		$table_name = $wpdb->prefix . '100p_generation_log';

		if ( $wpdb->get_var( "SHOW TABLES LIKE '$table_name'" ) !== $table_name ) {
			return [];
		}

		$query = $wpdb->prepare(
			"SELECT * FROM $table_name ORDER BY created_at DESC LIMIT %d",
			$limit
		);

		return $wpdb->get_results( $query );
	}

	/**
	 * Get count of generations in the last 30 days.
	 */
	public function get_generations_last_30_days() {
		global $wpdb;
		$table_name = $wpdb->prefix . '100p_generation_log';

		if ( $wpdb->get_var( "SHOW TABLES LIKE '$table_name'" ) !== $table_name ) {
			return 0;
		}

		$query = "SELECT COUNT(*) FROM $table_name WHERE created_at >= DATE_SUB(NOW(), INTERVAL 30 DAY)";
		return (int) $wpdb->get_var( $query );
	}

	/**
	 * Get the success rate of generated documents.
	 */
	public function get_success_rate() {
		global $wpdb;
		$table_name = $wpdb->prefix . '100p_generation_log';

		if ( $wpdb->get_var( "SHOW TABLES LIKE '$table_name'" ) !== $table_name ) {
			return 100.0;
		}

		$total = $this->get_total_generations();
		if ( $total === 0 ) {
			return 100.0;
		}

		$success = (int) $wpdb->get_var( $wpdb->prepare(
			"SELECT COUNT(*) FROM $table_name WHERE status = %s",
			'success'
		) );

		return round( ( $success / $total ) * 100, 1 );
	}

	/**
	 * Get daily generation counts for the last 30 days.
	 */
	public function get_daily_counts_30_days() {
		global $wpdb;
		$table_name = $wpdb->prefix . '100p_generation_log';

		if ( $wpdb->get_var( "SHOW TABLES LIKE '$table_name'" ) !== $table_name ) {
			return [];
		}

		$query = "SELECT DATE(created_at) as date, COUNT(*) as count 
			FROM $table_name 
			WHERE created_at >= DATE_SUB(NOW(), INTERVAL 30 DAY) 
			GROUP BY DATE(created_at) 
			ORDER BY DATE(created_at) ASC";
		
		$results = $wpdb->get_results( $query, ARRAY_A );

		// Fill in missing dates to prevent blank graph segments
		$daily_data = [];
		for ( $i = 29; $i >= 0; $i-- ) {
			$date = date( 'Y-m-d', strtotime( "-$i days" ) );
			$daily_data[ $date ] = 0;
		}

		foreach ( $results as $row ) {
			if ( isset( $daily_data[ $row['date'] ] ) ) {
				$daily_data[ $row['date'] ] = (int) $row['count'];
			}
		}

		return $daily_data;
	}

	/**
	 * Get template usage breakdown.
	 */
	public function get_template_breakdown() {
		global $wpdb;
		$table_name = $wpdb->prefix . '100p_generation_log';

		if ( $wpdb->get_var( "SHOW TABLES LIKE '$table_name'" ) !== $table_name ) {
			return [];
		}

		$query = "SELECT template_id, template_name, COUNT(*) as count, MAX(created_at) as last_used 
			FROM $table_name 
			GROUP BY template_id 
			ORDER BY count DESC";

		return $wpdb->get_results( $query );
	}

	/**
	 * Get all logs for CSV exports.
	 */
	public function get_all_activity_logs() {
		global $wpdb;
		$table_name = $wpdb->prefix . '100p_generation_log';

		if ( $wpdb->get_var( "SHOW TABLES LIKE '$table_name'" ) !== $table_name ) {
			return [];
		}

		return $wpdb->get_results( "SELECT * FROM $table_name ORDER BY created_at DESC" );
	}
}
