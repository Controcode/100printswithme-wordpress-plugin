=== 100Prints Document ===
Contributors: 100prints
Tags: certificate, id card, badge, membership card, ticket, pdf, document generation, gutenberg
Requires at least: 6.3
Tested up to: 6.6
Requires PHP: 8.1
Stable tag: 1.0.1
License: GPLv2 or later
License URI: https://www.gnu.org/licenses/gpl-2.0.html

Generate personalized certificates, ID cards, badges, membership cards, tickets, and PDFs directly from your WordPress site.

== Description ==

**100Prints Document** brings dynamic document generation to WordPress.

Design beautiful certificates, ID cards, badges, tickets, and other printable documents using the 100Prints editor, then generate personalized downloads directly from your WordPress pages using Gutenberg.

The plugin includes a free offline mode with bundled templates, while cloud mode lets you connect your 100Prints account and use your own custom templates.

### Features

* **Free Offline Mode** – Start immediately with five bundled templates. No account required.
* **Cloud Templates** – Connect your 100Prints account and synchronize your custom templates.
* **Gutenberg Native** – Add documents anywhere using the 100Prints Document block.
* **Smart Variable Mapping** – Map document variables using:
    * Current User
    * User Meta
    * Post Data
    * Post Meta
    * Site Information
    * System Values
    * Manual Visitor Input
    * Custom Variable Sources
* **Live Preview** – Preview your document before download.
* **Browser Rendering** – Generate PDF or PNG directly in the browser without server-side rendering.
* **Generation History** – Track generated documents from the WordPress dashboard.
* **Extensible Architecture** – Developers can register custom Variable Sources using the Variable Source Registry API.

### Included Templates

The free plugin includes five starter templates:

* Professional Certificate
* Volunteer Appreciation Certificate
* Event Badge
* Employee / Student ID Card
* Membership Card

Perfect for:

* Educational websites
* NGOs and volunteer organizations
* Membership websites
* Clubs and communities
* Events and conferences
* Businesses
* WordPress agencies

== Installation ==

1. Upload the plugin to `/wp-content/plugins/100prints`, or install it from the WordPress Plugins screen.
2. Activate the plugin.
3. Open **100Prints** from the WordPress admin menu.
4. (Optional) Connect your 100Prints account to synchronize your cloud templates.
5. Insert the **100Prints Document** block into any page or post.
6. Choose a template, map variables, and publish.

== Frequently Asked Questions ==

= Do I need a 100Prints account? =

No.

The plugin works in **Free Offline Mode** with five bundled templates.

A 100Prints account is only required if you want to use your own cloud templates.

= Which output formats are supported? =

Currently the plugin supports:

* PDF
* PNG

= Can visitors enter their own information before downloading? =

Yes.

Templates can include manual input variables, allowing visitors to enter information such as their name, email, or other details before generating the document.

= Can developers extend the plugin? =

Yes.

100Prints provides a Variable Source Registry that allows developers to register custom data providers without modifying the core plugin.

== Screenshots ==

1. Templates Library
2. Gutenberg Document Block
3. Variable Mapping Panel
4. Live Document Preview
5. Generation History Dashboard

== Changelog ==

= 1.0.1 =
* Added Gutenberg Document Block.
* Added bundled offline templates.
* Added cloud template synchronization.
* Added Variable Source Registry.
* Added Generation History.
* Improved browser-based PDF and PNG rendering.
* Various performance and stability improvements.

= 1.0.0 =
* Initial release.

== Upgrade Notice ==

= 1.0.1 =

Adds the new Variable Source Registry, bundled starter templates, cloud synchronization, and Generation History.