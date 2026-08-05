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
		const inputs = formBlock.querySelectorAll( '[data-hundredp-field-key], input, textarea, select' );

		inputs.forEach( function ( input ) {
			const key = input.getAttribute( 'data-hundredp-field-key' ) || input.name || input.id;
			if ( ! key ) return;

			// Store initial value under exact key & lowercase key
			const val = input.value || '';
			window.__hundredPrintsFormValues[ key ] = val;
			window.__hundredPrintsFormValues[ key.toLowerCase() ] = val;

			// Update on every input event.
			input.addEventListener( 'input', function () {
				const currentVal = input.value || '';
				window.__hundredPrintsFormValues[ key ] = currentVal;
				window.__hundredPrintsFormValues[ key.toLowerCase() ] = currentVal;

				document.dispatchEvent( new CustomEvent( 'hundredprints:form:input', { 
					detail: { key: key, value: currentVal } 
				} ) );
			} );
		} );
	}

	// Initialize all form blocks on the page.
	function init() {
		const formBlocks = document.querySelectorAll( '.hundredp-form-block, .hp-block-form, .wp-block-hundredprints-form' );
		formBlocks.forEach( initFormBlock );
	}

	if ( document.readyState === 'loading' ) {
		document.addEventListener( 'DOMContentLoaded', init );
	} else {
		init();
	}
} )();
