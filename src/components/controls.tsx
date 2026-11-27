import { useState, type ReactNode } from 'react';
import {
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import { useTheme } from '@/lib/helpers/theme/ThemeProvider';

export function PrimaryButton({
  label,
  onPress,
  disabled = false,
}: {
  label: string;
  onPress: () => void;
  disabled?: boolean;
}) {
  const { colors } = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled}
      onPress={onPress}
      style={[
        styles.button,
        { backgroundColor: colors.buttonBg, opacity: disabled ? 0.55 : 1 },
      ]}
    >
      <Text style={[styles.buttonLabel, { color: colors.buttonText }]}>
        {label}
      </Text>
    </Pressable>
  );
}

export function TextLink({
  label,
  onPress,
}: {
  label: string;
  onPress: () => void;
}) {
  const { colors } = useTheme();
  return (
    <Pressable accessibilityRole="button" onPress={onPress}>
      <Text style={{ color: colors.accent, textAlign: 'center', fontSize: 15 }}>
        {label}
      </Text>
    </Pressable>
  );
}

function FieldShell({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) {
  const { colors } = useTheme();
  return (
    <View style={styles.field}>
      <Text style={[styles.label, { color: colors.textSecondary }]}>
        {label}
      </Text>
      {children}
    </View>
  );
}

export function TextField({
  label,
  value,
  onChangeText,
  placeholder,
  autoCapitalize = 'sentences',
  keyboardType = 'default',
  blockSavedValue = false,
}: {
  label: string;
  value: string;
  onChangeText: (value: string) => void;
  placeholder?: string;
  autoCapitalize?: 'none' | 'sentences' | 'words';
  keyboardType?: 'default' | 'email-address' | 'number-pad';
  blockSavedValue?: boolean;
}) {
  const { colors } = useTheme();
  const [locked, setLocked] = useState(
    blockSavedValue && Platform.OS === 'web',
  );
  return (
    <FieldShell label={label}>
      <TextInput
        accessibilityLabel={label}
        autoCapitalize={autoCapitalize}
        autoComplete={blockSavedValue ? 'off' : undefined}
        keyboardType={keyboardType}
        placeholder={placeholder}
        placeholderTextColor={colors.textSecondary}
        readOnly={locked}
        onFocus={() => setLocked(false)}
        style={[
          styles.input,
          {
            color: colors.text,
            backgroundColor: colors.field,
            borderColor: colors.border,
          },
        ]}
        value={value}
        onChangeText={onChangeText}
      />
    </FieldShell>
  );
}

export function SecretField({
  label,
  value,
  onChangeText,
  blockSavedValue = false,
}: {
  label: string;
  value: string;
  onChangeText: (value: string) => void;
  blockSavedValue?: boolean;
}) {
  const { colors } = useTheme();
  const [locked, setLocked] = useState(
    blockSavedValue && Platform.OS === 'web',
  );
  return (
    <FieldShell label={label}>
      <TextInput
        accessibilityLabel={label}
        autoCapitalize="none"
        autoComplete={blockSavedValue ? 'off' : 'current-password'}
        secureTextEntry
        placeholder="••••••••"
        placeholderTextColor={colors.textSecondary}
        readOnly={locked}
        onFocus={() => setLocked(false)}
        style={[
          styles.input,
          {
            color: colors.text,
            backgroundColor: colors.field,
            borderColor: colors.border,
          },
        ]}
        value={value}
        onChangeText={onChangeText}
      />
    </FieldShell>
  );
}

export function DateField({
  label,
  value,
  onChangeText,
}: {
  label: string;
  value: string;
  onChangeText: (value: string) => void;
}) {
  return (
    <TextField
      label={label}
      value={value}
      onChangeText={onChangeText}
      placeholder="AAAA-MM-DD"
      autoCapitalize="none"
    />
  );
}

export function TimeField({
  label,
  value,
  onChangeText,
}: {
  label: string;
  value: string;
  onChangeText: (value: string) => void;
}) {
  return (
    <TextField
      label={label}
      value={value}
      onChangeText={onChangeText}
      placeholder="HH:MM"
      autoCapitalize="none"
    />
  );
}

export function SelectField<T extends string>({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: T | '';
  options: readonly T[];
  onChange: (value: T) => void;
}) {
  const { colors } = useTheme();
  const [open, setOpen] = useState(false);
  return (
    <FieldShell label={label}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={label}
        onPress={() => setOpen((current) => !current)}
        style={[
          styles.input,
          { backgroundColor: colors.field, borderColor: colors.border },
        ]}
      >
        <Text style={{ color: value ? colors.text : colors.textSecondary }}>
          {value || 'Elegir'}
        </Text>
      </Pressable>
      {open
        ? options.map((option) => (
            <Pressable
              key={option}
              onPress={() => {
                onChange(option);
                setOpen(false);
              }}
              style={styles.option}
            >
              <Text
                style={{
                  color: option === value ? colors.accent : colors.text,
                }}
              >
                {option}
              </Text>
            </Pressable>
          ))
        : null}
    </FieldShell>
  );
}

export function SegmentedControl<T extends string>({
  options,
  value,
  onChange,
}: {
  options: { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
}) {
  const { colors } = useTheme();
  return (
    <View style={[styles.segment, { backgroundColor: colors.surface }]}>
      {options.map((option) => {
        const active = option.value === value;
        return (
          <Pressable
            key={option.value}
            accessibilityRole="button"
            onPress={() => onChange(option.value)}
            style={[
              styles.segmentItem,
              active ? { backgroundColor: colors.buttonBg } : null,
            ]}
          >
            <Text
              style={{
                color: active ? colors.buttonText : colors.textSecondary,
                fontWeight: '600',
              }}
            >
              {option.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  button: {
    borderRadius: 14,
    minHeight: 52,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonLabel: { fontSize: 16, fontWeight: '700' },
  field: { gap: 6 },
  label: { fontSize: 13 },
  input: {
    borderWidth: 1,
    borderRadius: 12,
    minHeight: 48,
    paddingHorizontal: 14,
    justifyContent: 'center',
    fontSize: 16,
  },
  option: { paddingVertical: 8, paddingHorizontal: 4 },
  segment: { flexDirection: 'row', borderRadius: 14, padding: 4, gap: 4 },
  segmentItem: {
    flex: 1,
    minHeight: 36,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
