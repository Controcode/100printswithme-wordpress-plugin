import { PanelBody, SelectControl, TextControl, TextareaControl } from '@wordpress/components';
import { __ } from '@wordpress/i18n';
import ManualInputEditor from './ManualInputEditor';

export default function VariableMappingPanel( { variables, mapping, onChange } ) {
	if ( ! variables || variables.length === 0 ) {
		return null;
	}

	const sourceDefinitions = Array.isArray( window?.hundredPrintsSettings?.variableMappingSources )
		? window.hundredPrintsSettings.variableMappingSources.filter( ( source ) => source && source.value && source.label )
		: [];

	const sourceOptions = sourceDefinitions.map( ( source ) => ( {
		label: source.label,
		value: source.value,
	} ) );

	const sourceLookup = sourceDefinitions.reduce( ( lookup, source ) => {
		lookup[ source.value ] = source;
		return lookup;
	}, {} );

	const getEditorDataValue = ( source, path, defaultValue = [] ) => {
		if ( ! source || ! source.editorData ) {
			return defaultValue;
		}

		const parts = path.split( '.' );
		let value = source.editorData;

		for ( const part of parts ) {
			if ( ! value || typeof value !== 'object' || ! Object.prototype.hasOwnProperty.call( value, part ) ) {
				return defaultValue;
			}

			value = value[ part ];
		}

		return value;
	};

	const updateMapping = ( key, field, value ) => {
		const newMapping = [ ...mapping ];
		const existingIndex = newMapping.findIndex( ( m ) => m.key === key );
		
		if ( existingIndex >= 0 ) {
			newMapping[ existingIndex ][ field ] = value;
		} else {
			const newEntry = { key, source: 'static' };
			newEntry[ field ] = value;
			newMapping.push( newEntry );
		}
		
		onChange( newMapping );
	};

	const getMappingValue = ( key, field, defaultValue = '' ) => {
		const found = mapping.find( ( m ) => m.key === key );
		return found && found[ field ] !== undefined ? found[ field ] : defaultValue;
	};

	const renderField = ( variable, source, field ) => {
		const fieldType = field.type || 'text';
		const fieldKey = field.key || field.name;
		const dependencies = field.optionsDependsOn ? [ field.optionsDependsOn ] : [];
		if ( ! fieldKey ) {
			return null;
		}

		if ( fieldType === 'select' && field.optionsSource ) {
			const dependentKey = dependencies[ 0 ] || '';
			const dependentValue = dependentKey ? getMappingValue( variable, dependentKey, field.defaultDependsOn || '' ) : '';
			const rawOptions = getEditorDataValue( source, field.optionsSource, [] );
			const options = Array.isArray( rawOptions ) ? rawOptions : [];

			const resolvedOptions = dependentKey && dependentValue && Array.isArray( rawOptions ) && ! Array.isArray( rawOptions[ 0 ] )
				? options
				: ( dependentKey && dependentValue && rawOptions && typeof rawOptions === 'object' ? ( rawOptions[ String( dependentValue ) ] || [] ) : options );

			return (
				<SelectControl
					key={ fieldKey }
					label={ field.label || fieldKey }
					value={ getMappingValue( variable, fieldKey, field.default !== undefined ? field.default : '' ) }
					options={ [ { label: field.emptyLabel || __( 'Select...', '100prints' ), value: '' }, ...resolvedOptions ] }
					onChange={ ( val ) => updateMapping( variable, fieldKey, val ) }
					help={ field.help }
					__nextHasNoMarginBottom
				/>
			);
		}

		if ( fieldType === 'manual' ) {
			return (
				<ManualInputEditor
					key={ fieldKey }
					options={ getMappingValue( variable, fieldKey, {} ) }
					onChange={ ( val ) => updateMapping( variable, fieldKey, val ) }
				/>
			);
		}

		if ( fieldType === 'select' && Array.isArray( field.options ) ) {
			const defaultValue = field.default !== undefined ? field.default : '';
			return (
				<SelectControl
					key={ fieldKey }
					label={ field.label || fieldKey }
					value={ getMappingValue( variable, fieldKey, defaultValue ) }
					options={ field.options }
					onChange={ ( val ) => updateMapping( variable, fieldKey, val ) }
					help={ field.help }
					__nextHasNoMarginBottom
				/>
			);
		}

		if ( fieldType === 'textarea' ) {
			return (
				<TextareaControl
					key={ fieldKey }
					label={ field.label || fieldKey }
					value={ getMappingValue( variable, fieldKey, field.default !== undefined ? field.default : '' ) }
					onChange={ ( val ) => updateMapping( variable, fieldKey, val ) }
					placeholder={ field.placeholder || '' }
					help={ field.help }
					__nextHasNoMarginBottom
				/>
			);
		}

		return (
			<TextControl
				key={ fieldKey }
				label={ field.label || fieldKey }
				value={ getMappingValue( variable, fieldKey, field.default !== undefined ? field.default : '' ) }
				onChange={ ( val ) => updateMapping( variable, fieldKey, val ) }
				placeholder={ field.placeholder || '' }
				help={ field.help }
				__nextHasNoMarginBottom
			/>
		);
	};

	return (
		<PanelBody title={ __( 'Variable Mapping', '100prints' ) } initialOpen={ true }>
			<div className="hundredp-mapping-intro" style={ { 
				marginBottom: '20px', 
				color: '#787774', 
				fontSize: '13px', 
				lineHeight: '1.5' 
			} }>
				{ __( 'Link the variables from your template to WordPress data sources.', '100prints' ) }
			</div>
			
			<div className="hundredp-mapping-list" style={ { display: 'flex', flexDirection: 'column', gap: '16px' } }>
				{ variables.map( ( variable ) => {
					const source = getMappingValue( variable, 'source', 'static' );
					const sourceDefinition = sourceLookup[ source ];
					const sourceFields = sourceDefinition && Array.isArray( sourceDefinition.fields ) ? sourceDefinition.fields : [];
					
					return (
						<div key={ variable } className="hundredp-mapping-item" style={ { 
							padding: '16px', 
							border: '1px solid #EAEAEA', 
							borderRadius: '8px',
							background: '#FBFBFA'
						} }>
							<div style={ { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' } }>
								<h4 style={ { margin: '0', fontSize: '14px', color: '#111111', fontWeight: '600', display: 'flex', alignItems: 'center', gap: '6px' } }>
									<span style={ { fontFamily: 'monospace', fontSize: '12px', background: '#EAEAEA', padding: '2px 6px', borderRadius: '4px', color: '#2F3437', letterSpacing: '0.02em' } }>
										{ '{' + variable + '}' }
									</span>
								</h4>
							</div>

							<div style={ { display: 'flex', flexDirection: 'column', gap: '12px' } }>
								<SelectControl
									label={ __( 'Source', '100prints' ) }
									value={ source }
									options={ sourceOptions }
									onChange={ ( val ) => updateMapping( variable, 'source', val ) }
									__nextHasNoMarginBottom
								/>

								{ sourceFields.map( ( field ) => renderField( variable, sourceDefinition, field ) ) }
							</div>
						</div>
					);
				} ) }
			</div>
		</PanelBody>
	);
}
