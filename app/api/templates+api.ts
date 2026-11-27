import { and, asc, eq, isNull, or } from 'drizzle-orm';

import { getDb } from '@/db/client';
import { taskTemplates, tasks, templateItems } from '@/db/schema';
import { addDays, isDateInput, type TaskTemplate } from '@/lib/helpers/domain';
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
      .from(taskTemplates)
      .where(
        or(isNull(taskTemplates.ownerId), eq(taskTemplates.ownerId, userId)),
      );
    const templates: TaskTemplate[] = [];
    for (const row of rows) {
      const items = await db
        .select()
        .from(templateItems)
        .where(eq(templateItems.templateId, row.id))
        .orderBy(asc(templateItems.position));
      templates.push({
        id: row.id,
        name: row.name,
        description: row.description,
        items: items.map((item) => ({
          id: item.id,
          title: item.title,
          description: item.description,
          dayOffset: item.dayOffset,
          position: item.position,
        })),
      });
    }
    return Response.json({ templates });
  } catch {
    return jsonError('No se pudieron cargar las plantillas.', 500);
  }
}

export async function POST(request: Request) {
  const userId = await requireUserId(request);
  if (isResponse(userId)) return userId;
  const ready = await ensureProfile(userId);
  if (isResponse(ready)) return ready;

  let body: { templateId?: string; startDate?: string };
  try {
    body = (await request.json()) as typeof body;
  } catch {
    return jsonError('Los datos de la plantilla no se pudieron leer.', 400);
  }
  if (!body.templateId || !body.startDate || !isDateInput(body.startDate)) {
    return jsonError('Elige una plantilla y una fecha de inicio.', 400);
  }

  try {
    const db = getDb();
    const [template] = await db
      .select()
      .from(taskTemplates)
      .where(
        and(
          eq(taskTemplates.id, body.templateId),
          or(isNull(taskTemplates.ownerId), eq(taskTemplates.ownerId, userId)),
        ),
      )
      .limit(1);
    if (!template) return jsonError('No se encontró la plantilla.', 404);
    const items = await db
      .select()
      .from(templateItems)
      .where(eq(templateItems.templateId, template.id))
      .orderBy(asc(templateItems.position));
    if (items.length === 0)
      return jsonError('La plantilla no tiene tareas.', 400);

    const created = await db
      .insert(tasks)
      .values(
        items.map((item) => ({
          userId,
          templateId: template.id,
          title: item.title,
          description: item.description,
          dueDate: addDays(body.startDate as string, item.dayOffset),
        })),
      )
      .returning();
    return Response.json({ count: created.length }, { status: 201 });
  } catch {
    return jsonError('No se pudieron agregar las tareas.', 500);
  }
}
