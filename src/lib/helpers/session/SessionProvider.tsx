import { useAuth } from '@clerk/expo';
import {
    createContext,
    useCallback,
    useContext,
    useEffect,
    useMemo,
    useRef,
    useState,
    type ReactNode,
} from 'react';

import { isWithinSleepWindow, type Profile } from '@/lib/helpers/domain';
import { useTheme } from '@/lib/helpers/theme/ThemeProvider';
import { apiRequest } from '@/lib/api';

type SessionValue = {
  profile: Profile | null;
  greeting: string;
  sleeping: boolean;
  loading: boolean;
  rejected: boolean;
  error: string | null;
  refresh: () => Promise<void>;
  getToken: () => Promise<string | null>;
  setProfile: (profile: Profile) => void;
};

const SessionContext = createContext<SessionValue | null>(null);
const welcomed = new Set<string>();

export function SessionProvider({ children }: { children: ReactNode }) {
  const { getToken, sessionId } = useAuth();
  const { setDisplayMode } = useTheme();
  const getTokenRef = useRef(getToken);
  useEffect(() => {
    getTokenRef.current = getToken;
  }, [getToken]);
  const readToken = useCallback(() => getTokenRef.current(), []);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [greeting, setGreeting] = useState('');
  const [now, setNow] = useState(() => new Date());
  const [loading, setLoading] = useState(true);
  const [rejected, setRejected] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    const token = await readToken();
    if (!token) {
      setError('Inicia sesión para continuar.');
      setLoading(false);
      return;
    }
    setError(null);
    const data = await apiRequest<{ profile: Profile }>('/api/profile', token);
    setProfile(data.profile);
    setDisplayMode(data.profile.displayMode);
    const current = new Date();
    setNow(current);
    const inside = isWithinSleepWindow(
      current,
      data.profile.sleepStart,
      data.profile.sleepEnd,
    );
    if (!inside && sessionId && !welcomed.has(sessionId)) {
      const welcome = await apiRequest<{ profile: Profile; greeting: string }>(
        '/api/welcome',
        token,
        {
          method: 'POST',
          body: JSON.stringify({
            timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone,
          }),
        },
      );
      welcomed.add(sessionId);
      setProfile(welcome.profile);
      setGreeting(welcome.greeting);
    }
  }, [readToken, sessionId, setDisplayMode]);

  useEffect(() => {
    let active = true;
    void (async () => {
      let loaded = false;
      try {
        const token = await readToken();
        if (!active) return;
        if (!token) {
          if (sessionId) setRejected(true);
          setError('Inicia sesión para continuar.');
          return;
        }
        const data = await apiRequest<{ profile: Profile }>(
          '/api/profile',
          token,
        );
        if (!active) return;
        loaded = true;
        setRejected(false);
        setError(null);
        setProfile(data.profile);
        setDisplayMode(data.profile.displayMode);
        const current = new Date();
        setNow(current);
        if (
          isWithinSleepWindow(
            current,
            data.profile.sleepStart,
            data.profile.sleepEnd,
          ) ||
          !sessionId ||
          welcomed.has(sessionId)
        ) {
          return;
        }
        const welcome = await apiRequest<{
          profile: Profile;
          greeting: string;
        }>('/api/welcome', token, {
          method: 'POST',
          body: JSON.stringify({
            timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone,
          }),
        });
        if (!active) return;
        welcomed.add(sessionId);
        setProfile(welcome.profile);
        setGreeting(welcome.greeting);
      } catch (cause: unknown) {
        if (!active) return;
        if (!loaded) setRejected(true);
        setError(
          cause instanceof Error
            ? cause.message
            : 'No se pudo cargar el perfil.',
        );
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [readToken, sessionId, setDisplayMode]);

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 30_000);
    return () => clearInterval(timer);
  }, []);

  const sleeping = profile
    ? isWithinSleepWindow(now, profile.sleepStart, profile.sleepEnd)
    : false;

  const value = useMemo<SessionValue>(
    () => ({
      profile,
      greeting,
      sleeping,
      loading,
      rejected,
      error,
      refresh,
      getToken: readToken,
      setProfile: (next) => {
        setProfile(next);
        setDisplayMode(next.displayMode);
      },
    }),
    [
      profile,
      greeting,
      sleeping,
      loading,
      rejected,
      error,
      refresh,
      readToken,
      setDisplayMode,
    ],
  );

  return (
    <SessionContext.Provider value={value}>{children}</SessionContext.Provider>
  );
}

export function useSession(): SessionValue {
  const value = useContext(SessionContext);
  if (!value)
    throw new Error('useSession debe usarse dentro de SessionProvider');
  return value;
}
