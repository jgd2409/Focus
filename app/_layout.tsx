import { ClerkProvider } from '@clerk/expo';
import { tokenCache } from '@clerk/expo/token-cache';
import { Slot } from 'expo-router';
import { Text } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { Screen } from '@/components/Screen';
import { ThemeProvider } from '@/lib/helpers/theme/ThemeProvider';

const publishableKey = process.env.EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY;

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <ThemeProvider>
        {publishableKey ? (
          <ClerkProvider
            publishableKey={publishableKey}
            tokenCache={tokenCache}
          >
            <Slot />
          </ClerkProvider>
        ) : (
          <Screen>
            <Text>
              Agrega EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY en el archivo .env.
            </Text>
          </Screen>
        )}
      </ThemeProvider>
    </SafeAreaProvider>
  );
}
