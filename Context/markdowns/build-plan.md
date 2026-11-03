# Build Plan

Fuente: funcionalidades, stack y arquitectura de la hoja [Focus](https://app.notion.com/p/407a53ea993480fda746cb242bd4b6e1). Etapa Notion: **Planning**. Timeline: **2026-10-22 → 2026-11-06**. Nada de esta lista está marcado como hecho en código: el campo Github de la hoja está vacío.

---

## 1. Fases de implementación

### Fase 1 — Cimientos del proyecto

* [ ] Inicializar el proyecto Expo (React Native) según `library-docs.md`
* [ ] Dejar anotadas en `library-docs.md` las versiones reales del SDK, de React Native y del cliente de Supabase
* [ ] Configurar `EXPO_PUBLIC_SUPABASE_URL` y `EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY`
* [ ] Configurar el linting
* [ ] Configurar el formato de código
* [ ] Crear la estructura de directorios de `architecture.md`

### Fase 2 — Arquitectura

* [ ] Cliente de Supabase (Auth, PostgREST, Functions, Storage)
* [ ] Esquema Postgres de las 10 entidades y RLS (`architecture.md`, sección 11)
* [ ] Edge function `mensaje-bienvenida`
* [ ] Bucket de sonidos y `createSignedUrl`
* [ ] Regla única de «¿la hora actual está entre `sleep_start` y `sleep_end`?», incluyendo intervalos que cruzan la medianoche
* [ ] Puente nativo del modo FOCUS (Screen Time / UsageStats), con el modo avión solo como pedido manual

### Fase 3 — Funcionalidades principales

* [ ] Registro, mensaje de confirmación, correo de confirmación y vuelta al login (FR-001)
* [ ] Ingreso con correo y contraseña (FR-002)
* [ ] Actualización de contraseña (FR-003)
* [ ] Alta de perfil: nombre, nickname, nacimiento con edad ≥ 9, género, sueño, animal y color (FR-004 a FR-007)
* [ ] Bifurcación vista principal / horario de sueño (FR-008, FR-016)
* [ ] Saludo por nickname, hora, cumpleaños e ingresos (FR-009)
* [ ] Tareas diarias, mensuales y anuales (FR-011)
* [ ] Alta individual y por plantilla (FR-012)
* [ ] Tips de concentración y de sueño (FR-013)
* [ ] Edición de perfil y avatar (FR-014)
* [ ] Pomodoro y meditación con el catálogo de sonidos (FR-015)
* [ ] Modos de pantalla, incluido el adaptativo 06:00–18:00 / 18:00–06:00 (FR-017, FR-018)
* [ ] Modo FOCUS: silencio, oscuro forzado y apps bloqueadas (FR-019, FR-020)

### Fase 4 — Interfaz de usuario (UI)

Las 13 vistas del prototipo (`project-overview.md`, sección 10), en modo oscuro (defecto) y modo claro:

* [ ] 1 Login, 2 Registro, 3 Confirmación de registro
* [ ] 4 Vista principal
* [ ] 5 Perfil
* [ ] 6 Diario, 7 Mensual, 8 Anual
* [ ] 9 Alta individual, 10 Alta por plantilla
* [ ] 11 Pomodoro, 12 Meditación
* [ ] 13 Horario de sueño

El testeo y el despliegue no forman parte de este plan. Los hace el programador por su cuenta, fuera de estas fases.

### Después del timeline

No entra en las fases 1 a 4:

* [ ] Canción propia (Spotify, Apple Music en iOS, o archivo `.mp3` / `.mp4` / `.wav`) en las vistas 11 y 12
* [ ] Tips por chatbot
* [ ] Videos y audios de meditación según el contexto que elija la persona

---

## 2. Definición de característica completa

* [ ] La implementación está completa
* [ ] El código sigue `code-standards.md`
* [ ] La arquitectura sigue `architecture.md`
* [ ] La interfaz sigue `ui-rules.md`
* [ ] La interfaz utiliza `ui-tokens.md`
* [ ] Se reutilizan los componentes existentes cuando corresponde
* [ ] La documentación está actualizada
* [ ] `progress-tracker.md` está actualizado

Pruebas, lint de cierre, build de Expo y despliegue (EAS Build, Submit y Update) quedan a cargo del programador. No son criterio de cierre de este plan.
