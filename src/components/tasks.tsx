import { Pressable, StyleSheet, Text, View } from 'react-native';

import {
    isOverdue,
    todayISO,
    type Task,
    type TaskStatus,
} from '@/lib/helpers/domain';
import { useTheme } from '@/lib/helpers/theme/ThemeProvider';

const STATUS_LABEL: Record<TaskStatus, string> = {
  pendiente: 'Pendiente',
  en_progreso: 'En progreso',
  completada: 'Completada',
};

export function TaskRow({
  task,
  onPress,
}: {
  task: Task;
  onPress: () => void;
}) {
  const { colors } = useTheme();
  const overdue = isOverdue(task.dueDate, task.status, todayISO());
  const label = overdue ? 'Vencida' : STATUS_LABEL[task.status];
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${task.title}, ${label}`}
      onPress={onPress}
      style={[
        styles.row,
        { backgroundColor: colors.surface, borderColor: colors.border },
      ]}
    >
      <View
        style={[
          styles.dot,
          {
            backgroundColor:
              task.status === 'completada'
                ? colors.accent
                : colors.textSecondary,
          },
        ]}
      />
      <View style={styles.rowText}>
        <Text style={{ color: colors.text, fontWeight: '600' }}>
          {task.title}
        </Text>
        <Text style={{ color: colors.textSecondary, fontSize: 13 }}>
          {task.dueDate} · {label}
        </Text>
      </View>
    </Pressable>
  );
}

export function ProgressRing({
  percent,
  caption,
}: {
  percent: number;
  caption: string;
}) {
  const { colors } = useTheme();
  return (
    <View style={styles.ringWrap}>
      <View style={[styles.ring, { borderColor: colors.accent }]}>
        <Text style={[styles.percent, { color: colors.accent }]}>
          {percent}%
        </Text>
      </View>
      <Text style={{ color: colors.textSecondary }}>{caption}</Text>
    </View>
  );
}

export function MonthCalendar({
  month,
  tasks,
  onChangeMonth,
}: {
  month: string;
  tasks: Task[];
  onChangeMonth: (month: string) => void;
}) {
  const { colors } = useTheme();
  const [year, monthNumber] = month.split('-').map(Number);
  const first = new Date(year, monthNumber - 1, 1);
  const days = new Date(year, monthNumber, 0).getDate();
  const lead = (first.getDay() + 6) % 7;
  const cells = [
    ...Array.from({ length: lead }, () => null),
    ...Array.from({ length: days }, (_, index) => index + 1),
  ];
  const today = todayISO();
  const shift = (delta: number) => {
    const next = new Date(year, monthNumber - 1 + delta, 1);
    onChangeMonth(
      `${next.getFullYear()}-${String(next.getMonth() + 1).padStart(2, '0')}`,
    );
  };
  return (
    <View style={styles.calendar}>
      <View style={styles.monthHeader}>
        <Pressable accessibilityRole="button" onPress={() => shift(-1)}>
          <Text style={{ color: colors.accent }}>Anterior</Text>
        </Pressable>
        <Text style={{ color: colors.text, fontWeight: '700' }}>{month}</Text>
        <Pressable accessibilityRole="button" onPress={() => shift(1)}>
          <Text style={{ color: colors.accent }}>Siguiente</Text>
        </Pressable>
      </View>
      <View style={styles.week}>
        {['L', 'M', 'X', 'J', 'V', 'S', 'D'].map((day) => (
          <Text
            key={day}
            style={[styles.dayLabel, { color: colors.textSecondary }]}
          >
            {day}
          </Text>
        ))}
      </View>
      <View style={styles.week}>
        {cells.map((day, index) => {
          const iso = day ? `${month}-${String(day).padStart(2, '0')}` : '';
          const dayTasks = tasks.filter((task) => task.dueDate === iso);
          const overdue = dayTasks.some((task) =>
            isOverdue(task.dueDate, task.status, today),
          );
          const done =
            dayTasks.length > 0 &&
            dayTasks.every((task) => task.status === 'completada');
          return (
            <View key={`${month}-${index}`} style={styles.cell}>
              <Text
                style={{ color: iso === today ? colors.accent : colors.text }}
              >
                {day ?? ''}
              </Text>
              {dayTasks.length > 0 ? (
                <View
                  style={[
                    styles.mark,
                    {
                      backgroundColor: overdue
                        ? colors.danger
                        : done
                          ? colors.accent
                          : colors.warning,
                    },
                  ]}
                />
              ) : null}
            </View>
          );
        })}
      </View>
    </View>
  );
}

const MONTH_NAMES = [
  'Ene',
  'Feb',
  'Mar',
  'Abr',
  'May',
  'Jun',
  'Jul',
  'Ago',
  'Sep',
  'Oct',
  'Nov',
  'Dic',
];

export function YearBars({
  months,
  total,
  bestMonth,
}: {
  months: {
    month: number;
    total: number;
    completed: number;
    percent: number;
  }[];
  total: number;
  bestMonth: number | null;
}) {
  const { colors } = useTheme();
  return (
    <View style={styles.year}>
      <Text style={{ color: colors.text, fontWeight: '700' }}>
        {total} tareas creadas
      </Text>
      <Text style={{ color: colors.textSecondary }}>
        Mejor mes: {bestMonth ? MONTH_NAMES[bestMonth - 1] : 'todavía no hay'}
      </Text>
      {months.map((month) => (
        <View key={month.month} style={styles.barRow}>
          <Text style={[styles.monthName, { color: colors.textSecondary }]}>
            {MONTH_NAMES[month.month - 1]}
          </Text>
          <View style={[styles.track, { backgroundColor: colors.border }]}>
            <View
              style={[
                styles.fill,
                { width: `${month.percent}%`, backgroundColor: colors.accent },
              ]}
            />
          </View>
          <Text style={{ color: colors.text, width: 42 }}>
            {month.percent}%
          </Text>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    gap: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: 14,
    padding: 14,
  },
  dot: { width: 12, height: 12, borderRadius: 6 },
  rowText: { flex: 1, gap: 2 },
  ringWrap: { alignItems: 'center', gap: 8 },
  ring: {
    width: 140,
    height: 140,
    borderRadius: 70,
    borderWidth: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  percent: { fontSize: 28, fontWeight: '700' },
  calendar: { gap: 8 },
  monthHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  week: { flexDirection: 'row', flexWrap: 'wrap' },
  dayLabel: { width: '14.28%', textAlign: 'center', fontSize: 12 },
  cell: {
    width: '14.28%',
    minHeight: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
  mark: { width: 6, height: 6, borderRadius: 3, marginTop: 2 },
  year: { gap: 8 },
  barRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  monthName: { width: 32 },
  track: { flex: 1, height: 10, borderRadius: 6, overflow: 'hidden' },
  fill: { height: 10 },
});
