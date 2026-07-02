import { PanelBody, SelectControl, TextControl } from '@wordpress/components';
import { __ } from '@wordpress/i18n';

export default function OutputSettings( { attributes, setAttributes } ) {
	const { outputFormat, renderQuality, renderSide, outputFilename } = attributes;

	return (
		<PanelBody title={ __( 'Output Settings', '100prints' ) } initialOpen={ false }>
			<SelectControl
				label={ __( 'Format', '100prints' ) }
				value={ outputFormat }
				options={ [
					{ label: 'PDF', value: 'pdf' },
					{ label: 'PNG', value: 'png' },
					{ label: 'JPG', value: 'jpg' }
				] }
				onChange={ ( val ) => setAttributes( { outputFormat: val } ) }
			/>
			
			<SelectControl
				label={ __( 'Quality', '100prints' ) }
				value={ renderQuality }
				options={ [
					{ label: 'High (Print)', value: 'high' },
					{ label: 'Standard (Web)', value: 'standard' }
				] }
				onChange={ ( val ) => setAttributes( { renderQuality: val } ) }
			/>

			<SelectControl
				label={ __( 'Render Side', '100prints' ) }
				value={ renderSide }
				options={ [
					{ label: 'Both', value: 'both' },
					{ label: 'Front Only', value: 'front' },
					{ label: 'Back Only', value: 'back' }
				] }
				onChange={ ( val ) => setAttributes( { renderSide: val } ) }
			/>

			<TextControl
				label={ __( 'Output Filename', '100prints' ) }
				value={ outputFilename }
				onChange={ ( val ) => setAttributes( { outputFilename: val } ) }
				placeholder={ __( 'e.g., {post_title}-document', '100prints' ) }
				help={ __( 'Leave blank to use default. You can use dynamic tags like {post_title}.', '100prints' ) }
			/>
		</PanelBody>
	);
}
