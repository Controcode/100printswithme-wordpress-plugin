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

### 5.2 Data Source Registry

Each source is a PHP class implementing a `DataSourceInterface`:

```php
interface DataSourceInterface {
    public function getLabel(): string;
    public function getSubOptions(): array; // Returns [ 'key' => 'label' ] map
    public function resolve(string $subKey, array $context): mixed;
}
```

**Current User Source:**

| Sub-option | Resolution |
|---|---|
| Display Name | `wp_get_current_user()->display_name` |
| Email | `wp_get_current_user()->user_email` |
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
| Admin Email | `get_option('admin_email')` |
| Tagline | `get_bloginfo('description')` |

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

Structure:
```json
{
  "name": {
    "source": "current_user",
    "subKey": "display_name",
    "staticValue": null
  },
  "department": {
    "source": "manual",
    "subKey": null,
    "staticValue": "Computer Science"
  },
  "date": {
    "source": "system",
    "subKey": "current_date_long",
    "staticValue": null
  },
  "photo": {
    "source": "current_user",
    "subKey": "avatar_url",
    "staticValue": null
  }
}
```

### 5.4 Runtime Variable Resolution

At page load, a PHP REST endpoint (`/wp-json/100prints/v1/resolve-payload`) receives the block's variable map and context, resolves all values server-side, and returns the final payload:

```json
POST /wp-json/100prints/v1/resolve-payload
{
  "variableMap": { ... },
  "postId": 42
}

→ 200 OK
{
  "payload": {
    "name": "Rahul Dev",
    "department": "Computer Science",
    "date": "July 1, 2026",
    "photo": "https://secure.gravatar.com/avatar/..."
  }
}
```

This endpoint is nonce-protected (standard WP REST nonce via `wp_rest`). All resolution happens in PHP, so sensitive meta keys are never exposed to the browser. The browser only receives final resolved values.

### 5.5 Adding a Custom Data Source

The plugin currently has two layers of variable resolution:

1. The block editor UI, which lets an editor pick a source in the Variable Mapping panel.
2. The runtime resolvers, which turn that mapping into real values during render, REST payload resolution, or shortcode output.

If you want to add a new source such as department, course name, order number, CRM field, or any other external value, update all of the following places.

#### 1) Add the source to the editor UI

File: `src/components/VariableMappingPanel.js`

Function: `VariableMappingPanel()`

What to add:

- Built-in sources still live in the component, but custom sources can now be injected from PHP by localizing `window.hundredPrintsSettings.variableMappingSources`.
- Add a new entry in that registry so it appears in the Source dropdown.
- Provide a `fields` array for any extra config controls the source needs.
- Keep the option value aligned with the runtime resolver key.

PHP hook:

```php
add_filter( '100prints_variable_mapping_sources', function( $sources ) {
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

Example field schema:

```js
{
  label: 'CRM Field',
  key: 'crmField',
  type: 'text',
  placeholder: 'e.g. account_name'
}
```

#### 2) Preserve the extra mapping fields during sanitization

File: `helpers/validation.php`

Function: `hundred_prints_validate_variable_map()`

What to add:

- If the new source needs extra fields like `crmField`, `sourceKey`, `tableName`, or `apiField`, include them in the sanitized mapping.
- This matters for the REST route in `api/class-route-resolve.php`, because it validates the map before resolution.

Example pattern:

```php
$sanitized_map[ $clean_var_name ] = [
    'source'   => isset( $rule['source'] ) ? sanitize_key( $rule['source'] ) : 'manual',
    'sub_key'  => isset( $rule['sub_key'] ) ? sanitize_text_field( $rule['sub_key'] ) : '',
    'crmField' => isset( $rule['crmField'] ) ? sanitize_text_field( $rule['crmField'] ) : '',
];
```

#### 3) Add the runtime resolver class

File: `data-sources/class-source-external-crm.php`

Interface: `Hundred_Prints_Data_Source_Interface`

Required methods:

- `get_label()` returns the human-readable label.
- `get_sub_options()` returns the selectable sub-options, if the source has any.
- `resolve( $sub_key, array $context )` returns the final value.

Example skeleton:

```php
class Hundred_Prints_Source_External_Crm implements Hundred_Prints_Data_Source_Interface {

  public function get_label() {
    return 'External CRM';
  }

  public function get_sub_options() {
    return [
      'account_name' => 'Account Name',
      'contact_email' => 'Contact Email',
    ];
  }

  public function resolve( $sub_key, array $context ) {
    $rule = isset( $context['rule'] ) && is_array( $context['rule'] ) ? $context['rule'] : [];
    $crm_field = isset( $rule['crmField'] ) ? sanitize_key( $rule['crmField'] ) : $sub_key;

    // Replace this with the real lookup against your CRM / service.
    return apply_filters( '100prints_external_crm_value', '', $crm_field, $context );
  }
}
```

#### 4) Register the source with the payload resolver

File: `services/class-payload-resolver.php`

Function: `register_sources()`

What to add:

- Require the new source file.
- Add the instantiated class to `$this->sources` with the same key used in the editor UI.

Example:

```php
require_once HUNDRED_PRINTS_PATH . 'data-sources/class-source-external-crm.php';

$this->sources = [
  'external_crm' => new Hundred_Prints_Source_External_Crm(),
  // existing sources...
];
```

This is the resolver used by the REST endpoint in `api/class-route-resolve.php`.

If you do not want to add a dedicated PHP class, you can instead hook the existing runtime filter:

```php
add_filter( '100prints_resolve_variable_value', function( $value, $rule, $post_id ) {
  if ( empty( $rule['source'] ) || $rule['source'] !== 'external_crm' ) {
    return $value;
  }

  $crm_field = isset( $rule['crmField'] ) ? sanitize_key( $rule['crmField'] ) : '';
  return $crm_field ? my_crm_lookup_value( $crm_field, $post_id ) : '';
}, 10, 3 );
```

That filter now runs in the block render path and the REST payload resolver, so the custom source works consistently.

#### 5) Mirror the source in the block render path

File: `src/blocks/document/render.php`

Function or section: the `foreach ( $variable_map as $mapping )` switch block

What to add:

- Add a new `case 'external_crm':` branch.
- Read the extra mapping field from `$mapping`.
- Resolve the runtime value and assign it to `$value` before the final payload is serialized.

Example:

```php
case 'external_crm':
    $crm_field = ! empty( $mapping['crmField'] ) ? sanitize_key( $mapping['crmField'] ) : '';
    if ( $crm_field ) {
        $value = apply_filters( '100prints_external_crm_value', '', $crm_field, [
            'mapping' => $mapping,
            'post_id'  => $post_id,
            'user_id'  => $user_id,
        ] );
    }
    break;
```

Why this matters:

- The block render path is what populates `data-hundredp-config` for the front-end SDK.
- If you only update the editor UI but not this PHP file, the block will save the new source name but nothing will resolve at runtime.

#### 6) Update the shortcode fallback if the source should work outside Gutenberg

File: `includes/class-shortcode.php`

Function: `render_shortcode()`

What to add:

- If the shortcode should infer or prefill the same source, update the loop that builds `$variable_map`.
- If the shortcode is only using manual/system defaults, no change is needed.

#### 7) Update frontend-only resolution only if the source must exist in browser JavaScript

Files:

- `src/blocks/document/frontend/variable-resolver.js`
- `src/blocks/document/frontend/manual-input.js`

When to touch them:

- Use `variable-resolver.js` only if a value is intentionally computed in the browser, such as current time or a value already exposed in the page payload.
- Use `manual-input.js` only if the new source needs user-entered fields in the rendered form.

Most server-backed sources do not need browser-side changes; the PHP render path should resolve them first.

#### 8) Recommended file checklist

- `src/components/VariableMappingPanel.js`: show the source in the editor.
- `helpers/validation.php`: keep any extra rule fields during sanitization.
- `data-sources/class-source-*.php`: implement the new resolver.
- `services/class-payload-resolver.php`: register the class for REST resolution.
- `src/blocks/document/render.php`: resolve it during block render.
- `includes/class-shortcode.php`: mirror it for shortcode output if needed.

#### Example flow

If you add an `external_crm` source, the full path should look like this:

1. The editor saves a mapping like `{ "source": "external_crm", "crmField": "account_name" }`.
2. `helpers/validation.php` preserves `crmField`.
3. `services/class-payload-resolver.php` loads `Hundred_Prints_Source_External_Crm`.
4. `src/blocks/document/render.php` resolves the value into the block config.
5. The SDK receives the final payload and renders the document.

That is the minimum set of changes needed for a new variable source to behave like a first-class feature instead of a decorative dropdown.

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
- `PayloadResolverService`: Iterates the variable map, instantiates DataSource classes, collects resolved values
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
│   ├── interface-data-source.php
│   ├── class-source-current-user.php
│   ├── class-source-user-meta.php
│   ├── class-source-manual.php
│   ├── class-source-site-settings.php
│   ├── class-source-system.php
│   └── class-source-custom-fields.php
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
