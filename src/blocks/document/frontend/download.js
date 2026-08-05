import { loadTemplate } from './template-loader';

async function logGeneration( config, payload, status = 'success' ) {
	try {
		const restUrl = window.hundredPrintsData?.restUrl || '/wp-json/100prints/v1/';
		const queryArgs = new URLSearchParams();
		if ( config.expires && config.logSignature ) {
			queryArgs.append( 'expires', config.expires );
			queryArgs.append( 'sig', config.logSignature );
		}

		let url = `${restUrl}log-generation`;
		if ( queryArgs.toString() ) {
			url += url.includes( '?' ) ? `&${queryArgs.toString()}` : `?${queryArgs.toString()}`;
		}

		await fetch( url, {
			method: 'POST',
			headers: {
				'Content-Type': 'application/json',
				'X-WP-Nonce': window.hundredPrintsData?.nonce || ''
			},
			body: JSON.stringify( {
				templateId: config.templateId,
				payload: payload,
				status: status
			} )
		} );
	} catch ( err ) {
		console.warn( 'Failed to log generation:', err );
	}
}

/**
 * Handles generating and downloading the document via the SDK.
 * 
 * @param {Object} sdk 
 * @param {Object} config 
 * @param {Object} payload 
 */
export async function executeDownload( sdk, config, payload ) {
	let filename = config.outputFilename || window.hundredPrintsData?.settings?.filenamePattern || 'document';
	const now = new Date();
	const filenameTokens = {
		...payload,
		template_name: config.templateName || config.templateId || 'document',
		template_id: config.templateId || '',
		date: now.toISOString().slice( 0, 10 ),
		time: now.toTimeString().slice( 0, 8 ).replace( /:/g, '' )
	};

	Object.keys( filenameTokens ).forEach( key => {
		filename = filename.replace( new RegExp( `{${key}}`, 'g' ), filenameTokens[key] );
	} );
	filename = filename.replace( /[\\/:*?"<>|]+/g, '-' ).trim() || 'document';

	if ( ! sdk.generate ) {
		throw new Error( 'SDK generation method is not available.' );
	}

	// Fetch full template JSON for SDK
	const template = await loadTemplate( config.templateId, config );

	await sdk.generate({
		template: template,
		payload: payload,
		format: config.outputFormat,
		quality: config.renderQuality,
		side: config.renderSide,
		filename: filename
	});

	logGeneration( config, payload, 'success' );
}
