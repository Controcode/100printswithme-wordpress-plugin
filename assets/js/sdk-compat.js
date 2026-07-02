( function ( global ) {
	'use strict';

	function getBrowserSDK() {
		var namespace = global.BrowserSDK;

		if ( ! namespace ) {
			return null;
		}

		if ( typeof namespace === 'function' ) {
			return namespace;
		}

		return namespace.BrowserSDK || namespace.default || null;
	}

	function normalizeTemplate( options ) {
		return options.template_data || options.template || options.templateData || null;
	}

	function createLocalSdk( template ) {
		var BrowserSDK = getBrowserSDK();

		if ( ! BrowserSDK ) {
			throw new Error( '100Prints BrowserSDK is not available.' );
		}

		var sdk = new BrowserSDK( {
			key: 'wordpress-local-template'
		} );

		if ( template ) {
			sdk.fetchTemplateData = function () {
				return Promise.resolve( template );
			};
		}

		return sdk;
	}

	function withTemplateId( options, template ) {
		var next = Object.assign( {}, options );
		var renderOptions = next.options || {};

		if ( ! next.templateId ) {
			next.templateId = template && template.id ? template.id : 'wordpress-local-template';
		}

		if ( renderOptions.format && ! next.format ) {
			next.format = renderOptions.format;
		}

		if ( renderOptions.quality && ! next.quality ) {
			next.quality = renderOptions.quality;
		}

		if ( renderOptions.side && ! next.side ) {
			next.side = renderOptions.side;
		}

		delete next.template;
		delete next.template_data;
		delete next.templateData;
		delete next.options;

		return next;
	}

	function downloadBlob( blob, filename, mimeType ) {
		var extension = mimeType === 'image/png' ? 'png' : 'pdf';
		var safeName = filename || 'document';

		if ( safeName.slice( -1 * ( extension.length + 1 ) ).toLowerCase() !== '.' + extension ) {
			safeName += '.' + extension;
		}

		var url = global.URL.createObjectURL( blob );
		var link = global.document.createElement( 'a' );

		link.href = url;
		link.download = safeName;
		global.document.body.appendChild( link );
		link.click();
		link.remove();
		global.URL.revokeObjectURL( url );
	}

	global.WordPressSDK = {
		preview: function ( options ) {
			var template = normalizeTemplate( options );
			var sdk = createLocalSdk( template );

			return sdk.preview( withTemplateId( options, template ) );
		},

		render: function ( options ) {
			var template = normalizeTemplate( options );
			var sdk = createLocalSdk( template );

			return sdk.render( withTemplateId( options, template ) );
		},

		generate: function ( options ) {
			var template = normalizeTemplate( options );
			var sdk = createLocalSdk( template );

			return sdk.render( withTemplateId( options, template ) ).then( function ( result ) {
				downloadBlob( result.blob, options.filename, result.mimeType );
				return result;
			} );
		},

		getBrowserSDK: getBrowserSDK
	};
} )( window );
