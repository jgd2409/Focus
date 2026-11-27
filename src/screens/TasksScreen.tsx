import { useEffect, useState } from 'react';
import { Text, View } from 'react-native';

import { InlineMessage, LoadingLabel, Screen } from '@/components/Screen';
import { SignOutButton } from '@/components/SignOutButton';
import { SegmentedControl } from '@/components/controls';
import {
    MonthCalendar,
    ProgressRing,
    TaskRow,
    YearBars,
} from '@/components/tasks';
import {
    isOverdue,
    todayISO,
    type Task,
    type TaskStatus,
} from '@/lib/helpers/domain';
import { useSession } from '@/lib/helpers/session/SessionProvider';
import { useTheme } from '@/lib/helpers/theme/ThemeProvider';
import { apiRequest } from '@/lib/api';

type ViewName = 'day' | 'month' | 'year';

const NEXT_STATUS: Record<TaskStatus, TaskStatus> = {
  pendiente: 'en_progreso',
  en_progreso: 'completada',
  completada: 'pendiente',
};

export function TasksScreen() {
  const { profile, getToken } = useSession();
  const { colors } = useTheme();
  const [view, setView] = useState<ViewName>('day');
  const [month, setMonth] = useState(todayISO().slice(0, 7));
  const [year, setYear] = useState(Number(todayISO().slice(0, 4)));
  const [tasks, setTasks] = useState<Task[]>([]);
  const [months, setMonths] = useState<
    { month: number; total: number; completed: number; percent: number }[]
  >([]);
  const [bestMonth, setBestMonth] = useState<number | null>(null);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    void (async () => {
      setLoading(true);
      try {
        const token = await getToken();
        const path =
          view === 'day'
            ? '/api/tasks?date=hoy'
            : view === 'month'
              ? `/api/tasks?view=month&month=${month}`
              : `/api/tasks?view=year&year=${year}`;
        const data = await apiRequest<{
          tasks: Task[];
          months?: {
            month: number;
            total: number;
            completed: number;
            percent: number;
          }[];
          total?: number;
          bestMonth?: number | null;
        }>(path, token);
        if (!active) return;
        setTasks(data.tasks);
        setMonths(data.months ?? []);
        setTotal(data.total ?? data.tasks.length);
        setBestMonth(data.bestMonth ?? null);
        setError(null);
      } catch (cause: unknown) {
        if (active)
          setError(
            cause instanceof Error
              ? cause.message
              : 'No se pudieron cargar las tareas.',
          );
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [view, month, year, getToken]);

  const cycle = async (task: Task) => {
    const status = NEXT_STATUS[task.status];
    try {
      const token = await getToken();
      const data = await apiRequest<{ task: Task }>('/api/tasks', token, {
        method: 'PATCH',
        body: JSON.stringify({ id: task.id, status }),
      });
      setTasks((current) =>
        current.map((item) => (item.id === task.id ? data.task : item)),
      );
    } catch (cause: unknown) {
      setError(
        cause instanceof Error
          ? cause.message
          : 'No se pudo actualizar la tarea.',
      );
    }
  };

  if (!profile) return <LoadingLabel label="Cargando las tareas…" />;
  const today = todayISO();
  const completed = tasks.filter((task) => task.status === 'completada').length;
  const overdue = tasks.filter((task) =>
    isOverdue(task.dueDate, task.status, today),
  ).length;
  const pending = tasks.length - completed - overdue;
  const percent =
    tasks.length === 0 ? 0 : Math.round((completed / tasks.length) * 100);

  return (
    <Screen scroll>
      <Text style={{ color: colors.text, fontSize: 26, fontWeight: '700' }}>
        Tus tareas, {profile.fullName}
      </Text>
      <SegmentedControl
        value={view}
        onChange={setView}
        options={[
          { value: 'day', label: 'Diario' },
          { value: 'month', label: 'Mensual' },
          { value: 'year', label: 'Anual' },
        ]}
      />
      {loading ? (
        <Text style={{ color: colors.textSecondary }}>
          Cargando las tareas…
        </Text>
      ) : null}
      {view === 'day' ? (
        <View style={{ gap: 10 }}>
          {tasks.length === 0 ? (
            <Text style={{ color: colors.textSecondary }}>
              Ninguna tarea hoy. Inserta la primera.
            </Text>
          ) : null}
          {tasks.map((task) => (
            <TaskRow
              key={task.id}
              task={task}
              onPress={() => void cycle(task)}
            />
          ))}
          <ProgressRing
            percent={percent}
            caption={`${completed} de ${tasks.length} tareas`}
          />
        </View>
      ) : null}
      {view === 'month' ? (
        <View style={{ gap: 12 }}>
          <MonthCalendar month={month} tasks={tasks} onChangeMonth={setMonth} />
          <Text style={{ color: colors.accent }}>{completed} completadas</Text>
          <Text style={{ color: colors.danger }}>{overdue} vencidas</Text>
          <Text style={{ color: colors.textSecondary }}>
            {pending} pendientes
          </Text>
        </View>
      ) : null}
      {view === 'year' ? (
        <View style={{ gap: 12 }}>
          <View
            style={{ flexDirection: 'row', justifyContent: 'space-between' }}
          >
            <Text
              style={{ color: colors.accent }}
              onPress={() => setYear((current) => current - 1)}
            >
              Anterior
            </Text>
            <Text style={{ color: colors.text, fontWeight: '700' }}>
              {year}
            </Text>
            <Text
              style={{ color: colors.accent }}
              onPress={() => setYear((current) => current + 1)}
            >
              Siguiente
            </Text>
          </View>
          <YearBars months={months} total={total} bestMonth={bestMonth} />
        </View>
      ) : null}
      <InlineMessage message={error} />
      <SignOutButton />
    </Screen>
  );
}
