import { SelectControl, Spinner } from '@wordpress/components';
import apiFetch from '@wordpress/api-fetch';
import { useState, useEffect } from '@wordpress/element';
import { __ } from '@wordpress/i18n';

export default function TemplatePicker( { templateId, onChange, onTemplateSelect } ) {
	const [ templates, setTemplates ] = useState( [] );
	const [ isLoading, setIsLoading ] = useState( true );

	useEffect( () => {
		apiFetch( { path: '/100prints/v1/templates' } )
			.then( ( response ) => {
				setTemplates( response );
				setIsLoading( false );
				
				if ( templateId ) {
					const selected = response.find( t => String(t.id) === String(templateId) );
					if ( selected && onTemplateSelect ) {
						apiFetch( { path: `/100prints/v1/template/${ templateId }` } )
							.then( ( fullTemplate ) => {
								onTemplateSelect( { ...selected, ...fullTemplate } );
							} )
							.catch( () => {
								onTemplateSelect( selected );
							} );
					}
				}
			} )
			.catch( () => {
				setIsLoading( false );
			} );
	}, [] );

	if ( isLoading ) {
		return (
			<div style={ { display: 'flex', alignItems: 'center', gap: '10px', padding: '12px 0', color: '#787774' } }>
				<Spinner />
				<span style={ { fontSize: '13px' } }>{ __( 'Loading templates...', '100prints' ) }</span>
			</div>
		);
	}

	const options = [
		{ label: __( 'Select a template...', '100prints' ), value: '' },
		...templates.map( ( t ) => ( { 
			label: `${t.name || t.id} (${t.source === 'bundled' ? 'Bundled' : 'Cloud'})`, 
			value: String(t.id) 
		} ) )
	];

	const handleChange = ( val ) => {
		onChange( val );
		if ( val && onTemplateSelect ) {
			const selected = templates.find( t => String(t.id) === String(val) );
			apiFetch( { path: `/100prints/v1/template/${ val }` } )
				.then( ( fullTemplate ) => {
					onTemplateSelect( { ...selected, ...fullTemplate } );
				} )
				.catch( () => {
					onTemplateSelect( selected );
				} );
		} else if ( onTemplateSelect ) {
			onTemplateSelect( null );
		}
	};

	const selectedTemplate = templates.find( t => String(t.id) === String(templateId) );

	return (
		<div className="hundredp-template-picker" style={ { display: 'flex', flexDirection: 'column', gap: '16px' } }>
			<SelectControl
				label={ __( 'Document Template', '100prints' ) }
				value={ templateId }
				options={ options }
				onChange={ handleChange }
				__nextHasNoMarginBottom
			/>

			{ selectedTemplate && (
				<div className="hundredp-template-meta" style={ {
					background: '#FBFBFA',
					border: '1px solid #EAEAEA',
					borderRadius: '8px',
					padding: '12px',
					display: 'flex',
					flexDirection: 'column',
					gap: '8px'
				} }>
					<div style={ { display: 'flex', justifyContent: 'space-between', fontSize: '13px' } }>
						<span style={ { color: '#787774' } }>{ __( 'Source', '100prints' ) }</span>
						<span style={ { color: '#111111', fontWeight: '500' } }>{ selectedTemplate.source === 'bundled' ? 'Bundled' : 'Custom' }</span>
					</div>
					{ selectedTemplate.sample_data?.headers?.length > 0 && (
						<div style={ { display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '13px' } }>
							<span style={ { color: '#787774' } }>{ __( 'Variables', '100prints' ) }</span>
							<span style={ { 
								background: '#E1F3FE', 
								color: '#1F6C9F', 
								padding: '2px 6px', 
								borderRadius: '9999px',
								fontSize: '11px',
								fontWeight: '600',
								letterSpacing: '0.05em',
								textTransform: 'uppercase'
							} }>
								{ selectedTemplate.sample_data.headers.length } { __( 'FOUND', '100prints' ) }
							</span>
						</div>
					) }
				</div>
			) }
		</div>
	);
}
