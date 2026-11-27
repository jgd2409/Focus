import { useAuth, useSignIn } from '@clerk/expo';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Text } from 'react-native';

import { InlineMessage, Screen } from '@/components/Screen';
import { PrimaryButton, SecretField, TextField } from '@/components/controls';
import { useTheme } from '@/lib/helpers/theme/ThemeProvider';
import { clerkMessage } from '@/lib/clerkError';

export function ResetPasswordScreen() {
  const { signIn } = useSignIn();
  const { signOut } = useAuth();
  const router = useRouter();
  const { colors } = useTheme();
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [password, setPassword] = useState('');
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  const send = async () => {
    if (!signIn) return;
    setPending(true);
    setError(null);
    const started = await signIn.create({ identifier: email.trim() });
    if (started.error) {
      setError(clerkMessage(started.error));
      setPending(false);
      return;
    }
    const delivered = await signIn.resetPasswordEmailCode.sendCode();
    setPending(false);
    if (delivered.error) {
      setError(clerkMessage(delivered.error));
      return;
    }
    setSent(true);
  };

  const update = async () => {
    if (!signIn) return;
    if (password.length < 8) {
      setError('La contraseña necesita al menos 8 caracteres.');
      return;
    }
    setPending(true);
    setError(null);
    const verified = await signIn.resetPasswordEmailCode.verifyCode({
      code: code.trim(),
    });
    if (verified.error) {
      setError(clerkMessage(verified.error));
      setPending(false);
      return;
    }
    const submitted = await signIn.resetPasswordEmailCode.submitPassword({
      password,
    });
    setPending(false);
    if (submitted.error) {
      setError(clerkMessage(submitted.error));
      return;
    }
    await signOut();
    router.replace('/login');
  };

  return (
    <Screen scroll>
      <Text style={{ color: colors.text, fontSize: 28, fontWeight: '700' }}>
        Actualizar contraseña
      </Text>
      <TextField
        label="Correo"
        value={email}
        onChangeText={setEmail}
        autoCapitalize="none"
        keyboardType="email-address"
      />
      {sent ? (
        <>
          <TextField
            label="Código del correo"
            value={code}
            onChangeText={setCode}
            keyboardType="number-pad"
          />
          <SecretField
            label="Nueva contraseña"
            value={password}
            onChangeText={setPassword}
          />
        </>
      ) : null}
      <InlineMessage message={error} />
      <PrimaryButton
        label={sent ? 'Guardar contraseña' : 'Enviar código'}
        onPress={() => void (sent ? update() : send())}
        disabled={pending || !email || (sent && (!code || !password))}
      />
    </Screen>
  );
}
