import { create } from "storybook/theming";

import { palette } from "./palette.gen";

const font = '"Paper Mono", monospace';

/// https://github.com/storybookjs/storybook/blob/49450d0dd7ba58a760ebadc58de210e2f1cfa87d/code/core/src/theming/utils.ts#L62
export const getPreferredColorScheme = () => {
  if (!globalThis.matchMedia) {
    return "light";
  }

  const isDarkThemePreferred = globalThis.matchMedia("(prefers-color-scheme: dark)").matches;

  if (isDarkThemePreferred) {
    return "dark";
  }

  return "light";
};

const scheme = getPreferredColorScheme();

// Storybook derives tints from these values, so they must be literal colors rather
// than CSS variables. scripts/generate-theme.ts generates palette.gen.ts from the export.
const c = palette[scheme];

export const theme = create({
  base: scheme,

  colorPrimary: c.primary,
  // Links on the surface and the background of white selected-item text. The
  // generator picks the primary-palette tone closest to primary that meets 4.5:1.
  colorSecondary: c.accent,

  appBg: c.surfaceContainer,
  appContentBg: c.surface,
  appPreviewBg: c.surface,
  appHoverBg: c.surfaceContainerHigh,
  appBorderColor: c.outlineVariant,
  appBorderRadius: 12,

  fontBase: font,
  fontCode: font,

  textColor: c.onSurface,
  textInverseColor: c.onPrimary,
  textMutedColor: c.onSurfaceVariant,

  barBg: c.surfaceContainerLow,
  barTextColor: c.onSurfaceVariant,
  barHoverColor: c.primary,
  barSelectedColor: c.primary,

  buttonBg: c.surfaceContainerHigh,
  buttonBorder: c.outlineVariant,
  booleanBg: c.surfaceContainerHigh,
  booleanSelectedBg: c.surfaceContainerLowest,

  inputBg: c.surfaceContainerLowest,
  inputBorder: c.outline,
  inputTextColor: c.onSurface,
  inputBorderRadius: 8,

  brandTitle: "eskimojo",
});
