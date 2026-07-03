<?php
/**
 * Payload resolver service.
 *
 * Coordinates resolving variable mappings to concrete data at runtime.
 *
 * @package    100Prints
 */

class Hundred_Prints_Payload_Resolver {

	/**
	 * Mapped instances of all registered data sources.
	 *
	 * @var array
	 */
	private $sources = [];

	/**
	 * Class constructor.
	 */
	public function __construct() {
		$this->register_sources();
	}

	/**
	 * Register data source classes.
	 */
	private function register_sources() {
		require_once HUNDRED_PRINTS_PATH . 'data-sources/interface-data-source.php';
		require_once HUNDRED_PRINTS_PATH . 'data-sources/class-source-current-user.php';
		require_once HUNDRED_PRINTS_PATH . 'data-sources/class-source-user-meta.php';
		require_once HUNDRED_PRINTS_PATH . 'data-sources/class-source-manual.php';
		require_once HUNDRED_PRINTS_PATH . 'data-sources/class-source-site-settings.php';
		require_once HUNDRED_PRINTS_PATH . 'data-sources/class-source-system.php';
		require_once HUNDRED_PRINTS_PATH . 'data-sources/class-source-custom-fields.php';

		$this->sources = [
			'current_user'  => new Hundred_Prints_Source_Current_User(),
			'user_meta'     => new Hundred_Prints_Source_User_Meta(),
			'manual'        => new Hundred_Prints_Source_Manual(),
			'site_settings' => new Hundred_Prints_Source_Site_Settings(),
			'system'        => new Hundred_Prints_Source_System(),
			'custom_fields' => new Hundred_Prints_Source_Custom_Fields(),
		];
	}

	/**
	 * Resolve variables map to final values.
	 *
	 * @param array $variable_map The variables mapping rule sets.
	 * @param int   $post_id      The current post/page context ID.
	 * @return array Mapped payload keys and resolved values.
	 */
	public function resolve( array $variable_map, $post_id = 0 ) {
		$payload = [];
		$context = [
			'post_id' => absint( $post_id ),
			'user_id' => get_current_user_id(),
		];

		foreach ( $variable_map as $var_name => $rule ) {
			$source_key = isset( $rule['source'] ) ? $rule['source'] : 'manual';
			$sub_key    = isset( $rule['sub_key'] ) ? $rule['sub_key'] : '';
			
			// Inject rule configuration to allow static manual fallback
			$context['staticValue'] = isset( $rule['staticValue'] ) ? $rule['staticValue'] : '';
			$context['rule'] = $rule;
			$context['source'] = $source_key;

			if ( isset( $this->sources[ $source_key ] ) ) {
				$resolved_value = $this->sources[ $source_key ]->resolve( $sub_key, $context );
				$payload[ $var_name ] = apply_filters( '100prints_resolve_variable_value', $resolved_value, $rule, $post_id );
			} else {
				$payload[ $var_name ] = apply_filters( '100prints_resolve_variable_value', '', $rule, $post_id );
			}
		}

		return $payload;
	}
}
