import { Pressable, StyleSheet, Text, View } from 'react-native';

import { formatClock, formatCountdown, type Sound } from '@/lib/helpers/domain';
import { useTheme } from '@/lib/helpers/theme/ThemeProvider';

export function TimerFace({
  seconds,
  caption,
  running,
  onPause,
  onReset,
}: {
  seconds: number;
  caption: string;
  running: boolean;
  onPause: () => void;
  onReset: () => void;
}) {
  const { colors } = useTheme();
  return (
    <View style={styles.face}>
      <Text style={[styles.digits, { color: colors.accent }]}>
        {formatClock(seconds)}
      </Text>
      <Text style={{ color: colors.textSecondary }}>{caption}</Text>
      <View style={styles.actions}>
        <Pressable
          accessibilityRole="button"
          onPress={onReset}
          style={[styles.action, { borderColor: colors.border }]}
        >
          <Text style={{ color: colors.text }}>Reiniciar</Text>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          onPress={onPause}
          style={[styles.action, { backgroundColor: colors.buttonBg }]}
        >
          <Text style={{ color: colors.buttonText, fontWeight: '700' }}>
            {running ? 'Pausar' : 'Continuar'}
          </Text>
        </Pressable>
      </View>
    </View>
  );
}

export function SoundPicker({
  sounds,
  selectedId,
  volume,
  onSelect,
  onVolume,
}: {
  sounds: Sound[];
  selectedId: string | null;
  volume: number;
  onSelect: (sound: Sound) => void;
  onVolume: (volume: number) => void;
}) {
  const { colors } = useTheme();
  const steps = [0, 0.25, 0.5, 0.75, 1];
  return (
    <View style={styles.picker}>
      {sounds.map((sound) => (
        <Pressable
          key={sound.id}
          accessibilityRole="button"
          onPress={() => onSelect(sound)}
        >
          <Text
            style={{
              color: sound.id === selectedId ? colors.accent : colors.text,
            }}
          >
            {sound.name}
          </Text>
        </Pressable>
      ))}
      <View style={styles.volume}>
        {steps.map((step) => (
          <Pressable
            key={step}
            accessibilityRole="button"
            accessibilityLabel={`Volumen ${step}`}
            onPress={() => onVolume(step)}
            style={[
              styles.step,
              {
                backgroundColor: step <= volume ? colors.accent : colors.border,
              },
            ]}
          />
        ))}
      </View>
    </View>
  );
}

export function SleepCountdown({
  remainingMs,
  windowLabel,
}: {
  remainingMs: number;
  windowLabel: string;
}) {
  const { colors } = useTheme();
  return (
    <View style={styles.sleep}>
      <Text style={{ fontSize: 42 }}>🌙</Text>
      <Text style={[styles.sleepTitle, { color: colors.text }]}>
        Es hora de descansar
      </Text>
      <Text style={{ color: colors.textSecondary, textAlign: 'center' }}>
        Estás en tu horario de sueño ({windowLabel}).
      </Text>
      <Text style={{ color: colors.textSecondary, textAlign: 'center' }}>
        Tus tareas te esperan al mañana.
      </Text>
      <Text style={[styles.digits, { color: colors.accent }]}>
        {formatCountdown(remainingMs)}
      </Text>
      <Text style={{ color: colors.textSecondary }}>
        Dormir bien mejora tu concentración
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  face: { alignItems: 'center', gap: 12 },
  digits: { fontSize: 56, fontWeight: '700' },
  actions: { flexDirection: 'row', gap: 12, marginTop: 8 },
  action: {
    minHeight: 48,
    minWidth: 120,
    borderRadius: 14,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 16,
  },
  picker: { gap: 10 },
  volume: { flexDirection: 'row', gap: 8, marginTop: 8 },
  step: { flex: 1, height: 12, borderRadius: 6 },
  sleep: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12 },
  sleepTitle: { fontSize: 28, fontWeight: '700', textAlign: 'center' },
});
