/**
 * Shared contract for theme handling. These names are used by the pre-paint
 * inline script (ThemeScript.astro), the client controller
 * (src/scripts/theme-switcher.ts) and the stylesheets, so they live in one
 * place to stop the three drifting apart.
 *
 * `data-theme` on <html> is always exactly 'slateLight' or 'slateDark' - never
 * absent, never 'system'. Those are the selectors the slate design token
 * stylesheets key off, and they define nothing at :root, so the attribute has
 * to be there unconditionally: layouts/Default.astro renders 'slateLight' as
 * the server default, and ThemeScript.astro resolves the real value before first paint.
 * With scripting disabled the default stands and the tokens still resolve.
 *
 * This holds for anything rendered through layouts/Default.astro; the
 * src/pages/report/*.astro pages build their own <html> and sit outside it.
 *
 * Everything else - the stored preference, `data-theme-preference`, the
 * change event and the Theme type - uses the plain 'light' / 'dark' names.
 * Only the attribute carries the token theme's name; see THEME_ATTRIBUTE_VALUES.
 *
 * `data-theme-preference` records what the user actually chose, including
 * 'system'. Nothing styles off it today; it exists so a future three-state
 * control can render the right position.
 */

export const THEME_STORAGE_KEY = 'theme';
export const THEME_ATTRIBUTE = 'data-theme';
export const THEME_PREFERENCE_ATTRIBUTE = 'data-theme-preference';
export const THEME_TRANSITION_ATTRIBUTE = 'data-theme-transition';
export const COLOR_SCHEME_QUERY = '(prefers-color-scheme: dark)';

/**
 * Marks the dark `<source>` of a themed `:img{src-dark=…}` picture
 * (see custom-markdown.mjs). A media query can't see `data-theme`, so the
 * source is built to follow the OS, and the theme scripts switch it on or off
 * when the reader has picked a theme that differs from it.
 */
export const THEME_VARIANT_ATTRIBUTE = 'data-theme-variant';
export const THEME_VARIANT_MEDIA = COLOR_SCHEME_QUERY;

/**
 * The media query the dark `<source>` should carry for a preference. `all`
 * always matches and `not all` never does, which turns the source on or off
 * regardless of the OS setting.
 */
export function themeVariantMedia(preference: ThemePreference): string {
  if (preference === 'dark') return 'all';
  if (preference === 'light') return 'not all';
  return THEME_VARIANT_MEDIA;
}

/**
 * Fired on <html> after the theme changes. detail: { theme, preference }
 *
 * Does not fire at boot - the pre-paint script sets the attribute directly.
 * Read `data-theme` for the current value and listen for later changes.
 */
export const THEME_CHANGE_EVENT = 'theme:change';

export type Theme = 'light' | 'dark';
export type ThemePreference = Theme | 'system';

export function isTheme(value: unknown): value is Theme {
  return value === 'light' || value === 'dark';
}

/** The `data-theme` value for each theme: the design token theme's selector. */
export const THEME_ATTRIBUTE_VALUES = {
  light: 'slateLight',
  dark: 'slateDark',
} as const satisfies Record<Theme, string>;

/** Reads a `data-theme` value back to a Theme. Any other value reads as light. */
export function themeFromAttribute(value: string | null): Theme {
  return value === THEME_ATTRIBUTE_VALUES.dark ? 'dark' : 'light';
}
