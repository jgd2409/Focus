import { useEffect, useState } from 'react';
import { Pressable, Text, View } from 'react-native';

import { InlineMessage, LoadingLabel, Screen } from '@/components/Screen';
import { SignOutButton } from '@/components/SignOutButton';
import {
    DateField,
    PrimaryButton,
    SelectField,
    TextField,
} from '@/components/controls';
import {
    AnimalStickerPicker,
    Avatar,
    ColorPalette,
    DisplayModePicker,
} from '@/components/profile';
import {
    GENDERS,
    ageYears,
    isDateInput,
    type Animal,
    type BlockedApp,
    type DisplayMode,
    type Gender,
    type Profile,
} from '@/lib/helpers/domain';
import { useSession } from '@/lib/helpers/session/SessionProvider';
import { useTheme } from '@/lib/helpers/theme/ThemeProvider';
import { apiRequest } from '@/lib/api';
import {
    disableFocusMode,
    enableFocusMode,
    focusPermissionMessage,
    listInstalledApps,
} from '@/native/focusMode';

export function ProfileScreen() {
  const { profile } = useSession();
  if (!profile) return <LoadingLabel label="Cargando el perfil…" />;
  return <ProfileForm profile={profile} />;
}

function ProfileForm({ profile }: { profile: Profile }) {
  const { setProfile, getToken } = useSession();
  const { colors } = useTheme();
  const [fullName, setFullName] = useState(profile.fullName);
  const [gender, setGender] = useState<Gender>(profile.gender);
  const [birthDate, setBirthDate] = useState(profile.birthDate);
  const [avatarBgColor, setAvatarBgColor] = useState(profile.avatarBgColor);
  const [avatarSticker, setAvatarSticker] = useState<Animal>(
    profile.avatarSticker,
  );
  const [displayMode, setDisplayMode] = useState<DisplayMode>(
    profile.displayMode,
  );
  const [apps, setApps] = useState<BlockedApp[]>([]);
  const [installed, setInstalled] = useState<
    { identifier: string; name: string }[]
  >([]);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  useEffect(() => {
    void (async () => {
      try {
        const token = await getToken();
        const data = await apiRequest<{ apps: BlockedApp[] }>(
          '/api/blocked-apps',
          token,
        );
        setApps(data.apps);
        setInstalled(await listInstalledApps());
      } catch (cause: unknown) {
        setError(
          cause instanceof Error
            ? cause.message
            : 'No se pudieron cargar las apps.',
        );
      }
    })();
  }, [getToken]);

  const save = async () => {
    if (!isDateInput(birthDate) || ageYears(birthDate) < 9) {
      setError('Hay que tener al menos 9 años.');
      return;
    }
    setPending(true);
    setError(null);
    setNotice(null);
    try {
      const token = await getToken();
      const data = await apiRequest<{ profile: Profile }>(
        '/api/profile',
        token,
        {
          method: 'PATCH',
          body: JSON.stringify({
            fullName,
            gender,
            birthDate,
            avatarBgColor,
            avatarSticker,
            displayMode,
          }),
        },
      );
      setProfile(data.profile);
      if (displayMode === 'focus') {
        const attempt = await enableFocusMode();
        setNotice(focusPermissionMessage(attempt.reason));
      } else {
        await disableFocusMode();
      }
    } catch (cause: unknown) {
      setError(
        cause instanceof Error
          ? cause.message
          : 'No se pudo guardar el perfil.',
      );
    } finally {
      setPending(false);
    }
  };

  const addApp = async (identifier: string, name: string) => {
    try {
      const token = await getToken();
      const data = await apiRequest<{ app: BlockedApp }>(
        '/api/blocked-apps',
        token,
        {
          method: 'POST',
          body: JSON.stringify({ appIdentifier: identifier, appName: name }),
        },
      );
      setApps((current) => [...current, data.app]);
    } catch (cause: unknown) {
      setError(
        cause instanceof Error ? cause.message : 'No se pudo agregar la app.',
      );
    }
  };

  return (
    <Screen scroll>
      <Text style={{ color: colors.text, fontSize: 28, fontWeight: '700' }}>
        Hola, {profile.nickname}
      </Text>
      <View style={{ alignItems: 'center' }}>
        <Avatar color={avatarBgColor} animal={avatarSticker} />
      </View>
      <ColorPalette value={avatarBgColor} onChange={setAvatarBgColor} />
      <AnimalStickerPicker value={avatarSticker} onChange={setAvatarSticker} />
      <TextField
        label="Nombre"
        value={fullName}
        onChangeText={setFullName}
        autoCapitalize="words"
      />
      <SelectField
        label="Género"
        value={gender}
        options={GENDERS}
        onChange={setGender}
      />
      <DateField
        label="Fecha de nacimiento"
        value={birthDate}
        onChangeText={setBirthDate}
      />
      <Text style={{ color: colors.text, fontWeight: '700' }}>
        Modo de pantalla
      </Text>
      <DisplayModePicker value={displayMode} onChange={setDisplayMode} />
      {displayMode === 'focus' ? (
        <View style={{ gap: 8 }}>
          <Text style={{ color: colors.textSecondary }}>Apps bloqueadas</Text>
          {apps.map((app) => (
            <Text key={app.id} style={{ color: colors.text }}>
              {app.appName}
            </Text>
          ))}
          {installed
            .filter(
              (app) =>
                !apps.some((saved) => saved.appIdentifier === app.identifier),
            )
            .slice(0, 8)
            .map((app) => (
              <Pressable
                key={app.identifier}
                onPress={() => void addApp(app.identifier, app.name)}
              >
                <Text style={{ color: colors.accent }}>Agregar {app.name}</Text>
              </Pressable>
            ))}
        </View>
      ) : null}
      <InlineMessage message={error} />
      <InlineMessage message={notice} tone="muted" />
      <PrimaryButton
        label="Guardar cambios"
        onPress={() => void save()}
        disabled={pending}
      />
      <SignOutButton />
    </Screen>
  );
}
