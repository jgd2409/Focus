import {
    createContext,
    useContext,
    useEffect,
    useMemo,
    useState,
    type ReactNode,
} from 'react';

import { type DisplayMode } from '@/lib/helpers/domain';
import { resolveTheme, type ThemeColors } from '@/lib/helpers/theme/colors';

type ThemeValue = {
  colors: ThemeColors;
  displayMode: DisplayMode;
  setDisplayMode: (mode: DisplayMode) => void;
};

const ThemeContext = createContext<ThemeValue | null>(null);

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [displayMode, setDisplayMode] = useState<DisplayMode>('oscuro');
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 30_000);
    return () => clearInterval(timer);
  }, []);

  const value = useMemo<ThemeValue>(
    () => ({
      colors: resolveTheme(displayMode, now),
      displayMode,
      setDisplayMode,
    }),
    [displayMode, now],
  );

  return (
    <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
  );
}

export function useTheme(): ThemeValue {
  const value = useContext(ThemeContext);
  if (!value) throw new Error('useTheme debe usarse dentro de ThemeProvider');
  return value;
}
