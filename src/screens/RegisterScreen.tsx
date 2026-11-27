import { useAuth, useSignUp } from '@clerk/expo';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Text, View } from 'react-native';

import { InlineMessage, Screen } from '@/components/Screen';
import {
    DateField,
    PrimaryButton,
    SecretField,
    SelectField,
  TextField,
  TextLink,
  TimeField,
} from '@/components/controls';
import { AnimalStickerPicker, ColorPalette } from '@/components/profile';
import {
    ANIMALS,
    GENDERS,
    MIN_AGE_YEARS,
    PALETTE,
    ageYears,
    isDateInput,
    isTimeInput,
    type Animal,
    type Gender,
    type ProfileDraft,
} from '@/lib/helpers/domain';
import { useTheme } from '@/lib/helpers/theme/ThemeProvider';
import { clerkIdentifier, clerkMessage } from '@/lib/clerkError';

export function RegisterScreen() {
  const { signUp } = useSignUp();
  const { signOut } = useAuth();
  const router = useRouter();
  const { colors } = useTheme();
  const [fullName, setFullName] = useState('');
  const [nickname, setNickname] = useState('');
  const [birthDate, setBirthDate] = useState('');
  const [gender, setGender] = useState<Gender | ''>('');
  const [sleepStart, setSleepStart] = useState('22:30');
  const [sleepEnd, setSleepEnd] = useState('06:30');
  const [favoriteAnimal, setFavoriteAnimal] = useState<Animal>('Zorro');
  const [favoriteColor, setFavoriteColor] = useState<string>(PALETTE[0]);
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  const submit = async () => {
    if (!signUp) return;
    if (!isDateInput(birthDate) || ageYears(birthDate) < MIN_AGE_YEARS) {
      setError('Hay que tener al menos 9 años para crear la cuenta.');
      return;
    }
    if (!isTimeInput(sleepStart) || !isTimeInput(sleepEnd) || !gender) {
      setError('Completa el horario de sueño y el género.');
      return;
    }
    if (password.length < 8) {
      setError('La contraseña necesita al menos 8 caracteres.');
      return;
    }
    const trimmedName = fullName.trim();
    const [firstName, ...restName] = trimmedName.split(/\s+/);
    const lastName = restName.join(' ');
    const draft: ProfileDraft = {
      fullName: trimmedName,
      nickname: nickname.trim(),
      birthDate,
      gender,
      sleepStart,
      sleepEnd,
      favoriteAnimal,
      favoriteColor,
    };
    setPending(true);
    setError(null);
    const created = await signUp.password({
      username: clerkIdentifier(nickname),
      password,
      firstName,
      ...(lastName ? { lastName } : {}),
      unsafeMetadata: draft,
    });
    if (created.error) {
      setError(clerkMessage(created.error));
      setPending(false);
      return;
    }
    if (signUp.status !== 'complete') {
      setError(
        'Clerk no terminó de crear la cuenta. Revisa el nickname y la contraseña.',
      );
      setPending(false);
      return;
    }
    const finalized = await signUp.finalize();
    if (finalized.error) {
      setError(clerkMessage(finalized.error));
      setPending(false);
      return;
    }
    await signOut().catch(() => undefined);
    setPending(false);
    router.replace('/login');
  };

  return (
    <Screen scroll>
      <Text style={{ color: colors.text, fontSize: 28, fontWeight: '700' }}>
        Crea tu cuenta
      </Text>
      <View nativeID="clerk-captcha" />
      <TextField
        label="Nombre completo"
        value={fullName}
        onChangeText={setFullName}
        autoCapitalize="words"
      />
      <TextField
        label="Nickname"
        value={nickname}
        onChangeText={setNickname}
        autoCapitalize="none"
      />
      <DateField
        label="Fecha de nacimiento"
        value={birthDate}
        onChangeText={setBirthDate}
      />
      <SelectField
        label="Género"
        value={gender}
        options={GENDERS}
        onChange={setGender}
      />
      <TimeField
        label="Duermo a las"
        value={sleepStart}
        onChangeText={setSleepStart}
      />
      <TimeField
        label="Despierto a las"
        value={sleepEnd}
        onChangeText={setSleepEnd}
      />
      <Text style={{ color: colors.textSecondary }}>Animal favorito</Text>
      <AnimalStickerPicker
        value={favoriteAnimal}
        onChange={setFavoriteAnimal}
      />
      <Text style={{ color: colors.textSecondary }}>Color favorito</Text>
      <ColorPalette value={favoriteColor} onChange={setFavoriteColor} />
      <SecretField
        label="Contraseña"
        value={password}
        onChangeText={setPassword}
      />
      <InlineMessage message={error} />
      <PrimaryButton
        label="Registrarme"
        onPress={() => void submit()}
        disabled={
          pending ||
          !fullName ||
          !nickname ||
          !password ||
          !ANIMALS.includes(favoriteAnimal)
        }
      />
      <TextLink
        label="Volver a iniciar sesión"
        onPress={() => router.replace('/login')}
      />
    </Screen>
  );
}
