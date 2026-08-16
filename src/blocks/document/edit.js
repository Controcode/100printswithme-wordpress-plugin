import { __ } from '@wordpress/i18n';
import { useBlockProps, InspectorControls } from '@wordpress/block-editor';
import { PanelBody, ToggleControl, SelectControl, ColorPalette } from '@wordpress/components';
import { useEffect, useState } from '@wordpress/element';
import TemplatePicker from '../../components/template-picker';
import VariableMappingPanel from '../../components/VariableMappingPanel';
import OutputSettings from '../../components/OutputSettings';
import ButtonSettings from '../../components/ButtonSettings';
import PermissionSettings from '../../components/PermissionSettings';
import PreviewPanel from '../../components/PreviewPanel';

export default function Edit( { attributes, setAttributes } ) {
	const { templateId, variableMap, showPreview } = attributes;
	const [ selectedTemplate, setSelectedTemplate ] = useState( null );

	useEffect( () => {
		const settings = window.hundredPrintsSettings;
		if ( templateId || ! settings ) {
			return;
		}

		setAttributes( {
			outputFormat: settings.defaultFormat || attributes.outputFormat,
			renderQuality: settings.defaultQuality || attributes.renderQuality,
			renderSide: settings.defaultSide || attributes.renderSide,
			outputFilename: attributes.outputFilename || settings.filenamePattern || ''
		} );
	}, [] );

	const preset = attributes.appearancePreset || 'inherit';
	const blockProps = useBlockProps( {
		className: `wp-block-hundredprints-document hp-block-document hp-appearance--${preset}`
	} );

	const variables = selectedTemplate 
		? (selectedTemplate.sample_data?.header || selectedTemplate.sample_data?.headers || selectedTemplate.variables || []) 
		: [];

	return (
		<div { ...blockProps }>
			<InspectorControls>
				<PanelBody title={ __( 'Template Setup', '100prints' ) } initialOpen={ true }>
					<TemplatePicker 
						templateId={ templateId } 
						onChange={ ( val ) => setAttributes( { templateId: val } ) }
						onTemplateSelect={ setSelectedTemplate }
					/>
				</PanelBody>

				<VariableMappingPanel
					variables={ variables }
					mapping={ variableMap }
					onChange={ ( val ) => setAttributes( { variableMap: val } ) }
				/>

				<ButtonSettings 
					attributes={ attributes } 
					setAttributes={ setAttributes } 
				/>

				<PanelBody title={ __( 'Appearance', '100prints' ) } initialOpen={ false }>
					<SelectControl
						label={ __( 'Appearance Preset', '100prints' ) }
						value={ attributes.appearancePreset }
						options={ [
							{ label: __( 'Inherit (Theme default)', '100prints' ), value: 'inherit' },
							{ label: __( 'Solid', '100prints' ), value: 'solid' },
							{ label: __( 'Soft', '100prints' ), value: 'soft' },
							{ label: __( 'Outline', '100prints' ), value: 'outline' },
							{ label: __( 'Unstyled (Raw HTML)', '100prints' ), value: 'unstyled' },
						] }
						onChange={ ( val ) => setAttributes( { appearancePreset: val } ) }
						__nextHasNoMarginBottom
					/>
					<div style={{ marginTop: '16px' }}>
						<label style={{ display: 'block', fontSize: '11px', fontWeight: 500, textTransform: 'uppercase', marginBottom: '8px', color: '#1e1e1e' }}>
							{ __( 'Button Color', '100prints' ) }
						</label>
						<ColorPalette
							colors={[
								{ name: 'Blue', color: '#0369a1' },
								{ name: 'Red', color: '#dc2626' },
								{ name: 'Green', color: '#16a34a' },
								{ name: 'Yellow', color: '#ca8a04' },
								{ name: 'Purple', color: '#7e22ce' },
								{ name: 'Pink', color: '#db2777' },
								{ name: 'Gray', color: '#4b5563' },
								{ name: 'Black', color: '#000000' }
							]}
							value={ attributes.buttonColor }
							onChange={ ( val ) => setAttributes( { buttonColor: val } ) }
						/>
					</div>
				</PanelBody>

				<PanelBody title={ __( 'Display Settings', '100prints' ) } initialOpen={ false }>
					<ToggleControl
						label={ __( 'Show Live Preview Card', '100prints' ) }
						checked={ showPreview }
						onChange={ ( val ) => setAttributes( { showPreview: val } ) }
						help={ __( 'Display a configuration summary or document preview.', '100prints' ) }
					/>
					<ToggleControl
						label={ __( 'Show Live Preview Button', '100prints' ) }
						checked={ attributes.showPreviewButton }
						onChange={ ( val ) => setAttributes( { showPreviewButton: val } ) }
						help={ __( 'Show a button to open the preview in a modal.', '100prints' ) }
					/>
				</PanelBody>

				<PermissionSettings 
					attributes={ attributes } 
					setAttributes={ setAttributes } 
				/>

				<OutputSettings 
					attributes={ attributes } 
					setAttributes={ setAttributes } 
				/>
			</InspectorControls>

			<PreviewPanel 
				attributes={ attributes } 
				selectedTemplate={ selectedTemplate } 
			/>
		</div>
	);
}
