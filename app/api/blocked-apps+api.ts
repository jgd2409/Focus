import { and, eq } from 'drizzle-orm';

import { getDb } from '@/db/client';
import { blockedApps } from '@/db/schema';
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
    const rows = await db
      .select()
      .from(blockedApps)
      .where(eq(blockedApps.userId, userId));
    return Response.json({
      apps: rows.map((app) => ({
        id: app.id,
        appIdentifier: app.appIdentifier,
        appName: app.appName,
        isDefault: app.isDefault,
      })),
    });
  } catch {
    return jsonError('No se pudieron cargar las apps bloqueadas.', 500);
  }
}

export async function POST(request: Request) {
  const userId = await requireUserId(request);
  if (isResponse(userId)) return userId;
  const ready = await ensureProfile(userId);
  if (isResponse(ready)) return ready;

  let body: { appIdentifier?: string; appName?: string };
  try {
    body = (await request.json()) as typeof body;
  } catch {
    return jsonError('Los datos de la app no se pudieron leer.', 400);
  }
  const appIdentifier = body.appIdentifier?.trim() ?? '';
  const appName = body.appName?.trim() || appIdentifier;
  if (!appIdentifier)
    return jsonError('Indica la app que quieres bloquear.', 400);

  try {
    const db = getDb();
    const [created] = await db
      .insert(blockedApps)
      .values({ userId, appIdentifier, appName, isDefault: false })
      .onConflictDoNothing()
      .returning();
    if (!created) return jsonError('Esa app ya está en la lista.', 409);
    return Response.json(
      {
        app: {
          id: created.id,
          appIdentifier: created.appIdentifier,
          appName: created.appName,
          isDefault: created.isDefault,
        },
      },
      { status: 201 },
    );
  } catch {
    return jsonError('No se pudo agregar la app.', 500);
  }
}

export async function DELETE(request: Request) {
  const userId = await requireUserId(request);
  if (isResponse(userId)) return userId;

  const id = new URL(request.url).searchParams.get('id');
  if (!id) return jsonError('Indica qué app quieres quitar.', 400);

  try {
    const db = getDb();
    const [removed] = await db
      .delete(blockedApps)
      .where(
        and(
          eq(blockedApps.id, id),
          eq(blockedApps.userId, userId),
          eq(blockedApps.isDefault, false),
        ),
      )
      .returning();
    if (!removed)
      return jsonError('Esa app predeterminada se mantiene en la lista.', 404);
    return Response.json({ ok: true });
  } catch {
    return jsonError('No se pudo quitar la app.', 500);
  }
}
