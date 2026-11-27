export const MIN_AGE_YEARS = 9;

export const GENDERS = [
  'Masculino',
  'Femenino',
  'No prefiero decirlo',
] as const;
export const ANIMALS = ['Gato', 'Perro', 'Oso', 'Zorro', 'Águila'] as const;
export const DISPLAY_MODES = [
  'focus',
  'adaptativo',
  'claro',
  'oscuro',
] as const;
export const TASK_STATUSES = [
  'pendiente',
  'en_progreso',
  'completada',
] as const;
export const TIMER_TYPES = ['meditacion', 'pomodoro'] as const;
export const SOUND_CATEGORIES = ['relajante', 'concentracion'] as const;
export const TIP_CATEGORIES = ['concentracion', 'sueno'] as const;

export const DEFAULT_DISPLAY_MODE = 'oscuro' as const;

export const DEFAULT_BLOCKED_APPS = [
  { appIdentifier: 'instagram', appName: 'Instagram' },
  { appIdentifier: 'tiktok', appName: 'TikTok' },
  { appIdentifier: 'facebook', appName: 'Facebook' },
  { appIdentifier: 'whatsapp', appName: 'WhatsApp' },
] as const;

export const PALETTE = [
  '#FC8CA8',
  '#FC6010',
  '#FCC828',
  '#4CD864',
  '#3B82F6',
  '#8B5CF6',
  '#F472B6',
  '#22D3EE',
] as const;

export const POMODORO_FOCUS_SECONDS = 25 * 60;
export const POMODORO_BREAK_SECONDS = 5 * 60;
export const POMODORO_CYCLES = 4;
export const MEDITATION_SECONDS = 3 * 60;

export type Gender = (typeof GENDERS)[number];
export type Animal = (typeof ANIMALS)[number];
export type DisplayMode = (typeof DISPLAY_MODES)[number];
export type TaskStatus = (typeof TASK_STATUSES)[number];
export type TimerType = (typeof TIMER_TYPES)[number];
export type SoundCategory = (typeof SOUND_CATEGORIES)[number];
export type TipCategory = (typeof TIP_CATEGORIES)[number];

export type ProfileDraft = {
  fullName: string;
  nickname: string;
  birthDate: string;
  gender: Gender;
  sleepStart: string;
  sleepEnd: string;
  favoriteAnimal: Animal;
  favoriteColor: string;
};

export type Profile = ProfileDraft & {
  id: string;
  avatarBgColor: string;
  avatarSticker: Animal;
  displayMode: DisplayMode;
  loginCount: number;
  lastLoginAt: string | null;
  createdAt: string;
};

export type Task = {
  id: string;
  title: string;
  description: string;
  dueDate: string;
  status: TaskStatus;
  completedAt: string | null;
  templateId: string | null;
};

export type TemplateItem = {
  id: string;
  title: string;
  description: string;
  dayOffset: number;
  position: number;
};

export type TaskTemplate = {
  id: string;
  name: string;
  description: string;
  items: TemplateItem[];
};

export type Tip = {
  id: string;
  category: TipCategory;
  title: string;
  content: string;
  suggestsMeditation: boolean;
};

export type Sound = {
  id: string;
  name: string;
  category: SoundCategory;
  assetKey: string;
};

export type BlockedApp = {
  id: string;
  appIdentifier: string;
  appName: string;
  isDefault: boolean;
};

export function isGender(value: unknown): value is Gender {
  return (
    typeof value === 'string' && (GENDERS as readonly string[]).includes(value)
  );
}

export function isAnimal(value: unknown): value is Animal {
  return (
    typeof value === 'string' && (ANIMALS as readonly string[]).includes(value)
  );
}

export function isDisplayMode(value: unknown): value is DisplayMode {
  return (
    typeof value === 'string' &&
    (DISPLAY_MODES as readonly string[]).includes(value)
  );
}

export function isTaskStatus(value: unknown): value is TaskStatus {
  return (
    typeof value === 'string' &&
    (TASK_STATUSES as readonly string[]).includes(value)
  );
}

export function isTimerType(value: unknown): value is TimerType {
  return (
    typeof value === 'string' &&
    (TIMER_TYPES as readonly string[]).includes(value)
  );
}

export function isDateInput(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const [year, month, day] = value.split('-').map(Number);
  const date = new Date(year, month - 1, day);
  return (
    date.getFullYear() === year &&
    date.getMonth() === month - 1 &&
    date.getDate() === day
  );
}

export function isTimeInput(value: string): boolean {
  const match = /^(\d{2}):(\d{2})$/.exec(value);
  if (!match) return false;
  const hours = Number(match[1]);
  const minutes = Number(match[2]);
  return hours >= 0 && hours <= 23 && minutes >= 0 && minutes <= 59;
}

export function ageYears(birthDate: string, today = new Date()): number {
  const [year, month, day] = birthDate.split('-').map(Number);
  let age = today.getFullYear() - year;
  const currentMonth = today.getMonth() + 1;
  if (currentMonth < month || (currentMonth === month && today.getDate() < day))
    age -= 1;
  return age;
}

export function minutesOfDay(hours: number, minutes: number): number {
  return hours * 60 + minutes;
}

export function parseClock(value: string): number {
  const [hours, minutes] = value.slice(0, 5).split(':').map(Number);
  return minutesOfDay(hours, minutes);
}

export function isWithinSleepWindow(
  now: Date,
  sleepStart: string,
  sleepEnd: string,
): boolean {
  const current = minutesOfDay(now.getHours(), now.getMinutes());
  const start = parseClock(sleepStart);
  const end = parseClock(sleepEnd);
  if (start === end) return false;
  if (start < end) return current >= start && current < end;
  return current >= start || current < end;
}

export function isAdaptiveDark(now: Date): boolean {
  const minutes = minutesOfDay(now.getHours(), now.getMinutes());
  const dayStart = 6 * 60;
  const dayEnd = 18 * 60;
  return minutes < dayStart || minutes >= dayEnd;
}

export function msUntilSleepEnd(now: Date, sleepEnd: string): number {
  const [hours, minutes] = sleepEnd.slice(0, 5).split(':').map(Number);
  const target = new Date(now);
  target.setHours(hours, minutes, 0, 0);
  if (target.getTime() <= now.getTime()) target.setDate(target.getDate() + 1);
  return target.getTime() - now.getTime();
}

export function formatCountdown(ms: number): string {
  const total = Math.max(0, Math.floor(ms / 1000));
  const hours = Math.floor(total / 3600);
  const minutes = Math.floor((total % 3600) / 60);
  const seconds = total % 60;
  return [hours, minutes, seconds]
    .map((part) => String(part).padStart(2, '0'))
    .join(':');
}

export function formatClock(totalSeconds: number): string {
  const minutes = Math.floor(Math.max(0, totalSeconds) / 60);
  const seconds = Math.max(0, totalSeconds) % 60;
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
}

export function todayISO(now = new Date()): string {
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${now.getFullYear()}-${month}-${day}`;
}

export function addDays(isoDate: string, days: number): string {
  const [year, month, day] = isoDate.split('-').map(Number);
  const date = new Date(year, month - 1, day);
  date.setDate(date.getDate() + days);
  return todayISO(date);
}

export function isOverdue(
  dueDate: string,
  status: TaskStatus,
  today: string,
): boolean {
  return status !== 'completada' && dueDate < today;
}

export function weekdayLabel(isoDate: string): string {
  const [year, month, day] = isoDate.split('-').map(Number);
  const date = new Date(year, month - 1, day);
  return ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'][date.getDay()];
}

export function zonedParts(
  now: Date,
  timeZone: string,
): { hour: number; month: number; day: number } {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone,
    hour: '2-digit',
    hourCycle: 'h23',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(now);
  const read = (type: string) =>
    Number(parts.find((part) => part.type === type)?.value ?? '0');
  return { hour: read('hour') % 24, month: read('month'), day: read('day') };
}

export function buildGreeting(
  now: Date,
  timeZone: string,
  nickname: string,
  birthDate: string,
  loginCount: number,
): string {
  const zoned = zonedParts(now, timeZone);
  let hello = 'Buenas noches';
  if (zoned.hour >= 6 && zoned.hour < 12) hello = 'Buenos días';
  else if (zoned.hour >= 12 && zoned.hour < 19) hello = 'Buenas tardes';
  const [, birthMonth, birthDay] = birthDate.split('-').map(Number);
  const birthday =
    birthMonth === zoned.month && birthDay === zoned.day
      ? ' Feliz cumpleaños.'
      : '';
  return `${hello}, ${nickname}.${birthday} Ingreso número ${loginCount}.`;
}

export function readDraft(value: unknown): ProfileDraft | null {
  if (!value || typeof value !== 'object') return null;
  const draft = value as Partial<ProfileDraft>;
  if (
    typeof draft.fullName !== 'string' ||
    typeof draft.nickname !== 'string' ||
    typeof draft.birthDate !== 'string' ||
    typeof draft.sleepStart !== 'string' ||
    typeof draft.sleepEnd !== 'string' ||
    typeof draft.favoriteColor !== 'string' ||
    !isGender(draft.gender) ||
    !isAnimal(draft.favoriteAnimal) ||
    !isDateInput(draft.birthDate) ||
    !isTimeInput(draft.sleepStart) ||
    !isTimeInput(draft.sleepEnd) ||
    draft.fullName.trim() === '' ||
    draft.nickname.trim() === ''
  ) {
    return null;
  }
  return {
    fullName: draft.fullName.trim(),
    nickname: draft.nickname.trim(),
    birthDate: draft.birthDate,
    gender: draft.gender,
    sleepStart: draft.sleepStart,
    sleepEnd: draft.sleepEnd,
    favoriteAnimal: draft.favoriteAnimal,
    favoriteColor: draft.favoriteColor,
  };
}
