/**
 * Renders the SDK preview using a modal approach.
 * 
 * @param {Object} sdk 
 * @param {Object} template 
 * @param {Object} payload 
 */
export async function renderPreview( sdk, template, payload ) {
	let modal = document.getElementById( 'hundredp-preview-modal' );
	
	if ( ! modal ) {
		modal = document.createElement( 'div' );
		modal.id = 'hundredp-preview-modal';
		modal.style.position = 'fixed';
		modal.style.top = '0';
		modal.style.left = '0';
		modal.style.width = '100vw';
		modal.style.height = '100vh';
		modal.style.backgroundColor = 'rgba(0,0,0,0.7)';
		modal.style.zIndex = '999999';
		modal.style.display = 'flex';
		modal.style.justifyContent = 'center';
		modal.style.alignItems = 'center';

		const closeBtn = document.createElement( 'button' );
		closeBtn.innerHTML = '&times;';
		closeBtn.style.position = 'absolute';
		closeBtn.style.top = '20px';
		closeBtn.style.right = '30px';
		closeBtn.style.background = 'none';
		closeBtn.style.border = 'none';
		closeBtn.style.color = '#fff';
		closeBtn.style.fontSize = '40px';
		closeBtn.style.cursor = 'pointer';
		
		closeBtn.addEventListener( 'click', () => {
			modal.style.display = 'none';
		} );
		
		const canvasContainer = document.createElement( 'div' );
		canvasContainer.id = 'hundredp-preview-canvas-container';
		canvasContainer.style.background = '#fff';
		canvasContainer.style.padding = '20px';
		canvasContainer.style.borderRadius = '8px';
		canvasContainer.style.boxShadow = '0 10px 25px rgba(0,0,0,0.5)';
		canvasContainer.style.maxWidth = '90vw';
		canvasContainer.style.maxHeight = '90vh';
		canvasContainer.style.overflow = 'auto';
		canvasContainer.style.display = 'flex';
		canvasContainer.style.justifyContent = 'center';

		modal.appendChild( closeBtn );
		modal.appendChild( canvasContainer );
		document.body.appendChild( modal );
	}

	modal.style.display = 'flex';
	const container = document.getElementById( 'hundredp-preview-canvas-container' );
	container.innerHTML = '<div style="padding:40px;">Generating preview...</div>';

	try {
		// Use the SDK to render the preview into the container
		await sdk.preview({
			template: template.template_data || template,
			payload: payload,
			container: container,
			scale: 0.8 // scale it down slightly so it fits screen better
		});
	} catch ( err ) {
		console.error( '100Prints Preview Error:', err );
		container.innerHTML = '<div style="padding:40px; color:#dc2626;">Error rendering preview.</div>';
	}
}
