import { requireOptionalNativeModule } from 'expo-modules-core';

export type FocusNativeResult = {
  ok: boolean;
  reason?: string;
};

export type InstalledApp = {
  identifier: string;
  name: string;
};

type FocusNativeModule = {
  enable: () => Promise<FocusNativeResult>;
  disable: () => Promise<FocusNativeResult>;
  listApps: () => Promise<InstalledApp[]>;
};

export function getFocusNativeModule(): FocusNativeModule | null {
  return requireOptionalNativeModule<FocusNativeModule>('FocusMode');
}
