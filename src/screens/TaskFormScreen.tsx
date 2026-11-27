import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, Text, View } from 'react-native';

import { InlineMessage, LoadingLabel, Screen } from '@/components/Screen';
import { SignOutButton } from '@/components/SignOutButton';
import {
    DateField,
    PrimaryButton,
    SegmentedControl,
    TextField,
} from '@/components/controls';
import {
    addDays,
    todayISO,
    weekdayLabel,
    type TaskTemplate,
} from '@/lib/helpers/domain';
import { useSession } from '@/lib/helpers/session/SessionProvider';
import { useTheme } from '@/lib/helpers/theme/ThemeProvider';
import { apiRequest } from '@/lib/api';

export function TaskFormScreen() {
  const router = useRouter();
  const { colors } = useTheme();
  const { profile, getToken } = useSession();
  const [mode, setMode] = useState<'single' | 'template'>('single');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [dueDate, setDueDate] = useState(todayISO());
  const [templates, setTemplates] = useState<TaskTemplate[]>([]);
  const [templateId, setTemplateId] = useState<string | null>(null);
  const [startDate, setStartDate] = useState(todayISO());
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  useEffect(() => {
    void (async () => {
      try {
        const token = await getToken();
        const data = await apiRequest<{ templates: TaskTemplate[] }>(
          '/api/templates',
          token,
        );
        setTemplates(data.templates);
        setTemplateId(data.templates[0]?.id ?? null);
      } catch (cause: unknown) {
        setError(
          cause instanceof Error
            ? cause.message
            : 'No se pudieron cargar las plantillas.',
        );
      }
    })();
  }, [getToken]);

  if (!profile) return <LoadingLabel label="Cargando las tareas…" />;
  const selected =
    templates.find((template) => template.id === templateId) ?? null;

  const saveOne = async () => {
    setPending(true);
    setError(null);
    try {
      const token = await getToken();
      await apiRequest('/api/tasks', token, {
        method: 'POST',
        body: JSON.stringify({ title, description, dueDate }),
      });
      router.back();
    } catch (cause: unknown) {
      setError(
        cause instanceof Error ? cause.message : 'No se pudo guardar la tarea.',
      );
    } finally {
      setPending(false);
    }
  };

  const applyTemplate = async () => {
    if (!selected) return;
    setPending(true);
    setError(null);
    try {
      const token = await getToken();
      await apiRequest('/api/templates', token, {
        method: 'POST',
        body: JSON.stringify({ templateId: selected.id, startDate }),
      });
      router.back();
    } catch (cause: unknown) {
      setError(
        cause instanceof Error
          ? cause.message
          : 'No se pudieron agregar las tareas.',
      );
    } finally {
      setPending(false);
    }
  };

  return (
    <Screen scroll>
      <Text style={{ color: colors.text, fontSize: 26, fontWeight: '700' }}>
        Nueva tarea, {profile.nickname}
      </Text>
      <SegmentedControl
        value={mode}
        onChange={setMode}
        options={[
          { value: 'single', label: 'Individual' },
          { value: 'template', label: 'Por plantilla' },
        ]}
      />
      {mode === 'single' ? (
        <View style={{ gap: 12 }}>
          <TextField label="Título" value={title} onChangeText={setTitle} />
          <TextField
            label="Descripción"
            value={description}
            onChangeText={setDescription}
          />
          <DateField label="Fecha" value={dueDate} onChangeText={setDueDate} />
          <PrimaryButton
            label="Guardar tarea"
            onPress={() => void saveOne()}
            disabled={pending || !title}
          />
        </View>
      ) : (
        <View style={{ gap: 12 }}>
          {templates.length === 0 ? (
            <Text style={{ color: colors.textSecondary }}>
              Ninguna plantilla.
            </Text>
          ) : null}
          {templates.map((template) => (
            <Pressable
              key={template.id}
              onPress={() => setTemplateId(template.id)}
            >
              <Text
                style={{
                  color:
                    template.id === templateId ? colors.accent : colors.text,
                  fontWeight: '600',
                }}
              >
                {template.name} · {template.items.length} tareas
              </Text>
            </Pressable>
          ))}
          {selected ? (
            <View style={{ gap: 4 }}>
              <Text style={{ color: colors.textSecondary }}>Vista previa</Text>
              {selected.items.map((item) => (
                <Text key={item.id} style={{ color: colors.text }}>
                  {weekdayLabel(addDays(startDate, item.dayOffset))} ·{' '}
                  {item.title}
                </Text>
              ))}
            </View>
          ) : null}
          <DateField
            label="Fecha de inicio"
            value={startDate}
            onChangeText={setStartDate}
          />
          <PrimaryButton
            label={
              selected
                ? `Agregar ${selected.items.length} tareas`
                : 'Agregar tareas'
            }
            onPress={() => void applyTemplate()}
            disabled={pending || !selected}
          />
        </View>
      )}
      <InlineMessage message={error} />
      <SignOutButton />
    </Screen>
  );
}
