=== 100Prints ===
Contributors: 100printswithme
Tags: pdf, certificate, id card, document generator, gutenberg
Requires at least: 6.3
Tested up to: 7.0
Requires PHP: 8.1
Stable tag: 1.0.1
License: GPLv2 or later
License URI: https://www.gnu.org/licenses/gpl-2.0.html

Generate personalized certificates, ID cards, tickets, and PDFs directly from your WordPress site using Gutenberg.

== Description ==

Generate personalized **Certificates**, **ID Cards**, **Event Badges**, **Membership Cards**, **Tickets**, and other printable documents directly from your WordPress site using a native Gutenberg block.

100Prints is a powerful document generation engine built specifically for WordPress. Whether you run an online learning platform, manage events, issue membership credentials, or need automated PDF certificates, 100Prints makes design and distribution seamless.

Design once. Generate thousands. Render entirely in the browser.

= Key Features =
* **Native Gutenberg Block:** Seamlessly embed certificate or card generators anywhere on your site using the Block Editor.
* **Browser-Side PDF Rendering:** All PDF and PNG generation occurs 100% in the visitor's browser using a high-performance JavaScript SDK. Your WordPress server stays fast and secure with zero CPU overhead.
* **Smart Variable Mapping:** Automatically populate document fields dynamically from WordPress Current User, Post Data, System Values, URL Parameters, Visitor Form Inputs, or Static Values.
* **Bundled Starter Templates:** Comes with 5 ready-to-use professional templates out of the box (Certificates, Badges, ID Cards, Membership Cards, and more).
* **Generation History & Audit Logs:** Keep track of generated documents, timestamps, and formats for complete administrative reporting.
* **Extensible Architecture:** Developers can easily register custom variable sources using PHP filters.

= 3rd-Party Service Disclosure =

This plugin can optionally connect to the **100Prints Cloud Platform** to synchronize custom cloud-designed templates and manage account licenses.

* **Service Name:** 100Prints Cloud Platform
* **Service Domain:** `https://api.100printswith.me` and `https://100printswith.me`
* **Purpose:** Fetching cloud template JSON design definitions, validating connection status, and syncing updated document templates.
* **Terms of Service:** [https://100printswith.me/terms](https://100printswith.me/terms)
* **Privacy Policy:** [https://100printswith.me/privacy](https://100printswith.me/privacy)

*Note: Connecting an account is completely optional. The plugin includes 5 bundled templates that function 100% offline without any external service connection.*

= Bundled Starter Templates =
1. **Professional Certificate of Achievement** (Great for online courses & training)
2. **Volunteer Appreciation Certificate** (Ideal for non-profits & community events)
3. **Event & Conference Badge** (Perfect for summits & workshops)
4. **Employee / Student ID Card** (Ideal for institutions)
5. **VIP Membership Card** (Great for clubs & exclusive memberships)

= Dynamic Variable Sources =
Map document fields dynamically from:
* Current User (Name, Email, Display Name, Registered Date)
* Post / Page Data (Post Title, ID, Date, Author)
* Site Information (Site Title, Tagline, URL)
* System Values (Current Date, Current Time)
* URL Query Parameters
* Visitor Form Inputs (Custom input fields fillable on frontend)
* Static Text Values

== Installation ==

1. Upload the `100prints` plugin folder to the `/wp-content/plugins/` directory, or install the plugin through the WordPress plugins screen directly.
2. Activate the plugin through the 'Plugins' screen in WordPress.
3. Navigate to **100Prints** in your WordPress admin menu to configure settings or review starter templates.
4. Add the **100Prints Document** block to any page, post, or custom post type.

== Customization (CSS Guide) ==

100Prints allows deep customization of the document generator block using standard CSS. If you're using the "Unstyled (Raw HTML)" appearance preset, or if you just want to override the default styles, you can target the following CSS classes in your theme's `style.css` file:

**Main Block Container:**
`div.wp-block-hundredprints-document` - The outermost wrapper for the entire block.
`.hundredp-document-card` - The main container holding the form and buttons.

**Buttons:**
`.hundredp-button-group` - The wrapper for the download and preview buttons.
`.hundredp-download-btn` - The main generate/download button.
`.hundredp-preview-btn` - The inline preview button.

**Form Inputs (Manual Mapping):**
`.hundredp-manual-inputs-form` - The form container for user inputs.
`.hundredp-manual-field` - The wrapper for individual labels and inputs.
`.hundredp-manual-input-field` - The actual input text fields.

**CSS Variables:**
You can quickly re-theme the block by overriding its CSS variables at the block level:
`--hundredp-accent`: The primary color used for buttons.
`--hundredp-accent-hover`: The hover state color for buttons.
`--hundredp-surface`: The background color of the card.
`--hundredp-text`: The primary text color.
`--hundredp-muted`: The color used for meta text and borders.

== Frequently Asked Questions ==

= Do I need an account to use 100Prints? =
No account is required. You can generate documents immediately out of the box using the included offline starter templates. Connecting a free 100Prints account allows you to sync custom cloud templates created on the 100Prints design platform.

= How are PDFs generated without slowing down my server? =
Unlike traditional PDF plugins that rely on heavy PHP libraries (like TCPDF or Dompdf) which cause high CPU and memory usage, 100Prints renders PDFs entirely in the user's web browser using client-side Web APIs.

= Is user data kept private? =
Yes. Document generation happens locally in the visitor's browser. Personal data mapped into document fields is never sent to external servers for document rendering.

== Screenshots ==

1. 100Prints Admin Dashboard & Template Library
2. Dynamic Variable Mapping and Settings
3. Native Gutenberg Block Editor Interface

== Changelog ==

= 1.0.1 =
* Initial public release on WordPress.org.
* Added pre-signed HMAC authentication for REST API endpoints.
* Added 5 bundled offline starter templates.
* Added native Gutenberg Document & Form blocks.

== Upgrade Notice ==

= 1.0.1 =
Initial public release.