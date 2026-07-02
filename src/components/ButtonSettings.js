import { PanelBody, TextControl, SelectControl } from '@wordpress/components';
import { __ } from '@wordpress/i18n';

export default function ButtonSettings( { attributes, setAttributes } ) {
	const { buttonLabel, buttonIcon, buttonVariant, buttonWidth } = attributes;

	const iconOptions = [
		{ label: __( 'None', '100prints' ), value: 'none' },
		{ label: __( 'Download', '100prints' ), value: 'download' },
		{ label: __( 'PDF', '100prints' ), value: 'pdf' },
		{ label: __( 'Print', '100prints' ), value: 'printer' },
		{ label: __( 'Arrow Down', '100prints' ), value: 'arrow-down-alt2' },
		{ label: __( 'Document', '100prints' ), value: 'media-document' },
		{ label: __( 'Certificate', '100prints' ), value: 'awards' }
	];

	return (
		<PanelBody title={ __( 'Button Settings', '100prints' ) } initialOpen={ false }>
			<TextControl
				label={ __( 'Button Label', '100prints' ) }
				value={ buttonLabel }
				onChange={ ( val ) => setAttributes( { buttonLabel: val } ) }
			/>
			
			<SelectControl
				label={ __( 'Button Icon', '100prints' ) }
				value={ buttonIcon }
				options={ iconOptions }
				onChange={ ( val ) => setAttributes( { buttonIcon: val } ) }
			/>

			<SelectControl
				label={ __( 'Button Variant', '100prints' ) }
				value={ buttonVariant }
				options={ [
					{ label: __( 'Primary (Solid)', '100prints' ), value: 'primary' },
					{ label: __( 'Secondary (Outline)', '100prints' ), value: 'secondary' },
					{ label: __( 'Text Only', '100prints' ), value: 'text' }
				] }
				onChange={ ( val ) => setAttributes( { buttonVariant: val } ) }
			/>

			<SelectControl
				label={ __( 'Button Width', '100prints' ) }
				value={ buttonWidth }
				options={ [
					{ label: __( 'Auto (Fit content)', '100prints' ), value: 'auto' },
					{ label: __( 'Full Width', '100prints' ), value: 'full' }
				] }
				onChange={ ( val ) => setAttributes( { buttonWidth: val } ) }
			/>
		</PanelBody>
	);
}
