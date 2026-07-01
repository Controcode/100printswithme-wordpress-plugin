(function() {
  'use strict';

  class HundredPrintsBlock {
    constructor(el) {
      this.el = el;
      
      try {
        this.config = JSON.parse(el.getAttribute('data-hundredp-config'));
      } catch (e) {
        console.error('Failed to parse 100Prints configuration:', e);
        return;
      }

      this.btn = el.querySelector('.hundredp-download-btn');
      this.previewWrap = el.querySelector('.hundredp-preview-wrap');
      
      this.init();
    }

    init() {
      if (!this.btn) return;

      // 1. Check login requirements if logged out
      if (this.config.requireLogin && (!window.isUserLoggedIn && !this.checkUserLoggedFromDom())) {
        this.renderLoginMessage();
        return;
      }

      // 2. Render preview inline if configured
      if (this.config.showPreview && this.previewWrap) {
        this.renderPreview();
      }

      // 3. Bind click download event
      this.btn.addEventListener('click', (e) => {
        e.preventDefault();
        this.handleDownload();
      });
    }

    checkUserLoggedFromDom() {
      // Check if WP admin bar is present or custom global flag set
      return document.getElementById('wpadminbar') !== null;
    }

    renderLoginMessage() {
      this.btn.disabled = true;
      this.btn.style.opacity = '0.5';
      this.btn.style.cursor = 'not-allowed';

      const loginMsg = document.createElement('p');
      loginMsg.className = 'hundredp-login-msg';
      loginMsg.style.fontSize = '13px';
      loginMsg.style.color = 'var(--hundredp-muted, #64748B)';
      loginMsg.style.marginTop = '10px';
      
      // Let it direct to standard WordPress login, redirecting back
      const loginUrl = '/wp-login.php?redirect_to=' + encodeURIComponent(window.location.href);
      loginMsg.innerHTML = 'Please <a href="' + loginUrl + '">log in</a> to generate and download your document.';
      this.el.appendChild(loginMsg);
    }

    async renderPreview() {
      this.previewWrap.innerHTML = '<div style="padding:40px; text-align:center; color: #64748B;"><i class="ph-bold ph-spinner spinner" style="font-size:24px; animation: hundredp-spin 1s linear infinite; display:inline-block;"></i></div>';

      try {
        const [template, payload] = await this.fetchTemplateAndPayload();
        this.previewWrap.innerHTML = '';
        
        if (window.WordPressSDK && window.WordPressSDK.preview) {
          window.WordPressSDK.preview({
            template: template.template_data || template,
            payload: payload,
            container: this.previewWrap,
            scale: 0.5
          });
        }
      } catch (err) {
        this.previewWrap.innerHTML = '<p style="color:#DC2626; font-size:13px; padding:20px; text-align:center;">Failed to load preview.</p>';
        console.error(err);
      }
    }

    async handleDownload() {
      this.setLoading(true);
      this.clearError();

      try {
        const [template, payload] = await this.fetchTemplateAndPayload();
        
        if (!window.WordPressSDK || !window.WordPressSDK.generate) {
          throw new Error('WordPress Rendering SDK not loaded.');
        }

        // Run client-side document generation UMD call
        await window.WordPressSDK.generate({
          template: template.template_data || template,
          payload: payload,
          options: {
            format: this.config.outputFormat || 'pdf',
            quality: this.config.renderQuality || 'high',
            side: this.config.renderSide || 'both',
            download: true,
            filename: this.getFilename(template.name)
          }
        });

        this.logGeneration('success');
      } catch (err) {
        this.showError(err.message);
        this.logGeneration('error');
      } finally {
        this.setLoading(false);
      }
    }

    async fetchTemplateAndPayload() {
      const templatePromise = fetch(hundredPrintsData.restUrl + 'template/' + this.config.templateId, {
        headers: { 'X-WP-Nonce': hundredPrintsData.nonce }
      }).then(r => {
        if (!r.ok) throw new Error('Failed to fetch template.');
        return r.json();
      });

      const payloadPromise = fetch(hundredPrintsData.restUrl + 'resolve-payload', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-WP-Nonce': hundredPrintsData.nonce
        },
        body: JSON.stringify({
          variableMap: this.config.variableMap,
          postId: hundredPrintsData.postId
        })
      }).then(r => {
        if (!r.ok) throw new Error('Failed to resolve variables.');
        return r.json();
      });

      const [template, payloadResponse] = await Promise.all([templatePromise, payloadPromise]);
      return [template, payloadResponse.payload];
    }

    getFilename(templateName) {
      const today = new Date().toISOString().split('T')[0];
      return (templateName + '_' + today).replace(/[^a-z0-9_-]/gi, '_').toLowerCase();
    }

    setLoading(loading) {
      this.btn.disabled = loading;
      this.btn.classList.toggle('is-loading', loading);
      
      if (loading) {
        this.btn.setAttribute('data-original-label', this.btn.textContent);
        this.btn.innerHTML = '<i class="ph-bold ph-spinner spinner" style="animation:hundredp-spin 1s linear infinite; display:inline-block; margin-right:6px;"></i> Generating...';
      } else {
        this.btn.textContent = this.btn.getAttribute('data-original-label') || this.config.buttonLabel;
      }
    }

    showError(msg) {
      let errEl = this.el.querySelector('.hundredp-error-message');
      if (!errEl) {
        errEl = document.createElement('p');
        errEl.className = 'hundredp-error-message';
        errEl.style.fontSize = '12px';
        errEl.style.color = '#DC2626';
        errEl.style.marginTop = '8px';
        this.btn.insertAdjacentElement('afterend', errEl);
      }
      errEl.textContent = 'Document generation failed. Please try again.';
    }

    clearError() {
      const errEl = this.el.querySelector('.hundredp-error-message');
      if (errEl) errEl.remove();
    }

    logGeneration(status) {
      // Fire-and-forget logging to endpoint using fetch
      fetch(hundredPrintsData.restUrl + 'log-generation', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-WP-Nonce': hundredPrintsData.nonce
        },
        body: JSON.stringify({
          templateId: this.config.templateId,
          pageId: hundredPrintsData.postId,
          format: this.config.outputFormat,
          status: status
        })
      }).catch(e => console.warn('Could not log event:', e));
    }
  }

  // Auto-init on load
  document.addEventListener('DOMContentLoaded', function() {
    document.querySelectorAll('.wp-block-100prints-document').forEach(el => {
      new HundredPrintsBlock(el);
    });
  });

})();
