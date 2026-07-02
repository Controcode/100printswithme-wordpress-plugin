/**
 * Frontend script for the 100Prints Document Button block.
 */

import { RuntimeController } from './frontend/runtime';

document.addEventListener( 'DOMContentLoaded', () => {
	const blocks = document.querySelectorAll( '.wp-block-100prints-document' );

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
