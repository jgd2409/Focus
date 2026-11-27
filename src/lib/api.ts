import Constants from 'expo-constants';
import { Platform } from 'react-native';

export class ApiError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

function devServerOrigin(): string {
  if (Platform.OS === 'web') return '';
  const hostUri = Constants.expoConfig?.hostUri;
  if (!hostUri) return '';
  if (hostUri.startsWith('http://') || hostUri.startsWith('https://')) {
    return hostUri.replace(/\/$/, '');
  }
  const secure =
    hostUri.includes('.exp.direct') ||
    hostUri.includes('ngrok') ||
    hostUri.includes('expo.dev');
  return `${secure ? 'https' : 'http'}://${hostUri}`;
}

export async function apiRequest<T>(
  path: string,
  token: string | null,
  init?: RequestInit,
): Promise<T> {
  const response = await fetch(`${devServerOrigin()}${path}`, {
    ...init,
    headers: {
      Accept: 'application/json',
      ...(init?.body ? { 'Content-Type': 'application/json' } : {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(init?.headers ?? {}),
    },
  });
  const data = (await response.json().catch(() => ({}))) as { error?: string };
  if (!response.ok) {
    throw new ApiError(
      typeof data.error === 'string'
        ? data.error
        : 'No se pudo completar la acción.',
      response.status,
    );
  }
  return data as T;
}
