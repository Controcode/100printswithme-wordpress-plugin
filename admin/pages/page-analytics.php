<?php
/**
 * Admin analytics page view.
 *
 * @package    100Prints
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

$analytics_service = new Hundred_Prints_Analytics_Service();

$total_generations = $analytics_service->get_total_generations();
$generations_30_days = $analytics_service->get_generations_last_30_days();
$success_rate = $analytics_service->get_success_rate();
$daily_counts = $analytics_service->get_daily_counts_30_days();
$template_breakdown = $analytics_service->get_template_breakdown();
$recent_activity = $analytics_service->get_recent_activity( 20 );

// Calculate daily average
$daily_avg = count( $daily_counts ) ? round( array_sum( $daily_counts ) / count( $daily_counts ), 1 ) : 0;
?>

<div class="wrap hundredp-wrap">
	<?php
	// Load shared page header
	$args = [ 'title' => 'Analytics' ];
	require HUNDRED_PRINTS_PATH . 'admin/partials/header.php';
	?>

	<!-- 4 Column Analytics Stats Strip -->
	<section class="hundredp-stat-grid">
		<div class="hundredp-stat-card">
			<h3>Total Generations</h3>
			<p class="hundredp-stat-value"><?php echo esc_html( $total_generations ); ?></p>
		</div>
		<div class="hundredp-stat-card">
			<h3>Generations (30 Days)</h3>
			<p class="hundredp-stat-value"><?php echo esc_html( $generations_30_days ); ?></p>
		</div>
		<div class="hundredp-stat-card">
			<h3>Success Rate</h3>
			<p class="hundredp-stat-value"><?php echo esc_html( $success_rate ); ?>%</p>
		</div>
		<div class="hundredp-stat-card">
			<h3>Daily Average</h3>
			<p class="hundredp-stat-value"><?php echo esc_html( $daily_avg ); ?></p>
		</div>
	</section>

	<?php if ( $total_generations === 0 ) : ?>
		<div style="padding: 0 28px 28px 28px;">
			<section class="hundredp-panel hundredp-analytics-empty">
				<div>
					<i class="ph-bold ph-file-arrow-down"></i>
					<h2>No template downloads yet</h2>
					<p>Downloads will appear here after a visitor generates a document from a published 100Prints block. Bundled and cloud template downloads are logged locally when generation succeeds.</p>
					<a href="<?php echo esc_url( admin_url( 'admin.php?page=100prints-templates' ) ); ?>" class="hundredp-btn hundredp-btn-primary">
						<i class="ph-bold ph-files"></i> View Templates
					</a>
				</div>
			</section>
		</div>
	</div>
	<?php return; ?>
	<?php endif; ?>

	<div style="padding: 0 28px 28px 28px; display:flex; flex-direction:column; gap:24px;">
		<!-- SVG Chart Card -->
		<section class="hundredp-panel">
			<div style="display:flex; justify-content:space-between; align-items:center; margin-bottom: 20px;">
				<h2>Generations Over Time (Last 30 Days)</h2>
				<a href="<?php echo esc_url( rest_url( '100prints/v1/analytics?format=csv' ) ); ?>" class="hundredp-btn hundredp-btn-ghost">
					<i class="ph-bold ph-file-arrow-down"></i> Export CSV
				</a>
			</div>
			
			<!-- Inline SVG Bar Chart -->
			<div style="width:100%; height:200px; display:flex; align-items:flex-end; gap:8px; border-bottom: 1px solid var(--hundredp-border); padding-bottom:8px;">
				<?php
				$max_count = ! empty( $daily_counts ) ? max( $daily_counts ) : 0;
				if ( $max_count === 0 ) {
					$max_count = 1; // Prevent division by zero
				}

				foreach ( $daily_counts as $date => $count ) :
					$height_percent = ( $count / $max_count ) * 100;
					// Cap min height for visible bars
					if ( $count > 0 && $height_percent < 5 ) {
						$height_percent = 5;
					}
					$day = date( 'd', strtotime( $date ) );
					?>
					<div style="flex-grow:1; display:flex; flex-direction:column; align-items:center; height:100%; justify-content:flex-end;">
						<!-- Bar -->
						<div style="width:100%; height:<?php echo esc_attr( $height_percent ); ?>%; background:<?php echo $count > 0 ? 'var(--hundredp-accent)' : '#CBD5E1'; ?>; border-radius:3px 3px 0 0; min-height:<?php echo $count > 0 ? '4px' : '0'; ?>; transition:background 150ms ease;" title="<?php echo esc_attr( date( 'M j', strtotime( $date ) ) . ': ' . $count . ' generations' ); ?>"></div>
						<!-- Label -->
						<span style="font-size:10px; color:var(--hundredp-muted); margin-top:6px; font-family:var(--hundredp-mono);"><?php echo esc_html( $day ); ?></span>
					</div>
				<?php endforeach; ?>
			</div>
		</section>

		<!-- 2-column breakdown and log tables -->
		<div style="display:grid; grid-template-columns: 1fr 1fr; gap:24px;">
			<!-- Column 1: Template Breakdown -->
			<section class="hundredp-panel">
				<h2>Template Usage</h2>
				<?php if ( ! empty( $template_breakdown ) ) : ?>
					<table class="wp-list-table widefat fixed striped" style="border:none; box-shadow:none; background:transparent;">
						<thead>
							<tr>
								<th style="padding:8px; font-weight:600; border-bottom:1px solid var(--hundredp-border);">Template</th>
								<th style="padding:8px; font-weight:600; border-bottom:1px solid var(--hundredp-border); text-align:right;">Generations</th>
								<th style="padding:8px; font-weight:600; border-bottom:1px solid var(--hundredp-border); text-align:right;">Last Used</th>
							</tr>
						</thead>
						<tbody>
							<?php foreach ( $template_breakdown as $row ) : ?>
								<tr>
									<td style="padding:10px; font-size:13px; font-weight:500; border-bottom:1px solid var(--hundredp-border);">
										<?php echo esc_html( $row->template_name ); ?>
									</td>
									<td style="padding:10px; font-size:13px; text-align:right; border-bottom:1px solid var(--hundredp-border);">
										<?php echo esc_html( $row->count ); ?>
									</td>
									<td style="padding:10px; font-size:12px; color:var(--hundredp-muted); text-align:right; border-bottom:1px solid var(--hundredp-border);">
										<?php echo esc_html( human_time_diff( strtotime( $row->last_used ), current_time( 'timestamp' ) ) . ' ago' ); ?>
									</td>
								</tr>
							<?php endforeach; ?>
						</tbody>
					</table>
				<?php else : ?>
					<p style="color:var(--hundredp-muted); font-size:13px; text-align:center; padding:20px 0;">No templates logged.</p>
				<?php endif; ?>
			</section>

			<!-- Column 2: Log details -->
			<section class="hundredp-panel">
				<h2>Recent Generations Log</h2>
				<?php if ( ! empty( $recent_activity ) ) : ?>
					<table class="wp-list-table widefat fixed striped" style="border:none; box-shadow:none; background:transparent;">
						<thead>
							<tr>
								<th style="padding:8px; font-weight:600; border-bottom:1px solid var(--hundredp-border);">Date</th>
								<th style="padding:8px; font-weight:600; border-bottom:1px solid var(--hundredp-border);">Template</th>
								<th style="padding:8px; font-weight:600; border-bottom:1px solid var(--hundredp-border); text-align:right;">Status</th>
							</tr>
						</thead>
						<tbody>
							<?php foreach ( $recent_activity as $row ) : ?>
								<tr>
									<td style="padding:10px; font-size:12px; color:var(--hundredp-muted); border-bottom:1px solid var(--hundredp-border);">
										<?php echo esc_html( mysql2date( 'M j, g:i a', $row->created_at ) ); ?>
									</td>
									<td style="padding:10px; font-size:13px; font-weight:500; border-bottom:1px solid var(--hundredp-border);">
										<?php echo esc_html( $row->template_name ); ?>
									</td>
									<td style="padding:10px; font-size:13px; text-align:right; border-bottom:1px solid var(--hundredp-border);">
										<span class="hundredp-badge <?php echo $row->status === 'success' ? 'hundredp-badge-success' : 'hundredp-badge-error'; ?>">
											<?php echo esc_html( $row->status ); ?>
										</span>
									</td>
								</tr>
							<?php endforeach; ?>
						</tbody>
					</table>
				<?php else : ?>
					<p style="color:var(--hundredp-muted); font-size:13px; text-align:center; padding:20px 0;">No generation events recorded.</p>
				<?php endif; ?>
			</section>
		</div>
	</div>
</div>
