import { loadTemplate } from './template-loader';

function logGeneration( config, payload, status = 'success' ) {
	const restUrl = window.hundredPrintsData?.restUrl || '/wp-json/100prints/v1/';
	const bodyPayload = {
		templateId: config.templateId,
		templateName: config.templateName || config.templateId,
		format: config.outputFormat || 'pdf',
		quality: config.renderQuality || 'high',
		status,
		pageId: window.hundredPrintsData?.postId || 0,
		variables: payload
	};
	const body = JSON.stringify( bodyPayload );
	const url = `${restUrl}log-generation`;

	if ( navigator.sendBeacon ) {
		const blob = new Blob( [ body ], { type: 'application/json' } );
		if ( navigator.sendBeacon( url, blob ) ) {
			return;
		}
	}

	fetch( url, {
		method: 'POST',
		headers: {
			'Content-Type': 'application/json'
		},
		body,
		keepalive: true
	} ).catch( err => {
		console.warn( '100Prints generation log failed:', err );
	} );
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
	const template = await loadTemplate( config.templateId );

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
