import { StatusBar } from 'expo-status-bar';
import { type ReactNode } from 'react';
import {
    ActivityIndicator,
    ScrollView,
    StyleSheet,
    Text,
    View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useTheme } from '@/lib/helpers/theme/ThemeProvider';

export function Screen({
  children,
  scroll = false,
}: {
  children: ReactNode;
  scroll?: boolean;
}) {
  const { colors } = useTheme();
  const body = scroll ? (
    <ScrollView
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
    >
      {children}
    </ScrollView>
  ) : (
    <View style={styles.content}>{children}</View>
  );
  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]}>
      <StatusBar style={colors.statusBar} />
      {body}
    </SafeAreaView>
  );
}

export function LoadingLabel({ label }: { label: string }) {
  const { colors } = useTheme();
  return (
    <Screen>
      <View style={styles.center}>
        <ActivityIndicator color={colors.accent} />
        <Text style={[styles.loading, { color: colors.textSecondary }]}>
          {label}
        </Text>
      </View>
    </Screen>
  );
}

export function InlineMessage({
  message,
  tone = 'danger',
}: {
  message: string | null;
  tone?: 'danger' | 'muted';
}) {
  const { colors } = useTheme();
  if (!message) return null;
  return (
    <Text
      style={{
        color: tone === 'danger' ? colors.danger : colors.textSecondary,
        fontSize: 14,
      }}
    >
      {message}
    </Text>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  content: { flexGrow: 1, paddingHorizontal: 20, paddingBottom: 28, gap: 16 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12 },
  loading: { fontSize: 16 },
});
