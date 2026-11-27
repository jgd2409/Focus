import { eq } from 'drizzle-orm';

import { getDb } from '@/db/client';
import { profiles } from '@/db/schema';
import {
    ageYears,
    isAnimal,
    isDateInput,
    isDisplayMode,
    isGender,
    type Animal,
    type DisplayMode,
    type Gender,
} from '@/lib/helpers/domain';
import {
    ensureProfile,
    isResponse,
    jsonError,
    requireUserId,
    toProfile,
} from '@/server/http';

type ProfilePatch = {
  fullName?: string;
  gender?: Gender;
  birthDate?: string;
  avatarBgColor?: string;
  avatarSticker?: Animal;
  displayMode?: DisplayMode;
};

export async function GET(request: Request) {
  const userId = await requireUserId(request);
  if (isResponse(userId)) return userId;
  try {
    const profile = await ensureProfile(userId);
    if (isResponse(profile)) return profile;
    return Response.json({ profile });
  } catch {
    return jsonError('No se pudo cargar el perfil.', 500);
  }
}

export async function PATCH(request: Request) {
  const userId = await requireUserId(request);
  if (isResponse(userId)) return userId;

  let body: ProfilePatch;
  try {
    body = (await request.json()) as ProfilePatch;
  } catch {
    return jsonError('Los datos del perfil no se pudieron leer.', 400);
  }

  const patch: {
    fullName?: string;
    gender?: Gender;
    birthDate?: string;
    avatarBgColor?: string;
    avatarSticker?: Animal;
    displayMode?: DisplayMode;
  } = {};

  if (body.fullName !== undefined) {
    if (body.fullName.trim() === '')
      return jsonError('El nombre no puede quedar vacío.', 400);
    patch.fullName = body.fullName.trim();
  }
  if (body.gender !== undefined) {
    if (!isGender(body.gender))
      return jsonError('Elige un género de la lista.', 400);
    patch.gender = body.gender;
  }
  if (body.birthDate !== undefined) {
    if (!isDateInput(body.birthDate) || ageYears(body.birthDate) < 9) {
      return jsonError('Hay que tener al menos 9 años.', 422);
    }
    patch.birthDate = body.birthDate;
  }
  if (body.avatarBgColor !== undefined) {
    if (!/^#[0-9A-Fa-f]{6}$/.test(body.avatarBgColor)) {
      return jsonError('Elige un color de la paleta.', 400);
    }
    patch.avatarBgColor = body.avatarBgColor;
  }
  if (body.avatarSticker !== undefined) {
    if (!isAnimal(body.avatarSticker))
      return jsonError('Elige un animal de la lista.', 400);
    patch.avatarSticker = body.avatarSticker;
  }
  if (body.displayMode !== undefined) {
    if (!isDisplayMode(body.displayMode))
      return jsonError('Elige un modo de pantalla.', 400);
    patch.displayMode = body.displayMode;
  }

  try {
    const db = getDb();
    const ready = await ensureProfile(userId);
    if (isResponse(ready)) return ready;
    const [updated] = await db
      .update(profiles)
      .set(patch)
      .where(eq(profiles.id, userId))
      .returning();
    if (!updated) return jsonError('No se pudo guardar el perfil.', 500);
    return Response.json({ profile: toProfile(updated) });
  } catch {
    return jsonError('No se pudo guardar el perfil.', 500);
  }
}
