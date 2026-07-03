<?php
/**
 * Dynamic rendering for the 100Prints Document block.
 */

// Exit if accessed directly.
if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

$template_id = isset( $attributes['templateId'] ) ? sanitize_text_field( $attributes['templateId'] ) : '';
$settings = function_exists( 'hundred_prints_get_settings' ) ? hundred_prints_get_settings() : [];
$debug_mode = ! empty( $settings['debug_mode'] );

if ( $debug_mode ) {
	error_log( '100PRINTS RENDER EXECUTED. Template ID: ' . $template_id );
}

if ( empty( $template_id ) ) {
	if ( $debug_mode ) {
		error_log( '100PRINTS RENDER: Empty template id!' );
	}
	echo '<div style="padding:20px; border: 2px dashed red; color: red;">100Prints Block: No Template Selected. Attributes: ' . esc_html( wp_json_encode( $attributes ) ) . '</div>';
	return;
}

$allowed_formats = [ 'pdf', 'png' ];
$allowed_quality = [ 'draft', 'standard', 'high', 'ultra' ];
$allowed_sides = [ 'front', 'back', 'both' ];

$output_format = isset( $attributes['outputFormat'] ) ? sanitize_key( $attributes['outputFormat'] ) : ( $settings['default_format'] ?? 'pdf' );
$render_quality = isset( $attributes['renderQuality'] ) ? sanitize_key( $attributes['renderQuality'] ) : ( $settings['default_quality'] ?? 'high' );
$render_side = isset( $attributes['renderSide'] ) ? sanitize_key( $attributes['renderSide'] ) : ( $settings['default_side'] ?? 'both' );

$output_format = in_array( $output_format, $allowed_formats, true ) ? $output_format : ( $settings['default_format'] ?? 'pdf' );
$render_quality = in_array( $render_quality, $allowed_quality, true ) ? $render_quality : ( $settings['default_quality'] ?? 'high' );
$render_side = in_array( $render_side, $allowed_sides, true ) ? $render_side : ( $settings['default_side'] ?? 'both' );

$config = [
	'templateId'     => $template_id,
	'templateSource' => isset( $attributes['templateSource'] ) ? sanitize_key( $attributes['templateSource'] ) : 'bundled',
	'buttonLabel'    => isset( $attributes['buttonLabel'] ) ? sanitize_text_field( $attributes['buttonLabel'] ) : 'Download Document',
	'showPreview'    => isset( $attributes['showPreview'] ) ? (bool) $attributes['showPreview'] : false,
	'requireLogin'   => isset( $attributes['requireLogin'] ) ? (bool) $attributes['requireLogin'] : false,
	'outputFormat'   => $output_format,
	'renderQuality'  => $render_quality,
	'renderSide'     => $render_side,
	'outputFilename' => isset( $attributes['outputFilename'] ) && $attributes['outputFilename'] !== '' ? sanitize_text_field( $attributes['outputFilename'] ) : ( $settings['filename_pattern'] ?? '{template_name}_{date}' ),
	'variables'      => [],
];

$template_name = $template_id;
$template_variable_count = 0;
if ( class_exists( 'Hundred_Prints_Template_Service' ) ) {
	$template_service = new Hundred_Prints_Template_Service();
	$template_data = $template_service->get_template( $template_id );
	if ( is_array( $template_data ) ) {
		$template_name = isset( $template_data['name'] ) ? sanitize_text_field( $template_data['name'] ) : $template_name;
		if ( isset( $template_data['sample_data']['headers'] ) && is_array( $template_data['sample_data']['headers'] ) ) {
			$template_variable_count = count( $template_data['sample_data']['headers'] );
		} elseif ( isset( $template_data['variables'] ) && is_array( $template_data['variables'] ) ) {
			$template_variable_count = count( $template_data['variables'] );
		}
	}
}

$config['templateName'] = $template_name;
$config['variableCount'] = $template_variable_count;
$config['outputFilename'] = hundred_prints_format_filename(
	$config['outputFilename'],
	[
		'template_name' => $template_name,
		'template_id'   => $template_id,
		'post_title'    => get_the_ID() ? get_the_title( get_the_ID() ) : '',
		'post_id'       => get_the_ID() ?: '',
	]
);

// Resolve variables based on mapping
$variable_map = isset( $attributes['variableMap'] ) && is_array( $attributes['variableMap'] ) ? $attributes['variableMap'] : [];
$post_id = get_the_ID();
$user_id = get_current_user_id();
$current_user = $user_id ? wp_get_current_user() : null;

// Include the raw variableMap in config for the frontend to process manual inputs
$config['variableMap'] = $variable_map;

$stringify_value = static function ( $value ) {
	if ( is_scalar( $value ) || null === $value ) {
		return sanitize_text_field( (string) $value );
	}

	return sanitize_text_field( wp_json_encode( $value ) );
};

$read_array_key = static function ( $array, $key, $default = '' ) {
	return is_array( $array ) && isset( $array[ $key ] ) ? $array[ $key ] : $default;
};

foreach ( $variable_map as $mapping ) {
	if ( empty( $mapping['key'] ) || empty( $mapping['source'] ) ) {
		continue;
	}

	$key = sanitize_text_field( $mapping['key'] );
	$source = sanitize_key( $mapping['source'] );
	$value = '';

	switch ( $source ) {
		case 'static':
			$value = $read_array_key( $mapping, 'value' );
			break;

		case 'current_user':
			$user_field = sanitize_key( $read_array_key( $mapping, 'userField', 'display_name' ) );
			if ( $current_user ) {
				switch ( $user_field ) {
					case 'first_name':
					case 'last_name':
						$value = get_user_meta( $user_id, $user_field, true );
						break;
					case 'user_email':
					case 'user_login':
					case 'display_name':
					default:
						$value = isset( $current_user->{$user_field} ) ? $current_user->{$user_field} : $current_user->display_name;
						break;
				}
			}
			break;

		case 'post_data':
			$post_field = sanitize_key( $read_array_key( $mapping, 'postField', 'post_title' ) );
			switch ( $post_field ) {
				case 'post_excerpt':
					$value = $post_id ? get_the_excerpt( $post_id ) : '';
					break;
				case 'post_author_name':
					$author_id = $post_id ? get_post_field( 'post_author', $post_id ) : 0;
					$value = $author_id ? get_the_author_meta( 'display_name', $author_id ) : '';
					break;
				case 'post_date':
					$value = $post_id ? get_the_date( '', $post_id ) : '';
					break;
				case 'post_url':
					$value = $post_id ? get_permalink( $post_id ) : '';
					break;
				case 'post_id':
					$value = $post_id ? (string) $post_id : '';
					break;
				case 'post_title':
				default:
					$value = $post_id ? get_the_title( $post_id ) : '';
					break;
			}
			break;

		case 'site_info':
			$site_field = sanitize_key( $read_array_key( $mapping, 'siteField', 'name' ) );
			switch ( $site_field ) {
				case 'description':
				case 'url':
					$value = get_bloginfo( $site_field );
					break;
				case 'admin_email':
					$value = get_option( 'admin_email' );
					break;
				case 'language':
					$value = get_bloginfo( 'language' );
					break;
				case 'name':
				default:
					$value = get_bloginfo( 'name' );
					break;
			}
			break;

		case 'system':
			$system_field = sanitize_key( $read_array_key( $mapping, 'systemField', 'current_date' ) );
			switch ( $system_field ) {
				case 'current_date_long':
					$value = wp_date( get_option( 'date_format' ) );
					break;
				case 'current_time':
					$value = wp_date( get_option( 'time_format' ) );
					break;
				case 'current_year':
					$value = wp_date( 'Y' );
					break;
				case 'unique_id':
					$value = wp_unique_id( '100p-' );
					break;
				case 'current_date':
				default:
					$value = wp_date( 'Y-m-d' );
					break;
			}
			break;

		case 'post_meta':
			if ( ! empty( $mapping['metaKey'] ) && $post_id ) {
				$value = get_post_meta( $post_id, sanitize_key( $mapping['metaKey'] ), true );
			}
			break;

		case 'user_meta':
			if ( ! empty( $mapping['metaKey'] ) && $user_id ) {
				$value = get_user_meta( $user_id, sanitize_key( $mapping['metaKey'] ), true );
			}
			break;

		case 'query_param':
			if ( ! empty( $mapping['paramKey'] ) ) {
				$param_key = sanitize_key( $mapping['paramKey'] );
				$value = isset( $_GET[ $param_key ] ) ? wp_unslash( $_GET[ $param_key ] ) : '';
			}
			break;

		case 'cookie':
			if ( ! empty( $mapping['cookieKey'] ) ) {
				$cookie_key = sanitize_key( $mapping['cookieKey'] );
				$value = isset( $_COOKIE[ $cookie_key ] ) ? wp_unslash( $_COOKIE[ $cookie_key ] ) : '';
			}
			break;

		case 'request_context':
			$context_field = sanitize_key( $read_array_key( $mapping, 'contextField', 'page_url' ) );
			switch ( $context_field ) {
				case 'referrer':
					$value = wp_get_referer() ?: '';
					break;
				case 'ip_address':
					$value = isset( $_SERVER['REMOTE_ADDR'] ) ? wp_unslash( $_SERVER['REMOTE_ADDR'] ) : '';
					break;
				case 'user_agent':
					$value = isset( $_SERVER['HTTP_USER_AGENT'] ) ? wp_unslash( $_SERVER['HTTP_USER_AGENT'] ) : '';
					break;
				case 'page_url':
				default:
					$value = $post_id ? get_permalink( $post_id ) : home_url( add_query_arg( [] ) );
					break;
			}
			break;

		case 'manual':
		case 'manual_visitor_input':
			$manual_options = isset( $mapping['manualOptions'] ) && is_array( $mapping['manualOptions'] ) ? $mapping['manualOptions'] : [];
			$value = isset( $manual_options['defaultValue'] ) ? $manual_options['defaultValue'] : '';
			break;

		// Backwards compatibility with older saved mappings.
		case 'current_user_display_name':
			$value = $user_id ? wp_get_current_user()->display_name : '';
			break;
		case 'current_user_email':
			$value = $user_id ? wp_get_current_user()->user_email : '';
			break;
		case 'current_user_id':
			$value = $user_id ? (string) $user_id : '';
			break;
		case 'site_name':
			$value = get_bloginfo( 'name' );
			break;
		case 'site_url':
			$value = get_bloginfo( 'url' );
			break;
	}

	/**
	 * Filter the resolved variable value.
	 *
	 * @param mixed  $value   The resolved value.
	 * @param array  $mapping The mapping configuration for this variable.
	 * @param int    $post_id The current post ID.
	 */
	$value = apply_filters( '100prints_resolve_variable_value', $value, $mapping, $post_id );
	
	$config['variables'][ $key ] = $stringify_value( $value );
}

$wrapper_attributes = get_block_wrapper_attributes( [
	'class' => 'wp-block-100prints-document',
	'data-hundredp-config' => wp_json_encode( $config ),
] );

$button_variant = ! empty( $attributes['buttonVariant'] ) ? sanitize_key( $attributes['buttonVariant'] ) : 'primary';
$button_width = ! empty( $attributes['buttonWidth'] ) ? sanitize_key( $attributes['buttonWidth'] ) : 'auto';

// Parse button width class
$btn_classes = [ 'hundredp-block-btn' ];
if ( ! empty( $attributes['buttonWidth'] ) && $attributes['buttonWidth'] === 'full' ) {
	$btn_classes[] = 'hundredp-btn-full';
}
// Parse button variant class
$btn_classes[] = 'hundredp-btn-' . $button_variant;

ob_start();
?>
<div <?php echo $wrapper_attributes; ?>>
	<div class="hundredp-document-card">
		<?php if ( $config['showPreview'] ) : ?>
			<div class="hundredp-preview-summary-card">
				<div class="hundredp-preview-canvas">
					<div class="hundredp-sdk-mount-point hundredp-frontend-preview-wrap">
						<div class="hundredp-preview-loading"><?php esc_html_e( 'Preview opens before download.', '100prints' ); ?></div>
					</div>
				</div>
				<div class="hundredp-card-title-row">
					<span class="dashicons dashicons-media-document" aria-hidden="true"></span>
					<h4><?php echo esc_html( $template_name ); ?></h4>
				</div>
				<div class="hundredp-card-meta-grid">
					<div>
						<strong><?php esc_html_e( 'Format', '100prints' ); ?></strong>
						<?php echo esc_html( strtoupper( $config['outputFormat'] ) ); ?>
					</div>
					<div>
						<strong><?php esc_html_e( 'Variables mapped', '100prints' ); ?></strong>
						<?php echo esc_html( count( $config['variables'] ) . ' / ' . $template_variable_count ); ?>
					</div>
				</div>
			</div>
		<?php endif; ?>

		<form class="hundredp-manual-inputs-form"></form>

		<div class="hundredp-button-group">
			<?php if ( $config['showPreview'] ) : ?>
				<button class="hundredp-preview-btn <?php echo esc_attr( implode( ' ', $btn_classes ) ); ?>" type="button">
					<?php esc_html_e( 'Preview Document', '100prints' ); ?>
				</button>
			<?php endif; ?>
			
			<button class="hundredp-download-btn <?php echo esc_attr( implode( ' ', $btn_classes ) ); ?>" type="button">
				<?php echo esc_html( $config['buttonLabel'] ); ?>
			</button>
		</div>
	</div>
</div>
<?php
echo ob_get_clean();
