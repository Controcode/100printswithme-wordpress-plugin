<?php
/**
 * Shared page header partial.
 *
 * @package    100Prints
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

$title = isset( $args['title'] ) ? $args['title'] : '100Prints';
?>

<header class="hundredp-page-header">
	<h1><?php echo esc_html( $title ); ?></h1>
	<?php
	// Load status bar partial
	require HUNDRED_PRINTS_PATH . 'admin/partials/status-bar.php';
	?>
</header>
