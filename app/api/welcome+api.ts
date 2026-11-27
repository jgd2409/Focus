import { eq, sql } from 'drizzle-orm';

import { getDb } from '@/db/client';
import { profiles } from '@/db/schema';
import { buildGreeting } from '@/lib/helpers/domain';
import {
    ensureProfile,
    isResponse,
    jsonError,
    requireUserId,
    toProfile,
} from '@/server/http';

export async function POST(request: Request) {
  const userId = await requireUserId(request);
  if (isResponse(userId)) return userId;

  let timeZone = 'UTC';
  try {
    const body = (await request.json()) as { timeZone?: string };
    if (body.timeZone) timeZone = body.timeZone;
  } catch {
    timeZone = 'UTC';
  }

  try {
    const ready = await ensureProfile(userId);
    if (isResponse(ready)) return ready;
    const db = getDb();
    const [updated] = await db
      .update(profiles)
      .set({
        loginCount: sql`${profiles.loginCount} + 1`,
        lastLoginAt: new Date(),
      })
      .where(eq(profiles.id, userId))
      .returning();
    if (!updated) return jsonError('No se pudo preparar el saludo.', 500);
    const profile = toProfile(updated);
    return Response.json({
      profile,
      greeting: buildGreeting(
        new Date(),
        timeZone,
        profile.nickname,
        profile.birthDate,
        profile.loginCount,
      ),
    });
  } catch {
    return jsonError('No se pudo preparar el saludo.', 500);
  }
}
