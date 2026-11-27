import { createClerkClient, verifyToken } from '@clerk/backend';
import { eq } from 'drizzle-orm';

import { getDb } from '@/db/client';
import { blockedApps, focusModeSettings, profiles } from '@/db/schema';
import {
  DEFAULT_BLOCKED_APPS,
  DEFAULT_DISPLAY_MODE,
  PALETTE,
  ageYears,
  readDraft,
  type Profile,
  type ProfileDraft,
} from '@/lib/helpers/domain';

// ----------------------------------------------------------------------------
// Funciones de utilidad para manejar errores y respuestas JSON
// ----------------------------------------------------------------------------

export function jsonError(message: string, status: number): Response {
  return Response.json({ error: message }, { status });
}

export function isResponse(value: unknown): value is Response {
  return value instanceof Response;
}

// ----------------------------------------------------------------------------
// Funciones para manejar la autenticación del usuario
// ----------------------------------------------------------------------------

export async function requireUserId(
  request: Request,
): Promise<string | Response> {

  // Obtener el token de la solicitud
  const header = request.headers.get('authorization') ?? '';
  const token = header.startsWith('Bearer ')
    ? header.slice('Bearer '.length)
    : '';
  if (!token) return jsonError('Inicia sesión para continuar.', 401);

  // Obtener la clave secreta de Clerk
  const secretKey = process.env.CLERK_SECRET_KEY;
  if (!secretKey) return jsonError('Falta la configuración del servidor.', 503);

  // Verificar el token
  try {
    const payload = await verifyToken(token, { secretKey });
    if (!payload.sub) return jsonError('La sesión no es válida.', 401);

    // Retornar el ID del usuario
    return payload.sub;
  } catch {
    return jsonError('La sesión no es válida.', 401);
  }
}

// ----------------------------------------------------------------------------
// Funciones para manejar la conversión de datos
// ----------------------------------------------------------------------------

// Convertir la hora a formato HH:MM
export function clock(value: string): string {
  return value.slice(0, 5);
}

// Convertir los datos de la base de datos a un objeto Profile
export function toProfile(row: typeof profiles.$inferSelect): Profile {
  return {
    id: row.id,
    fullName: row.fullName,
    nickname: row.nickname,
    birthDate: row.birthDate,
    gender: row.gender,
    sleepStart: clock(row.sleepStart),
    sleepEnd: clock(row.sleepEnd),
    favoriteAnimal: row.favoriteAnimal,
    favoriteColor: row.favoriteColor,
    avatarBgColor: row.avatarBgColor,
    avatarSticker: row.avatarSticker,
    displayMode: row.displayMode,
    loginCount: row.loginCount,
    lastLoginAt: row.lastLoginAt ? row.lastLoginAt.toISOString() : null,
    createdAt: row.createdAt.toISOString(),
  };
}

// ----------------------------------------------------------------------------
// Funciones para manejar la creación del perfil del usuario
// ----------------------------------------------------------------------------

// Leer el perfil del usuario desde el draft de Clerk
async function readClerkDraft(userId: string): Promise<ProfileDraft | null> {
  
  // Obtener la clave secreta de Clerk
  const secretKey = process.env.CLERK_SECRET_KEY;
  if (!secretKey) return null;

  // Crear el cliente de Clerk
  const clerk = createClerkClient({ secretKey });

  // Obtener el usuario desde Clerk
  const user = await clerk.users.getUser(userId);

  // Leer el perfil del usuario desde el draft de Clerk
  const saved = readDraft(user.unsafeMetadata);
  if (saved) return saved;

  // Obtener el email y el nickname del usuario
  const email = user.emailAddresses[0]?.emailAddress ?? '';
  const nickname = (user.username || email.split('@')[0] || 'usuario').trim();
  const fullName =
    [user.firstName, user.lastName].filter(Boolean).join(' ').trim() ||
    nickname;

  return {
    fullName,
    nickname,

    // Valores por defecto para el perfil del usuario (se pueden cambiar en el futuro)
    birthDate: '2000-01-04',
    gender: 'Masculino',
    sleepStart: '22:30',
    sleepEnd: '06:30',
    favoriteAnimal: 'Zorro',
    favoriteColor: PALETTE[0],
  };
}


// Asegurar que el perfil del usuario exista en la base de datos
export async function ensureProfile(
  userId: string,
): Promise<Profile | Response> {

  // Obtenemos la base de datos
  let db;
  try {
    db = getDb();
  } catch {
    return jsonError('Falta la configuración de la base de datos.', 503);
  }

  // Verificar si el perfil del usuario ya existe
  const existing = await db
    .select()
    .from(profiles)
    .where(eq(profiles.id, userId))
    .limit(1);
  if (existing[0]) return toProfile(existing[0]);

  // Leer el perfil del usuario desde el draft de Clerk
  const draft = await readClerkDraft(userId);
  if (!draft) return jsonError('Completa el registro antes de entrar.', 422);
  if (ageYears(draft.birthDate) < 9) {
    return jsonError(
      'Hay que tener al menos 9 años para crear la cuenta.',
      422,
    );
  }

  // Crear el perfil del usuario en la base de datos
  await db
    .insert(profiles)
    .values({
      id: userId,
      fullName: draft.fullName,
      nickname: draft.nickname,
      birthDate: draft.birthDate,
      gender: draft.gender,
      sleepStart: draft.sleepStart,
      sleepEnd: draft.sleepEnd,
      favoriteAnimal: draft.favoriteAnimal,
      favoriteColor: draft.favoriteColor,
      avatarBgColor: draft.favoriteColor,
      avatarSticker: draft.favoriteAnimal,
      displayMode: DEFAULT_DISPLAY_MODE,
    })
    .onConflictDoNothing();

  // Crear el perfil del usuario
  await db.insert(focusModeSettings).values({ userId }).onConflictDoNothing();

  // Crear las aplicaciones bloqueadas por defecto
  await db
    .insert(blockedApps)
    .values(
      DEFAULT_BLOCKED_APPS.map((app) => ({
        userId,
        appIdentifier: app.appIdentifier,
        appName: app.appName,
        isDefault: true,
      })),
    )
    .onConflictDoNothing();

  // Obtener el perfil del usuario creado
  const created = await db
    .select()
    .from(profiles)
    .where(eq(profiles.id, userId))
    .limit(1);
  if (!created[0]) return jsonError('No se pudo guardar el perfil.', 500);
  return toProfile(created[0]);
}
