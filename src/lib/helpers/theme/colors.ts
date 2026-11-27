import { isAdaptiveDark, type DisplayMode } from '@/lib/helpers/domain';

export type ThemeColors = {
  background: string;
  surface: string;
  field: string;
  text: string;
  textSecondary: string;
  accent: string;
  accentSoft: string;
  danger: string;
  warning: string;
  buttonBg: string;
  buttonText: string;
  border: string;
  logo: string;
  statusBar: 'light' | 'dark';
};

const dark: ThemeColors = {
  background: '#000000',
  surface: '#181818',
  field: '#202020',
  text: '#E4E4E8',
  textSecondary: '#A0A0A0',
  accent: '#4CD864',
  accentSoft: '#88E0A0',
  danger: '#FC345C',
  warning: '#FCC828',
  buttonBg: '#F2F2F4',
  buttonText: '#111111',
  border: '#282828',
  logo: '#FC6010',
  statusBar: 'light',
};

const light: ThemeColors = {
  background: '#F8F8F8',
  surface: '#FFFFFF',
  field: '#FFFFFF',
  text: '#181818',
  textSecondary: '#484850',
  accent: '#2CB04C',
  accentSoft: '#58CC78',
  danger: '#E83058',
  warning: '#FCC828',
  buttonBg: '#181818',
  buttonText: '#F8F8F8',
  border: '#E4E4EA',
  logo: '#FC6010',
  statusBar: 'dark',
};

export function resolveTheme(displayMode: DisplayMode, now: Date): ThemeColors {
  if (displayMode === 'focus') return dark;
  if (displayMode === 'claro') return light;
  if (displayMode === 'oscuro') return dark;
  return isAdaptiveDark(now) ? dark : light;
}
