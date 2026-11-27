import { useAuth } from '@clerk/expo';
import { Redirect, Stack, useSegments } from 'expo-router';
import { useEffect, useRef } from 'react';

import { LoadingLabel } from '@/components/Screen';
import {
    SessionProvider,
    useSession,
} from '@/lib/helpers/session/SessionProvider';

function SleepGate() {
  const { isLoaded, isSignedIn, signOut } = useAuth();
  const { loading, rejected, sleeping } = useSession();
  const segments = useSegments();
  const onSleep = segments.some((segment) => segment === 'sleep');
  const leaving = useRef(false);

  useEffect(() => {
    if (!rejected || !isSignedIn || leaving.current) return;
    leaving.current = true;
    void signOut();
  }, [rejected, isSignedIn, signOut]);

  if (!isLoaded || loading || rejected)
    return <LoadingLabel label="Cargando el perfil…" />;
  if (!isSignedIn) return <Redirect href="/(auth)/login" />;
  if (sleeping && !onSleep) return <Redirect href="/(app)/sleep" />;
  if (!sleeping && onSleep) return <Redirect href="/(app)" />;

  return <Stack screenOptions={{ headerShown: false }} />;
}

export default function AppLayout() {
  const { isLoaded, isSignedIn } = useAuth();
  if (!isLoaded) return <LoadingLabel label="Cargando el perfil…" />;
  if (!isSignedIn) return <Redirect href="/(auth)/login" />;
  return (
    <SessionProvider>
      <SleepGate />
    </SessionProvider>
  );
}
