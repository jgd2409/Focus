import { and, eq, gte, lte } from 'drizzle-orm';

import { getDb } from '@/db/client';
import { tasks } from '@/db/schema';
import {
    isDateInput,
    isOverdue,
    isTaskStatus,
    todayISO,
    type Task,
    type TaskStatus,
} from '@/lib/helpers/domain';
import {
    ensureProfile,
    isResponse,
    jsonError,
    requireUserId,
} from '@/server/http';

function toTask(row: typeof tasks.$inferSelect): Task {
  return {
    id: row.id,
    title: row.title,
    description: row.description,
    dueDate: row.dueDate,
    status: row.status,
    completedAt: row.completedAt ? row.completedAt.toISOString() : null,
    templateId: row.templateId,
  };
}

function resolveDate(value: string | null): string | null {
  if (!value || value === 'hoy') return todayISO();
  return isDateInput(value) ? value : null;
}

export async function GET(request: Request) {
  const userId = await requireUserId(request);
  if (isResponse(userId)) return userId;
  const ready = await ensureProfile(userId);
  if (isResponse(ready)) return ready;

  const url = new URL(request.url);
  const view = url.searchParams.get('view') ?? 'day';
  const today = todayISO();

  try {
    const db = getDb();
    if (view === 'year') {
      const year = Number(url.searchParams.get('year') ?? today.slice(0, 4));
      if (!Number.isInteger(year))
        return jsonError('El año no es válido.', 400);
      const rows = await db
        .select()
        .from(tasks)
        .where(
          and(
            eq(tasks.userId, userId),
            gte(tasks.dueDate, `${year}-01-01`),
            lte(tasks.dueDate, `${year}-12-31`),
          ),
        );
      const months = Array.from({ length: 12 }, (_, index) => {
        const monthTasks = rows.filter(
          (row) => Number(row.dueDate.slice(5, 7)) === index + 1,
        );
        const completed = monthTasks.filter(
          (row) => row.status === 'completada',
        ).length;
        const total = monthTasks.length;
        return {
          month: index + 1,
          total,
          completed,
          percent: total === 0 ? 0 : Math.round((completed / total) * 100),
        };
      });
      const ranked = months
        .filter((month) => month.total > 0)
        .sort((a, b) => b.percent - a.percent);
      return Response.json({
        tasks: rows.map(toTask),
        months,
        total: rows.length,
        bestMonth: ranked[0]?.month ?? null,
      });
    }

    let from = today;
    let to = today;
    if (view === 'month') {
      const month = url.searchParams.get('month') ?? today.slice(0, 7);
      if (!/^\d{4}-\d{2}$/.test(month))
        return jsonError('El mes no es válido.', 400);
      from = `${month}-01`;
      const [year, monthNumber] = month.split('-').map(Number);
      const last = new Date(year, monthNumber, 0).getDate();
      to = `${month}-${String(last).padStart(2, '0')}`;
    } else {
      const date = resolveDate(url.searchParams.get('date'));
      if (!date) return jsonError('La fecha no es válida.', 400);
      from = date;
      to = date;
    }

    const rows = await db
      .select()
      .from(tasks)
      .where(
        and(
          eq(tasks.userId, userId),
          gte(tasks.dueDate, from),
          lte(tasks.dueDate, to),
        ),
      );
    const mapped = rows.map(toTask);
    const completed = mapped.filter(
      (task) => task.status === 'completada',
    ).length;
    const overdue = mapped.filter((task) =>
      isOverdue(task.dueDate, task.status, today),
    ).length;
    const pending = mapped.length - completed - overdue;
    return Response.json({
      tasks: mapped,
      counts: { completed, overdue, pending, total: mapped.length },
    });
  } catch {
    return jsonError('No se pudieron cargar las tareas.', 500);
  }
}

export async function POST(request: Request) {
  const userId = await requireUserId(request);
  if (isResponse(userId)) return userId;
  const ready = await ensureProfile(userId);
  if (isResponse(ready)) return ready;

  let body: { title?: string; description?: string; dueDate?: string };
  try {
    body = (await request.json()) as typeof body;
  } catch {
    return jsonError('Los datos de la tarea no se pudieron leer.', 400);
  }
  const title = body.title?.trim() ?? '';
  const dueDate = body.dueDate ?? '';
  if (!title || !isDateInput(dueDate))
    return jsonError('La tarea necesita título y fecha.', 400);

  try {
    const db = getDb();
    const [created] = await db
      .insert(tasks)
      .values({
        userId,
        title,
        description: body.description?.trim() ?? '',
        dueDate,
      })
      .returning();
    return Response.json({ task: toTask(created) }, { status: 201 });
  } catch {
    return jsonError('No se pudo guardar la tarea.', 500);
  }
}

export async function PATCH(request: Request) {
  const userId = await requireUserId(request);
  if (isResponse(userId)) return userId;

  let body: { id?: string; status?: TaskStatus };
  try {
    body = (await request.json()) as typeof body;
  } catch {
    return jsonError('Los datos de la tarea no se pudieron leer.', 400);
  }
  if (!body.id || !isTaskStatus(body.status))
    return jsonError('El estado de la tarea no es válido.', 400);

  try {
    const db = getDb();
    const [updated] = await db
      .update(tasks)
      .set({
        status: body.status,
        completedAt: body.status === 'completada' ? new Date() : null,
      })
      .where(and(eq(tasks.id, body.id), eq(tasks.userId, userId)))
      .returning();
    if (!updated) return jsonError('No se encontró la tarea.', 404);
    return Response.json({ task: toTask(updated) });
  } catch {
    return jsonError('No se pudo actualizar la tarea.', 500);
  }
}
