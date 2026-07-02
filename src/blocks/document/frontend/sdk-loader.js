/**
 * Ensures the WordPress SDK is loaded and available.
 */
export async function ensureSdkLoaded() {
	return new Promise( ( resolve, reject ) => {
		if ( window.WordPressSDK ) {
			return resolve( window.WordPressSDK );
		}

		let retries = 0;
		const interval = setInterval( () => {
			if ( window.WordPressSDK ) {
				clearInterval( interval );
				resolve( window.WordPressSDK );
			} else {
				retries++;
				if ( retries > 40 ) { // 20 seconds max
					clearInterval( interval );
					reject( new Error( '100Prints SDK failed to load.' ) );
				}
			}
		}, 500 );
	} );
}
