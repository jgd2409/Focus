import { Pressable, StyleSheet, Text, View } from 'react-native';

import { useTheme } from '@/lib/helpers/theme/ThemeProvider';

export function Logo() {
  const { colors } = useTheme();
  return (
    <View style={styles.logoBlock}>
      <View
        style={[
          styles.mark,
          { backgroundColor: colors.surface, borderColor: colors.border },
        ]}
      >
        <View style={[styles.flame, { backgroundColor: colors.logo }]} />
      </View>
      <Text style={[styles.word, { color: colors.text }]}>FOCUS</Text>
      <Text style={[styles.tagline, { color: colors.textSecondary }]}>
        Organiza tu día, a tu ritmo
      </Text>
    </View>
  );
}

export function Greeting({ text }: { text: string }) {
  const { colors } = useTheme();
  const [hello, rest] = text.split(', ');
  return (
    <Text style={[styles.greeting, { color: colors.text }]}>
      {hello}
      {rest ? ', ' : ''}
      {rest ? (
        <Text style={{ color: colors.accent }}>{rest.split('.')[0]}</Text>
      ) : null}
      {rest?.includes('.') ? text.slice(text.indexOf('.')) : ''}
    </Text>
  );
}

export function HomeGrid({
  onTasks,
  onCreate,
  onProfile,
  onTimer,
}: {
  onTasks: () => void;
  onCreate: () => void;
  onProfile: () => void;
  onTimer: () => void;
}) {
  const items = [
    { label: 'Ver tareas', onPress: onTasks },
    { label: 'Insertar tareas', onPress: onCreate },
    { label: 'Perfil', onPress: onProfile },
    { label: 'Temporizador', onPress: onTimer },
  ];
  return (
    <View style={styles.grid}>
      {items.map((item) => (
        <HomeTile key={item.label} label={item.label} onPress={item.onPress} />
      ))}
    </View>
  );
}

function HomeTile({ label, onPress }: { label: string; onPress: () => void }) {
  const { colors } = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={[
        styles.tile,
        { backgroundColor: colors.surface, borderColor: colors.border },
      ]}
    >
      <Text style={[styles.tileLabel, { color: colors.text }]}>{label}</Text>
    </Pressable>
  );
}

export function TipCard({
  title,
  content,
  suggestsMeditation,
  onMeditate,
}: {
  title: string;
  content: string;
  suggestsMeditation: boolean;
  onMeditate: () => void;
}) {
  const { colors } = useTheme();
  return (
    <View
      style={[
        styles.tip,
        { backgroundColor: colors.surface, borderColor: colors.border },
      ]}
    >
      <Text style={[styles.tipTitle, { color: colors.accent }]}>{title}</Text>
      <Text style={{ color: colors.text }}>{content}</Text>
      {suggestsMeditation ? (
        <Pressable accessibilityRole="button" onPress={onMeditate}>
          <Text style={{ color: colors.accent, fontWeight: '600' }}>
            ¿Quieres más información? Ir a meditación
          </Text>
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  logoBlock: { alignItems: 'center', gap: 8, marginTop: 24 },
  mark: {
    width: 84,
    height: 84,
    borderRadius: 22,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  flame: {
    width: 28,
    height: 40,
    borderRadius: 16,
    transform: [{ rotate: '12deg' }],
  },
  word: { fontSize: 28, fontWeight: '700', letterSpacing: 2 },
  tagline: { fontSize: 14 },
  greeting: { fontSize: 28, fontWeight: '700' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  tile: {
    width: '47%',
    minHeight: 110,
    borderRadius: 18,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 12,
  },
  tileLabel: { fontSize: 16, fontWeight: '600', textAlign: 'center' },
  tip: { borderRadius: 18, borderWidth: 1, padding: 16, gap: 8 },
  tipTitle: { fontWeight: '700' },
});
