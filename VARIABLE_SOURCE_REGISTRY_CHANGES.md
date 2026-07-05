# Variable Source Registry Changes

## Summary

The variable mapping runtime has been refactored around `Hundred_Prints_Variable_Source_Interface` and `Hundred_Prints_Variable_Source_Registry`.

The editor, validation, render, shortcode fallback, and payload resolver now share one source registry contract instead of keeping separate hardcoded source behavior in each layer.

## Added

- `data-sources/interface-variable-source.php`
  - Defines `Hundred_Prints_Variable_Source_Interface`.
  - Source objects expose key, label, editor fields, sanitization, and resolution behavior.

- `data-sources/class-variable-source-base.php`
  - Provides shared sanitization and rule helper behavior for source objects.

- `data-sources/class-variable-sources.php`
  - Adds built-in source objects for current user, user meta, post data, post meta, site info, system values, query params, cookies, request context, static values, and manual visitor input.

- `data-sources/class-variable-source-registry.php`
  - Owns registered source objects.
  - Exposes editor metadata.
  - Sanitizes source-specific rules.
  - Resolves mapping rules.
  - Provides aliases for older saved source keys.
  - Provides default shortcode fallback mappings.

- `helpers/variable-sources.php`
  - Reintroduced as a compatibility adapter backed by the new registry.
  - Keeps `hundred_prints_get_variable_mapping_sources()` and related helper functions available.

## Changed

- `data-sources/class-variable-sources.php`
  - Current user email now returns `sanitize_email( $user->user_email )`.
  - Site admin email now returns `sanitize_email( get_option( 'admin_email' ) )`.
  - Email values remain complete email addresses; they are not masked, truncated, or replaced with display names.

- `data-sources/class-source-current-user.php`
  - Legacy current-user source now also returns sanitized full email addresses.

- `data-sources/class-source-site-settings.php`
  - Legacy site-settings source now also returns sanitized full admin email addresses.

- `helpers/validation.php`
  - Delegates source-specific sanitization to the registry.
  - Supports both list-shaped editor maps and associative maps.
  - Preserves metadata-filter fallback behavior for third-party sources that have not moved to source objects yet.

- `services/class-payload-resolver.php`
  - No longer registers source classes directly.
  - No longer knows source-specific behavior.
  - Normalizes mappings and delegates resolution to the registry.

- `src/blocks/document/render.php`
  - Removed the source-name switch.
  - Uses `Hundred_Prints_Payload_Resolver` to resolve variables.

- `build/blocks/document/render.php`
  - Mirrors the source render change so the currently built block uses the registry-backed runtime.

- `includes/class-shortcode.php`
  - Removed shortcode-owned variable mapping heuristics.
  - Uses registry-owned default mappings.
  - Pre-resolves server-side variables for shortcode output.
  - Fixes boolean parsing for `show_preview="0"` and `require_login="0"`.

- `wordpress_plugin_spec.md`
  - Updated the variable mapping architecture to describe `Hundred_Prints_Variable_Source_Interface` and `Hundred_Prints_Variable_Source_Registry`.
  - Updated mapping examples to use the current list-shaped `variableMap`.
  - Replaced the old custom-source instructions with the source-object registration flow for plugin developers.

- `C:/fun/100Prints/content/WordPressPlugin.tsx`
  - Updated public documentation for the current registry architecture.
  - Updated the "Adding a Custom Data Source" section to guide plugin developers through implementing and registering source objects.
  - Documented full email behavior for current user and site admin email values.

## Extension Contract

New behavior-bearing sources should register a source object:

```php
add_action( '100prints_register_variable_sources', function ( $registry ) {
	$registry->register( new My_Plugin_Variable_Source() );
} );
```

Existing editor-only metadata filters still work through:

```php
add_filter( '100prints_variable_mapping_sources', 'my_source_metadata_filter' );
```

For full runtime support, prefer a class implementing `Hundred_Prints_Variable_Source_Interface`.

## Verification

- PHP lint passed inside the running WordPress Docker container for all new registry/source files.
- PHP lint passed for updated validation, payload resolver, shortcode, and render files.
- WP-CLI registry smoke check returned 11 editor-visible sources.
- Resolver instantiation smoke check passed.
- Static scan confirmed the old runtime source switch is gone from render, resolver, and shortcode paths.

## Notes

The worktree already contained unrelated modified files before this final summary was added. Those files were left untouched unless they were part of the variable source registry refactor.
