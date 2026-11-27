import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { Text } from 'react-native';

import { SignOutButton } from '@/components/SignOutButton';
import { Greeting, HomeGrid, TipCard } from '@/components/home';
import { InlineMessage, LoadingLabel, Screen } from '@/components/Screen';
import { type Task, type Tip } from '@/lib/helpers/domain';
import { useSession } from '@/lib/helpers/session/SessionProvider';
import { useTheme } from '@/lib/helpers/theme/ThemeProvider';
import { apiRequest } from '@/lib/api';

export function HomeScreen() {
  const router = useRouter();
  const { colors } = useTheme();
  const { profile, greeting, loading, error, getToken } = useSession();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [tip, setTip] = useState<Tip | null>(null);
  const [localError, setLocalError] = useState<string | null>(null);

  useEffect(() => {
    if (!profile) return;
    let active = true;
    void (async () => {
      try {
        const token = await getToken();
        const [taskData, tipData] = await Promise.all([
          apiRequest<{ tasks: Task[] }>('/api/tasks?date=hoy', token),
          apiRequest<{ tips: Tip[] }>('/api/tips', token),
        ]);
        if (!active) return;
        setTasks(taskData.tasks);
        setTip(tipData.tips[0] ?? null);
      } catch (cause: unknown) {
        if (active)
          setLocalError(
            cause instanceof Error
              ? cause.message
              : 'No se pudo cargar el inicio.',
          );
      }
    })();
    return () => {
      active = false;
    };
  }, [profile, getToken]);

  if (loading) return <LoadingLabel label="Cargando el perfil…" />;
  if (!profile) {
    return (
      <Screen>
        <InlineMessage message={error ?? 'No se pudo cargar el perfil.'} />
        <SignOutButton />
      </Screen>
    );
  }

  return (
    <Screen scroll>
      <Greeting text={greeting || `Hola, ${profile.nickname}.`} />
      <Text style={{ color: colors.textSecondary }}>
        {tasks.length === 0
          ? 'Ninguna tarea hoy.'
          : `Tienes ${tasks.length} tareas para hoy.`}
      </Text>
      <HomeGrid
        onTasks={() => router.push('/tasks')}
        onCreate={() => router.push('/task-form')}
        onProfile={() => router.push('/profile')}
        onTimer={() => router.push('/timer')}
      />
      {tip ? (
        <TipCard
          title={tip.title}
          content={tip.content}
          suggestsMeditation={tip.suggestsMeditation}
          onMeditate={() =>
            router.push({ pathname: '/timer', params: { mode: 'meditacion' } })
          }
        />
      ) : (
        <Text style={{ color: colors.textSecondary }}>
          Todavía no hay tips.
        </Text>
      )}
      <InlineMessage message={error ?? localError} />
      <SignOutButton />
    </Screen>
  );
}
