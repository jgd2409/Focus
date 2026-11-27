import 'dotenv/config';

import { and, eq, isNull } from 'drizzle-orm';

import { getDb } from '@/db/client';
import { sounds, taskTemplates, templateItems, tips } from '@/db/schema';

const SOUND_ROWS = [
  { name: 'Lluvia', category: 'relajante' as const, assetKey: 'lluvia' },
  { name: 'Mar', category: 'relajante' as const, assetKey: 'mar' },
  { name: 'Aves', category: 'relajante' as const, assetKey: 'aves' },
  {
    name: 'Música clásica',
    category: 'concentracion' as const,
    assetKey: 'musica-clasica',
  },
  {
    name: 'Ruido blanco',
    category: 'concentracion' as const,
    assetKey: 'ruido-blanco',
  },
];

const TIP_ROWS = [
  {
    category: 'concentracion' as const,
    title: 'Tip del día',
    content: '¿Te cuesta concentrarte? Prueba 5 min de meditación.',
    suggestsMeditation: true,
  },
  {
    category: 'sueno' as const,
    title: 'Tips para dormir mejor',
    content: 'Baja las luces y deja el teléfono antes de tu horario de sueño.',
    suggestsMeditation: false,
  },
];

const TEMPLATES = [
  {
    name: 'Semana de exámenes',
    description: '4 tareas',
    items: [
      {
        title: 'Repasar Matemáticas',
        description: '',
        dayOffset: 0,
        position: 0,
      },
      {
        title: 'Resumen de Historia',
        description: '',
        dayOffset: 2,
        position: 1,
      },
      {
        title: 'Ejercicios de Física',
        description: '',
        dayOffset: 3,
        position: 2,
      },
      {
        title: 'Simulacro general',
        description: '',
        dayOffset: 3,
        position: 3,
      },
    ],
  },
  {
    name: 'Rutina deportiva',
    description: '3 tareas',
    items: [
      { title: 'Caminata', description: '', dayOffset: 0, position: 0 },
      {
        title: 'Entrenamiento de fuerza',
        description: '',
        dayOffset: 2,
        position: 1,
      },
      { title: 'Estiramiento', description: '', dayOffset: 4, position: 2 },
    ],
  },
];

async function main() {
  if (!process.env.DATABASE_URL) {
    console.log('DATABASE_URL no está configurada. La semilla no se aplicó.');
    return;
  }
  const db = getDb();

  for (const sound of SOUND_ROWS) {
    const existing = await db
      .select()
      .from(sounds)
      .where(eq(sounds.assetKey, sound.assetKey))
      .limit(1);
    if (!existing[0]) await db.insert(sounds).values(sound);
  }

  for (const tip of TIP_ROWS) {
    const existing = await db
      .select()
      .from(tips)
      .where(eq(tips.title, tip.title))
      .limit(1);
    if (!existing[0]) await db.insert(tips).values(tip);
  }

  for (const template of TEMPLATES) {
    const existing = await db
      .select()
      .from(taskTemplates)
      .where(
        and(
          eq(taskTemplates.name, template.name),
          isNull(taskTemplates.ownerId),
        ),
      )
      .limit(1);
    if (existing[0]) continue;
    const [created] = await db
      .insert(taskTemplates)
      .values({
        name: template.name,
        description: template.description,
        ownerId: null,
      })
      .returning();
    await db.insert(templateItems).values(
      template.items.map((item) => ({
        templateId: created.id,
        title: item.title,
        description: item.description,
        dayOffset: item.dayOffset,
        position: item.position,
      })),
    );
  }

  console.log('Semilla aplicada.');
}

main().catch((error: unknown) => {
  console.error(error);
  process.exit(1);
});
