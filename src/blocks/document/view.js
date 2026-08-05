/**
 * Frontend script for the 100Prints Document Button block.
 */

import { RuntimeController } from './frontend/runtime';

document.addEventListener( 'DOMContentLoaded', () => {
	// The block name 'hundredprints/document' generates class 'wp-block-hundredprints-document'.
	// Also query the legacy '.wp-block-100prints-document' used by the shortcode for compatibility.
	const blocks = document.querySelectorAll( '.wp-block-hundredprints-document, .wp-block-100prints-document' );

	if ( blocks.length === 0 ) {
		return;
	}

	blocks.forEach( ( block ) => {
		try {
			new RuntimeController( block );
		} catch ( err ) {
			console.error( '100Prints block failed to initialize:', err );
		}
	} );
} );
