/**
 * 100Prints Form Block — Frontend Runtime.
 *
 * Exposes form field values to the Document block's variable resolver
 * via a page-level registry on `window.__hundredPrintsFormValues`.
 */

( function () {
	'use strict';

	// Shared page-level registry for form values.
	window.__hundredPrintsFormValues = window.__hundredPrintsFormValues || {};

	function initFormBlock( formBlock ) {
		const inputs = formBlock.querySelectorAll( '[data-hundredp-field-key]' );

		inputs.forEach( function ( input ) {
			const key = input.getAttribute( 'data-hundredp-field-key' );
			if ( ! key ) return;

			// Set initial value.
			window.__hundredPrintsFormValues[ key ] = input.value || '';

			// Update on every input event.
			input.addEventListener( 'input', function () {
				window.__hundredPrintsFormValues[ key ] = input.value || '';
				document.dispatchEvent( new CustomEvent( 'hundredprints:form:input', { 
					detail: { key: key, value: input.value } 
				} ) );
			} );
		} );
	}

	// Initialize all form blocks on the page.
	function init() {
		const formBlocks = document.querySelectorAll( '.hundredp-form-block' );
		formBlocks.forEach( initFormBlock );
	}

	if ( document.readyState === 'loading' ) {
		document.addEventListener( 'DOMContentLoaded', init );
	} else {
		init();
	}
} )();
