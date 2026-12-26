import type { CSSProperties } from 'react';
import { defaultTheme, palettes, type ThemeId } from '../../../shared/themes.js';

export function themeAppearance(theme: ThemeId = defaultTheme) {
  const palette = palettes[theme] ?? palettes[defaultTheme];
  return {
    'data-theme': theme,
    style: {
      '--theme-primary': palette.primary,
      '--theme-secondary': palette.secondary,
      '--theme-accent': palette.accent,
      '--theme-dark': palette.deep,
      '--theme-panel': palette.surface,
      '--theme-raised': palette.raised,
      '--theme-text': palette.text,
      '--theme-muted': palette.muted,
      '--theme-line': palette.line,
      '--theme-border': palette.border,
      '--theme-success': palette.success,
      '--theme-success-surface': palette.successSurface,
      '--theme-error': palette.error,
      '--theme-error-surface': palette.errorSurface,
      '--theme-warning': palette.warning,
      '--theme-warning-surface': palette.warningSurface
    } as CSSProperties
  };
}
