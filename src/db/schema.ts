import { sql } from 'drizzle-orm';
import {
  boolean,
  check,
  date,
  index,
  integer,
  pgEnum,
  pgTable,
  text,
  time,
  timestamp,
  uniqueIndex,
  uuid,
} from 'drizzle-orm/pg-core';

export const genderEnum = pgEnum('gender', [
  'Masculino',
  'Femenino',
  'No prefiero decirlo',
]);
export const animalEnum = pgEnum('favorite_animal', [
  'Gato',
  'Perro',
  'Oso',
  'Zorro',
  'Águila',
]);
export const displayModeEnum = pgEnum('display_mode', [
  'focus',
  'adaptativo',
  'claro',
  'oscuro',
]);
export const taskStatusEnum = pgEnum('task_status', [
  'pendiente',
  'en_progreso',
  'completada',
]);
export const timerTypeEnum = pgEnum('timer_type', ['meditacion', 'pomodoro']);
export const soundCategoryEnum = pgEnum('sound_category', [
  'relajante',
  'concentracion',
]);
export const tipCategoryEnum = pgEnum('tip_category', [
  'concentracion',
  'sueno',
]);

export const profiles = pgTable(
  'profiles',
  {
    id: text('id').primaryKey(),
    fullName: text('full_name').notNull(),
    nickname: text('nickname').notNull(),
    birthDate: date('birth_date').notNull(),
    gender: genderEnum('gender').notNull(),
    sleepStart: time('sleep_start').notNull(),
    sleepEnd: time('sleep_end').notNull(),
    favoriteAnimal: animalEnum('favorite_animal').notNull(),
    favoriteColor: text('favorite_color').notNull(),
    avatarBgColor: text('avatar_bg_color').notNull(),
    avatarSticker: animalEnum('avatar_sticker').notNull(),
    displayMode: displayModeEnum('display_mode').notNull().default('oscuro'),
    loginCount: integer('login_count').notNull().default(0),
    lastLoginAt: timestamp('last_login_at', { withTimezone: true }),
    createdAt: timestamp('created_at', { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    check(
      'profiles_min_age',
      sql`${table.birthDate} <= (CURRENT_DATE - INTERVAL '9 years')`,
    ),
  ],
);

export const taskTemplates = pgTable('task_templates', {
  id: uuid('id').primaryKey().defaultRandom(),
  ownerId: text('owner_id').references(() => profiles.id),
  name: text('name').notNull(),
  description: text('description').notNull().default(''),
  createdAt: timestamp('created_at', { withTimezone: true })
    .notNull()
    .defaultNow(),
});

export const tasks = pgTable(
  'tasks',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    userId: text('user_id')
      .notNull()
      .references(() => profiles.id),
    templateId: uuid('template_id').references(() => taskTemplates.id),
    title: text('title').notNull(),
    description: text('description').notNull().default(''),
    dueDate: date('due_date').notNull(),
    status: taskStatusEnum('status').notNull().default('pendiente'),
    completedAt: timestamp('completed_at', { withTimezone: true }),
    createdAt: timestamp('created_at', { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [index('tasks_user_due_idx').on(table.userId, table.dueDate)],
);

export const templateItems = pgTable('template_items', {
  id: uuid('id').primaryKey().defaultRandom(),
  templateId: uuid('template_id')
    .notNull()
    .references(() => taskTemplates.id),
  title: text('title').notNull(),
  description: text('description').notNull().default(''),
  dayOffset: integer('day_offset').notNull(),
  position: integer('position').notNull(),
});

export const sounds = pgTable('sounds', {
  id: uuid('id').primaryKey().defaultRandom(),
  name: text('name').notNull(),
  category: soundCategoryEnum('category').notNull(),
  assetKey: text('asset_key').notNull().unique(),
});

export const timerSessions = pgTable('timer_sessions', {
  id: uuid('id').primaryKey().defaultRandom(),
  userId: text('user_id')
    .notNull()
    .references(() => profiles.id),
  type: timerTypeEnum('type').notNull(),
  soundId: uuid('sound_id').references(() => sounds.id),
  duration: integer('duration').notNull(),
  startedAt: timestamp('started_at', { withTimezone: true }).notNull(),
  endedAt: timestamp('ended_at', { withTimezone: true }),
});

export const tips = pgTable('tips', {
  id: uuid('id').primaryKey().defaultRandom(),
  category: tipCategoryEnum('category').notNull(),
  title: text('title').notNull(),
  content: text('content').notNull(),
  suggestsMeditation: boolean('suggests_meditation').notNull().default(false),
});

export const focusModeSettings = pgTable('focus_mode_settings', {
  userId: text('user_id')
    .primaryKey()
    .references(() => profiles.id),
  airplanePrompt: boolean('airplane_prompt').notNull().default(true),
  silenceNotifications: boolean('silence_notifications')
    .notNull()
    .default(true),
  silenceCalls: boolean('silence_calls').notNull().default(true),
  forceDark: boolean('force_dark').notNull().default(true),
});

export const blockedApps = pgTable(
  'blocked_apps',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    userId: text('user_id')
      .notNull()
      .references(() => profiles.id),
    appIdentifier: text('app_identifier').notNull(),
    appName: text('app_name').notNull(),
    isDefault: boolean('is_default').notNull().default(false),
  },
  (table) => [
    uniqueIndex('blocked_apps_user_app').on(table.userId, table.appIdentifier),
  ],
);
