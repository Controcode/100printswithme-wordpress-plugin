(function(wp) {
  'use strict';

  var el = wp.element.createElement;
  var registerBlockType = wp.blocks.registerBlockType;
  var InspectorControls = wp.blockEditor.InspectorControls;
  var useBlockProps = wp.blockEditor.useBlockProps;
  var PanelBody = wp.components.PanelBody;
  var TextControl = wp.components.TextControl;
  var SelectControl = wp.components.SelectControl;
  var ToggleControl = wp.components.ToggleControl;
  var Button = wp.components.Button;
  var Modal = wp.components.Modal;
  var TabPanel = wp.components.TabPanel;
  var Placeholder = wp.components.Placeholder;
  var useState = wp.element.useState;
  var useEffect = wp.element.useEffect;
  var useRef = wp.element.useRef;
  var apiFetch = wp.apiFetch;

  wp.blocks.registerBlockType('100prints/document', {
    edit: function(props) {
      var attributes = props.attributes;
      var setAttributes = props.setAttributes;
      
      var blockProps = useBlockProps();
      
      var [isModalOpen, setIsModalOpen] = useState(false);
      var [templatesList, setTemplatesList] = useState([]);
      var [selectedTemplateData, setSelectedTemplateData] = useState(null);
      
      var previewContainerRef = useRef(null);

      // Fetch templates list on init
      useEffect(function() {
        apiFetch({ path: '/100prints/v1/templates' })
          .then(function(response) {
            setTemplatesList(response || []);
          })
          .catch(function(err) {
            console.error('Failed to load templates:', err);
          });
      }, []);

      // Load selected template details
      useEffect(function() {
        if (!attributes.templateId) return;
        
        apiFetch({ path: '/100prints/v1/template/' + attributes.templateId })
          .then(function(template) {
            setSelectedTemplateData(template);
          })
          .catch(function(err) {
            console.error('Failed to load template data:', err);
          });
      }, [attributes.templateId]);

      // Render SDK Preview
      useEffect(function() {
        if (!attributes.showPreview || !selectedTemplateData || !previewContainerRef.current) return;
        
        // Render preview with sample payload
        var samplePayload = {};
        if (selectedTemplateData.sample_data && selectedTemplateData.sample_data.rows && selectedTemplateData.sample_data.rows.length) {
          samplePayload = selectedTemplateData.sample_data.rows[0];
        } else if (selectedTemplateData.sample_data && selectedTemplateData.sample_data.headers) {
          selectedTemplateData.sample_data.headers.forEach(function(h) {
            samplePayload[h] = '[' + h + ']';
          });
        }

        // Clear container and preview
        previewContainerRef.current.innerHTML = '';
        if (window.WordPressSDK && window.WordPressSDK.preview) {
          try {
            window.WordPressSDK.preview({
              template: selectedTemplateData.template_data || selectedTemplateData,
              payload: samplePayload,
              container: previewContainerRef.current,
              scale: 0.4
            });
          } catch (e) {
            console.error('SDK Preview failed:', e);
          }
        }
      }, [attributes.showPreview, selectedTemplateData]);

      // Smart heuristics mapping defaults
      function handleSelectTemplate(template) {
        var defaultMap = {};
        var variables = template.variables || [];
        
        variables.forEach(function(v) {
          var key = v.toLowerCase();
          if (key.indexOf('name') !== -1 || key.indexOf('fullname') !== -1) {
            defaultMap[v] = { source: 'current_user', sub_key: 'display_name' };
          } else if (key.indexOf('email') !== -1) {
            defaultMap[v] = { source: 'current_user', sub_key: 'user_email' };
          } else if (key.indexOf('date') !== -1) {
            defaultMap[v] = { source: 'system', sub_key: 'current_date_long' };
          } else {
            defaultMap[v] = { source: 'manual', staticValue: '[' + v + ']' };
          }
        });

        setAttributes({
          templateId: template.id,
          templateSource: template.source || 'cloud',
          templateSnapshot: template,
          variableMap: defaultMap
        });
        
        setIsModalOpen(false);
      }

      function updateVariableRule(varName, ruleData) {
        var newMap = Object.assign({}, attributes.variableMap);
        newMap[varName] = Object.assign({}, newMap[varName] || {}, ruleData);
        setAttributes({ variableMap: newMap });
      }

      var DATA_SOURCE_OPTIONS = [
        { label: 'Manual Input', value: 'manual' },
        { label: 'Current User', value: 'current_user' },
        { label: 'User Meta', value: 'user_meta' },
        { label: 'Site Settings', value: 'site_settings' },
        { label: 'System Values', value: 'system' },
        { label: 'Custom Fields (ACF)', value: 'custom_fields' }
      ];

      var SUB_OPTION_MAPS = {
        current_user: [
          { label: 'Display Name', value: 'display_name' },
          { label: 'Email Address', value: 'user_email' },
          { label: 'First Name', value: 'first_name' },
          { label: 'Last Name', value: 'last_name' },
          { label: 'Username', value: 'user_login' },
          { label: 'Profile Picture URL', value: 'avatar_url' },
          { label: 'User ID', value: 'user_id' }
        ],
        site_settings: [
          { label: 'Site Name', value: 'blogname' },
          { label: 'Site URL', value: 'siteurl' },
          { label: 'Admin Email', value: 'admin_email' },
          { label: 'Tagline', value: 'blogdescription' }
        ],
        system: [
          { label: 'Current Date (YYYY-MM-DD)', value: 'current_date' },
          { label: 'Current Date (Long)', value: 'current_date_long' },
          { label: 'Current Year', value: 'current_year' },
          { label: 'Current Time', value: 'current_time' },
          { label: 'Unique UUIDv4 ID', value: 'unique_id' }
        ]
      };

      // Sidebar Controls Renderer
      var renderInspector = function() {
        var variables = selectedTemplateData && selectedTemplateData.variables ? selectedTemplateData.variables : [];
        
        return el(InspectorControls, {},
          el(TabPanel, {
            className: 'hundredp-inspector-tabs',
            activeClass: 'is-active',
            tabs: [
              { name: 'content', title: 'Content' },
              { name: 'variables', title: 'Variables' },
              { name: 'output', title: 'Output' }
            ]
          }, function(tab) {
            if (tab.name === 'content') {
              return el('div', { style: { padding: '16px' } },
                el(TextControl, {
                  label: 'Button Label',
                  value: attributes.buttonLabel,
                  onChange: function(val) { setAttributes({ buttonLabel: val }); }
                }),
                el(ToggleControl, {
                  label: 'Require Logged In User',
                  checked: attributes.requireLogin,
                  onChange: function(val) { setAttributes({ requireLogin: val }); }
                }),
                el(ToggleControl, {
                  label: 'Show Preview Inline',
                  checked: attributes.showPreview,
                  onChange: function(val) { setAttributes({ showPreview: val }); }
                })
              );
            }

            if (tab.name === 'variables') {
              return el('div', { style: { padding: '16px' } },
                el('h4', { style: { marginTop: 0 } }, 'Variable Mappings'),
                variables.length === 0 ? el('p', { style: { color: '#64748B', fontSize: '13px' } }, 'No variables in template.') :
                variables.map(function(v) {
                  var rule = attributes.variableMap[v] || { source: 'manual' };
                  var subOptions = SUB_OPTION_MAPS[rule.source] || [];
                  
                  return el('div', { key: v, className: 'hundredp-editor-var-row', style: { marginBottom: '16px', paddingBottom: '16px', borderBottom: '1px solid #EAEAEA' } },
                    el('p', { style: { fontWeight: '600', fontSize: '13px', margin: '0 0 8px 0', fontFamily: 'monospace' } }, '{{' + v + '}}'),
                    el(SelectControl, {
                      label: 'Source',
                      value: rule.source,
                      options: DATA_SOURCE_OPTIONS,
                      onChange: function(val) { updateVariableRule(v, { source: val, sub_key: '', staticValue: '' }); }
                    }),
                    
                    // Conditionally show input fields based on selected source
                    subOptions.length > 0 ? el(SelectControl, {
                      label: 'Value Field',
                      value: rule.sub_key,
                      options: [{ label: 'Select field...', value: '' }].concat(subOptions),
                      onChange: function(val) { updateVariableRule(v, { sub_key: val }); }
                    }) : null,

                    rule.source === 'user_meta' || rule.source === 'custom_fields' ? el(TextControl, {
                      label: rule.source === 'user_meta' ? 'Meta Key' : 'Field Name',
                      value: rule.sub_key,
                      onChange: function(val) { updateVariableRule(v, { sub_key: val }); }
                    }) : null,

                    rule.source === 'manual' ? el(TextControl, {
                      label: 'Static Value',
                      value: rule.staticValue || rule.sub_key,
                      onChange: function(val) { updateVariableRule(v, { staticValue: val }); }
                    }) : null
                  );
                })
              );
            }

            if (tab.name === 'output') {
              return el('div', { style: { padding: '16px' } },
                el(SelectControl, {
                  label: 'Format',
                  value: attributes.outputFormat,
                  options: [
                    { label: 'PDF Document', value: 'pdf' },
                    { label: 'PNG Image', value: 'png' }
                  ],
                  onChange: function(val) { setAttributes({ outputFormat: val }); }
                }),
                el(SelectControl, {
                  label: 'Render Quality',
                  value: attributes.renderQuality,
                  options: [
                    { label: 'Draft (72 DPI)', value: 'draft' },
                    { label: 'Standard (150 DPI)', value: 'standard' },
                    { label: 'High (300 DPI)', value: 'high' },
                    { label: 'Ultra (600 DPI)', value: 'ultra' }
                  ],
                  onChange: function(val) { setAttributes({ renderQuality: val }); }
                }),
                el(SelectControl, {
                  label: 'Export Page',
                  value: attributes.renderSide,
                  options: [
                    { label: 'Front Only', value: 'front' },
                    { label: 'Both Sides', value: 'both' }
                  ],
                  onChange: function(val) { setAttributes({ renderSide: val }); }
                })
              );
            }
          })
        );
      };

      // Block Canvas Area Renderer
      if (!attributes.templateId) {
        return el('div', blockProps,
          el(Placeholder, {
            icon: 'media-document',
            label: '100Prints Document',
            instructions: 'Select a template and configure variable mapping rules to get started.'
          },
            el(Button, {
              isPrimary: true,
              onClick: function() { setIsModalOpen(true); }
            }, 'Browse Templates')
          ),
          
          isModalOpen && el(Modal, {
            title: 'Browse Templates',
            onRequestClose: function() { setIsModalOpen(false); }
          },
            el('div', { style: { display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '16px', minWidth: '500px' } },
              templatesList.map(function(t) {
                return el('div', {
                  key: t.id,
                  style: { border: '1px solid #EAEAEA', borderRadius: '8px', padding: '12px', cursor: 'pointer', background: '#FFFFFF' },
                  onClick: function() { handleSelectTemplate(t); }
                },
                  el('h4', { style: { margin: '0 0 6px 0', fontSize: '14px' } }, t.name),
                  el('span', { className: 'hundredp-badge hundredp-badge-neutral', style: { fontSize: '10px' } }, t.source + ' • ' + t.category)
                );
              })
            )
          )
        );
      }

      return el('div', blockProps,
        renderInspector(),
        el('div', { className: 'hundredp-editor-block-view', style: { padding: '16px', border: '1px solid #EAEAEA', borderRadius: '8px', background: '#FFFFFF' } },
          el('div', { style: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' } },
            el('span', { style: { fontSize: '13px', fontWeight: '600' } }, selectedTemplateData ? selectedTemplateData.name : 'Loading template...'),
            el(Button, {
              isLink: true,
              onClick: function() { setIsModalOpen(true); }
            }, 'Change Template')
          ),

          attributes.showPreview ? el('div', {
            ref: previewContainerRef,
            className: 'hundredp-block-preview',
            style: { width: '100%', height: '240px', background: '#F8FAFC', border: '1px solid #EAEAEA', borderRadius: '6px', marginBottom: '16px', overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center' }
          }, 'Preview Container') : null,

          el('button', {
            type: 'button',
            className: 'hundredp-download-btn',
            style: { pointerEvents: 'none' } // Disable click in editor
          }, attributes.buttonLabel)
        ),
        
        isModalOpen && el(Modal, {
          title: 'Browse Templates',
          onRequestClose: function() { setIsModalOpen(false); }
        },
          el('div', { style: { display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '16px', minWidth: '500px' } },
            templatesList.map(function(t) {
              return el('div', {
                key: t.id,
                style: { border: '1px solid #EAEAEA', borderRadius: '8px', padding: '12px', cursor: 'pointer', background: '#FFFFFF' },
                onClick: function() { handleSelectTemplate(t); }
              },
                el('h4', { style: { margin: '0 0 6px 0', fontSize: '14px' } }, t.name),
                el('span', { className: 'hundredp-badge hundredp-badge-neutral', style: { fontSize: '10px' } }, t.source + ' • ' + t.category)
              );
            })
          )
        )
      );
    },
    save: function() {
      // Server-side rendering handles the output
      return null;
    }
  });
})(window.wp);
