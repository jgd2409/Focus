import { useAuth } from '@clerk/expo';
import { useRouter } from 'expo-router';
import { useState } from 'react';

import { TextLink } from '@/components/controls';

export function SignOutButton() {
  const { signOut } = useAuth();
  const router = useRouter();
  const [pending, setPending] = useState(false);

  const leave = () => {
    if (pending) return;
    setPending(true);
    void signOut()
      .then(() => router.replace('/login'))
      .catch(() => setPending(false));
  };

  return (
    <TextLink
      label={pending ? 'Saliendo…' : 'Salir de la cuenta'}
      onPress={leave}
    />
  );
}
