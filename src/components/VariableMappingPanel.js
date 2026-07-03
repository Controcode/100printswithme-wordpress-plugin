import { PanelBody, SelectControl, TextControl, TextareaControl } from '@wordpress/components';
import { __ } from '@wordpress/i18n';
import ManualInputEditor from './ManualInputEditor';

export default function VariableMappingPanel( { variables, mapping, onChange } ) {
	if ( ! variables || variables.length === 0 ) {
		return null;
	}

	const sourceOptions = [
		{ label: __( 'Current User (Logged In)', '100prints' ), value: 'current_user' },
		{ label: __( 'User Meta', '100prints' ), value: 'user_meta' },
		{ label: __( 'Post Data', '100prints' ), value: 'post_data' },
		{ label: __( 'Post Meta (Custom Field)', '100prints' ), value: 'post_meta' },
		{ label: __( 'Site Information', '100prints' ), value: 'site_info' },
		{ label: __( 'System Values (Date/Time)', '100prints' ), value: 'system' },
		{ label: __( 'URL Query Parameter', '100prints' ), value: 'query_param' },
		{ label: __( 'Cookie Value', '100prints' ), value: 'cookie' },
		{ label: __( 'Request Context', '100prints' ), value: 'request_context' },
		{ label: __( 'Static Value', '100prints' ), value: 'static' },
		{ label: __( 'Manual Visitor Input', '100prints' ), value: 'manual' },
	];

	const customSourceDefinitions = Array.isArray( window?.hundredPrintsSettings?.variableMappingSources )
		? window.hundredPrintsSettings.variableMappingSources.filter( ( source ) => source && source.value && source.label )
		: [];

	const builtInSourceValues = new Set( sourceOptions.map( ( source ) => source.value ) );
	const customSourceOptions = customSourceDefinitions
		.filter( ( source ) => ! builtInSourceValues.has( source.value ) )
		.map( ( source ) => ( { label: source.label, value: source.value } ) );
	const allSourceOptions = [ ...sourceOptions, ...customSourceOptions ];
	const customSourceLookup = customSourceDefinitions.reduce( ( lookup, source ) => {
		lookup[ source.value ] = source;
		return lookup;
	}, {} );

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

	const renderCustomField = ( variable, field ) => {
		const fieldType = field.type || 'text';
		const fieldKey = field.key || field.name;
		if ( ! fieldKey ) {
			return null;
		}

		if ( fieldType === 'select' && Array.isArray( field.options ) ) {
			return (
				<SelectControl
					key={ fieldKey }
					label={ field.label || fieldKey }
					value={ getMappingValue( variable, fieldKey, field.defaultValue || '' ) }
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
					value={ getMappingValue( variable, fieldKey, field.defaultValue || '' ) }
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
				value={ getMappingValue( variable, fieldKey, field.defaultValue || '' ) }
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
					const customSource = customSourceLookup[ source ];
					const hasBuiltInControls = [ 'static', 'post_meta', 'user_meta', 'current_user', 'post_data', 'site_info', 'system', 'query_param', 'cookie', 'request_context', 'manual' ].includes( source );
					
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
									options={ allSourceOptions }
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

								{ source === 'current_user' && (
									<SelectControl
										label={ __( 'User Field', '100prints' ) }
										value={ getMappingValue( variable, 'userField', 'display_name' ) }
										options={ [
											{ label: __( 'Display Name', '100prints' ), value: 'display_name' },
											{ label: __( 'First Name', '100prints' ), value: 'first_name' },
											{ label: __( 'Last Name', '100prints' ), value: 'last_name' },
											{ label: __( 'Email Address', '100prints' ), value: 'user_email' },
											{ label: __( 'Username', '100prints' ), value: 'user_login' }
										] }
										onChange={ ( val ) => updateMapping( variable, 'userField', val ) }
										__nextHasNoMarginBottom
									/>
								) }

								{ source === 'post_data' && (
									<SelectControl
										label={ __( 'Post Field', '100prints' ) }
										value={ getMappingValue( variable, 'postField', 'post_title' ) }
										options={ [
											{ label: __( 'Post Title', '100prints' ), value: 'post_title' },
											{ label: __( 'Post Excerpt', '100prints' ), value: 'post_excerpt' },
											{ label: __( 'Post Author', '100prints' ), value: 'post_author_name' },
											{ label: __( 'Post Date', '100prints' ), value: 'post_date' },
											{ label: __( 'Post URL', '100prints' ), value: 'post_url' }
										] }
										onChange={ ( val ) => updateMapping( variable, 'postField', val ) }
										__nextHasNoMarginBottom
									/>
								) }

								{ source === 'site_info' && (
									<SelectControl
										label={ __( 'Site Field', '100prints' ) }
										value={ getMappingValue( variable, 'siteField', 'name' ) }
										options={ [
											{ label: __( 'Site Title', '100prints' ), value: 'name' },
											{ label: __( 'Site Tagline', '100prints' ), value: 'description' },
											{ label: __( 'Site URL', '100prints' ), value: 'url' },
											{ label: __( 'Admin Email', '100prints' ), value: 'admin_email' }
										] }
										onChange={ ( val ) => updateMapping( variable, 'siteField', val ) }
										__nextHasNoMarginBottom
									/>
								) }

								{ source === 'system' && (
									<SelectControl
										label={ __( 'System Field', '100prints' ) }
										value={ getMappingValue( variable, 'systemField', 'current_date' ) }
										options={ [
											{ label: __( 'Current Date', '100prints' ), value: 'current_date' },
											{ label: __( 'Current Date (Long)', '100prints' ), value: 'current_date_long' },
											{ label: __( 'Current Time', '100prints' ), value: 'current_time' },
											{ label: __( 'Current Year', '100prints' ), value: 'current_year' },
											{ label: __( 'Unique ID', '100prints' ), value: 'unique_id' }
										] }
										onChange={ ( val ) => updateMapping( variable, 'systemField', val ) }
										__nextHasNoMarginBottom
									/>
								) }

								{ source === 'query_param' && (
									<TextControl
										label={ __( 'Query Parameter Name', '100prints' ) }
										value={ getMappingValue( variable, 'paramKey', '' ) }
										onChange={ ( val ) => updateMapping( variable, 'paramKey', val ) }
										placeholder={ __( 'e.g. certificate_name', '100prints' ) }
										__nextHasNoMarginBottom
									/>
								) }

								{ source === 'cookie' && (
									<TextControl
										label={ __( 'Cookie Name', '100prints' ) }
										value={ getMappingValue( variable, 'cookieKey', '' ) }
										onChange={ ( val ) => updateMapping( variable, 'cookieKey', val ) }
										placeholder={ __( 'e.g. visitor_name', '100prints' ) }
										__nextHasNoMarginBottom
									/>
								) }

								{ source === 'request_context' && (
									<SelectControl
										label={ __( 'Request Field', '100prints' ) }
										value={ getMappingValue( variable, 'contextField', 'page_url' ) }
										options={ [
											{ label: __( 'Current Page URL', '100prints' ), value: 'page_url' },
											{ label: __( 'Referrer URL', '100prints' ), value: 'referrer' },
											{ label: __( 'Visitor IP', '100prints' ), value: 'ip_address' },
											{ label: __( 'User Agent', '100prints' ), value: 'user_agent' }
										] }
										onChange={ ( val ) => updateMapping( variable, 'contextField', val ) }
										__nextHasNoMarginBottom
									/>
								) }

								{ source === 'manual' && (
									<ManualInputEditor
										options={ getMappingValue( variable, 'manualOptions', {} ) }
										onChange={ ( val ) => updateMapping( variable, 'manualOptions', val ) }
									/>
								) }

								{ customSource && ! hasBuiltInControls && Array.isArray( customSource.fields ) && customSource.fields.map( ( field ) => renderCustomField( variable, field ) ) }
							</div>
						</div>
					);
				} ) }
			</div>
		</PanelBody>
	);
}
