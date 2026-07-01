<?php
/**
 * Route handler for logging generation events.
 *
 * @package    100Prints
 */

class Hundred_Prints_Route_Log {

	/**
	 * Register routes.
	 */
	public function register_routes() {
		register_rest_route( '100prints/v1', '/log-generation', [
			[
				'methods'             => WP_REST_Server::CREATABLE,
				'callback'            => [ $this, 'log_generation' ],
				'permission_callback' => [ $this, 'permission_check' ],
			],
		] );
	}

	/**
	 * Permission check callback.
	 */
	public function permission_check( $request ) {
		return current_user_can( 'read' );
	}

	/**
	 * Log a generation event.
	 */
	public function log_generation( $request ) {
		$params = $request->get_json_params();
		$template_id = isset( $params['templateId'] ) ? hundred_prints_sanitize_template_id( $params['templateId'] ) : '';
		$status = isset( $params['status'] ) ? sanitize_key( $params['status'] ) : 'success';
		$format = isset( $params['format'] ) ? sanitize_key( $params['format'] ) : 'pdf';
		$page_id = isset( $params['pageId'] ) ? absint( $params['pageId'] ) : 0;

		if ( empty( $template_id ) ) {
			return new WP_Error( '100prints_bad_request', 'Missing template ID', [ 'status' => 400 ] );
		}

		$analytics_service = new Hundred_Prints_Analytics_Service();
		$analytics_service->log_generation( $template_id, $page_id, $format, $status );

		return rest_ensure_response( [ 'success' => true ] );
	}
}
