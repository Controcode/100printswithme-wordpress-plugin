<?php
/**
 * Admin dashboard page view.
 *
 * @package    100Prints
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

$conn_service = new Hundred_Prints_Connection_Service();
$template_service = new Hundred_Prints_Template_Service();
$analytics_service = new Hundred_Prints_Analytics_Service();

$is_connected = $conn_service->is_connected();
$workspace_info = $conn_service->get_workspace_info();

// Fetch stat values
$templates_count = count( $template_service->get_all_templates() );
$total_generations = $analytics_service->get_total_generations();
$active_blocks_count = $analytics_service->get_active_blocks_count();
$last_sync_time = get_option( '100p_last_sync_time', 'Never' );
if ( is_numeric( $last_sync_time ) ) {
	$last_sync_time = human_time_diff( $last_sync_time, current_time( 'timestamp' ) ) . ' ago';
}

$recent_activity = $analytics_service->get_recent_activity( 10 );
?>

<div class="wrap hundredp-wrap">
	<?php
	// Load shared page header
	$args = [ 'title' => 'Dashboard' ];
	require HUNDRED_PRINTS_PATH . 'admin/partials/header.php';

	// Check if welcome banner should render
	if ( isset( $_GET['welcome'] ) && $_GET['welcome'] == 1 ) :
		?>
		<div class="hundredp-welcome-banner">
			<button class="hundredp-welcome-dismiss" aria-label="Dismiss">
				<i class="ph-bold ph-x"></i>
			</button>
			<h2><i class="ph-bold ph-sparkles" style="color: var(--hundredp-accent)"></i> Welcome to 100Prints Document!</h2>
			<p>Generate personalized certificates, ID cards, tickets and PDFs directly from your WordPress site.</p>
			<div class="hundredp-welcome-banner-actions">
				<a href="<?php echo esc_url( admin_url( 'admin.php?page=100prints-templates' ) ); ?>" class="hundredp-btn hundredp-btn-primary">Browse Templates</a>
				<a href="<?php echo esc_url( admin_url( 'admin.php?page=100prints-connections' ) ); ?>" class="hundredp-btn hundredp-btn-ghost">Setup Connection</a>
			</div>
		</div>
		<?php
	endif;
	?>

	<!-- 4 Column Stats Grid -->
	<section class="hundredp-stat-grid">
		<div class="hundredp-stat-card">
			<h3>Templates Available</h3>
			<p class="hundredp-stat-value"><?php echo esc_html( $templates_count ); ?></p>
		</div>
		<div class="hundredp-stat-card">
			<h3>Documents Generated</h3>
			<p class="hundredp-stat-value"><?php echo esc_html( $total_generations ); ?></p>
		</div>
		<div class="hundredp-stat-card">
			<h3>Active Blocks</h3>
			<p class="hundredp-stat-value"><?php echo esc_html( $active_blocks_count ); ?></p>
		</div>
		<div class="hundredp-stat-card">
			<h3>Last Sync</h3>
			<p class="hundredp-stat-value" style="font-size: 18px; font-weight: 600; margin-top: 8px;">
				<?php echo esc_html( $last_sync_time ); ?>
			</p>
		</div>
	</section>

	<!-- Dashboard Layout Columns -->
	<div class="hundredp-dashboard-body">
		<!-- Column 1: Recent Activity -->
		<section class="hundredp-panel">
			<h2>Recent Activity</h2>
			<?php if ( ! empty( $recent_activity ) ) : ?>
				<table class="wp-list-table widefat fixed striped table-view-list" style="border:none; box-shadow:none; background:transparent;">
					<thead>
						<tr>
							<th style="padding: 8px 12px; font-weight:600; border-bottom:1px solid var(--hundredp-border);">Date</th>
							<th style="padding: 8px 12px; font-weight:600; border-bottom:1px solid var(--hundredp-border);">Template</th>
							<th style="padding: 8px 12px; font-weight:600; border-bottom:1px solid var(--hundredp-border);">Format</th>
							<th style="padding: 8px 12px; font-weight:600; border-bottom:1px solid var(--hundredp-border);">Status</th>
						</tr>
					</thead>
					<tbody>
						<?php foreach ( $recent_activity as $log ) : ?>
							<tr>
								<td style="padding: 12px; border-bottom: 1px solid var(--hundredp-border); font-size:13px; color:var(--hundredp-muted)">
									<?php echo esc_html( mysql2date( 'M j, Y, g:i a', $log->created_at ) ); ?>
								</td>
								<td style="padding: 12px; border-bottom: 1px solid var(--hundredp-border); font-size:13px; font-weight:500;">
									<?php echo esc_html( $log->template_name ); ?>
								</td>
								<td style="padding: 12px; border-bottom: 1px solid var(--hundredp-border); font-size:13px; font-family:var(--hundredp-mono);">
									<?php echo esc_html( strtoupper( $log->format ) ); ?>
								</td>
								<td style="padding: 12px; border-bottom: 1px solid var(--hundredp-border); font-size:13px;">
									<span class="hundredp-badge <?php echo $log->status === 'success' ? 'hundredp-badge-success' : 'hundredp-badge-error'; ?>">
										<?php echo esc_html( ucfirst( $log->status ) ); ?>
									</span>
								</td>
							</tr>
						<?php endforeach; ?>
					</tbody>
				</table>
			<?php else : ?>
				<p style="color:var(--hundredp-muted); font-size:13px; text-align:center; padding: 40px 0;">No documents generated yet. Add the 100Prints block to a page to start generating!</p>
			<?php endif; ?>
		</section>

		<!-- Column 2: Quick Actions -->
		<section class="hundredp-panel" style="display:flex; flex-direction:column; gap:16px;">
			<h2>Quick Actions</h2>
			
			<a href="<?php echo esc_url( admin_url( 'post-new.php?post_type=page' ) ); ?>" class="hundredp-btn hundredp-btn-primary hundredp-btn-full">
				<i class="ph-bold ph-plus"></i> Create New Page
			</a>
			
			<a href="<?php echo esc_url( admin_url( 'admin.php?page=100prints-templates' ) ); ?>" class="hundredp-btn hundredp-btn-ghost hundredp-btn-full">
				<i class="ph-bold ph-file-arrow-down"></i> Browse Templates
			</a>
			
			<?php if ( $is_connected ) : ?>
				<button type="button" class="hundredp-btn hundredp-btn-ghost hundredp-btn-full hundredp-btn-sync">
					<i class="ph-bold ph-arrows-clockwise"></i> Sync Cloud Templates
				</button>
			<?php endif; ?>
		</section>
	</div>
</div>
