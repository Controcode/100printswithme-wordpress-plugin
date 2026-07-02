import { PanelBody, SelectControl, TextControl } from '@wordpress/components';
import { __ } from '@wordpress/i18n';

export default function VariableMapping( { variables, mapping, onChange } ) {
	if ( ! variables || variables.length === 0 ) {
		return null;
	}

	const sourceOptions = [
		{ label: __( 'Static Text', '100prints' ), value: 'static' },
		{ label: __( 'Post Title', '100prints' ), value: 'post_title' },
		{ label: __( 'Post Excerpt', '100prints' ), value: 'post_excerpt' },
		{ label: __( 'Post Author Name', '100prints' ), value: 'post_author' },
		{ label: __( 'Post Meta (Custom Field)', '100prints' ), value: 'post_meta' },
		{ label: __( 'User Meta (Logged In User)', '100prints' ), value: 'user_meta' },
	];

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
					
					return (
						<div key={ variable } className="hundredp-mapping-item" style={ { 
							padding: '16px', 
							border: '1px solid #EAEAEA', 
							borderRadius: '8px',
							background: '#FBFBFA'
						} }>
							<div style={ { 
								display: 'flex', 
								justifyContent: 'space-between', 
								alignItems: 'center', 
								marginBottom: '16px' 
							} }>
								<h4 style={ { 
									margin: '0', 
									fontSize: '14px', 
									color: '#111111', 
									fontWeight: '600',
									display: 'flex',
									alignItems: 'center',
									gap: '6px'
								} }>
									<span style={ {
										fontFamily: 'monospace',
										fontSize: '12px',
										background: '#EAEAEA',
										padding: '2px 6px',
										borderRadius: '4px',
										color: '#2F3437',
										letterSpacing: '0.02em'
									} }>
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
								
								{ source === 'static' && (
									<TextControl
										label={ __( 'Text Value', '100prints' ) }
										value={ getMappingValue( variable, 'value', '' ) }
										onChange={ ( val ) => updateMapping( variable, 'value', val ) }
										placeholder={ __( 'Enter static text...', '100prints' ) }
										__nextHasNoMarginBottom
									/>
								) }

								{ ( source === 'post_meta' || source === 'user_meta' ) && (
									<TextControl
										label={ __( 'Meta Key', '100prints' ) }
										value={ getMappingValue( variable, 'metaKey', '' ) }
										onChange={ ( val ) => updateMapping( variable, 'metaKey', val ) }
										placeholder={ __( 'e.g. company_name', '100prints' ) }
										help={ __( 'Enter the exact custom field key', '100prints' ) }
										__nextHasNoMarginBottom
									/>
								) }
							</div>
						</div>
					);
				} ) }
			</div>
		</PanelBody>
	);
}
