import { PanelBody, ToggleControl, SelectControl } from '@wordpress/components';
import { __ } from '@wordpress/i18n';
import { useState } from '@wordpress/element';

export default function PermissionSettings( { attributes, setAttributes } ) {
	const { requireLogin, allowedRoles } = attributes;
	
	// Ensure allowedRoles is always an array
	const safeRoles = Array.isArray( allowedRoles ) ? allowedRoles : [];

	const rolesOptions = [
		{ label: __( 'Administrator', '100prints' ), value: 'administrator' },
		{ label: __( 'Editor', '100prints' ), value: 'editor' },
		{ label: __( 'Author', '100prints' ), value: 'author' },
		{ label: __( 'Contributor', '100prints' ), value: 'contributor' },
		{ label: __( 'Subscriber', '100prints' ), value: 'subscriber' }
	];

	return (
		<PanelBody title={ __( 'Access & Permissions', '100prints' ) } initialOpen={ false }>
			<ToggleControl
				label={ __( 'Require Login', '100prints' ) }
				checked={ requireLogin }
				onChange={ ( val ) => {
					setAttributes( { requireLogin: val } );
					if ( ! val ) {
						// Reset roles if login is not required
						setAttributes( { allowedRoles: [] } );
					}
				} }
				help={ __( 'Only allow logged-in users to download the document.', '100prints' ) }
			/>

			{ requireLogin && (
				<SelectControl
					multiple
					label={ __( 'Allowed Roles', '100prints' ) }
					value={ safeRoles }
					options={ rolesOptions }
					onChange={ ( val ) => setAttributes( { allowedRoles: val } ) }
					help={ __( 'Hold Ctrl/Cmd to select multiple. Leave empty to allow any logged-in user.', '100prints' ) }
				/>
			) }
		</PanelBody>
	);
}
