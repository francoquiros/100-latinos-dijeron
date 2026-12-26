export const themeIds = ['navidad', 'oceano', 'atardecer', 'violeta'] as const;
export type ThemeId = typeof themeIds[number];
export const defaultTheme: ThemeId = 'navidad';

interface ThemePalette {
  name: string;
  primary: string;
  secondary: string;
  accent: string;
  deep: string;
  surface: string;
  raised: string;
  text: string;
  muted: string;
  line: string;
  border: string;
  success: string;
  successSurface: string;
  error: string;
  errorSurface: string;
  warning: string;
  warningSurface: string;
}

export const palettes: Record<ThemeId, ThemePalette> = {
  navidad: {
    name:'Navideño', primary:'#10251e', secondary:'#245541', accent:'#e9cc83',
    deep:'#0b1d16', surface:'#19372c', raised:'#2b4d3e', text:'#fff8e9',
    muted:'#d2dfd2', line:'#63796a', border:'#a2aa7b',
    success:'#b8efc9', successSurface:'#20523c', error:'#ffb9b3', errorSurface:'#592b30',
    warning:'#ffe2a1', warningSurface:'#503c24'
  },
  oceano: {
    name:'Océano', primary:'#10233c', secondary:'#22577a', accent:'#79e2ef',
    deep:'#0b192c', surface:'#162f4a', raised:'#264666', text:'#f2f9ff',
    muted:'#cee0ef', line:'#5f83a0', border:'#9ab9d2',
    success:'#a6efd1', successSurface:'#184c48', error:'#ffb8c8', errorSurface:'#502941',
    warning:'#ffe0a0', warningSurface:'#4c3b2b'
  },
  atardecer: {
    name:'Atardecer', primary:'#38221e', secondary:'#733b31', accent:'#ffc187',
    deep:'#241719', surface:'#49292a', raised:'#5e3543', text:'#fff5ec',
    muted:'#f0d7ce', line:'#98706f', border:'#d0a297',
    success:'#d0edab', successSurface:'#3d4a2e', error:'#ffb8bd', errorSurface:'#592836',
    warning:'#ffe198', warningSurface:'#594021'
  },
  // Keep the stored ID so existing settings use the replacement palette.
  violeta: {
    name:'Modo oscuro', primary:'#101722', secondary:'#314862', accent:'#d1edff',
    deep:'#0a111d', surface:'#21334a', raised:'#2c3a50', text:'#f7faff',
    muted:'#ddeaf6', line:'#7893af', border:'#a3bbd3',
    success:'#b4f2d8', successSurface:'#1b4540', error:'#ffb6b4', errorSurface:'#532b36',
    warning:'#ffdc9a', warningSurface:'#473923'
  }
};
