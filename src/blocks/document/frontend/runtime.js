import { ensureSdkLoaded } from './sdk-loader';
import { loadTemplate } from './template-loader';
import { renderManualInputs } from './manual-input';
import { validateForm } from './validation';
import { resolveVariables } from './variable-resolver';
import { renderPreview } from './preview';
import { executeDownload } from './download';

/**
 * Main runtime controller for a single block instance.
 */
export class RuntimeController {
	constructor( blockElement ) {
		this.blockElement = blockElement;
		
		const configAttr = blockElement.getAttribute( 'data-hundredp-config' );
		if ( ! configAttr ) {
			throw new Error( 'Missing configuration data.' );
		}

		try {
			this.config = JSON.parse( configAttr );
		} catch ( e ) {
			throw new Error( 'Invalid configuration JSON.' );
		}

		this.formElement = blockElement.querySelector( '.hundredp-manual-inputs-form' );
		this.inlinePreviewElement = blockElement.querySelector( '.hundredp-frontend-preview-wrap' );
		this.previewBtn = blockElement.querySelector( '.hundredp-preview-btn' );
		this.downloadBtn = blockElement.querySelector( '.hundredp-download-btn' );
		this.errorElement = null;

		this.init();
	}

	async init() {
		try {
			// Ensure SDK is ready
			this.sdk = await ensureSdkLoaded();

			// Render manual inputs if needed
			if ( this.formElement ) {
				renderManualInputs( this.config.variableMap, this.formElement );
			}

			this.bindEvents();
			this.renderInlinePreview();
		} catch ( err ) {
			console.error( '100Prints initialization failed:', err );
			// Optionally display error on the block
			this.disableButtons( 'Initialization Failed' );
		}
	}

	bindEvents() {
		if ( this.previewBtn ) {
			this.previewBtn.addEventListener( 'click', this.handlePreview.bind( this ) );
		}
		if ( this.downloadBtn ) {
			this.downloadBtn.addEventListener( 'click', this.handleDownload.bind( this ) );
		}
		if ( this.inlinePreviewElement ) {
			if ( this.formElement ) {
				this.formElement.addEventListener( 'input', this.debounce( this.renderInlinePreview.bind( this ), 350 ) );
			}
			document.addEventListener( 'hundredprints:form:input', this.debounce( this.renderInlinePreview.bind( this ), 350 ) );
		}
	}

	async renderInlinePreview() {
		if ( ! this.config.showPreview || ! this.inlinePreviewElement || ! this.sdk?.preview ) {
			return;
		}

		this.inlinePreviewElement.innerHTML = '<div class="hundredp-preview-loading">Rendering preview...</div>';

		try {
			const payload = resolveVariables( this.config, this.formElement );
			const template = await loadTemplate( this.config.templateId, this.config );
			await this.sdk.preview( {
				template: template.template_data || template,
				payload,
				container: this.inlinePreviewElement,
				scale: 0.5
			} );
		} catch ( err ) {
			console.error( '100Prints inline preview failed:', err );
			this.inlinePreviewElement.innerHTML = '<div class="hundredp-inline-error">Preview could not be rendered.</div>';
		}
	}

	async handlePreview( e ) {
		e.preventDefault();
		if ( ! validateForm( this.formElement ) ) return;

		this.setButtonState( this.previewBtn, 'Loading...', true );
		this.clearError();

		try {
			// Update the inline preview card as well
			this.renderInlinePreview();

			const payload = resolveVariables( this.config, this.formElement );
			const template = await loadTemplate( this.config.templateId, this.config );
			await renderPreview( this.sdk, template, payload );
		} catch ( err ) {
			console.error( err );
			this.showError( err.message || 'Error generating preview. Please try again.' );
		} finally {
			this.setButtonState( this.previewBtn, 'Preview Document', false );
		}
	}

	async handleDownload( e ) {
		e.preventDefault();
		
		// Auth check
		if ( this.config.requireLogin && ! window.hundredPrintsData?.userId ) {
			this.showError( 'You must be logged in to download this document.' );
			return;
		}

		if ( ! validateForm( this.formElement ) ) return;

		const originalText = this.downloadBtn.innerHTML;
		this.setButtonState( this.downloadBtn, 'Generating...', true );
		this.clearError();

		try {
			const payload = resolveVariables( this.config, this.formElement );
			await executeDownload( this.sdk, this.config, payload );
		} catch ( err ) {
			console.error( err );
			this.showError( err.message || 'Error generating document. Please try again.' );
		} finally {
			this.setButtonState( this.downloadBtn, originalText, false );
		}
	}

	showError( message ) {
		if ( ! this.errorElement ) {
			this.errorElement = document.createElement( 'div' );
			this.errorElement.className = 'hundredp-inline-error hundredp-runtime-error';
			this.errorElement.setAttribute( 'role', 'alert' );

			const target = this.blockElement.querySelector( '.hundredp-button-group' ) || this.blockElement;
			target.insertAdjacentElement( 'afterend', this.errorElement );
		}

		this.errorElement.textContent = message;
	}

	clearError() {
		if ( this.errorElement ) {
			this.errorElement.remove();
			this.errorElement = null;
		}
	}

	setButtonState( btn, text, disabled ) {
		if ( btn ) {
			btn.innerHTML = text;
			btn.disabled = disabled;
		}
	}

	disableButtons( message ) {
		this.setButtonState( this.previewBtn, message, true );
		this.setButtonState( this.downloadBtn, message, true );
	}

	debounce( callback, wait ) {
		let timeout;
		return ( ...args ) => {
			clearTimeout( timeout );
			timeout = setTimeout( () => callback( ...args ), wait );
		};
	}
}
