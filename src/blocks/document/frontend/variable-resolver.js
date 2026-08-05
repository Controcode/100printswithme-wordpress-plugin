/**
 * Resolves the final payload for the SDK by combining:
 * 1. Server-resolved variables (post meta, user data, etc.) passed from PHP.
 * 2. Client-resolved variables (system time/date).
 * 3. User inputs collected from the manual input form.
 * 
 * @param {Object} config The parsed block config from data-hundredp-config
 * @param {HTMLFormElement} formElement The form containing manual inputs
 * @returns {Object} A key-value payload ready for the SDK
 */
export function resolveVariables( config, formElement ) {
	// Start with the variables resolved by PHP (static text, post title, post meta, user meta, etc.)
	const payload = { ...( config.variables || {} ) };
	const variableMap = config.variableMap || [];

	variableMap.forEach( mapping => {
		const { key, source, systemField } = mapping;
		if ( ! key ) return;

		// 1. System values
		if ( source === 'system_date' || ( source === 'system' && systemField === 'current_date' ) ) {
			payload[key] = new Date().toLocaleDateString();
		} else if ( source === 'system_time' || ( source === 'system' && systemField === 'current_time' ) ) {
			payload[key] = new Date().toLocaleTimeString();
		} else if ( source === 'form' || source === 'form_input' || source === 'form_field' ) {
			const formFieldKey = mapping.fieldKey || mapping.key;
			if ( window.__hundredPrintsFormValues ) {
				const values = window.__hundredPrintsFormValues;
				const val = values[ formFieldKey ] !== undefined
					? values[ formFieldKey ]
					: ( values[ formFieldKey.toLowerCase() ] !== undefined 
						? values[ formFieldKey.toLowerCase() ] 
						: values[ formFieldKey.replace( /[^a-zA-Z0-9_-]/g, '' ) ] );

				if ( val !== undefined && val !== null ) {
					payload[key] = val;
				}
			}
		}
	} );

	// 2. Manual form inputs embedded directly inside the Document block
	if ( formElement ) {
		const formData = new FormData( formElement );
		for ( const [ key, value ] of formData.entries() ) {
			// FormData values override for manual visitor input
			if ( value !== undefined && value !== null ) {
				payload[key] = value;
			}
		}
	}

	return payload;
}
