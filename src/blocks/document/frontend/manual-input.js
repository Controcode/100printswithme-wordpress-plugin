/**
 * Parses the variable map and dynamically injects input fields
 * for any variables mapped to visitor-provided manual input.
 * 
 * @param {Array} variableMap 
 * @param {HTMLFormElement} formElement 
 */
export function renderManualInputs( variableMap, formElement ) {
	if ( ! formElement || ! Array.isArray( variableMap ) ) {
		return;
	}

	formElement.innerHTML = ''; // Clear previous

	const manualInputs = variableMap.filter( m => m.source === 'manual' || m.source === 'manual_visitor_input' );
	
	if ( manualInputs.length === 0 ) {
		formElement.style.display = 'none';
		return;
	}

	formElement.style.display = 'flex';
	formElement.style.flexDirection = 'column';
	formElement.style.gap = '16px';

	manualInputs.forEach( mapping => {
		const options = mapping.manualOptions || {};
		const wrapper = document.createElement( 'div' );
		wrapper.className = 'hundredp-manual-field';

		const label = document.createElement( 'label' );
		label.textContent = options.label || mapping.label || mapping.key;

		if ( options.required || mapping.required ) {
			const ast = document.createElement( 'span' );
			ast.textContent = ' *';
			ast.style.color = '#dc2626';
			label.appendChild( ast );
		}

		wrapper.appendChild( label );

		let input;
		if ( options.validation === 'textarea' || mapping.type === 'textarea' ) {
			input = document.createElement( 'textarea' );
			input.rows = 4;
		} else {
			input = document.createElement( 'input' );
			input.type = options.validation || mapping.type || 'text';
		}

		input.name = mapping.key;
		input.placeholder = options.placeholder || mapping.placeholder || '';
		input.required = !! ( options.required || mapping.required );
		input.className = 'hundredp-manual-input-field';

		wrapper.appendChild( input );

		if ( options.helperText ) {
			const help = document.createElement( 'small' );
			help.textContent = options.helperText;
			help.style.color = '#787774';
			help.style.fontSize = '12px';
			wrapper.appendChild( help );
		}

		formElement.appendChild( wrapper );
	} );
}
