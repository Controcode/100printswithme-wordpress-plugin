# 100PrintsWithMe — Official WordPress Plugin
## Internal Product Specification v1.0

> **Classification:** Internal · Engineering & Product  
> **Status:** Draft for Review  
> **Plugin Slug:** `100prints`  
> **Minimum WP:** 6.3+  
> **PHP:** 8.1+  
> **Node:** 18+ (dev only)

---

## 1. Product Philosophy

This plugin is not a standalone certificate generator. It is a first-class integration layer between any WordPress site and the 100Prints platform.

The rendering engine already exists and is production-proven. The template editor already exists on 100Prints. The WordPress plugin's **only job** is to:

1. Surface the right template to the right page.
2. Collect visitor data through configured data sources.
3. Resolve mapped variables at runtime.
4. Call `wordpress-sdk.umd.js` to render and serve the output.

Every architectural decision should reinforce this responsibility boundary. WordPress is the distribution layer. 100Prints is the creative layer.

---

## 2. Plugin Modes

### 2.1 Free Mode

Operates entirely without a 100Prints account. Works offline (no API calls).

**Bundled Templates:** The plugin ships with a curated set of high-quality pre-built templates embedded directly as static JSON files inside `templates/bundled/`. These use the full `DocumentTemplate` schema already defined by the rendering engine. Good starting examples:

- Participant Certificate
- Event Pass
- Membership Card
- Course Completion Certificate
- Admission Ticket

**Free mode restrictions:**
- No cloud template sync
- No analytics beyond local WordPress `wp_options` counters
- No workspace identity
- Templates cannot be edited (editor lives on 100Prints)
- Capped at 5 bundled templates

This mode should still work flawlessly for a school website handing out certificates, and that perceived quality matters enormously for organic growth.

### 2.2 Connected Mode

Admin enters their 100Prints API credentials (stored encrypted in `wp_options`). This unlocks:

- **Template Sync**: PHP fetches templates from the 100Prints API and stores them locally in a custom post type (`100p_template`).
- **Live Updates**: Admin can manually or automatically refresh templates from the 100Prints platform.
- **Plan Awareness**: Plugin reads plan tier (free / pro / enterprise) from the API and shows what is or isn't accessible.
- **Analytics Push**: Generation events are recorded locally AND optionally pushed to 100Prints for central analytics.
- **Premium Templates**: Cloud templates the user owns appear in the template picker.

**Upgrade Path UX:** Free mode shows a subtle "Connect your 100Prints account to unlock cloud templates" CTA on the Templates page. This should feel helpful, never aggressive.

---

## 3. Admin Dashboard

### 3.1 Navigation Structure

```
100Prints (top-level menu, custom icon)
├── Dashboard          /wp-admin/admin.php?page=100prints
├── Templates          /wp-admin/admin.php?page=100prints-templates
├── Analytics          /wp-admin/admin.php?page=100prints-analytics
├── Connections        /wp-admin/admin.php?page=100prints-connections
├── Settings           /wp-admin/admin.php?page=100prints-settings
└── Help & Support     /wp-admin/admin.php?page=100prints-help
```

The top-level menu icon uses an SVG icon registered with `add_menu_page()`. Use the 100Prints logomark.

### 3.2 Dashboard Page

This is the command center. Every important piece of state lives here.

**Top status bar:** A horizontal strip showing connection status. Three states:
- 🔴 **Not Connected** — "You're running in Free Mode. Connect your 100Prints account to unlock cloud templates."
- 🟡 **Connected (Checking)** — Spinner while verifying credentials.
- 🟢 **Connected** — Shows workspace name and plan tier badge (Free / Pro / Enterprise).

**Stats Grid (4 cards):**
| Card | Free Mode | Connected Mode |
|---|---|---|
| Templates Available | Count of bundled templates | Cloud + bundled total |
| Documents Generated | From local `wp_options` counter | From local counter |
| Active Blocks | Count of published pages using 100Prints blocks | Same |
| Last Sync | N/A | Timestamp |

**Recent Activity Feed:**
A scrollable table with columns: Date, Page, Template, Format, Status. Stored in custom DB table `100p_generation_log`. Limited to last 50 entries on dashboard.

**Quick Actions:**
- "Add Block to Page" → opens WP page picker, then editor
- "Sync Templates" (connected only) → triggers background AJAX sync
- "View All Templates" → links to Templates page

**Plugin Info footer:**
- Plugin version: `1.0.0`
- WordPress SDK version: read from `wordpress-sdk.umd.js` header comment
- WordPress version, PHP version
- Link to changelog

### 3.3 Templates Page

**Free Mode Layout:**

Displays bundled templates as a visual card grid. Each card shows:
- Template thumbnail (pre-generated PNG preview baked at build time)
- Template name and category badge
- "Use This Template" CTA button

**Connected Mode Layout:**

Adds a toolbar above the grid:
- Search field (client-side filter on template name)
- Category filter dropdown: All / Certificate / ID Card / Ticket / Card / Receipt
- "Sync Now" button (triggers AJAX refresh)
- Last sync timestamp

Template cards show:
- Thumbnail
- Name + category
- Source badge: `Cloud` or `Bundled`
- Variables chip list: `{{name}}`, `{{department}}`, `{{date}}` extracted from `sample_data.headers`
- "Use Template" CTA
- "Preview" link → opens a lightbox with a live preview canvas rendered by the SDK using sample data

**Template Detail Drawer** (slides in from right when "Preview" clicked):
- Full preview canvas at 50% scale
- Variable list with sample values
- "Insert into Page" button
- "Open in 100Prints Editor" link (opens 100Prints editor tab, connected mode only)

### 3.4 Analytics Page

**Header stats strip:** Total generations, This Month, Success Rate, Avg/Day.

**Chart: Generations Over Time** — 30-day bar chart. Data sourced from `100p_generation_log`. If connected, can pull from 100Prints API for cross-device accuracy.

**Template Breakdown table:** Each template used + count + last used date.

**Recent Generations table:** Date, Page Title, Template, Visitor data snapshot (name field only, truncated), Format (PDF/PNG), Status.

**Export button:** Download CSV of the log table.

Analytics in v1 is intentionally simple and local-first. Premium analytics (cross-site, trends, user-level drill-down) are a connected/pro feature for v2.

### 3.5 Connections Page

This page handles the entire account linking flow.

**Not connected state:** A single centered card:
```
Connect your 100Prints account

Your API Secret Key gives this plugin secure access to your templates.
Find your key at: 100prints.com → Settings → API

[API Secret Key input field]     [Connect Account button]
```

After connecting, the page shows:
- **Workspace info card**: Email, plan tier, templates owned, API quota used this month
- **Plan Features matrix**: What is unlocked on their tier
- **Danger zone**: "Disconnect Account" button with confirmation dialog

**Security note for admins:** "Your API key is encrypted and stored server-side. It is never exposed to the browser or visitors."

### 3.6 Settings Page

Organized in tabs (rendered with WP native UI conventions):

**Tab: General**
- Default render quality: Draft / Standard / High / Ultra (dropdown)
- Default output format: PDF / PNG
- Default template side: Front only / Both
- Document filename pattern: text input with placeholders like `{template_name}_{date}`

**Tab: Performance**
- Template cache duration: 1 hour / 6 hours / 24 hours / Manual only
- Enable WordPress object cache for templates: toggle
- Preload SDK on all pages: toggle (off by default — only enqueue on pages with the block)

**Tab: Privacy**
- Log generation events locally: toggle (on by default)
- Log retention period: 30 / 60 / 90 / 180 days
- What to log: checkboxes for Page URL, Template used, Payload snapshot (redactable fields)

**Tab: Advanced**
- Custom API base URL override (for self-hosted 100Prints)
- Debug mode toggle (enables JS console logging from SDK)
- Force SDK version: text input (for pinning)

### 3.7 Help & Support Page

- Quick links: Documentation, Changelog, GitHub Issues, Support Email
- System Status section: PHP version, WP version, REST API reachable check, SDK file present check, DB tables present check
- Diagnostic button: "Copy System Info" (generates safe diagnostic dump for support tickets)

---

## 4. Gutenberg Block

### 4.1 Block Identity

```
Name:        100Prints Document Block
Slug:        100prints/document
Category:    widgets
Icon:        file-earmark-arrow-down (custom SVG preferred)
Keywords:    certificate, id card, ticket, document, generate, download
```

### 4.2 Block Attributes Schema

These attributes are saved in the post content and represent the full block configuration:

```json
{
  "templateId": "string",
  "templateSource": "bundled | cloud",
  "templateSnapshot": "object | null",
  "variableMap": "object",
  "outputFormat": "pdf | png",
  "renderQuality": "draft | standard | high | ultra",
  "renderSide": "front | back | both",
  "buttonLabel": "string",
  "buttonStyle": "primary | outline | ghost",
  "showPreview": "boolean",
  "previewScale": "number",
  "requireLogin": "boolean",
  "redirectIfNotLoggedIn": "string | null",
  "blockTitle": "string | null",
  "blockDescription": "string | null"
}
```

**Key design decision:** `templateSnapshot` stores a lightweight snapshot of the template's name, category, dimensions, and variable list at time of configuration. This allows the block to display correctly even if the template is later modified on 100Prints, while flagging that an update is available.

### 4.3 Block Editor Experience

**Step 1: Template Selection State**

When a block is first inserted, it enters an "unconfigured" state showing a centered placeholder:
```
[ 100Prints icon ]
Choose a Template to Get Started
[Browse Templates →]
```

Clicking "Browse Templates" opens a custom Modal (using `@wordpress/components Modal`) with:
- Search field
- Category tabs: All / Certificate / ID Card / Ticket / Receipt
- Card grid identical to the admin Templates page but inside the modal
- Click a card → template is selected → modal closes → block advances to Step 2

**Step 2: Variable Mapping Panel (in Inspector Controls)**

Once a template is selected, the block editor shows:

*Block canvas area:*
- A static preview thumbnail of the selected template
- Template name + category chip
- "Change Template" link
- If `showPreview` is on and enough data is available: a live canvas preview rendered inline

*Inspector Controls (right sidebar) — organized in tabs using `TabPanel`:*

**Tab: Content**
- Block Title (optional header shown above the block)
- Block Description (optional subtitle)
- Button Label: text input, default "Download My Certificate"
- Button Style: radio group with preview swatches

**Tab: Variables**
This is the heart of the block. For each variable extracted from `template.sample_data.headers`:

```
┌─────────────────────────────────────────────────┐
│ {{name}}                    [ Current User ▼ ]   │
│                             → Display Name        │
│ {{department}}              [ Manual Input ▼ ]   │
│                             Value: "Engineering"  │
│ {{date}}                    [ System Values ▼ ]  │
│                             → Current Date (ISO)  │
│ {{photo}}                   [ Current User ▼ ]   │
│                             → Profile Picture URL │
└─────────────────────────────────────────────────┘
```

Each row is a compound control:
1. Variable name chip (read-only, shows `{{variableName}}`)
2. Source dropdown: Current User / User Meta / Manual Input / Site Settings / System Values / Custom Fields
3. Sub-selector: Changes based on source (e.g., for "Current User" shows: Display Name / Email / First Name / Last Name / Profile Picture URL)
4. For "Manual Input": a text field appears directly

**Tab: Output**
- Format: PDF / PNG toggle
- Quality: Draft (72dpi) / Standard (150dpi) / High (300dpi) / Ultra (600dpi) — with a file size estimate shown below
- Render Side: Front / Back / Both (shows only if template has backLayers)
- Filename pattern: text input

**Tab: Visibility**
- Require login toggle
- If toggled: Redirect URL field for non-logged-in visitors
- Show preview in page: toggle (whether visitors see the preview canvas before downloading)

### 4.4 Block Save Output

The block `save()` function returns a minimal wrapper div with `data-` attributes containing the serialized block config. The actual rendering is fully handled by the frontend script at runtime:

```html
<div
  class="wp-block-100prints-document"
  data-template-id="agriculture-eco-cert"
  data-template-source="bundled"
  data-block-config="{ ...JSON-encoded config ... }"
>
  <!-- Server-side rendered fallback: button only, no JS dependency -->
  <button class="100p-download-btn">Download My Certificate</button>
</div>
```

This progressive enhancement approach means the button is functional even before React hydration, though it will fire a JS error without the SDK — acceptable for v1.

---

## 5. Variable Mapping Engine

### 5.1 Variable Discovery

Variables are not detected by the plugin. The template's `sample_data` field, as returned by the 100Prints API, already contains the complete list of variable keys:

```json
"sample_data": {
  "fileName": "Class 12 Results.csv",
  "headers": ["name", "department", "date", "photo"],
  "columnMetadata": {
    "name": "text",
    "date": "date",
    "photo": "image",
    "department": "text"
  },
  "rows": [{ "name": "Rahul Dev", "department": "Engineering", ... }]
}
```

For bundled templates, the plugin ships a companion `template-meta.json` alongside each template JSON that includes `sample_data` in the same schema. This makes bundled and cloud templates behave identically in the mapping UI.

### 5.2 Variable Source Registry

Each mapping source is now a PHP source object implementing `Hundred_Prints_Variable_Source_Interface`:

```php
interface Hundred_Prints_Variable_Source_Interface {
    public function get_key();
    public function get_label();
    public function get_fields();
    public function sanitize_rule( array $rule );
    public function resolve( array $rule, array $context );
}
```

The registry class, `Hundred_Prints_Variable_Source_Registry`, owns instantiated source objects. It exposes editor metadata, sanitizes saved mapping rules, resolves runtime values, and keeps aliases for older saved source keys. The editor still receives simple metadata arrays through `hundred_prints_get_variable_mapping_sources()`, but that helper is now a compatibility adapter over the registry.

**Current User Source:**

| Sub-option | Resolution |
|---|---|
| Display Name | `wp_get_current_user()->display_name` |
| Email Address | `sanitize_email( wp_get_current_user()->user_email )` |
| First Name | `get_user_meta(get_current_user_id(), 'first_name', true)` |
| Last Name | `get_user_meta(get_current_user_id(), 'last_name', true)` |
| Username | `wp_get_current_user()->user_login` |
| Profile Picture URL | `get_avatar_url(get_current_user_id())` |
| User ID | `get_current_user_id()` |

**User Meta Source:**

Presents a dynamic text field. Admin types the meta key. Resolution: `get_user_meta(get_current_user_id(), $metaKey, true)`.

**Manual Input Source:**

Admin types a literal static value in the block editor. This value is embedded directly in the block attributes. Resolution: return the stored string as-is. Good for fixed values like organization name, course name, event name.

**Site Settings Source:**

| Sub-option | Resolution |
|---|---|
| Site Name | `get_bloginfo('name')` |
| Site URL | `get_bloginfo('url')` |
| Admin Email | `sanitize_email( get_option('admin_email') )` |
| Tagline | `get_bloginfo('description')` |

Email values are returned as complete email strings. The source layer does not mask, truncate, or replace email values with display names.

**System Values Source:**

| Sub-option | Resolution |
|---|---|
| Current Date | `date('Y-m-d')` |
| Current Date (Long) | `date('F j, Y')` |
| Current Year | `date('Y')` |
| Current Time | `date('H:i')` |
| Unique ID | `wp_generate_uuid4()` |

**Custom Fields Source (ACF-aware):**

If ACF is active: presents a dropdown populated by `acf_get_fields()` for the current post. Falls back to a text key input using `get_post_meta()` if ACF is not present.

### 5.3 Mapping Rule Storage

The complete variable map is stored in the block's `variableMap` attribute as a serialized JSON object embedded in post content. This means no separate DB tables are needed for per-block configuration.

Current editor structure:
```json
[
  {
    "key": "name",
    "source": "current_user",
    "userField": "display_name"
  },
  {
    "key": "email",
    "source": "current_user",
    "userField": "user_email"
  },
  {
    "key": "organization",
    "source": "site_info",
    "siteField": "name"
  },
  {
    "key": "date",
    "source": "system",
    "systemField": "current_date_long"
  }
]
```

The validator and payload resolver also accept older associative maps for backward compatibility. Source objects own the fields they need, so validation no longer carries a central hardcoded list of every source's rule shape.

### 5.4 Runtime Variable Resolution

At page load, a PHP REST endpoint (`/wp-json/100prints/v1/resolve-payload`) receives the block's variable map and context, resolves all values server-side, and returns the final payload. Runtime resolution now follows one shared path:

1. `helpers/validation.php` asks the registry/source object to sanitize each mapping rule.
2. `Hundred_Prints_Payload_Resolver` normalizes list-shaped and associative maps.
3. The resolver asks `Hundred_Prints_Variable_Source_Registry` for the source object.
4. The source object's `resolve( array $rule, array $context )` method returns the final value.
5. The compatibility filter `100prints_resolve_variable_value` runs after source resolution.

```json
POST /wp-json/100prints/v1/resolve-payload
{
  "variableMap": [ ... ],
  "postId": 42
}

→ 200 OK
{
  "payload": {
    "name": "Rahul Dev",
    "email": "rahul@example.com",
    "department": "Computer Science",
    "date": "July 1, 2026"
  }
}
```

This endpoint is nonce-protected (standard WP REST nonce via `wp_rest`). All resolution happens in PHP, so sensitive meta keys are never exposed to the browser. The browser only receives final resolved values.

### 5.5 Adding a Custom Data Source

The plugin now has a first-class source object contract. A third-party plugin can add a new source such as department, course name, order number, CRM field, LMS course data, or ecommerce order data without editing core plugin files. You can do this entirely from your own custom plugin or your child theme's `functions.php`.

The preferred integration path is:

1. Create a class that implements `Hundred_Prints_Variable_Source_Interface`.
2. Register it with `Hundred_Prints_Variable_Source_Registry` using the `100prints_register_variable_sources` action.
3. Keep editor fields in `get_fields()`, sanitization in `sanitize_rule()`, and runtime lookup in `resolve()`.

The old `100prints_variable_mapping_sources` filter remains available for metadata-only compatibility, but behavior-bearing sources should use the interface.

#### 1) Create a source object in the third-party plugin

**Where to put this?** You can create a new file named `class-my-plugin-crm-source.php` in your own plugin's folder, or just place the class directly into your theme's `functions.php`.

Example:

```php
class My_Plugin_CRM_Source implements Hundred_Prints_Variable_Source_Interface {

    public function get_key() {
        return 'external_crm';
    }

    public function get_label() {
        return 'External CRM';
    }

    public function get_fields() {
        return [
            [
                'key'         => 'crmField',
                'label'       => 'CRM Field',
                'type'        => 'text',
                'placeholder' => 'e.g. account_name',
            ],
        ];
    }

    public function sanitize_rule( array $rule ) {
        return [
            'key'      => isset( $rule['key'] ) ? sanitize_text_field( $rule['key'] ) : '',
            'source'   => $this->get_key(),
            // Use sanitize_text_field to preserve camelCase inputs safely
            'crmField' => isset( $rule['crmField'] ) ? sanitize_text_field( $rule['crmField'] ) : '',
        ];
    }

    public function resolve( array $rule, array $context ) {
        $crm_field = isset( $rule['crmField'] ) ? sanitize_text_field( $rule['crmField'] ) : '';

        if ( '' === $crm_field ) {
            return '';
        }

        return my_plugin_lookup_crm_value( $crm_field, $context );
    }
}
```

#### 2) Safely Register the source object

**Where to put this?** Place this code in your main plugin file or your theme's `functions.php`.

**Why use `plugins_loaded`?** If you bundle this custom source inside your own third-party plugin, you must ensure your plugin does not crash if the user deactivates or uninstalls 100Prints! Wrapping the logic in a `plugins_loaded` hook and checking if `HUNDRED_PRINTS_VERSION` is defined ensures that your code only attempts to include and register the class if the 100Prints interface actually exists in memory.

Register the source:

```php
add_action( 'plugins_loaded', function () {
    // 1. Safety check: Abort if 100Prints is not installed/activated
    if ( ! defined( 'HUNDRED_PRINTS_VERSION' ) ) {
        return;
    }

    // 2. Safely include your class (since we know the interface now exists)
    // require_once __DIR__ . '/class-my-plugin-crm-source.php';

    // 3. Register your source
    add_action( '100prints_register_variable_sources', function ( $registry ) {
        $registry->register( new My_Plugin_CRM_Source() );
    } );
} );
```

Once registered, the source appears in the Gutenberg variable mapping panel. `Hundred_Prints_Block_Loader` localizes registry metadata to `window.hundredPrintsSettings.variableMappingSources`, and `VariableMappingPanel.js` renders the fields generically.

#### 3) How it looks in the Gutenberg Block Settings

Once registered, your new data source is instantly available in the "Variable Mapping" panel of the 100Prints Document block. When a user maps a variable and selects your source, the fields you defined in `get_fields()` automatically render below it:

- **Source**: [ Dropdown: External CRM ]
- **CRM Field**: [ Text Input: e.g. account_name ]

**Creating Dropdown Selectors (Like Current User)**

If you want to provide a predefined list of options instead of a free-text input (similar to how the built-in **Current User** source lets you pick "Email" or "Display Name" from a dropdown), simply change the field `type` to `select` and provide an `options` array:

```php
public function get_fields() {
    return [
        [
            'key'     => 'crmField',
            'label'   => 'CRM Field',
            'type'    => 'select', // Changed from 'text' to 'select'
            'default' => 'account_name',
            'options' => [
                [ 'label' => 'Account Name', 'value' => 'account_name' ],
                [ 'label' => 'Contact Email', 'value' => 'contact_email' ],
                [ 'label' => 'Company Size', 'value' => 'company_size' ],
            ],
        ],
    ];
}

public function resolve( array $rule, array $context ) {
    $post_id = isset( $context['post_id'] ) && $context['post_id'] ? absint( $context['post_id'] ) : get_the_ID();
    
    // Retrieve the field the user selected in the dropdown
    $field = isset( $rule['crmField'] ) ? sanitize_text_field( $rule['crmField'] ) : 'account_name';

    switch ( $field ) {
        case 'account_name':
            return get_post_meta( $post_id, '_crm_account_name', true );
        case 'contact_email':
            return get_post_meta( $post_id, '_crm_contact_email', true );
        case 'company_size':
            return get_post_meta( $post_id, '_crm_company_size', true );
        default:
            return '';
    }
}
```

#### 4) Important Developer Disclaimers

⚠️ When writing your custom source, keep these critical rules in mind:

- **Always Return Strings (or Numbers):** Your `resolve()` method MUST return a scalar value (a string, integer, float, or boolean). **Do not return arrays or objects.** The PDF/Image generator cannot print an array, and returning one will cause rendering failures. If you must return complex data, use `wp_json_encode()`.
- **Unique Source Keys:** Ensure your `get_key()` returns a truly unique string (e.g. prefix it like `mytheme_crm`). If you return `post_data`, you will overwrite the core 100Prints post data source!
- **Context Context Context!** Do NOT rely on global variables like `global $post` or `$_GET` inside your `resolve()` method. Resolution often happens asynchronously via a REST API endpoint where the frontend page context doesn't exist. Always use the provided `$context['post_id']` and `$context['user_id']` to fetch data securely.
- **Sanitization Traps:** Be careful inside `sanitize_rule()`. If your custom field key has capital letters (like `crmField`), do not use WordPress's `sanitize_key()` function on it, because that will force it to lowercase (`crmfield`) and break the mapping. Use `sanitize_text_field()` instead.

#### 4) Keep source behavior inside the source object

Validation belongs in `sanitize_rule()`. Runtime behavior belongs in `resolve()`. The payload resolver should orchestrate only; it should not know CRM, LMS, ecommerce, or membership plugin semantics.

Do not edit these core files for a normal third-party source:

- `services/class-payload-resolver.php`
- `src/blocks/document/render.php`
- `build/blocks/document/render.php`
- `includes/class-shortcode.php`
- `src/components/VariableMappingPanel.js`

Those layers already consume the registry generically.

#### 4) Optional metadata-only compatibility path

The legacy `100prints_variable_mapping_sources` filter still exists for editor-only metadata and older integrations:

```php
add_filter( '100prints_variable_mapping_sources', function ( $sources ) {
    $sources[] = [
        'label'  => 'External CRM',
        'value'  => 'external_crm',
        'fields' => [
            [
                'key'         => 'crmField',
                'label'       => 'CRM Field',
                'type'        => 'text',
                'placeholder' => 'e.g. account_name',
            ],
        ],
    ];

    return $sources;
} );
```

For full runtime support, use a `Hundred_Prints_Variable_Source_Interface` implementation. Metadata-only filters can show fields in the editor, but source objects are the first-class extension contract.

#### 5) Source developer checklist

- Use a globally unique source key, for example `my_plugin_crm`.
- Return complete resolved values from `resolve()`, not display labels unless that is the intended payload.
- Use `sanitize_email()` for email values, `esc_url_raw()` for URLs during sanitization, and escape only at final output.
- Do not store API secrets in block attributes.
- Keep network/API calls defensive and cache if the source is expensive.
- Prefer source objects over editing core plugin files.

---

## 6. Frontend Runtime Sequence

This is the complete sequence from page load to download:

```
1. WordPress renders the page
   └── Server-side: PHP injects wp_localize_script() data into <head>
       {
         "nonce": "...",
         "restUrl": "https://site.com/wp-json/100prints/v1/",
         "blocks": [
           {
             "blockId": "wp-block-abc123",
             "templateSource": "bundled",
             "templateId": "agriculture-eco-cert",
             "variableMap": { ... },
             "config": { format, quality, side, ... }
           }
         ]
       }

2. Browser loads the page
   └── SDK script enqueued: wordpress-sdk.umd.js (deferred)
   └── Plugin frontend script enqueued: 100prints-frontend.js (deferred)

3. 100prints-frontend.js initializes
   └── Finds all .wp-block-100prints-document elements
   └── For each block, reads data-block-config
   └── Renders the download button / preview container

4. Visitor clicks "Download"
   └── Frontend script fires AJAX to /wp-json/100prints/v1/resolve-payload
       passing variableMap + current postId
   └── Nonce is attached to the request header (X-WP-Nonce)

5. PHP resolves the payload
   └── Instantiates each DataSource class
   └── Calls resolve() for each mapped variable
   └── Returns final payload JSON

6. If template source is "bundled":
   └── Template JSON is already bundled with the plugin
   └── PHP returns it via /wp-json/100prints/v1/template/{id}
       (served from plugin's bundled-templates folder, no external call)

7. If template source is "cloud":
   └── PHP checks local cache (WP transient: 100p_template_{id})
   └── Cache hit: return cached template JSON
   └── Cache miss: PHP calls 100Prints API using stored API key
       GET https://api.100prints.com/api/v1/templates/{id}
       Authorization: Bearer {decrypted_api_key}
   └── Stores response in WP transient (TTL from Settings page)
   └── Returns full template_data JSON to browser

8. Browser receives template + payload
   └── Calls WordPressSDK.generate({ template, payload, options })
   └── SDK loads fonts, renders canvas, produces Blob

9. Output is served
   └── If format=PDF: download triggered via object URL
   └── If format=PNG: download triggered
   └── If showPreview=true: canvas is shown inline before download button

10. Generation is logged
    └── Frontend fires a fire-and-forget POST to /wp-json/100prints/v1/log-generation
        { templateId, pageId, format, status: 'success' }
    └── PHP writes to 100p_generation_log table
    └── If connected: optionally pushes to 100Prints analytics endpoint
```

This sequence ensures that:
- The API key is never sent to or accessible from the browser
- Template JSON is always fetched and cached by PHP
- Resolution logic is always server-side
- The SDK is invoked entirely client-side (browser rendering is its strength)

---

## 7. Security Model

### 7.1 API Key Storage

The 100Prints API key is stored in `wp_options` under the key `100prints_api_key`, encrypted using `openssl_encrypt()` with AES-256-CBC. The encryption key is derived from the site's `AUTH_KEY` from `wp-config.php`, meaning keys are site-specific and cannot be decrypted if the database is extracted without the `wp-config.php`.

```php
// Storing
$encrypted = openssl_encrypt($raw_key, 'aes-256-cbc', AUTH_KEY, 0, $iv);
update_option('100prints_api_key', base64_encode($iv . '::' . $encrypted));

// Retrieving
$stored = base64_decode(get_option('100prints_api_key'));
[$iv, $encrypted] = explode('::', $stored, 2);
$raw_key = openssl_decrypt($encrypted, 'aes-256-cbc', AUTH_KEY, 0, $iv);
```

The key is never output to any frontend script, never logged, and never included in REST responses beyond connection status.

### 7.2 REST API Security

All plugin REST endpoints use:
- **Nonce verification**: `check_ajax_referer()` or `verify_nonce()` on every endpoint
- **Permission checks**: `is_user_logged_in()` at minimum; `current_user_can('read')` for public-facing endpoints
- **Rate limiting**: The `resolve-payload` and `log-generation` endpoints are rate-limited per IP using a simple transient-based counter (no external dependency)

The `template-id` is explicitly designed to be a non-secret public identifier. Exposing it to the browser is by design — you cannot render a template you don't have access to, because the template JSON is gated behind PHP.

### 7.3 Payload Security

The resolved payload is sensitive (it contains real user data). It is transmitted only over HTTPS and only returned in response to a properly-nonced authenticated request. It is not persisted by the plugin — only the generation event metadata (template ID, format, timestamp) is logged.

### 7.4 Template JSON Trust

Template JSONs served to the browser are fetched/cached by PHP and served through the plugin's own REST endpoint. The browser never directly calls the 100Prints API. If the API key is revoked, the cache serves stale data up to the configured TTL, then the plugin gracefully falls back to "sync required" state.

---

## 8. Backend Architecture

### 8.1 REST Routes

```
GET  /wp-json/100prints/v1/status               → Connection status, plan, workspace info
GET  /wp-json/100prints/v1/templates            → List available templates (bundled + cloud)
GET  /wp-json/100prints/v1/template/{id}        → Fetch specific template JSON
POST /wp-json/100prints/v1/sync-templates       → Trigger cloud template sync (admin only)
POST /wp-json/100prints/v1/resolve-payload      → Resolve variable map to concrete values
POST /wp-json/100prints/v1/log-generation       → Record a generation event
GET  /wp-json/100prints/v1/analytics            → Return generation stats
POST /wp-json/100prints/v1/connect              → Verify and store API key (admin only)
DELETE /wp-json/100prints/v1/connect            → Remove API key and disconnect (admin only)
```

### 8.2 Custom Database Table

One custom table is created on plugin activation:

```sql
CREATE TABLE {prefix}100p_generation_log (
  id          BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  template_id VARCHAR(255)    NOT NULL,
  template_name VARCHAR(255)  NOT NULL,
  page_id     BIGINT UNSIGNED NOT NULL,
  format      ENUM('pdf','png') NOT NULL DEFAULT 'pdf',
  status      ENUM('success','error') NOT NULL DEFAULT 'success',
  user_id     BIGINT UNSIGNED NULL,
  created_at  DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  INDEX idx_template (template_id),
  INDEX idx_created (created_at)
);
```

No payload data is stored in the log. Payload snapshots are explicitly excluded for privacy.

### 8.3 Template Storage Strategy

**Bundled Templates:** Static JSON files in `templates/bundled/{slug}.json`. Read directly via `file_get_contents()`. Never cached — they are immutable at plugin version level.

**Cloud Templates:** Fetched from 100Prints API and stored in two places:
1. **WP Transients** (primary): `100p_template_{id}` with configurable TTL. Fast, uses object cache if available.
2. **WP Options** (fallback): `100p_template_cache_{id}` — persists beyond transient expiry for graceful degradation. Updated on successful sync.

Template sync writes both. Expired transients trigger a background refresh on next access.

### 8.4 Settings Storage

All settings stored in a single serialized option `100p_settings` to minimize `wp_options` rows:

```php
get_option('100p_settings') → [
  'default_quality'      => 'high',
  'default_format'       => 'pdf',
  'default_side'         => 'both',
  'cache_ttl_hours'      => 24,
  'log_enabled'          => true,
  'log_retention_days'   => 30,
  'preload_sdk_globally' => false,
  'debug_mode'           => false,
  'filename_pattern'     => '{template_name}_{date}',
]
```

### 8.5 Services Layer

The plugin's PHP backend is organized into service classes, not procedural functions:

- `TemplateService`: Handles bundled + cloud template resolution, sync, cache management
- `ConnectionService`: API key storage, encryption, verification, plan info fetching
- `PayloadResolverService`: Normalizes the variable map and delegates source-specific sanitization/resolution to `Hundred_Prints_Variable_Source_Registry`
- `AnalyticsService`: Writes to and queries the generation log table, computes aggregates
- `SettingsService`: Gets/sets plugin settings with defaults

Services are not singletons but are instantiated by a simple dependency-injected container pattern to aid testability.

---

## 9. Folder Structure

```
100prints/
├── 100prints.php                  # Plugin header, bootstrap, define constants
├── uninstall.php                  # Cleanup on uninstall (tables, options)
├── readme.txt                     # WordPress.org readme
│
├── admin/                         # Admin UI (pure PHP rendering)
│   ├── class-admin-loader.php     # Registers all admin pages/menus
│   ├── pages/
│   │   ├── page-dashboard.php
│   │   ├── page-templates.php
│   │   ├── page-analytics.php
│   │   ├── page-connections.php
│   │   ├── page-settings.php
│   │   └── page-help.php
│   └── partials/                  # Reusable admin UI fragments
│       ├── header.php
│       ├── status-bar.php
│       └── template-card.php
│
├── api/                           # REST API route definitions
│   ├── class-api-loader.php       # Registers all WP REST routes
│   ├── class-route-status.php
│   ├── class-route-templates.php
│   ├── class-route-sync.php
│   ├── class-route-resolve.php
│   ├── class-route-log.php
│   ├── class-route-analytics.php
│   └── class-route-connect.php
│
├── blocks/                        # Gutenberg block registration
│   ├── block.json                 # Block metadata
│   ├── class-block-loader.php     # Registers the block server-side
│   └── document/
│       ├── edit.js                # Block editor (React)
│       ├── edit.css               # Editor styles
│       ├── frontend.js            # Frontend runtime (vanilla JS + SDK calls)
│       ├── frontend.css           # Frontend styles (button, preview)
│       └── icons/
│           └── icon.svg
│
├── includes/                      # Core bootstrapping
│   ├── class-plugin.php           # Main plugin class, ties everything together
│   ├── class-activator.php        # Creates DB tables, sets defaults
│   ├── class-deactivator.php      # Flush rewrite rules
│   └── class-i18n.php             # Internationalization loader
│
├── services/                      # Business logic (no WordPress dependencies ideally)
│   ├── class-template-service.php
│   ├── class-connection-service.php
│   ├── class-payload-resolver.php
│   ├── class-analytics-service.php
│   └── class-settings-service.php
│
├── data-sources/                  # Variable mapping sources
│   ├── interface-variable-source.php
│   ├── class-variable-source-base.php
│   ├── class-variable-source-registry.php
│   ├── class-variable-sources.php
│   ├── interface-data-source.php              # Legacy compatibility
│   ├── class-source-current-user.php          # Legacy compatibility
│   ├── class-source-user-meta.php             # Legacy compatibility
│   ├── class-source-manual.php                # Legacy compatibility
│   ├── class-source-site-settings.php         # Legacy compatibility
│   ├── class-source-system.php                # Legacy compatibility
│   └── class-source-custom-fields.php         # Legacy compatibility
│
├── templates/                     # Bundled template JSON files
│   ├── bundled/
│   │   ├── participant-certificate.json
│   │   ├── event-pass.json
│   │   ├── membership-card.json
│   │   ├── course-completion.json
│   │   └── admission-ticket.json
│   └── meta/
│       └── index.json             # Manifest: id, name, category, thumbnail path, variable list
│
├── assets/
│   ├── js/
│   │   └── wordpress-sdk.umd.js   # The bundled WordPress SDK
│   ├── admin/
│   │   ├── admin.js               # Admin page interactions
│   │   └── admin.css              # Admin styles
│   └── images/
│       ├── logo.svg               # Plugin logo/icon
│       └── thumbnails/            # Pre-generated PNG thumbnails for bundled templates
│
├── helpers/                       # Pure PHP utility functions
│   ├── encryption.php
│   ├── template-helpers.php
│   └── validation.php
│
└── languages/                     # .pot file and translations
    └── 100prints.pot
```

**Why this structure:**
- `admin/` and `api/` are separated to allow future REST-only headless usage without admin.
- `services/` contains no WP globals, making unit testing possible.
- `data-sources/` is a dedicated registry that makes adding new sources in v2 trivially clean.
- `templates/bundled/` uses the same `DocumentTemplate` JSON schema as the cloud, so the plugin has zero parsing differences between modes.
- `blocks/` contains its own `edit.js` and `frontend.js` as separate compiled bundles, not one combined build.

---

## 10. User Journey

### Admin Journey

1. **Install**: Downloads from WordPress.org / uploads ZIP. Plugin activates, creates `100p_generation_log` table, inserts default settings.

2. **First view**: Redirected to Dashboard. Sees "Free Mode" status bar. 5 bundled templates visible on Templates page. No API key required.

3. **First use**: Goes to Pages → New Page → adds 100Prints block → browses bundled templates → selects "Event Pass" → maps `{{name}}` to Current User → Display Name → publishes.

4. **Testing**: Visits the published page as a logged-in user. Sees "Download My Pass" button. Clicks it. PDF generates in browser in ~2–3 seconds. Impressed.

5. **Upgrade moment**: Returns to Dashboard. Sees "Connect your 100Prints account to unlock your own templates." Clicks. Goes to Connections page. Pastes API key. Clicks Connect.

6. **Connected**: Dashboard shows green status. Plan: Pro. Workspace: "Rahul's School". Goes to Templates → Sync Now → 12 cloud templates appear.

7. **Production use**: Creates a Course Completion Certificate page. Maps variables from User Meta fields (`first_name`, `last_name`, custom field `course_name`). Sets quality to High. Publishes.

8. **Analytics**: After a week, visits Analytics page. 47 documents generated. All success. Downloads CSV report.

### Visitor Journey

1. Visits `/download-certificate/` page.
2. Sees: A titled section with a "Download My Certificate" button.
3. If `showPreview` is on: A canvas preview of their certificate appears with their name and date filled in (rendered in ~1 second).
4. Clicks "Download My Certificate."
5. Browser fetches their data → PHP resolves payload → PHP returns template JSON → SDK renders → PDF downloads.
6. Total time from click to download: 2–4 seconds on average.

If the user is not logged in and `requireLogin` is true: they see a "Please log in to download your certificate" message with a link to the login page.

---

## 11. MVP Scope (Version 1.0)

**Include:**
- Free mode with 5 bundled templates
- Connected mode with cloud template sync
- Gutenberg block with full variable mapping UI
- All 6 data sources
- PDF and PNG output
- Generation log (local)
- Admin dashboard, templates, connections, settings, help pages
- REST API backbone
- Basic analytics (local)
- Download trigger
- Preview canvas (optional, toggle in block settings)
- Require login toggle

**Explicitly excluded from v1:**
- Bulk generation (exists on 100Prints platform)
- Conditional logic in WordPress (exists on 100Prints platform)
- Elementor widget
- WooCommerce integration
- Email delivery of documents
- Multi-site support
- Automated sync on schedule
- Webhook triggers
- Custom font upload in WP admin (fonts come from 100Prints templates)

---

## 12. Future Versions

**Version 1.1**
- Scheduled automatic template sync (WP-Cron)
- Improved analytics with 90-day chart
- Block styles (button color/size customization)
- Shortcode fallback for classic editor: `[100prints template="event-pass"]`

**Version 2.0**
- **Elementor Widget**: Same configuration UX as Gutenberg block, implemented as Elementor custom widget using their widget API.
- **Gravity Forms Integration**: After form submission, trigger generation with submitted fields mapped to template variables.
- **Fluent Forms Integration**: Same pattern.
- **Email delivery**: After generation, email the document to the visitor using WP Mail with the blob attached.

**Version 2.5**
- **WooCommerce Integration**: After order completion (product-specific), trigger certificate/warranty/receipt generation. Map WooCommerce order fields to variables.
- **Contact Form 7 Integration**

**Version 3.0**
- **Multi-site support**: Network-level API key, per-site template scoping
- **Automation triggers**: Generate on user registration, on ACF field save, on post publish
- **Generation queue**: For sites with high traffic, a background queue prevents browser-side render bottlenecks
- **Logging dashboard**: Full audit trail with payload inspection and error tracking
- **More data sources**: LearnDash course data, BuddyBoss profile fields, WP Fusion tags

---

## 13. Risks & Mitigations

### Security
**Risk:** Encrypted API key compromised if `AUTH_KEY` changes or `wp-config.php` is exposed.  
**Mitigation:** Document that admins should protect `wp-config.php`. On AUTH_KEY change, plugin detects decryption failure and shows "Please reconnect your account." Graceful failure, not silent corruption.

### Plugin Size
**Risk:** `wordpress-sdk.umd.js` is ~1.6MB uncompressed. This is large for a WordPress plugin asset.  
**Mitigation:** Served with gzip/brotli (~500KB compressed). Only enqueued on pages that actually have the block. Settings toggle to opt out of global preload. Long-term: explore splitting QR/chart modules as optional chunks.

### Template Cache Staleness
**Risk:** Admin updates a template on 100Prints, but visitors see the old version for up to 24 hours.  
**Mitigation:** "Sync Now" button available in admin. Settings allow reducing TTL. Eventually: webhook from 100Prints can trigger immediate cache bust.

### Synchronization Failures
**Risk:** 100Prints API is unreachable (outage/rate limit). Plugin cannot serve cloud templates.  
**Mitigation:** Plugin always falls back to last-known-good cached version. Error surfaced in admin dashboard, not to visitors. Bundled templates always work regardless of connectivity.

### WordPress Compatibility
**Risk:** Gutenberg block API changes across WP versions.  
**Mitigation:** Use `@wordpress/scripts` for block compilation. Pin block API version in `block.json`. Test against WP 6.3, 6.4, 6.5, 6.6. Declare `tested up to` conservatively.

### Bundle Breaking Changes
**Risk:** wordpress-sdk.umd.js is updated with breaking API changes.  
**Mitigation:** Block attributes record the SDK API version used at block creation time. Plugin checks for version mismatch and shows admin notice if a re-save is recommended. Consider pinning SDK to plugin version in the release process.

### Support Burden
**Risk:** Variable mapping is conceptually unfamiliar to non-technical WordPress users.  
**Mitigation:** In-block contextual help tooltips. Help page with video walkthrough. Default mappings pre-filled for "Current User" fields based on variable name heuristics (e.g., variable named `name` → pre-map to Current User → Display Name). Make the zero-config path obvious.

---

## 14. Phased Roadmap

### Phase 1 — Foundation (Months 1–2)
*Complexity: Medium*
- Plugin architecture, folder structure, activation/deactivation hooks
- Free mode: bundled templates, block rendering
- Admin dashboard (static, no real data yet)
- Basic settings page
- Goal: Working block that generates from a bundled template

### Phase 2 — Connected Mode (Month 3)
*Complexity: Medium-High*
- Connections page + API key encryption/verification
- Template sync service + WP transient caching
- Cloud templates in block picker
- Analytics logging table + basic dashboard stats
- Goal: Admin can connect account, sync templates, use cloud templates

### Phase 3 — Full Variable Mapping (Month 4)
*Complexity: High*
- All 6 data source implementations
- Runtime payload resolver REST endpoint
- Complete Gutenberg block Inspector Controls with variable mapping UI
- Frontend runtime sequence (resolve → fetch template → generate)
- Require login toggle + preview canvas
- Goal: Production-ready single-user experience end to end

### Phase 4 — Polish & Launch (Month 5)
*Complexity: Low-Medium*
- Analytics page with chart
- Help page with system status checker
- Shortcode fallback
- i18n / `.pot` file
- readme.txt for WordPress.org
- Security audit + penetration test (nonce, rate limit, encryption)
- PHP 8.1/8.2 compatibility pass
- WP 6.3–6.6 compatibility test matrix
- Goal: Submit to WordPress.org plugin directory

---

*End of specification. This document should be treated as a living reference. Update after each phase retrospective.*
