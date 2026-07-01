<?php
/**
 * Admin templates page view.
 *
 * @package    100Prints
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

$conn_service = new Hundred_Prints_Connection_Service();
$template_service = new Hundred_Prints_Template_Service();

$is_connected = $conn_service->is_connected();
$templates = $template_service->get_all_templates();
?>

<div class="wrap hundredp-wrap" style="position: relative;">
	<?php
	// Load shared page header
	$args = [ 'title' => 'Templates' ];
	require HUNDRED_PRINTS_PATH . 'admin/partials/header.php';
	?>

	<!-- Search & Category Filters -->
	<?php if ( $is_connected ) : ?>
		<div class="hundredp-page-header" style="padding: 12px 28px; background: #fafafa;">
			<div class="hundredp-filter-bar" style="margin: 0; padding: 0; border: none; width: 100%; display: flex; justify-content: space-between;">
				<input type="text" class="hundredp-search-input" placeholder="Search templates..." id="hundredp-template-search" />
				<button type="button" class="hundredp-btn hundredp-btn-ghost hundredp-btn-sync">
					<i class="ph-bold ph-arrows-clockwise"></i> Sync Now
				</button>
			</div>
		</div>
	<?php endif; ?>

	<!-- Grid of Template Cards -->
	<?php if ( ! empty( $templates ) ) : ?>
		<section class="hundredp-template-grid">
			<?php
			foreach ( $templates as $template ) {
				$args = [ 'template' => $template ];
				require HUNDRED_PRINTS_PATH . 'admin/partials/template-card.php';
			}
			?>
		</section>
	<?php else : ?>
		<div style="padding: 80px 20px; text-align: center;">
			<i class="ph-bold ph-warning" style="font-size: 40px; color: var(--hundredp-muted); margin-bottom: 16px; display: block;"></i>
			<p style="font-size: 15px; color: var(--hundredp-muted);">No templates available.</p>
			<?php if ( $is_connected ) : ?>
				<button type="button" class="hundredp-btn hundredp-btn-primary hundredp-btn-sync" style="margin-top: 12px;">
					<i class="ph-bold ph-arrows-clockwise"></i> Sync Cloud Templates
				</button>
			<?php endif; ?>
		</div>
	<?php endif; ?>

	<!-- Template Preview Drawer Dialog -->
	<div class="hundredp-drawer">
		<div class="hundredp-drawer-header">
			<h3 class="hundredp-drawer-title">Template Preview</h3>
			<button class="hundredp-drawer-close" aria-label="Close">
				<i class="ph-bold ph-x"></i>
			</button>
		</div>
		<div class="hundredp-drawer-body">
			<!-- Canvas Preview Area -->
			<div class="hundredp-drawer-preview"></div>
			
			<div style="font-size: 13px; color: var(--hundredp-muted); line-height: 1.5;">
				<p>To use this template, open any page or post in the block editor, insert the <strong>100Prints Document</strong> block, and select this template.</p>
			</div>
		</div>
	</div>
</div>
