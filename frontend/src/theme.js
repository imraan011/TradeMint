import { defineTheme } from "@astryxdesign/core/theme";
import { neutralTheme } from "@astryxdesign/theme-neutral";

// Astryx components read these; values follow the palette in tokens.css.
export const mintTheme = defineTheme({
  name: "mint",
  extends: neutralTheme,
  tokens: {
    "--color-accent": "#ff6100",
    "--color-on-accent": "#000000",
    "--color-background-body": "var(--color-paper)",
    "--color-background-surface": "var(--color-cotton)",
    "--color-background-card": "var(--color-cotton)",
    "--color-text-primary": "var(--color-ink)",
    "--color-text-secondary": "var(--color-muted)",
    "--color-border": "var(--color-rule)",
    "--font-family-body": "var(--font-body)",
    "--font-family-heading": "var(--font-display)",
    "--radius-element": "var(--radius-input)",
    "--radius-full": "var(--radius-pill)",
    "--radius-container": "var(--radius-card)",
  },
});
