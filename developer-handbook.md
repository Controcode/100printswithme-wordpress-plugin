# 100Prints Document - Developer Handbook

Welcome to the 100Prints Document plugin developer handbook. This guide is designed for developers working on the plugin to understand its architecture, lifecycle, and execution flow without needing to decipher the code blindly. 

---

## 1. Project Tree

```text
100prints/
├── 100prints.php                    # Plugin Bootstrap
├── uninstall.php                    # Plugin Uninstall script
├── admin/                           # WP Admin UI & Logic
│   ├── class-admin-loader.php       # Admin hook registry & assets
│   ├── pages/                       # Admin page templates (Analytics, Connections, Dashboard, Help, Settings, Templates)
│   └── partials/                    # Reusable admin UI components
├── api/                             # REST API Endpoints
│   ├── class-api-loader.php         # REST API bootstrap
│   └── class-route-*.php            # Specific route handlers (Analytics, Connect, Log, Resolve, Status, Sync, Templates)
├── assets/                          # Compiled/static assets for admin & frontend
├── data-sources/                    # Payload resolving engines
│   ├── interface-data-source.php    # Interface for all data sources
│   └── class-source-*.php           # Implementations (Current User, Custom Fields, Manual, Site Settings, System, User Meta)
├── helpers/                         # Utility functions
│   ├── encryption.php               # Data encryption for API keys
│   ├── template-helpers.php         # Template rendering utilities
│   └── validation.php               # Data validation
├── includes/                        # Core Plugin Logic
│   ├── class-activator.php          # Activation hook logic
│   ├── class-block-loader.php       # Gutenberg block registration
│   ├── class-deactivator.php        # Deactivation hook logic
│   ├── class-i18n.php               # Internationalization
│   ├── class-plugin.php             # Main core class (Loader)
│   └── class-shortcode.php          # Shortcode registration
├── services/                        # Business Logic Layer
│   ├── class-analytics-service.php  # Generation logs & analytics
│   ├── class-connection-service.php # API connection & workspace sync
│   ├── class-payload-resolver.php   # Data mapping for templates
│   └── class-template-service.php   # Template fetching & caching
└── src/                             # React / ES6 Source (Gutenberg)
    ├── blocks/document/             # Main Document block
    │   ├── edit.js                  # Block Editor UI
    │   ├── index.js                 # Block registration
    │   ├── render.php               # Dynamic block rendering
    │   ├── view.js                  # Frontend hydration
    │   └── frontend/                # Frontend runtime modules (Preview, Validation, SDK Loader)
    └── components/                  # Reusable React components (Settings, Mapping, Preview)
```

---

## 2. Dependency Graph

```mermaid
graph TD
    A[100prints.php] --> B(includes/class-plugin.php)
    B --> C(includes/class-activator.php)
    B --> D(includes/class-deactivator.php)
    B --> E(includes/class-i18n.php)
    B --> F(admin/class-admin-loader.php)
    B --> G(api/class-api-loader.php)
    B --> H(includes/class-block-loader.php)
    
    F --> S1(services/class-connection-service.php)
    F --> S2(services/class-template-service.php)
    F --> S3(services/class-analytics-service.php)
    
    G --> R1(api/class-route-*.php)
    R1 --> S1
    R1 --> S2
    R1 --> S3
    
    H --> S4(services/class-payload-resolver.php)
    S4 --> D1(data-sources/interface-data-source.php)
    D1 --> D2(data-sources/class-source-*.php)
```

---

## 3. Request Lifecycle Diagram

```mermaid
sequenceDiagram
    participant User
    participant WP_Core
    participant Main as class-plugin.php
    participant Modules as Admin/API/Block Loaders
    
    User->>WP_Core: HTTP Request
    WP_Core->>Main: Loads plugin (plugins_loaded)
    Main->>Modules: Initializes Hooks & Routes
    
    alt is_admin()
        Modules->>WP_Core: Register Menus & Enqueue Admin Assets
    else is_rest()
        Modules->>WP_Core: Register REST Routes (rest_api_init)
    else Frontend
        Modules->>WP_Core: Register Blocks & Shortcodes (init)
    end
```

---

## 4. Gutenberg Lifecycle Diagram

```mermaid
sequenceDiagram
    participant Editor
    participant index.js as Block Registration
    participant edit.js as Block Edit
    participant render.php as Dynamic Render
    participant view.js as Frontend Runtime
    
    Editor->>index.js: registerBlockType
    index.js->>edit.js: Renders Editor UI
    edit.js->>Editor: Saves attributes
    Editor->>render.php: Calls render_callback on frontend
    render.php->>view.js: Outputs HTML & Enqueues Scripts
    view.js->>view.js: Hydrates interactive elements (Download/Preview)
```

---

## 5. REST API Lifecycle Diagram

```mermaid
sequenceDiagram
    participant Client
    participant API as class-api-loader.php
    participant Route as class-route-*.php
    participant Service as Business Service
    
    Client->>API: GET /wp-json/100prints/v1/{route}
    API->>Route: Route Matches Request
    Route->>Route: permission_callback (Nonce/Auth check)
    Route->>Service: Execute business logic
    Service-->>Route: Return data
    Route-->>Client: Return WP_REST_Response
```

---

## 6. Plugin Initialization Diagram

```mermaid
flowchart TD
    Start((Plugin Load)) --> CheckWP{Is WP defined?}
    CheckWP -- No --> Die[Exit]
    CheckWP -- Yes --> LoadMain[Load 100prints.php]
    LoadMain --> InitClass[Instantiate Hundred_Prints]
    InitClass --> SetLocale[Load i18n]
    InitClass --> SetAdmin[Load Admin Hooks]
    InitClass --> SetAPI[Load API Routes]
    InitClass --> SetBlocks[Load Gutenberg Blocks]
    InitClass --> Run[Execute Loader/run()]
```

---

## 7. Recommended Learning Order

To understand this plugin architecture without getting overwhelmed, follow this reading order:

1. **Bootstrap (Easy)**: `100prints.php`, `uninstall.php`, `includes/class-plugin.php`
2. **Helpers (Easy)**: `helpers/*.php` (Understand the utility functions used everywhere).
3. **Data Sources (Medium)**: `data-sources/interface-data-source.php` and its implementations. This teaches how data is fetched.
4. **Services (Medium)**: `services/class-*.php`. This is the core business logic.
5. **REST API (Medium)**: `api/class-api-loader.php` and `api/class-route-*.php`. Exposes services to the frontend.
6. **Admin UI (Medium)**: `admin/class-admin-loader.php` and `admin/pages/*.php`.
7. **Gutenberg Blocks (Advanced)**: `includes/class-block-loader.php` and `src/blocks/document/render.php`.
8. **Frontend Runtime (Advanced)**: `src/blocks/document/**/*.js`. React components and client-side SDK integration.

---

*(File analysis continues in the next sections...)*
## 8. File-by-File Architecture Analysis

### 8.1. Bootstrap & Root Files

#### 100prints.php
- **Purpose**: Main plugin entry point and bootstrap file.
- **Responsibility**: Define plugin headers, constants, and register activation/deactivation hooks.
- **Execution Flow**: Called by WordPress core when the plugin is loaded (plugins_loaded hook). Returns nothing, instantiates Hundred_Prints core class.
- **Dependencies**: Depends on includes/class-activator.php, includes/class-deactivator.php, and includes/class-plugin.php.
- **Related Files**: uninstall.php
- **Important Classes**: None directly defined here.
- **Important Functions**: 
  - ctivate_hundred_prints(): Calls activator.
  - deactivate_hundred_prints(): Calls deactivator.
  - un_hundred_prints(): Instantiates and runs the main plugin class.
- **Data Flow**: No major data flow, only setting paths and versions.
- **Architecture Layer**: Bootstrap
- **Complexity**: Easy
- **Can I safely modify it?**: Yes, but keep it minimal. Avoid adding business logic here.

#### uninstall.php
- **Purpose**: Cleans up the database when the plugin is deleted.
- **Responsibility**: Remove custom tables, options, and transients to prevent database bloat.
- **Execution Flow**: Executed exclusively by WP core when the user clicks "Delete" on the plugin page.
- **Dependencies**: Depends on $wpdb global object.
- **Related Files**: 100prints.php (activation logic).
- **Important Classes**: None.
- **Important Functions**: None. Script runs procedurally.
- **Data Flow**: Deletes from wp_options and drops wp_100p_generation_log.
- **Architecture Layer**: Bootstrap (Cleanup)
- **Complexity**: Easy
- **Can I safely modify it?**: Yes. Whenever you add a new option or table, you **must** update this file to remove it on uninstall.

### 8.2. Core Includes (includes/)

#### includes/class-plugin.php
- **Purpose**: The central orchestrator for the plugin.
- **Responsibility**: Load all dependencies, define the locale, and assemble all hooks (Admin, API, Blocks).
- **Execution Flow**: Instantiated by 100prints.php. Its un() method executes all registered hooks via the loader.
- **Dependencies**: Imports loaders (class-admin-loader.php, class-api-loader.php, class-block-loader.php, class-i18n.php).
- **Related Files**: 100prints.php
- **Important Classes**: 
  - Hundred_Prints: Maintains references to loaders and version strings.
- **Important Functions**: 
  - __construct(): Loads files and sets locale.
  - set_admin_hooks(): Connects admin hooks.
  - set_api_hooks(): Connects REST API hooks.
  - set_block_hooks(): Connects Gutenberg block hooks.
  - un(): Executes the loader logic.
- **Data Flow**: Passes $this->get_plugin_name() and $this->get_version() to loaders.
- **Architecture Layer**: Bootstrap / Architecture Core
- **Complexity**: Medium
- **Can I safely modify it?**: Beginners should not touch this. It dictates the plugin's loading order.

#### includes/class-activator.php
- **Purpose**: Setup logic for plugin activation.
- **Responsibility**: Create custom database tables and set default options.
- **Execution Flow**: Called once during plugin activation by 100prints.php.
- **Dependencies**: $wpdb, dbDelta().
- **Related Files**: uninstall.php, 100prints.php
- **Important Classes**: Hundred_Prints_Activator
- **Important Functions**: ctivate() (static): Creates wp_100p_generation_log and sets 100prints_welcome transient.
- **Data Flow**: Writes schema to the database.
- **Architecture Layer**: Hook Registration (Lifecycle)
- **Complexity**: Medium
- **Can I safely modify it?**: Yes, if adding new DB tables or default settings, but test activation thoroughly.

#### includes/class-deactivator.php
- **Purpose**: Logic for plugin deactivation.
- **Responsibility**: Clear scheduled events or temporary caches. (Currently empty/minimal).
- **Execution Flow**: Called once during plugin deactivation.
- **Dependencies**: None.
- **Related Files**: class-activator.php
- **Important Classes**: Hundred_Prints_Deactivator
- **Important Functions**: deactivate() (static)
- **Data Flow**: None.
- **Architecture Layer**: Hook Registration (Lifecycle)
- **Complexity**: Easy
- **Can I safely modify it?**: Yes.

#### includes/class-i18n.php
- **Purpose**: Internationalization setup.
- **Responsibility**: Load the plugin text domain for translation.
- **Execution Flow**: Called during plugin boot sequence (plugins_loaded hook).
- **Dependencies**: None.
- **Related Files**: class-plugin.php
- **Important Classes**: Hundred_Prints_i18n
- **Important Functions**: load_plugin_textdomain()
- **Data Flow**: Loads .mo files into WP memory.
- **Architecture Layer**: Bootstrap (Localization)
- **Complexity**: Easy
- **Can I safely modify it?**: Rarely needs modification.

#### includes/class-shortcode.php
- **Purpose**: Registers traditional WordPress shortcodes as fallbacks to Gutenberg blocks.
- **Responsibility**: Render frontend interactive components via shortcode [100prints_document].
- **Execution Flow**: Called by 	he_content filter when parsing shortcodes.
- **Dependencies**: Depends on services/class-payload-resolver.php and services/class-template-service.php.
- **Related Files**: class-block-loader.php
- **Important Classes**: Hundred_Prints_Shortcode
- **Important Functions**: ender_document_shortcode()
- **Data Flow**: Receives $atts, fetches data, outputs HTML string.
- **Architecture Layer**: Hook Registration (Shortcodes)
- **Complexity**: Medium
- **Can I safely modify it?**: Yes, but mostly used as legacy fallback. Prefer block modifications.

#### includes/class-block-loader.php
- **Purpose**: Registers Gutenberg blocks.
- **Responsibility**: Register document block type and scripts.
- **Execution Flow**: Hooked to init.
- **Dependencies**: Depends on compiled JS in uild/.
- **Related Files**: src/blocks/document/render.php, class-shortcode.php.
- **Important Classes**: Hundred_Prints_Block_Loader
- **Important Functions**: egister_blocks()
- **Data Flow**: Exposes block metadata to WP Core.
- **Architecture Layer**: Gutenberg (Registry)
- **Complexity**: Medium
- **Can I safely modify it?**: Modify only if adding entirely new Gutenberg blocks.


### 8.3. Business Logic (services/)

#### services/class-connection-service.php
- **Purpose**: Manage API connection to the 100Prints cloud.
- **Responsibility**: Authenticate API keys, check workspace plan tier, fetch workspace details.
- **Execution Flow**: Instantiated by Admin UI (Connection page) and API routes (Connect route).
- **Dependencies**: Depends on WP core wp_remote_get and wp_remote_post. Relies on helpers/encryption.php for key storage.
- **Related Files**: pi/class-route-connect.php, dmin/pages/page-connections.php.
- **Important Classes**: Hundred_Prints_Connection_Service
- **Important Functions**: 
  - is_connected(): Returns boolean based on stored API key.
  - erify_api_key(): Calls 100Prints API to validate credentials.
  - get_workspace_info(): Retrieves limits and plan info.
- **Data Flow**: Stores encrypted API key in wp_options.
- **Architecture Layer**: Business Logic / SDK Integration
- **Complexity**: Medium
- **Can I safely modify it?**: Modify with caution. Changing auth flows can lock users out of their templates.

#### services/class-template-service.php
- **Purpose**: Manage 100Prints templates metadata and caching.
- **Responsibility**: Sync templates from 100Prints API, cache them locally (transients), and retrieve specific template schemas.
- **Execution Flow**: Instantiated by Block Editor (to show available templates) and Frontend (to render placeholders).
- **Dependencies**: class-connection-service.php (for API key).
- **Related Files**: pi/class-route-templates.php, dmin/pages/page-templates.php.
- **Important Classes**: Hundred_Prints_Template_Service
- **Important Functions**: 
  - sync_templates(): Calls remote API, updates local cache.
  - get_all_templates(): Retrieves cached list.
  - get_template_schema(): Gets expected variables for a specific template.
- **Data Flow**: Remote API -> WP Transient -> React Frontend.
- **Architecture Layer**: Business Logic
- **Complexity**: Advanced
- **Can I safely modify it?**: Requires understanding of WordPress transients. Handle cache invalidation carefully.

#### services/class-payload-resolver.php
- **Purpose**: The core engine for dynamic data mapping.
- **Responsibility**: Maps block attributes (variables) to actual WordPress data sources before sending them to the rendering SDK.
- **Execution Flow**: Hooked into block render (ender.php) and API resolution route.
- **Dependencies**: Depends on data-sources/interface-data-source.php and its implementations.
- **Related Files**: class-source-*.php, ender.php.
- **Important Classes**: Hundred_Prints_Payload_Resolver
- **Important Functions**: 
  - esolve(): Takes raw block attributes and resolves them into a concrete JSON payload.
- **Data Flow**: Block Mappings (JSON) -> Payload Resolver -> Data Sources -> Final JSON Payload for SDK.
- **Architecture Layer**: Business Logic (Data Engine)
- **Complexity**: Advanced
- **Can I safely modify it?**: High risk. Core component. Modifications can break all dynamic documents on the site.

#### services/class-analytics-service.php
- **Purpose**: Track document generation metrics.
- **Responsibility**: Read/write to the custom database table wp_100p_generation_log.
- **Execution Flow**: Instantiated by the Log API route when a document finishes generation on the frontend.
- **Dependencies**: $wpdb
- **Related Files**: pi/class-route-log.php, dmin/pages/page-analytics.php.
- **Important Classes**: Hundred_Prints_Analytics_Service
- **Important Functions**: 
  - log_generation(): Inserts a row into the log table.
  - get_total_generations(), get_success_rate(): Queries metrics.
- **Data Flow**: Frontend React SDK -> REST API -> Analytics Service -> MySQL Database.
- **Architecture Layer**: Business Logic / Database
- **Complexity**: Medium
- **Can I safely modify it?**: Safe to modify query filters, but ensure SQL is fully prepared against injection.

### 8.4. Data Sources (data-sources/)

#### data-sources/interface-data-source.php
- **Purpose**: Defines the contract for all data resolvers.
- **Responsibility**: Enforce the esolve(, ) method structure.
- **Execution Flow**: Extended by classes.
- **Dependencies**: None.
- **Related Files**: All class-source-*.php files.
- **Important Classes**: Interface_Hundred_Prints_Data_Source
- **Important Functions**: esolve()
- **Data Flow**: Interfaces define structure, no data flow.
- **Architecture Layer**: Architecture Core (Interfaces)
- **Complexity**: Easy
- **Can I safely modify it?**: **NO**. Changing this interface breaks all existing data sources.

#### data-sources/class-source-current-user.php
- **Purpose**: Fetches data of the currently logged-in user.
- **Responsibility**: Return user ID, display name, email, etc.
- **Execution Flow**: Called by Payload Resolver.
- **Dependencies**: wp_get_current_user().
- **Important Classes**: Hundred_Prints_Source_Current_User
- **Important Functions**: esolve()
- **Data Flow**: WP Core User Object -> Extracted String -> Payload.
- **Architecture Layer**: Data Source
- **Complexity**: Easy
- **Can I safely modify it?**: Yes. You can add new user fields here.

#### data-sources/class-source-user-meta.php
- **Purpose**: Fetches custom metadata for the current user.
- **Responsibility**: Resolves ACF or default user meta fields.
- **Execution Flow**: Called by Payload Resolver.
- **Dependencies**: get_user_meta().
- **Important Classes**: Hundred_Prints_Source_User_Meta
- **Important Functions**: esolve()
- **Architecture Layer**: Data Source
- **Complexity**: Easy
- **Can I safely modify it?**: Yes.

#### data-sources/class-source-custom-fields.php
- **Purpose**: Fetches post meta for the current page/post.
- **Responsibility**: Resolves ACF or standard custom fields attached to get_the_ID().
- **Execution Flow**: Called by Payload Resolver.
- **Dependencies**: get_post_meta().
- **Important Classes**: Hundred_Prints_Source_Custom_Fields
- **Important Functions**: esolve()
- **Architecture Layer**: Data Source
- **Complexity**: Easy
- **Can I safely modify it?**: Yes.

#### data-sources/class-source-system.php
- **Purpose**: Generates system-level variables.
- **Responsibility**: Output current date, time, unique ID, or sequential numbers.
- **Execution Flow**: Called by Payload Resolver.
- **Dependencies**: None.
- **Important Classes**: Hundred_Prints_Source_System
- **Important Functions**: esolve()
- **Architecture Layer**: Data Source
- **Complexity**: Easy
- **Can I safely modify it?**: Yes. Great place to add things like "Current Year".

#### data-sources/class-source-site-settings.php
- **Purpose**: Fetches global WordPress settings.
- **Responsibility**: Output site title, tagline, admin email, etc.
- **Execution Flow**: Called by Payload Resolver.
- **Dependencies**: get_bloginfo().
- **Important Classes**: Hundred_Prints_Source_Site_Settings
- **Important Functions**: esolve()
- **Architecture Layer**: Data Source
- **Complexity**: Easy
- **Can I safely modify it?**: Yes.

#### data-sources/class-source-manual.php
- **Purpose**: Fallback source for static string inputs.
- **Responsibility**: Passes exactly what the user typed in the Gutenberg block settings.
- **Execution Flow**: Called by Payload Resolver.
- **Dependencies**: None.
- **Important Classes**: Hundred_Prints_Source_Manual
- **Important Functions**: esolve()
- **Architecture Layer**: Data Source
- **Complexity**: Easy
- **Can I safely modify it?**: Rarely needs modification.


### 8.5. REST API (api/)

#### pi/class-api-loader.php
- **Purpose**: API Bootstrap.
- **Responsibility**: Loop through and initialize all route classes on est_api_init.
- **Execution Flow**: Called by class-plugin.php during REST API setup.
- **Dependencies**: Includes all class-route-*.php files.
- **Important Classes**: Hundred_Prints_API_Loader
- **Important Functions**: egister_routes()
- **Architecture Layer**: REST API (Loader)
- **Complexity**: Easy

#### pi/class-route-analytics.php
- **Purpose**: Admin endpoint for fetching analytics data.
- **Responsibility**: Serves data to the admin dashboard charts or CSV exports.
- **Execution Flow**: GET /100prints/v1/analytics
- **Dependencies**: services/class-analytics-service.php
- **Important Classes**: Hundred_Prints_Route_Analytics
- **Architecture Layer**: REST API
- **Complexity**: Easy
- **Can I safely modify it?**: Yes, ensure current_user_can('manage_options') checks remain intact.

#### pi/class-route-connect.php
- **Purpose**: Handles API key submission and disconnection.
- **Responsibility**: Receives API key, verifies it using connection service, and stores it.
- **Execution Flow**: POST/DELETE /100prints/v1/connect
- **Dependencies**: services/class-connection-service.php
- **Important Classes**: Hundred_Prints_Route_Connect
- **Architecture Layer**: REST API
- **Complexity**: Medium
- **Can I safely modify it?**: High risk. Breaks authentication if modified improperly.

#### pi/class-route-log.php
- **Purpose**: Frontend endpoint for logging document generations.
- **Responsibility**: Receives success/error state from the client-side React SDK.
- **Execution Flow**: POST /100prints/v1/log (Called by Frontend SDK)
- **Dependencies**: services/class-analytics-service.php
- **Important Classes**: Hundred_Prints_Route_Log
- **Architecture Layer**: REST API
- **Complexity**: Easy
- **Can I safely modify it?**: Requires no nonce for logged-out visitors, heavily sanitizes input. Safe if careful.

#### pi/class-route-resolve.php
- **Purpose**: Editor endpoint for fetching dynamic payload data during previews.
- **Responsibility**: Returns what the payload-resolver service generated, so the block editor can render live previews.
- **Execution Flow**: POST /100prints/v1/resolve
- **Dependencies**: services/class-payload-resolver.php
- **Important Classes**: Hundred_Prints_Route_Resolve
- **Architecture Layer**: REST API
- **Complexity**: Medium

#### pi/class-route-status.php
- **Purpose**: Health check endpoint.
- **Responsibility**: Exposes plugin version and connection state.
- **Execution Flow**: GET /100prints/v1/status
- **Architecture Layer**: REST API
- **Complexity**: Easy

#### pi/class-route-sync.php & class-route-templates.php
- **Purpose**: Handles forcing a template sync, and returning available templates.
- **Responsibility**: Triggers sync_templates on the template service.
- **Execution Flow**: GET/POST /100prints/v1/templates
- **Dependencies**: services/class-template-service.php
- **Architecture Layer**: REST API
- **Complexity**: Easy

### 8.6. Admin UI (admin/)

#### dmin/class-admin-loader.php
- **Purpose**: Core Admin Handler.
- **Responsibility**: Register menu pages via dd_menu_page, register Settings API options, enqueue admin CSS/JS.
- **Execution Flow**: Initialized by class-plugin.php on dmin_menu and dmin_init hooks.
- **Dependencies**: Requires dmin/pages/*.php
- **Related Files**: ssets/admin/admin.css, ssets/admin/admin.js
- **Important Classes**: Hundred_Prints_Admin_Loader
- **Important Functions**: egister_admin_pages(), enqueue_admin_assets(), egister_plugin_settings(), ender_*_page() callbacks.
- **Architecture Layer**: Admin Core
- **Complexity**: Medium
- **Can I safely modify it?**: Yes. The place to add new settings fields or menus.

#### dmin/pages/page-*.php (Analytics, Connections, Dashboard, Help, Settings, Templates)
- **Purpose**: Render HTML for admin screens.
- **Responsibility**: Plain PHP template files wrapping HTML and data from services.
- **Execution Flow**: Required by class-admin-loader.php inside ender_*_page() callbacks.
- **Dependencies**: None. Pure display logic.
- **Architecture Layer**: Admin (Template View)
- **Complexity**: Easy
- **Can I safely modify it?**: Very safe. Strictly visual changes.

#### dmin/partials/*.php (header, status-bar, template-card)
- **Purpose**: Reusable UI chunks for Admin pages.
- **Architecture Layer**: Admin (Template Partials)
- **Complexity**: Easy

### 8.7. Helpers (helpers/)

#### helpers/encryption.php
- **Purpose**: Secures sensitive data at rest.
- **Responsibility**: Encrypts/Decrypts the API Secret Key using OpenSSL before storing it in wp_options.
- **Execution Flow**: Called statically by Connection Service.
- **Important Classes**: Hundred_Prints_Encryption
- **Important Functions**: encrypt(), decrypt().
- **Architecture Layer**: Utility
- **Complexity**: Advanced
- **Can I safely modify it?**: **NO**. If you change the encryption key salt/algorithm, existing API keys become corrupted.

#### helpers/template-helpers.php
- **Purpose**: Functions for parsing layout grids and template structure.
- **Architecture Layer**: Utility
- **Complexity**: Easy

#### helpers/validation.php
- **Purpose**: Ensures block attribute integrity.
- **Architecture Layer**: Utility
- **Complexity**: Easy


### 8.8. Gutenberg Blocks & Frontend Runtime (src/)

The src/ directory contains the modern React (ES6) source code that gets compiled into uild/ using @wordpress/scripts. 

#### src/blocks/document/index.js
- **Purpose**: Block Registration.
- **Responsibility**: Registers the 100prints/document block on the frontend using egisterBlockType. Defines block metadata, icon, and attributes schema.
- **Execution Flow**: Bootstrapped by WP Block Editor JS.
- **Dependencies**: React, WP Block Editor components.
- **Related Files**: edit.js, style.scss
- **Architecture Layer**: Gutenberg (Registry)
- **Complexity**: Easy

#### src/blocks/document/edit.js
- **Purpose**: The Editor Interface.
- **Responsibility**: Renders the UI that administrators see inside the WordPress post editor. Includes the Inspector Controls (Sidebar) and the main content area preview.
- **Execution Flow**: Rendered repeatedly by React as block attributes change.
- **Dependencies**: src/components/*
- **Important Functions**: Edit({ attributes, setAttributes })
- **Data Flow**: Reads and writes block attributes (JSON).
- **Architecture Layer**: Gutenberg (Admin Interface)
- **Complexity**: Advanced
- **Can I safely modify it?**: Yes, but requires strong knowledge of React and WP Block Editor state management.

#### src/blocks/document/render.php
- **Purpose**: Dynamic Block Server Renderer.
- **Responsibility**: Invoked on the frontend to output the HTML for the block. It resolves the dynamic data variables from WordPress (e.g., getting the current user's name) and injects it into a data-payload attribute.
- **Execution Flow**: Server-side output when 	he_content is parsed.
- **Dependencies**: services/class-payload-resolver.php
- **Related Files**: iew.js
- **Important Functions**: ender_document_block(, , )
- **Data Flow**: Reads WP Data -> Injects into HTML <div class="wp-block-100prints-document">
- **Architecture Layer**: Gutenberg (Dynamic Render)
- **Complexity**: Medium
- **Can I safely modify it?**: High risk. This is the bridge between PHP data and the JS frontend SDK.

#### src/blocks/document/view.js
- **Purpose**: Frontend Hydration.
- **Responsibility**: Locates the DOM element rendered by ender.php, parses the data-payload, and initializes the 100Prints Frontend SDK interactively.
- **Execution Flow**: Runs on page load for normal visitors.
- **Dependencies**: src/blocks/document/frontend/*.js
- **Important Functions**: document.addEventListener('DOMContentLoaded')
- **Data Flow**: DOM Dataset -> Frontend SDK.
- **Architecture Layer**: Frontend Runtime
- **Complexity**: Advanced
- **Can I safely modify it?**: Yes, but ensure vanilla JS compatibility (no React available here typically).

#### src/blocks/document/frontend/*.js (download, manual-input, preview, runtime, sdk-loader, template-loader, validation, variable-resolver)
- **Purpose**: Modular logic for the frontend view layer.
- **Responsibility**: Handles triggering downloads, loading the remote 100Prints UI SDK asynchronously, caching templates, and mapping forms.
- **Architecture Layer**: Frontend Runtime
- **Complexity**: Advanced
- **Can I safely modify it?**: Highly sensitive. The sdk-loader.js controls network communication with the remote renderer.

#### src/components/*.js (ButtonSettings, ManualInputEditor, OutputSettings, PermissionSettings, PreviewPanel, template-picker, variable-mapping)
- **Purpose**: Reusable React UI components for the Block Editor sidebar (edit.js).
- **Responsibility**: Abstract away the complex form inputs for mapping dynamic WordPress fields (ACF, User Meta) to the 100Prints template schema.
- **Architecture Layer**: Gutenberg (Admin Interface)
- **Complexity**: Medium
- **Can I safely modify it?**: Yes. Safe to refactor or restyle for better UX.

---

## 9. Next Steps for Developers

If you are new to the project, start by:
1. Enabling WP_DEBUG in your wp-config.php.
2. Running 
pm run start in the plugin root to compile src/ changes continuously.
3. Reviewing includes/class-plugin.php to trace how components are linked.
4. Tracing a single generation request from src/blocks/document/view.js to the 100prints/v1/log REST endpoint.

*Handbook generated successfully.*
