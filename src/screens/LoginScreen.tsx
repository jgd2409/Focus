import { useAuth, useSignIn } from '@clerk/expo';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';

import { InlineMessage, Screen } from '@/components/Screen';
import { PrimaryButton, SecretField, TextField } from '@/components/controls';
import { Logo } from '@/components/home';
import { ApiError, apiRequest } from '@/lib/api';
import { clerkIdentifier, clerkMessage } from '@/lib/clerkError';

export function LoginScreen() {
  const { signIn } = useSignIn();
  const { getToken } = useAuth();
  const router = useRouter();
  const [nickname, setNickname] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  const enter = async () => {
    if (!signIn || signIn.status !== 'complete') return false;
    try {
      const finalized = await signIn.finalize();
      if (finalized.error) {
        setError(clerkMessage(finalized.error));
        return false;
      }
    } catch (caught) {
      setError(clerkMessage(caught));
      return false;
    }
    await getToken();
    router.replace('/');
    return true;
  };

  const submit = async () => {
    if (!signIn) return;
    setPending(true);
    setError(null);
    try {
      const { ticket } = await apiRequest<{ ticket: string }>(
        '/api/sign-in',
        null,
        {
          method: 'POST',
          body: JSON.stringify({
            identifier: clerkIdentifier(nickname),
            password,
          }),
        },
      );
      await signIn.reset();
      const signed = await signIn.ticket({ ticket });
      if (signed.error) {
        setError(clerkMessage(signed.error));
        return;
      }
      if (signIn.status !== 'complete') {
        setError('No se pudo abrir la sesión.');
        return;
      }
      await enter();
    } catch (caught) {
      setError(
        caught instanceof ApiError ? caught.message : clerkMessage(caught),
      );
    } finally {
      setPending(false);
    }
  };

  return (
    <Screen scroll>
      <Logo />
      <View nativeID="clerk-captcha" />
      <TextField
        label="Nickname"
        value={nickname}
        onChangeText={setNickname}
        autoCapitalize="none"
        blockSavedValue
      />
      <SecretField
        label="Contraseña"
        value={password}
        onChangeText={setPassword}
        blockSavedValue
      />
      <InlineMessage message={error} />
      <PrimaryButton
        label="Ingresar"
        onPress={() => void submit()}
        disabled={pending || !nickname || !password}
      />
    </Screen>
  );
}
