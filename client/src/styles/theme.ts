import type { CSSProperties } from 'react';
import { defaultTheme, palettes, type ThemeId } from '../../../shared/themes.js';

export function themeAppearance(theme: ThemeId = defaultTheme) {
  const {primary, secondary, accent} = palettes[theme] ?? palettes[defaultTheme];
  return {
    'data-theme': theme,
    style: {
      '--theme-primary': primary,
      '--theme-secondary': secondary,
      '--theme-accent': accent
    } as CSSProperties
  };
}
