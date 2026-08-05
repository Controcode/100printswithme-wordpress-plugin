const templateCache = new Map();

/**
 * Fetches the full template JSON for the given template ID.
 * Caches the response to avoid duplicate network requests.
 * 
 * @param {string} templateId 
 * @returns {Promise<Object>}
 */
export async function loadTemplate( templateId, config = {} ) {
	if ( templateCache.has( templateId ) ) {
		return templateCache.get( templateId );
	}

	const restUrl = window.hundredPrintsData?.restUrl || '/wp-json/100prints/v1/';
	const queryArgs = new URLSearchParams();
	if ( config.expires && config.signature ) {
		queryArgs.append( 'expires', config.expires );
		queryArgs.append( 'sig', config.signature );
	}
	let url = `${restUrl}template/${templateId}`;
	if ( queryArgs.toString() ) {
		url += url.includes( '?' ) ? `&${queryArgs.toString()}` : `?${queryArgs.toString()}`;
	}

	const headers = {
		'X-WP-Nonce': window.hundredPrintsData?.nonce || ''
	};

	const response = await fetch( url, { headers } );

	if ( ! response.ok ) {
		let message = 'Failed to fetch template JSON.';
		try {
			const errorData = await response.json();
			if ( errorData?.message ) {
				message = errorData.message;
			}
		} catch ( err ) {
			// Keep the default message when the API response is not JSON.
		}

		if ( response.status === 401 ) {
			message = 'This cloud template is unavailable because the site is disconnected from 100Prints. Bundled templates still work without a connection.';
		}

		throw new Error( message );
	}

	const data = await response.json();
	// The API returns the metadata, with template_data containing the actual document JSON,
	// or it returns the document JSON directly if it's already unwrapped.
	const template = data.template_data ? data.template_data : data;

	templateCache.set( templateId, template );
	return template;
}
