(function($) {
  'use strict';

  $(document).ready(function() {
    initWelcomeBanner();
    initSettingsTabs();
    initTemplateDrawer();
    initConnectionForm();
    initSystemDiagnostics();
  });

  // ── Welcome Banner ──────────────────────────────────────────────
  function initWelcomeBanner() {
    $('.hundredp-welcome-dismiss').on('click', function() {
      var $banner = $(this).closest('.hundredp-welcome-banner');
      $banner.slideUp(200, function() {
        $banner.remove();
        // Keep dismissed state in local storage for simplicity
        localStorage.setItem('100p_welcome_dismissed', '1');
      });
    });

    if (localStorage.getItem('100p_welcome_dismissed') === '1') {
      $('.hundredp-welcome-banner').remove();
    }
  }

  // ── Settings Tabs ───────────────────────────────────────────────
  function initSettingsTabs() {
    var $tabs = $('.hundredp-tab-nav a');
    if (!$tabs.length) return;

    $tabs.on('click', function(e) {
      e.preventDefault();
      var target = $(this).attr('href');

      $tabs.removeClass('active');
      $(this).addClass('active');

      $('.hundredp-tab-content section').hide();
      $(target).show();

      // Update location hash without jumping
      history.pushState(null, null, target);
    });

    // Handle initial hash routing
    var hash = window.location.hash;
    if (hash && $('.hundredp-tab-content section' + hash).length) {
      $('.hundredp-tab-nav a[href="' + hash + '"]').trigger('click');
    } else {
      $tabs.first().trigger('click');
    }
  }

  // ── Template Preview Drawer ─────────────────────────────────────
  function initTemplateDrawer() {
    var $drawer = $('.hundredp-drawer');
    if (!$drawer.length) return;

    // Open drawer
    $(document).on('click', '.hundredp-btn-preview', function(e) {
      e.preventDefault();
      var templateId = $(this).data('id');
      var templateName = $(this).data('name');
      var source = $(this).data('source');

      $('.hundredp-drawer-title').text(templateName);
      $drawer.addClass('is-open');

      // Clear previous canvas
      var $previewContainer = $('.hundredp-drawer-preview');
      $previewContainer.html('<div class="ph-bold ph-spinner spinner" style="font-size: 24px; animation: hundredp-spin 1s linear infinite;"></div>');

      // Fetch template JSON data and render preview
      $.ajax({
        url: hundredPrintsAdmin.restUrl + 'template/' + templateId,
        method: 'GET',
        beforeSend: function(xhr) {
          xhr.setRequestHeader('X-WP-Nonce', hundredPrintsAdmin.nonce);
        },
        success: function(template) {
          $previewContainer.empty();
          
          if (window.WordPressSDK && window.WordPressSDK.preview) {
            // Render the preview with sample rows if available
            var samplePayload = {};
            if (template.sample_data && template.sample_data.rows && template.sample_data.rows.length) {
              samplePayload = template.sample_data.rows[0];
            } else if (template.sample_data && template.sample_data.headers) {
              // Construct blank payload
              template.sample_data.headers.forEach(function(h) {
                samplePayload[h] = '[' + h + ']';
              });
            }

            try {
              window.WordPressSDK.preview({
                template: template.template_data || template,
                payload: samplePayload,
                container: $previewContainer[0],
                scale: 0.5
              });
            } catch (err) {
              $previewContainer.html('<p style="color:var(--hundredp-danger); font-size:13px;">Preview rendering failed.</p>');
              console.error(err);
            }
          } else {
            $previewContainer.html('<p style="color:var(--hundredp-muted); font-size:13px;">WordPress SDK not loaded.</p>');
          }
        },
        error: function() {
          $previewContainer.html('<p style="color:var(--hundredp-danger); font-size:13px;">Could not load template metadata.</p>');
        }
      });
    });

    // Close drawer
    $('.hundredp-drawer-close, .hundredp-drawer-overlay').on('click', function() {
      $drawer.removeClass('is-open');
    });

    $(document).on('keyup', function(e) {
      if (e.key === 'Escape') {
        $drawer.removeClass('is-open');
      }
    });
  }

  // ── Connections Connect / Disconnect ────────────────────────────
  function initConnectionForm() {
    var $form = $('#hundredp-connect-form');
    if (!$form.length) return;

    $form.on('submit', function(e) {
      e.preventDefault();
      var key = $('#hundredp-api-key').val();
      var $btn = $form.find('button[type="submit"]');

      $btn.prop('disabled', true).text('Verifying Connection...');

      $.ajax({
        url: hundredPrintsAdmin.restUrl + 'connect',
        method: 'POST',
        beforeSend: function(xhr) {
          xhr.setRequestHeader('X-WP-Nonce', hundredPrintsAdmin.nonce);
        },
        data: JSON.stringify({ api_key: key }),
        contentType: 'application/json',
        success: function(response) {
          showNotification('success', 'Connected successfully! Syncing templates...');
          setTimeout(function() {
            window.location.reload();
          }, 1000);
        },
        error: function(xhr) {
          $btn.prop('disabled', false).text('Connect Account');
          var err = xhr.responseJSON ? xhr.responseJSON.message : 'Invalid API Secret Key.';
          showNotification('error', err);
        }
      });
    });

    // Disconnect Button
    $(document).on('click', '.hundredp-btn-disconnect', function(e) {
      e.preventDefault();
      if (!confirm('Are you sure you want to disconnect your 100Prints account? This will clear all synced cloud templates.')) {
        return;
      }

      var $btn = $(this);
      $btn.prop('disabled', true).text('Disconnecting...');

      $.ajax({
        url: hundredPrintsAdmin.restUrl + 'connect',
        method: 'DELETE',
        beforeSend: function(xhr) {
          xhr.setRequestHeader('X-WP-Nonce', hundredPrintsAdmin.nonce);
        },
        success: function() {
          showNotification('success', 'Disconnected successfully.');
          setTimeout(function() {
            window.location.href = 'admin.php?page=100prints';
          }, 1000);
        },
        error: function() {
          $btn.prop('disabled', false).text('Disconnect Account');
          showNotification('error', 'Failed to disconnect account.');
        }
      });
    });

    // Sync Templates Button
    $(document).on('click', '.hundredp-btn-sync', function(e) {
      e.preventDefault();
      var $btn = $(this);
      var originalText = $btn.text();
      $btn.prop('disabled', true).text('Syncing templates...');

      $.ajax({
        url: hundredPrintsAdmin.restUrl + 'sync-templates',
        method: 'POST',
        beforeSend: function(xhr) {
          xhr.setRequestHeader('X-WP-Nonce', hundredPrintsAdmin.nonce);
        },
        success: function(response) {
          showNotification('success', 'Successfully synced ' + response.count + ' templates!');
          setTimeout(function() {
            window.location.reload();
          }, 1000);
        },
        error: function(xhr) {
          $btn.prop('disabled', false).text(originalText);
          var err = xhr.responseJSON ? xhr.responseJSON.message : 'Synchronization failed.';
          showNotification('error', err);
        }
      });
    });
  }

  // ── System Diagnostics ──────────────────────────────────────────
  function initSystemDiagnostics() {
    var $copyBtn = $('.hundredp-btn-copy-diagnostics');
    if (!$copyBtn.length) return;

    $copyBtn.on('click', function(e) {
      e.preventDefault();
      var dumpText = $('.hundredp-diagnostic-dump').text();
      
      navigator.clipboard.writeText(dumpText).then(function() {
        var originalText = $copyBtn.text();
        $copyBtn.text('Copied System Info!');
        setTimeout(function() {
          $copyBtn.text(originalText);
        }, 1500);
      }).catch(function(err) {
        alert('Could not copy system diagnostics: ' + err);
      });
    });
  }

  // ── Show Toast Notification Helper ──────────────────────────────
  function showNotification(type, message) {
    // Remove existing notifications first
    $('.hundredp-notice').remove();

    var icon = 'ph-info';
    var cssClass = 'hundredp-notice--info';
    if (type === 'success') {
      icon = 'ph-check-circle';
      cssClass = 'hundredp-notice--success';
    } else if (type === 'error') {
      icon = 'ph-x-circle';
      cssClass = 'hundredp-notice--error';
    } else if (type === 'warning') {
      icon = 'ph-warning';
      cssClass = 'hundredp-notice--warning';
    }

    var html = '<div class="hundredp-notice ' + cssClass + '" role="alert">' +
               '<i class="ph-bold ' + icon + '"></i>' +
               '<span>' + message + '</span>' +
               '<button class="hundredp-notice__close" aria-label="Dismiss"><i class="ph-bold ph-x"></i></button>' +
               '</div>';

    $('.hundredp-page-header').after(html);

    // Bind close click
    $('.hundredp-notice__close').on('click', function() {
      $(this).closest('.hundredp-notice').slideUp(150, function() {
        $(this).remove();
      });
    });
  }

})(jQuery);
