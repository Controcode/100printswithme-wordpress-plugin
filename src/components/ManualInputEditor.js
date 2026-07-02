import { TextControl, ToggleControl, SelectControl } from '@wordpress/components';
import { __ } from '@wordpress/i18n';

export default function ManualInputEditor( { options = {}, onChange } ) {
	const updateOption = ( field, value ) => {
		onChange( {
			...options,
			[ field ]: value
		} );
	};

	return (
		<div className="hundredp-manual-input-editor" style={ { 
			background: '#FFFFFF', 
			padding: '16px', 
			border: '1px solid #EAEAEA', 
			borderRadius: '6px',
			marginTop: '12px',
			display: 'flex',
			flexDirection: 'column',
			gap: '12px'
		} }>
			<div style={ { 
				fontSize: '11px', 
				fontWeight: '600', 
				textTransform: 'uppercase', 
				letterSpacing: '0.05em', 
				color: '#787774',
				marginBottom: '4px'
			} }>
				{ __( 'Visitor Form Configuration', '100prints' ) }
			</div>

			<TextControl
				label={ __( 'Field Label', '100prints' ) }
				value={ options.label || '' }
				onChange={ ( val ) => updateOption( 'label', val ) }
				placeholder={ __( 'e.g., Enter your Full Name', '100prints' ) }
				__nextHasNoMarginBottom
			/>

			<TextControl
				label={ __( 'Placeholder', '100prints' ) }
				value={ options.placeholder || '' }
				onChange={ ( val ) => updateOption( 'placeholder', val ) }
				placeholder={ __( 'e.g., John Doe', '100prints' ) }
				__nextHasNoMarginBottom
			/>

			<SelectControl
				label={ __( 'Validation Type', '100prints' ) }
				value={ options.validation || 'text' }
				options={ [
					{ label: __( 'Text', '100prints' ), value: 'text' },
					{ label: __( 'Email', '100prints' ), value: 'email' },
					{ label: __( 'Number', '100prints' ), value: 'number' },
					{ label: __( 'Date', '100prints' ), value: 'date' },
					{ label: __( 'Long Text', '100prints' ), value: 'textarea' }
				] }
				onChange={ ( val ) => updateOption( 'validation', val ) }
				__nextHasNoMarginBottom
			/>

			<TextControl
				label={ __( 'Helper Text', '100prints' ) }
				value={ options.helperText || '' }
				onChange={ ( val ) => updateOption( 'helperText', val ) }
				help={ __( 'Optional text to guide the visitor.', '100prints' ) }
				__nextHasNoMarginBottom
			/>

			<div style={ { paddingTop: '8px' } }>
				<ToggleControl
					label={ __( 'Required Field', '100prints' ) }
					checked={ options.required || false }
					onChange={ ( val ) => updateOption( 'required', val ) }
				/>
			</div>
		</div>
	);
}
