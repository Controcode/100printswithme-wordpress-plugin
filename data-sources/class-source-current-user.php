<?php
/**
 * Current user data source handler.
 *
 * @package    100Prints
 */

class Hundred_Prints_Source_Current_User implements Hundred_Prints_Data_Source_Interface {

	public function get_label() {
		return 'Current User';
	}

	public function get_sub_options() {
		return [
			'display_name' => 'Display Name',
			'user_email'   => 'Email Address',
			'first_name'   => 'First Name',
			'last_name'    => 'Last Name',
			'user_login'   => 'Username',
			'user_id'      => 'User ID',
			'avatar_url'   => 'Profile Picture URL',
		];
	}

	public function resolve( $sub_key, array $context ) {
		$user_id = isset( $context['user_id'] ) ? absint( $context['user_id'] ) : get_current_user_id();
		
		if ( ! $user_id ) {
			return '';
		}

		$user = get_userdata( $user_id );
		if ( ! $user ) {
			return '';
		}

		switch ( $sub_key ) {
			case 'display_name':
				return $user->display_name;
			case 'user_email':
				return $user->user_email;
			case 'first_name':
				return get_user_meta( $user_id, 'first_name', true ) ?: $user->first_name;
			case 'last_name':
				return get_user_meta( $user_id, 'last_name', true ) ?: $user->last_name;
			case 'user_login':
				return $user->user_login;
			case 'user_id':
				return (string) $user_id;
			case 'avatar_url':
				return get_avatar_url( $user_id, [ 'size' => 120 ] );
			default:
				return '';
		}
	}
}
