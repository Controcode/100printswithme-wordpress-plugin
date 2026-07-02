<?php
/**
 * Loader class for setting up admin navigation, settings, and assets.
 *
 * @package    100Prints
 */

class Hundred_Prints_Admin_Loader {

	/**
	 * Register admin navigation menu items.
	 */
	public function register_admin_pages() {
		// Base64 encoded logo mark
		$icon_svg = 'data:image/svg+xml;base64,' . base64_encode( '
			<svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
				<path d="M19 3H5C3.9 3 3 3.9 3 5V19C3 20.1 3.9 21 5 21H19C20.1 21 21 20.1 21 19V5C21 3.9 20.1 3 19 3ZM19 19H5V5H19V19ZM12 6C9.79 6 8 7.79 8 10C8 12.21 9.79 14 12 14C14.21 14 16 12.21 16 10C16 7.79 14.21 6 12 6ZM12 12C10.9 12 10 11.1 10 10C10 8.9 10.9 8 12 8C13.1 8 14 8.9 14 10C14 11.1 13.1 12 12 12Z" fill="#0F172A"/>
			</svg>
		' );

		// Top-level Menu
		add_menu_page(
			'100Prints',
			'100Prints',
			'manage_options',
			'100prints',
			[ $this, 'render_dashboard_page' ],
			$icon_svg,
			80
		);

		// Submenus
		add_submenu_page(
			'100prints',
			'Dashboard',
			'Dashboard',
			'manage_options',
			'100prints',
			[ $this, 'render_dashboard_page' ]
		);

		add_submenu_page(
			'100prints',
			'Templates',
			'Templates',
			'manage_options',
			'100prints-templates',
			[ $this, 'render_templates_page' ]
		);

		add_submenu_page(
			'100prints',
			'Analytics',
			'Analytics',
			'manage_options',
			'100prints-analytics',
			[ $this, 'render_analytics_page' ]
		);

		add_submenu_page(
			'100prints',
			'Connections',
			'Connections',
			'manage_options',
			'100prints-connections',
			[ $this, 'render_connections_page' ]
		);

		add_submenu_page(
			'100prints',
			'Settings',
			'Settings',
			'manage_options',
			'100prints-settings',
			[ $this, 'render_settings_page' ]
		);

		add_submenu_page(
			'100prints',
			'Help & Support',
			'Help & Support',
			'manage_options',
			'100prints-help',
			[ $this, 'render_help_page' ]
		);
	}

	/**
	 * Enqueue stylesheet and script files.
	 *
	 * @param string $hook The current admin page screen ID.
	 */
	public function enqueue_admin_assets( $hook ) {
		// Only enqueue on our plugin pages (case-insensitive check)
		if ( stripos( $hook, '100prints' ) === false ) {
			return;
		}

		// Google Font (Plus Jakarta Sans)
		wp_enqueue_style( '100prints-font', 'https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@300;400;500;600;700&display=swap', [], null );

		// CSS icons (Phosphor)
		wp_enqueue_style( 'phosphor-icons', 'https://cdn.jsdelivr.net/npm/phosphor-icons@1.4.2/src/css/icons.css', [], '1.4.2' );

		// Custom admin styles
		wp_enqueue_style( '100prints-admin-css', HUNDRED_PRINTS_URL . 'assets/admin/admin.css', [], filemtime( HUNDRED_PRINTS_PATH . 'assets/admin/admin.css' ) );

		$sdk_path    = HUNDRED_PRINTS_PATH . 'assets/js/wordpress-sdk.umd.js';
		$compat_path = HUNDRED_PRINTS_PATH . 'assets/js/sdk-compat.js';

		// Enqueue the SDK preview scripts on plugin admin pages.
		wp_enqueue_script( '100prints-sdk', HUNDRED_PRINTS_URL . 'assets/js/wordpress-sdk.umd.js', [], file_exists( $sdk_path ) ? filemtime( $sdk_path ) : HUNDRED_PRINTS_VERSION, true );
		wp_script_add_data( '100prints-sdk', 'defer', true );
		wp_enqueue_script( '100prints-sdk-compat', HUNDRED_PRINTS_URL . 'assets/js/sdk-compat.js', [ '100prints-sdk' ], file_exists( $compat_path ) ? filemtime( $compat_path ) : HUNDRED_PRINTS_VERSION, true );
		wp_script_add_data( '100prints-sdk-compat', 'defer', true );

		// Custom admin JS
		wp_enqueue_script( '100prints-admin-js', HUNDRED_PRINTS_URL . 'assets/admin/admin.js', [ 'jquery', '100prints-sdk-compat' ], filemtime( HUNDRED_PRINTS_PATH . 'assets/admin/admin.js' ), true );

		// Localize for AJAX calls
		wp_localize_script( '100prints-admin-js', 'hundredPrintsAdmin', [
			'ajaxUrl' => admin_url( 'admin-ajax.php' ),
			'restUrl' => esc_url_raw( rest_url( '100prints/v1/' ) ),
			'nonce'   => wp_create_nonce( 'wp_rest' ),
		] );
	}

	/**
	 * Handle redirect to dashboard page on initial activation.
	 */
	public function handle_welcome_redirect() {
		if ( get_transient( '100prints_welcome' ) && ! isset( $_GET['activate-multi'] ) ) {
			delete_transient( '100prints_welcome' );
			wp_safe_redirect( admin_url( 'admin.php?page=100prints&welcome=1' ) );
			exit;
		}
	}

	/**
	 * Register settings for settings page.
	 */
	public function register_plugin_settings() {
		register_setting( '100p_settings_group', '100p_settings', [
			'sanitize_callback' => [ $this, 'sanitize_settings' ]
		] );
	}

	/**
	 * Sanitize plugin settings array.
	 */
	public function sanitize_settings( $input ) {
		$sanitized = [];
		if ( isset( $input['default_quality'] ) ) {
			$sanitized['default_quality'] = sanitize_key( $input['default_quality'] );
		}
		if ( isset( $input['default_format'] ) ) {
			$sanitized['default_format'] = sanitize_key( $input['default_format'] );
		}
		if ( isset( $input['default_side'] ) ) {
			$sanitized['default_side'] = sanitize_key( $input['default_side'] );
		}
		if ( isset( $input['cache_ttl_hours'] ) ) {
			$sanitized['cache_ttl_hours'] = absint( $input['cache_ttl_hours'] );
		}
		if ( isset( $input['log_enabled'] ) ) {
			$sanitized['log_enabled'] = (bool) $input['log_enabled'];
		}
		if ( isset( $input['log_retention_days'] ) ) {
			$sanitized['log_retention_days'] = absint( $input['log_retention_days'] );
		}
		if ( isset( $input['preload_sdk_globally'] ) ) {
			$sanitized['preload_sdk_globally'] = (bool) $input['preload_sdk_globally'];
		}
		if ( isset( $input['debug_mode'] ) ) {
			$sanitized['debug_mode'] = (bool) $input['debug_mode'];
		}
		if ( isset( $input['filename_pattern'] ) ) {
			$sanitized['filename_pattern'] = sanitize_text_field( $input['filename_pattern'] );
		}
		return $sanitized;
	}

	// ── Render templates for pages ────────────────────────────

	public function render_dashboard_page() {
		require_once HUNDRED_PRINTS_PATH . 'admin/pages/page-dashboard.php';
	}

	public function render_templates_page() {
		require_once HUNDRED_PRINTS_PATH . 'admin/pages/page-templates.php';
	}

	public function render_analytics_page() {
		require_once HUNDRED_PRINTS_PATH . 'admin/pages/page-analytics.php';
	}

	public function render_connections_page() {
		require_once HUNDRED_PRINTS_PATH . 'admin/pages/page-connections.php';
	}

	public function render_settings_page() {
		require_once HUNDRED_PRINTS_PATH . 'admin/pages/page-settings.php';
	}

	public function render_help_page() {
		require_once HUNDRED_PRINTS_PATH . 'admin/pages/page-help.php';
	}
}
