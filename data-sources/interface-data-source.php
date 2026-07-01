<?php
/**
 * Data Source Interface definition.
 *
 * @package    100Prints
 */

interface Hundred_Prints_Data_Source_Interface {

	/**
	 * Get the human-readable label for the data source.
	 *
	 * @return string Human label.
	 */
	public function get_label();

	/**
	 * Get all selectable sub-options.
	 *
	 * @return array Sub-options associative array [ 'key' => 'Label' ].
	 */
	public function get_sub_options();

	/**
	 * Resolve the mapped value for a variable.
	 *
	 * @param string $sub_key The sub-option key chosen by admin.
	 * @param array  $context Custom runtime data (post_id, user_id, etc.).
	 * @return mixed Resolved value.
	 */
	public function resolve( $sub_key, array $context );
}
