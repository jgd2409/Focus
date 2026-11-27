import { useAuth, useSignUp } from '@clerk/expo';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { Text } from 'react-native';

import { InlineMessage, Screen } from '@/components/Screen';
import { PrimaryButton, TextField } from '@/components/controls';
import { useTheme } from '@/lib/helpers/theme/ThemeProvider';
import { clerkMessage } from '@/lib/clerkError';

export function RegisterSuccessScreen() {
  const { email } = useLocalSearchParams<{ email?: string }>();
  const { signUp } = useSignUp();
  const { signOut } = useAuth();
  const router = useRouter();
  const { colors } = useTheme();
  const [code, setCode] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const address = typeof email === 'string' ? email : 'tu correo';

  const goToLogin = async () => {
    if (!signUp) return;
    if (!code.trim()) {
      setError('Escribe el código del correo. Sin él, Clerk no crea la cuenta.');
      return;
    }
    setPending(true);
    setError(null);
    const verified = await signUp.verifications.verifyEmailCode({
      code: code.trim(),
    });
    if (verified.error) {
      setError(clerkMessage(verified.error));
      setPending(false);
      return;
    }
    if (signUp.status !== 'complete') {
      setError(
        'El código no bastó para crear la cuenta. Revisa el correo e inténtalo de nuevo.',
      );
      setPending(false);
      return;
    }
    await signUp.finalize().catch(() => undefined);
    await signOut().catch(() => undefined);
    setPending(false);
    router.replace('/login');
  };

  return (
    <Screen>
      <Text style={{ fontSize: 48, textAlign: 'center', color: colors.accent }}>
        ✓
      </Text>
      <Text
        style={{
          color: colors.text,
          fontSize: 28,
          fontWeight: '700',
          textAlign: 'center',
        }}
      >
        ¡Registro exitoso!
      </Text>
      <Text style={{ color: colors.textSecondary, textAlign: 'center' }}>
        Escribe el código enviado a {address}. Clerk crea el usuario cuando ese
        código es válido.
      </Text>
      <TextField
        label="Código del correo"
        value={code}
        onChangeText={setCode}
        keyboardType="number-pad"
      />
      <InlineMessage message={error} />
      <PrimaryButton
        label="Ir a iniciar sesión"
        onPress={() => void goToLogin()}
        disabled={pending || !code.trim()}
      />
    </Screen>
  );
}
