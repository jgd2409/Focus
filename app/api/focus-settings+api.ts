import { eq } from 'drizzle-orm';

import { getDb } from '@/db/client';
import { focusModeSettings } from '@/db/schema';
import {
  ensureProfile,
  isResponse,
  jsonError,
  requireUserId,
} from '@/server/http';

export async function GET(request: Request) {
  const userId = await requireUserId(request);
  if (isResponse(userId)) return userId;
  const ready = await ensureProfile(userId);
  if (isResponse(ready)) return ready;

  try {
    const db = getDb();
    const [row] = await db
      .select()
      .from(focusModeSettings)
      .where(eq(focusModeSettings.userId, userId))
      .limit(1);
    if (!row) return jsonError('No hay ajustes del modo FOCUS.', 404);
    return Response.json({
      settings: {
        airplanePrompt: row.airplanePrompt,
        silenceNotifications: row.silenceNotifications,
        silenceCalls: row.silenceCalls,
        forceDark: row.forceDark,
      },
    });
  } catch {
    return jsonError('No se pudieron cargar los ajustes.', 500);
  }
}

export async function PUT(request: Request) {
  const userId = await requireUserId(request);
  if (isResponse(userId)) return userId;
  const ready = await ensureProfile(userId);
  if (isResponse(ready)) return ready;

  let body: {
    airplanePrompt?: boolean;
    silenceNotifications?: boolean;
    silenceCalls?: boolean;
    forceDark?: boolean;
  };
  try {
    body = (await request.json()) as typeof body;
  } catch {
    return jsonError('Los ajustes no se pudieron leer.', 400);
  }

  const patch: {
    airplanePrompt?: boolean;
    silenceNotifications?: boolean;
    silenceCalls?: boolean;
    forceDark?: boolean;
  } = {};
  if (typeof body.airplanePrompt === 'boolean')
    patch.airplanePrompt = body.airplanePrompt;
  if (typeof body.silenceNotifications === 'boolean')
    patch.silenceNotifications = body.silenceNotifications;
  if (typeof body.silenceCalls === 'boolean')
    patch.silenceCalls = body.silenceCalls;
  if (typeof body.forceDark === 'boolean') patch.forceDark = body.forceDark;
  if (Object.keys(patch).length === 0)
    return jsonError('No hay ajustes para guardar.', 400);

  try {
    const db = getDb();
    const [updated] = await db
      .update(focusModeSettings)
      .set(patch)
      .where(eq(focusModeSettings.userId, userId))
      .returning();
    if (!updated) return jsonError('No se pudieron guardar los ajustes.', 500);
    return Response.json({
      settings: {
        airplanePrompt: updated.airplanePrompt,
        silenceNotifications: updated.silenceNotifications,
        silenceCalls: updated.silenceCalls,
        forceDark: updated.forceDark,
      },
    });
  } catch {
    return jsonError('No se pudieron guardar los ajustes.', 500);
  }
}
