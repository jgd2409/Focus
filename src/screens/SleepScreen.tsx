import { useEffect, useState } from 'react';

import { LoadingLabel, Screen } from '@/components/Screen';
import { SignOutButton } from '@/components/SignOutButton';
import { SleepCountdown } from '@/components/timer';
import { msUntilSleepEnd } from '@/lib/helpers/domain';
import { useSession } from '@/lib/helpers/session/SessionProvider';

export function SleepScreen() {
  const { profile, loading } = useSession();
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  if (loading || !profile) return <LoadingLabel label="Cargando el perfil…" />;

  return (
    <Screen>
      <SleepCountdown
        remainingMs={msUntilSleepEnd(now, profile.sleepEnd)}
        windowLabel={`${profile.sleepStart}–${profile.sleepEnd}`}
      />
      <SignOutButton />
    </Screen>
  );
}
