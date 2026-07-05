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
	// Start with the variables resolved by PHP
	const payload = { ...( config.variables || {} ) };
	const variableMap = config.variableMap || [];

	variableMap.forEach( mapping => {
		const { key, source, systemField } = mapping;

		// 1. System values
		if ( source === 'system_date' || ( source === 'system' && systemField === 'current_date' ) ) {
			payload[key] = new Date().toLocaleDateString();
		} else if ( source === 'system_time' || ( source === 'system' && systemField === 'current_time' ) ) {
			payload[key] = new Date().toLocaleTimeString();
		} else if ( source === 'form' ) {
			const formFieldKey = mapping.fieldKey || mapping.key;
			if ( window.__hundredPrintsFormValues && window.__hundredPrintsFormValues[formFieldKey] !== undefined ) {
				payload[key] = window.__hundredPrintsFormValues[formFieldKey];
			}
		}
	} );

	// 2. Manual form inputs
	if ( formElement ) {
		const formData = new FormData( formElement );
		for ( const [ key, value ] of formData.entries() ) {
			// FormData values will override anything else if there's a conflict
			payload[key] = value;
		}
	}

	return payload;
}
