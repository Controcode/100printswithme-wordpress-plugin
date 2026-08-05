import { __ } from '@wordpress/i18n';
import { Dashicon } from '@wordpress/components';
import { useEffect, useRef } from '@wordpress/element';

export default function PreviewPanel( { attributes, selectedTemplate } ) {
	const { buttonLabel, buttonIcon, showPreview, outputFormat, buttonVariant, buttonWidth, variableMap } = attributes;
	const sdkContainerRef = useRef( null );
	const variableCount = selectedTemplate?.sample_data?.headers?.length || selectedTemplate?.variables?.length || 0;
	const buttonClasses = [
		'hundredp-download-btn',
		'hundredp-block-btn',
		`hundredp-btn-${ buttonVariant || 'primary' }`,
		buttonWidth === 'full' ? 'hundredp-btn-full' : ''
	].filter( Boolean ).join( ' ' );

	useEffect( () => {
		if ( ! showPreview || ! selectedTemplate || ! sdkContainerRef.current ) {
			return;
		}

		let retryCount = 0;
		let checkInterval;

		const initPreview = () => {
			if ( window.WordPressSDK && window.WordPressSDK.preview ) {
				clearInterval( checkInterval );
				if ( ! sdkContainerRef.current ) return;
				
				// Clear existing contents
				sdkContainerRef.current.innerHTML = '';

				let samplePayload = {};
				if ( selectedTemplate.sample_data && selectedTemplate.sample_data.rows && selectedTemplate.sample_data.rows.length ) {
					samplePayload = selectedTemplate.sample_data.rows[0];
				} else if ( selectedTemplate.sample_data && selectedTemplate.sample_data.headers ) {
					selectedTemplate.sample_data.headers.forEach( h => {
						samplePayload[h] = `[${h}]`;
					});
				}

				try {
					window.WordPressSDK.preview({
						template: selectedTemplate.template_data || selectedTemplate,
						payload: samplePayload,
						container: sdkContainerRef.current,
						scale: 1
					});
				} catch ( err ) {
					console.error( '100Prints SDK Preview Error:', err );
					sdkContainerRef.current.innerHTML = '<p style="color:var(--hundredp-danger); font-size:13px; padding: 16px;">Preview rendering failed.</p>';
				}
			} else {
				retryCount++;
				if ( retryCount > 20 ) { // Stop after 10 seconds (500ms * 20)
					clearInterval( checkInterval );
					if ( sdkContainerRef.current ) {
						sdkContainerRef.current.innerHTML = '<p style="color:#dc2626; font-size:13px; padding: 16px;">SDK failed to load.</p>';
					}
				}
			}
		};

		checkInterval = setInterval( initPreview, 500 );
		initPreview();

		return () => clearInterval( checkInterval );
	}, [ showPreview, selectedTemplate ] );

	return (
		<div className="hundredp-document-card hundredp-editor-preview">
			{ showPreview && selectedTemplate && (
				<div className="hundredp-preview-summary-card">
					<div className="hundredp-preview-canvas">
						<div 
							ref={ sdkContainerRef } 
							className="hundredp-sdk-mount-point" 
						>
							<div className="hundredp-preview-loading">{ __( 'Loading preview...', '100prints' ) }</div>
						</div>
					</div>

					<div className="hundredp-card-title-row">
						<Dashicon icon="media-document" />
						<h4>
							{ selectedTemplate.name || selectedTemplate.id }
						</h4>
					</div>
					
					<div className="hundredp-card-meta-grid">
						<div>
							<strong>{ __( 'Format', '100prints' ) }</strong>
							{ outputFormat.toUpperCase() }
						</div>
						<div>
							<strong>{ __( 'Variables mapped', '100prints' ) }</strong>
							{ ( variableMap || [] ).length } / { variableCount }
						</div>
					</div>
				</div>
			) }

			{ (() => {
				const manualInputs = ( variableMap || [] ).filter( m => m.source === 'manual' || m.source === 'manual_visitor_input' );
				if ( manualInputs.length === 0 ) return null;

				return (
					<form className="hundredp-manual-inputs-form" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }} onSubmit={ (e) => e.preventDefault() }>
						{ manualInputs.map( (mapping, index) => {
							const options = mapping.manualOptions || {};
							const labelText = options.label || mapping.label || mapping.key;
							const isRequired = !!(options.required || mapping.required);
							const type = options.validation || mapping.type || 'text';
							
							return (
								<div key={index} className="hundredp-manual-field">
									<label>
										{ labelText }
										{ isRequired && <span style={{ color: '#dc2626' }}> *</span> }
									</label>
									{ type === 'textarea' ? (
										<textarea rows="4" className="hundredp-manual-input-field" placeholder={ options.placeholder || mapping.placeholder || '' } required={ isRequired } disabled></textarea>
									) : (
										<input type={type} className="hundredp-manual-input-field" placeholder={ options.placeholder || mapping.placeholder || '' } required={ isRequired } disabled />
									) }
									{ options.helperText && (
										<small style={{ color: '#787774', fontSize: '12px' }}>{ options.helperText }</small>
									) }
								</div>
							);
						} ) }
					</form>
				);
			})() }

			<div className="hundredp-button-group">
				{ attributes.showPreviewButton && (
					<button className={ `${ buttonClasses } hundredp-preview-btn wp-element-button` } disabled>
						{ __( 'Preview Document', '100prints' ) }
					</button>
				) }
				<button className={ `${ buttonClasses } wp-element-button` } disabled>
					{ buttonIcon && buttonIcon !== 'none' && <Dashicon icon={ buttonIcon } /> }
					<span>{ buttonLabel }</span>
				</button>
			</div>

			{ ! selectedTemplate && (
				<p className="hundredp-help-text">
					{ __( 'Please select a template in the block settings.', '100prints' ) }
				</p>
			) }
		</div>
	);
}
