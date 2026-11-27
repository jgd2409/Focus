import { eq } from 'drizzle-orm';

import { getDb } from '@/db/client';
import { sounds, timerSessions } from '@/db/schema';
import { isTimerType, type TimerType } from '@/lib/helpers/domain';
import {
    ensureProfile,
    isResponse,
    jsonError,
    requireUserId,
} from '@/server/http';

export async function POST(request: Request) {
  const userId = await requireUserId(request);
  if (isResponse(userId)) return userId;
  const ready = await ensureProfile(userId);
  if (isResponse(ready)) return ready;

  let body: {
    type?: TimerType;
    soundId?: string | null;
    duration?: number;
    startedAt?: string;
    endedAt?: string;
  };
  try {
    body = (await request.json()) as typeof body;
  } catch {
    return jsonError('Los datos de la sesión no se pudieron leer.', 400);
  }
  if (
    !isTimerType(body.type) ||
    typeof body.duration !== 'number' ||
    !body.startedAt
  ) {
    return jsonError('La sesión del temporizador está incompleta.', 400);
  }

  try {
    const db = getDb();
    if (body.soundId) {
      const [sound] = await db
        .select()
        .from(sounds)
        .where(eq(sounds.id, body.soundId))
        .limit(1);
      if (!sound) return jsonError('El sonido no está en el catálogo.', 400);
    }
    const [created] = await db
      .insert(timerSessions)
      .values({
        userId,
        type: body.type,
        soundId: body.soundId ?? null,
        duration: body.duration,
        startedAt: new Date(body.startedAt),
        endedAt: body.endedAt ? new Date(body.endedAt) : new Date(),
      })
      .returning();
    return Response.json({ id: created.id }, { status: 201 });
  } catch {
    return jsonError('No se pudo guardar la sesión.', 500);
  }
}
