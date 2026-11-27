import { getDb } from '@/db/client';
import { tips } from '@/db/schema';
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
    const rows = await db.select().from(tips);
    return Response.json({
      tips: rows.map((tip) => ({
        id: tip.id,
        category: tip.category,
        title: tip.title,
        content: tip.content,
        suggestsMeditation: tip.suggestsMeditation,
      })),
    });
  } catch {
    return jsonError('No se pudieron cargar los tips.', 500);
  }
}
