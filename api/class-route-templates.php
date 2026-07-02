<?php
/**
 * Route handler for templates queries.
 *
 * @package    100Prints
 */

class Hundred_Prints_Route_Templates {

	/**
	 * Register routes.
	 */
	public function register_routes() {
		register_rest_route( '100prints/v1', '/templates', [
			[
				'methods'             => WP_REST_Server::READABLE,
				'callback'            => [ $this, 'get_templates' ],
				'permission_callback' => [ $this, 'get_permissions_check' ],
			],
		] );

		register_rest_route( '100prints/v1', '/template/(?P<id>[a-zA-Z0-9_-]+)', [
			[
				'methods'             => WP_REST_Server::READABLE,
				'callback'            => [ $this, 'get_template' ],
				'permission_callback' => '__return_true',
			],
		] );
	}

	/**
	 * Permission check callback.
	 */
	public function get_permissions_check( $request ) {
		return current_user_can( 'read' );
	}

	/**
	 * Get all templates.
	 */
	public function get_templates( $request ) {
		$template_service = new Hundred_Prints_Template_Service();
		$templates = $template_service->get_all_templates();
		return rest_ensure_response( $templates );
	}

	/**
	 * Get a specific template by ID.
	 */
	public function get_template( $request ) {
		$id = $request['id'];
		$template_service = new Hundred_Prints_Template_Service();
		$template = $template_service->get_template( $id );

		if ( is_wp_error( $template ) ) {
			return $template;
		}

		if ( ! $template ) {
			return new WP_Error( '100prints_not_found', 'Template not found', [ 'status' => 404 ] );
		}

		return rest_ensure_response( $template );
	}
}
