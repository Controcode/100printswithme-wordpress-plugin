/**
 * Validates the manual input form using the HTML5 constraint validation API.
 * 
 * @param {HTMLFormElement} formElement 
 * @returns {boolean} True if valid, false otherwise.
 */
export function validateForm( formElement ) {
	if ( ! formElement ) {
		return true;
	}

	// Trigger HTML5 validation UI if invalid
	if ( ! formElement.checkValidity() ) {
		formElement.reportValidity();
		return false;
	}

	return true;
}
