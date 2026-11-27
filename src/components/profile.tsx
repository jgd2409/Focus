import { Pressable, StyleSheet, Text, View } from 'react-native';

import {
    ANIMALS,
    PALETTE,
    type Animal,
    type DisplayMode,
} from '@/lib/helpers/domain';
import { useTheme } from '@/lib/helpers/theme/ThemeProvider';

const STICKER: Record<Animal, string> = {
  Gato: '🐱',
  Perro: '🐶',
  Oso: '🐻',
  Zorro: '🦊',
  Águila: '🦅',
};

export function Avatar({
  color,
  animal,
  size = 84,
}: {
  color: string;
  animal: Animal;
  size?: number;
}) {
  return (
    <View
      style={[
        styles.avatar,
        {
          backgroundColor: color,
          width: size,
          height: size,
          borderRadius: size / 2,
        },
      ]}
    >
      <Text style={{ fontSize: size * 0.46 }}>{STICKER[animal]}</Text>
    </View>
  );
}

export function ColorPalette({
  value,
  onChange,
}: {
  value: string;
  onChange: (color: string) => void;
}) {
  return (
    <View style={styles.row}>
      {PALETTE.map((color) => (
        <Pressable
          key={color}
          accessibilityRole="button"
          accessibilityLabel={`Color ${color}`}
          onPress={() => onChange(color)}
          style={[
            styles.swatch,
            {
              backgroundColor: color,
              borderWidth: value === color ? 3 : 0,
              borderColor: '#FFFFFF',
            },
          ]}
        />
      ))}
    </View>
  );
}

export function AnimalStickerPicker({
  value,
  onChange,
}: {
  value: Animal;
  onChange: (animal: Animal) => void;
}) {
  const { colors } = useTheme();
  return (
    <View style={styles.row}>
      {ANIMALS.map((animal) => (
        <Pressable
          key={animal}
          accessibilityRole="button"
          accessibilityLabel={animal}
          onPress={() => onChange(animal)}
          style={[
            styles.sticker,
            {
              borderColor: value === animal ? colors.accent : colors.border,
              backgroundColor: colors.surface,
            },
          ]}
        >
          <Text style={styles.emoji}>{STICKER[animal]}</Text>
        </Pressable>
      ))}
    </View>
  );
}

const MODES: { value: DisplayMode; label: string; hint: string }[] = [
  {
    value: 'focus',
    label: 'FOCUS',
    hint: 'Oscuro, silencio y apps bloqueadas',
  },
  { value: 'adaptativo', label: 'Adaptativo', hint: 'Claro 06:00–18:00' },
  { value: 'claro', label: 'Claro', hint: '' },
  { value: 'oscuro', label: 'Oscuro', hint: 'Predeterminado' },
];

export function DisplayModePicker({
  value,
  onChange,
}: {
  value: DisplayMode;
  onChange: (mode: DisplayMode) => void;
}) {
  const { colors } = useTheme();
  return (
    <View style={styles.modes}>
      {MODES.map((mode) => {
        const selected = mode.value === value;
        return (
          <Pressable
            key={mode.value}
            accessibilityRole="button"
            onPress={() => onChange(mode.value)}
            style={[
              styles.mode,
              {
                borderColor: selected ? colors.accent : colors.border,
                backgroundColor: colors.surface,
              },
            ]}
          >
            <Text style={{ color: colors.text, fontWeight: '700' }}>
              {mode.label}
            </Text>
            {mode.hint ? (
              <Text style={{ color: colors.textSecondary, fontSize: 12 }}>
                {mode.hint}
              </Text>
            ) : null}
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  avatar: { alignItems: 'center', justifyContent: 'center' },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  swatch: { width: 32, height: 32, borderRadius: 16 },
  sticker: {
    width: 48,
    height: 48,
    borderRadius: 24,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emoji: { fontSize: 24 },
  modes: { gap: 8 },
  mode: { borderWidth: 1, borderRadius: 14, padding: 12, gap: 2 },
});
