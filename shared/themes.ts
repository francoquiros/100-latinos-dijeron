export const themeIds = ['navidad', 'oceano', 'atardecer', 'violeta'] as const;
export type ThemeId = typeof themeIds[number];
export const defaultTheme: ThemeId = 'navidad';

export const palettes: Record<ThemeId, {name: string; primary: string; secondary: string; accent: string}> = {
  navidad: {name:'Navideño', primary:'#10251e', secondary:'#245541', accent:'#e9cc83'},
  oceano: {name:'Océano', primary:'#10233c', secondary:'#22577a', accent:'#79e2ef'},
  atardecer: {name:'Atardecer', primary:'#38221e', secondary:'#733b31', accent:'#ffc187'},
  violeta: {name:'Violeta', primary:'#241b36', secondary:'#563d77', accent:'#e0bbff'}
};
