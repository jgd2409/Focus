import { getDb } from '@/db/client';
import { sounds } from '@/db/schema';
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
    const rows = await db.select().from(sounds);
    return Response.json({
      sounds: rows.map((sound) => ({
        id: sound.id,
        name: sound.name,
        category: sound.category,
        assetKey: sound.assetKey,
      })),
    });
  } catch {
    return jsonError('No se pudo cargar el catálogo de sonidos.', 500);
  }
}
