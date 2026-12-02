# Localization

Phase 9.7 ships **scaffolding**, not translated catalogues.

- `src/app/i18n.ts` holds one catalogue (`en`), `SUPPORTED_LOCALES`, `setLocale`, and `t(key, values)`.
- The window title uses `t('app.windowTitle', { name })`, so the first user-visible string already goes through the
  catalogue.
- Missing keys return the key; missing placeholders remain visible. A silent fallback would hide a bad catalogue.
- An unsupported locale falls back to `en` and reports it.

## Adding a locale

1. Add the locale to `SUPPORTED_LOCALES`.
2. Add a complete catalogue entry; the type requires the same keys.
3. Keep the English catalogue as the fallback.
4. Add a test for interpolation and fallback before claiming the locale.

## Known limits

- Only English ships; no translated catalogue is claimed.
- Command labels, panels, and dialogs still contain English literals outside the catalogue.
- No pluralization, date/number formatting, right-to-left layout, or locale switcher.
- Strings are not extracted automatically; moving the rest is a follow-up slice.
