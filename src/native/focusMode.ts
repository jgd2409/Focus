import { getFocusNativeModule, type InstalledApp } from 'focus-mode';
import { Alert, Platform } from 'react-native';

export type FocusAttempt = {
  ok: boolean;
  reason: string;
};

export function promptAirplaneMode(): void {
  Alert.alert(
    'Modo avión',
    'Activa el modo avión a mano. La app no puede encenderlo.',
  );
}

export async function enableFocusMode(): Promise<FocusAttempt> {
  promptAirplaneMode();
  const native = getFocusNativeModule();
  if (!native) return { ok: false, reason: 'native_unavailable' };
  try {
    const result = await native.enable();
    return { ok: result.ok, reason: result.reason ?? 'manual_airplane' };
  } catch {
    return { ok: false, reason: 'permission_denied' };
  }
}

export async function disableFocusMode(): Promise<void> {
  const native = getFocusNativeModule();
  if (!native) return;
  try {
    await native.disable();
  } catch {
    // El tema de la app sale de FOCUS aunque el sistema no responda.
  }
}

export async function listInstalledApps(): Promise<InstalledApp[]> {
  if (Platform.OS !== 'android') return [];
  const native = getFocusNativeModule();
  if (!native) return [];
  try {
    return await native.listApps();
  } catch {
    return [];
  }
}

export function focusPermissionMessage(reason: string): string | null {
  if (
    reason === 'permission_denied' ||
    reason === 'family_controls_unavailable'
  ) {
    return 'Permiso de Screen Time o UsageStats denegado.';
  }
  if (reason === 'native_unavailable') {
    return 'El modo oscuro quedó activo. El silencio y el bloqueo de apps piden la capa nativa del dispositivo.';
  }
  return null;
}
