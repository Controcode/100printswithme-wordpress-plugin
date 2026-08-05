import { useBlockProps, InspectorControls } from '@wordpress/block-editor';
import { PanelBody, TextControl, SelectControl, ToggleControl, Button } from '@wordpress/components';
import { __ } from '@wordpress/i18n';
import { useState } from '@wordpress/element';

const FIELD_TYPES = [
	{ label: 'Text', value: 'text' },
	{ label: 'Email', value: 'email' },
	{ label: 'Number', value: 'number' },
	{ label: 'Date', value: 'date' },
	{ label: 'Textarea', value: 'textarea' },
	{ label: 'Phone', value: 'tel' },
	{ label: 'URL', value: 'url' },
];

export default function Edit( { attributes, setAttributes } ) {
	const { fields } = attributes;
	const [ editingIndex, setEditingIndex ] = useState( null );

	const blockProps = useBlockProps( {
		className: 'hundredp-form-block-editor',
	} );

	const addField = () => {
		const newFields = [
			...fields,
			{
				key: '',
				label: '',
				type: 'text',
				required: false,
				placeholder: '',
			},
		];
		setAttributes( { fields: newFields } );
		setEditingIndex( newFields.length - 1 );
	};

	const updateField = ( index, prop, value ) => {
		const newFields = [ ...fields ];
		newFields[ index ] = { ...newFields[ index ], [ prop ]: value };

		// Auto-generate key from label if key is empty.
		if ( prop === 'label' && ! newFields[ index ].key ) {
			newFields[ index ].key = value
				.toLowerCase()
				.replace( /[^a-z0-9]+/g, '_' )
				.replace( /^_|_$/g, '' );
		}

		setAttributes( { fields: newFields } );
	};

	const removeField = ( index ) => {
		const newFields = fields.filter( ( _, i ) => i !== index );
		setAttributes( { fields: newFields } );
		if ( editingIndex === index ) {
			setEditingIndex( null );
		}
	};

	const moveField = ( index, direction ) => {
		const newFields = [ ...fields ];
		const targetIndex = index + direction;
		if ( targetIndex < 0 || targetIndex >= newFields.length ) return;
		[ newFields[ index ], newFields[ targetIndex ] ] = [ newFields[ targetIndex ], newFields[ index ] ];
		setAttributes( { fields: newFields } );
	};

	return (
		<div { ...blockProps }>
			<InspectorControls>
				<PanelBody title={ __( 'Form Fields', '100prints' ) } initialOpen={ true }>
					<div style={ { marginBottom: '12px', color: '#787774', fontSize: '13px', lineHeight: '1.5' } }>
						{ __( 'Define input fields that visitors will fill in. The Document block reads these values via Source → Form → Field Key.', '100prints' ) }
					</div>

					{ fields.map( ( field, index ) => (
						<div
							key={ index }
							style={ {
								padding: '12px',
								border: '1px solid #E0E0E0',
								borderRadius: '8px',
								marginBottom: '10px',
								background: editingIndex === index ? '#FBFBFA' : '#fff',
							} }
						>
							<div style={ { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: editingIndex === index ? '10px' : '0' } }>
								<strong style={ { fontSize: '13px', cursor: 'pointer' } } onClick={ () => setEditingIndex( editingIndex === index ? null : index ) }>
									{ field.label || __( '(Untitled Field)', '100prints' ) }
									<code style={ { marginLeft: '6px', fontSize: '11px', color: '#999', background: '#F0F0F0', padding: '1px 5px', borderRadius: '3px' } }>
										{ field.key || '?' }
									</code>
								</strong>
								<div style={ { display: 'flex', gap: '4px' } }>
									<Button isSmall icon="arrow-up-alt2" onClick={ () => moveField( index, -1 ) } disabled={ index === 0 } />
									<Button isSmall icon="arrow-down-alt2" onClick={ () => moveField( index, 1 ) } disabled={ index === fields.length - 1 } />
									<Button isSmall isDestructive icon="trash" onClick={ () => removeField( index ) } />
								</div>
							</div>

							{ editingIndex === index && (
								<div style={ { display: 'flex', flexDirection: 'column', gap: '8px', marginTop: '8px' } }>
									<TextControl
										label={ __( 'Label', '100prints' ) }
										value={ field.label }
										onChange={ ( val ) => updateField( index, 'label', val ) }
										__nextHasNoMarginBottom
									/>
									<TextControl
										label={ __( 'Field Key', '100prints' ) }
										value={ field.key }
										onChange={ ( val ) => updateField( index, 'key', val ) }
										help={ __( 'Used in variable mapping: Source → Form → this key', '100prints' ) }
										__nextHasNoMarginBottom
									/>
									<SelectControl
										label={ __( 'Type', '100prints' ) }
										value={ field.type }
										options={ FIELD_TYPES }
										onChange={ ( val ) => updateField( index, 'type', val ) }
										__nextHasNoMarginBottom
									/>
									<TextControl
										label={ __( 'Placeholder', '100prints' ) }
										value={ field.placeholder }
										onChange={ ( val ) => updateField( index, 'placeholder', val ) }
										__nextHasNoMarginBottom
									/>
									<ToggleControl
										label={ __( 'Required', '100prints' ) }
										checked={ field.required }
										onChange={ ( val ) => updateField( index, 'required', val ) }
									/>
								</div>
							) }
						</div>
					) ) }

					<Button variant="secondary" onClick={ addField } style={ { width: '100%', justifyContent: 'center' } }>
						{ __( '+ Add Field', '100prints' ) }
					</Button>
				</PanelBody>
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
					<SelectControl
						label={ __( 'Layout Direction', '100prints' ) }
						value={ attributes.layoutDirection }
						options={ [
							{ label: __( 'Vertical (Stack)', '100prints' ), value: 'vertical' },
							{ label: __( 'Horizontal (Row)', '100prints' ), value: 'horizontal' },
						] }
						onChange={ ( val ) => setAttributes( { layoutDirection: val } ) }
						__nextHasNoMarginBottom
					/>
					<SelectControl
						label={ __( 'Spacing Gap', '100prints' ) }
						value={ attributes.layoutGap }
						options={ [
							{ label: __( 'Tight (0.5rem)', '100prints' ), value: '0.5rem' },
							{ label: __( 'Normal (1rem)', '100prints' ), value: '1rem' },
							{ label: __( 'Loose (1.5rem)', '100prints' ), value: '1.5rem' },
							{ label: __( 'Extra Loose (2rem)', '100prints' ), value: '2rem' },
						] }
						onChange={ ( val ) => setAttributes( { layoutGap: val } ) }
						__nextHasNoMarginBottom
					/>
				</PanelBody>
			</InspectorControls>

			{ /* Editor preview */ }
			<div className="hundredp-form-editor-preview">
				<div style={ { display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px' } }>
					<span className="dashicons dashicons-forms" style={ { color: '#6366F1' } }></span>
					<h3 style={ { margin: 0, fontSize: '15px', fontWeight: 600, color: '#111' } }>
						{ __( '100Prints Form', '100prints' ) }
					</h3>
				</div>

				{ fields.length === 0 ? (
					<p style={ { color: '#9CA3AF', fontSize: '13px' } }>
						{ __( 'No fields defined yet. Add fields in the block settings panel.', '100prints' ) }
					</p>
				) : (
					<div style={ { display: 'flex', flexDirection: 'column', gap: '12px' } }>
						{ fields.map( ( field, index ) => (
							<div key={ index }>
								<label style={ { display: 'block', fontSize: '13px', fontWeight: 500, marginBottom: '4px', color: '#374151' } }>
									{ field.label || 'Untitled' }
									{ field.required && <span style={ { color: '#DC2626', marginLeft: '2px' } }>*</span> }
								</label>
								{ field.type === 'textarea' ? (
									<textarea
										disabled
										placeholder={ field.placeholder || '' }
										style={ { width: '100%', padding: '8px 10px', border: '1px solid #D1D5DB', borderRadius: '6px', fontSize: '13px', resize: 'none', height: '60px', background: '#F9FAFB' } }
									/>
								) : (
									<input
										type={ field.type || 'text' }
										disabled
										placeholder={ field.placeholder || '' }
										style={ { width: '100%', padding: '8px 10px', border: '1px solid #D1D5DB', borderRadius: '6px', fontSize: '13px', background: '#F9FAFB', boxSizing: 'border-box' } }
									/>
								) }
							</div>
						) ) }
					</div>
				) }

				<p style={ { marginTop: '12px', fontSize: '11px', color: '#9CA3AF', fontStyle: 'italic' } }>
					{ __( 'No submit button — the Document block\'s Download button processes these inputs.', '100prints' ) }
				</p>
			</div>
		</div>
	);
}
