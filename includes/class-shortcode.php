<?php
/**
 * Shortcode handler for [100prints] fallback rendering.
 *
 * @package    100Prints
 */

class Hundred_Prints_Shortcode {

	/**
	 * Render shortcode output.
	 */
	public function render_shortcode( $atts ) {
		$args = shortcode_atts( [
			'template'     => '',
			'button_label' => 'Download Document',
			'show_preview' => '0',
			'require_login' => '0',
		], $atts, '100prints' );

		$template_id = hundred_prints_sanitize_template_id( $args['template'] );
		if ( empty( $template_id ) ) {
			return '<p style="color:red; font-size:12px;">[100Prints: Missing template ID]</p>';
		}

		// Resolve template details to determine if cloud/bundled
		$template_service = new Hundred_Prints_Template_Service();
		$template = $template_service->get_template( $template_id );
		if ( ! $template || is_wp_error( $template ) ) {
			return '<p style="color:red; font-size:12px;">[100Prints: Template not found]</p>';
		}

		$source = isset( $template['source'] ) ? $template['source'] : 'bundled';
		$settings = hundred_prints_get_settings();
		$template_name = isset( $template['name'] ) ? sanitize_text_field( $template['name'] ) : $template_id;

		// Construct variable map with simple default settings (system/manual mapping)
		$variables = isset( $template['variables'] ) ? $template['variables'] : [];
		$variable_map = [];
		foreach ( $variables as $var ) {
			// Apply smart heuristic mapping defaults
			if ( in_array( $var, [ 'name', 'fullname', 'display_name' ] ) ) {
				$variable_map[ $var ] = [ 'source' => 'current_user', 'sub_key' => 'display_name' ];
			} elseif ( in_array( $var, [ 'email', 'user_email' ] ) ) {
				$variable_map[ $var ] = [ 'source' => 'current_user', 'sub_key' => 'user_email' ];
			} elseif ( in_array( $var, [ 'date', 'created_at' ] ) ) {
				$variable_map[ $var ] = [ 'source' => 'system', 'sub_key' => 'current_date_long' ];
			} else {
				$variable_map[ $var ] = [ 'source' => 'manual', 'staticValue' => '[' . $var . ']' ];
			}
		}

		$config = [
			'templateId'     => $template_id,
			'templateSource' => $source,
			'variableMap'    => $variable_map,
			'buttonLabel'    => sanitize_text_field( $args['button_label'] ),
			'showPreview'    => (bool) $args['show_preview'],
			'requireLogin'   => (bool) $args['require_login'],
			'outputFormat'   => $settings['default_format'],
			'renderQuality'  => $settings['default_quality'],
			'renderSide'     => $settings['default_side'],
			'templateName'   => $template_name,
			'outputFilename' => hundred_prints_format_filename(
				$settings['filename_pattern'],
				[
					'template_name' => $template_name,
					'template_id'   => $template_id,
				]
			),
		];

		// Ensure visitor assets (scripts & styles) are enqueued
		$block_loader = new Hundred_Prints_Block_Loader();
		$block_loader->force_enqueue_frontend_assets();

		// Renders identical block structure to ensure frontend.js handles it seamlessly
		ob_start();
		?>
		<div class="wp-block-100prints-document" data-hundredp-config="<?php echo esc_attr( wp_json_encode( $config ) ); ?>" style="margin: 20px 0;">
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
}
