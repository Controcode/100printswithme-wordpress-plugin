import { loadTemplate } from './template-loader';

function logGeneration( config, status = 'success' ) {
	const restUrl = window.hundredPrintsData?.restUrl || '/wp-json/100prints/v1/';
	const payload = {
		templateId: config.templateId,
		templateName: config.templateName || config.templateId,
		format: config.outputFormat || 'pdf',
		status,
		pageId: window.hundredPrintsData?.postId || 0
	};
	const body = JSON.stringify( payload );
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
	let filename = config.outputFilename || 'document';
	// Simple variable replacement for filename
	Object.keys( payload ).forEach( key => {
		filename = filename.replace( new RegExp( `{${key}}`, 'g' ), payload[key] );
	} );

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

	logGeneration( config, 'success' );
}
