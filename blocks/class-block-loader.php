<?php
/**
 * Gutenberg block server-side loader.
 *
 * @package    100Prints
 */

class Hundred_Prints_Block_Loader {

	/**
	 * Track if visitor assets have been enqueued to prevent duplicate enqueues.
	 *
	 * @var bool
	 */
	private static $assets_enqueued = false;

	/**
	 * Register Gutenberg blocks.
	 */
	public function register_blocks() {
		if ( ! function_exists( 'register_block_type' ) ) {
			return;
		}

		// Register block type using block.json configuration metadata
		register_block_type( HUNDRED_PRINTS_PATH . 'blocks/block.json', [
			'render_callback' => [ $this, 'render_block' ],
		] );
	}

	/**
	 * Block render callback.
	 *
	 * @param array  $attributes The block attributes.
	 * @param string $content    The static block content.
	 * @return string HTML output.
	 */
	public function render_block( $attributes, $content ) {
		$template_id = isset( $attributes['templateId'] ) ? hundred_prints_sanitize_template_id( $attributes['templateId'] ) : '';
		if ( empty( $template_id ) ) {
			return '';
		}

		$config = [
			'templateId'     => $template_id,
			'templateSource' => isset( $attributes['templateSource'] ) ? sanitize_key( $attributes['templateSource'] ) : 'bundled',
			'variableMap'    => isset( $attributes['variableMap'] ) ? $attributes['variableMap'] : [],
			'buttonLabel'    => isset( $attributes['buttonLabel'] ) ? sanitize_text_field( $attributes['buttonLabel'] ) : 'Download Document',
			'showPreview'    => isset( $attributes['showPreview'] ) ? (bool) $attributes['showPreview'] : false,
			'requireLogin'   => isset( $attributes['requireLogin'] ) ? (bool) $attributes['requireLogin'] : false,
			'outputFormat'   => isset( $attributes['outputFormat'] ) ? sanitize_key( $attributes['outputFormat'] ) : 'pdf',
			'renderQuality'  => isset( $attributes['renderQuality'] ) ? sanitize_key( $attributes['renderQuality'] ) : 'high',
			'renderSide'     => isset( $attributes['renderSide'] ) ? sanitize_key( $attributes['renderSide'] ) : 'both',
		];

		// Force enqueue frontend scripts for blocks loaded dynamically/in pages
		$this->force_enqueue_frontend_assets();

		ob_start();
		?>
		<div class="wp-block-100prints-document" data-hundredp-config="<?php echo esc_attr( wp_json_encode( $config ) ); ?>">
			<?php if ( $config['showPreview'] ) : ?>
				<div class="hundredp-preview-wrap"></div>
			<?php endif; ?>
			
			<button class="hundredp-download-btn" type="button">
				<?php echo esc_html( $config['buttonLabel'] ); ?>
			</button>
		</div>
		<?php
		return ob_get_clean();
	}

	/**
	 * Enqueue visitor scripts and styles only on pages containing the block.
	 */
	public function enqueue_frontend_assets() {
		// Only enqueue if block is active in the page
		if ( ! has_block( '100prints/document' ) ) {
			return;
		}

		$this->force_enqueue_frontend_assets();
	}

	/**
	 * Force enqueue assets (used by block render callback and shortcode fallback).
	 */
	public function force_enqueue_frontend_assets() {
		if ( self::$assets_enqueued ) {
			return;
		}

		// CSS icons (Phosphor)
		wp_enqueue_style( 'phosphor-icons', 'https://cdn.jsdelivr.net/npm/phosphor-icons@1.4.2/src/css/icons.css', [], '1.4.2' );

		// Custom frontend CSS styles
		wp_enqueue_style( '100prints-block-css', HUNDRED_PRINTS_URL . 'blocks/document/frontend.css', [], HUNDRED_PRINTS_VERSION );

		// Enqueue the SDK preview scripts
		wp_enqueue_script( '100prints-sdk', HUNDRED_PRINTS_URL . 'assets/js/wordpress-sdk.umd.js', [], HUNDRED_PRINTS_VERSION, true );
		wp_script_add_data( '100prints-sdk', 'defer', true );

		// Enqueue public frontend runtime script
		wp_enqueue_script( '100prints-block-js', HUNDRED_PRINTS_URL . 'blocks/document/frontend.js', [ '100prints-sdk' ], HUNDRED_PRINTS_VERSION, true );
		wp_script_add_data( '100prints-block-js', 'defer', true );

		// Localize parameters
		wp_localize_script( '100prints-block-js', 'hundredPrintsData', [
			'restUrl' => esc_url_raw( rest_url( '100prints/v1/' ) ),
			'nonce'   => wp_create_nonce( 'wp_rest' ),
			'postId'  => get_the_ID() ?: 0,
		] );

		self::$assets_enqueued = true;
	}
}
