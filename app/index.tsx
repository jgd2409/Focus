import { useAuth } from '@clerk/expo';
import { Redirect } from 'expo-router';

import { LoadingLabel } from '@/components/Screen';

export default function Index() {
  const { isLoaded, isSignedIn } = useAuth();
  if (!isLoaded) return <LoadingLabel label="Cargando el perfil…" />;
  if (isSignedIn) return <Redirect href="/(app)" />;
  return <Redirect href="/(auth)/login" />;
}
