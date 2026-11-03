# Architecture

Fuente: sección «Arquitectura del sistema» de la hoja [Focus](https://app.notion.com/p/407a53ea993480fda746cb242bd4b6e1) (flujo `system_architecture.png` y modelo `DB_arquitecture.png`).

---

## 1. Resumen de la arquitectura

**Estilo arquitectónico:** cliente móvil contra un BaaS. No hay un servidor de aplicación propio.

**Descripción:**  
La app React Native (Expo) habla con Supabase Auth, con la API PostgREST bajo RLS, con una edge function de bienvenida y con Storage para el audio. Postgres guarda el perfil, las tareas, las plantillas, las sesiones del temporizador, los sonidos, los tips y la configuración del modo FOCUS. El modo FOCUS que toca el sistema operativo pasa por una capa nativa (Screen Time en iOS, UsageStats en Android).

---

## 2. Diagrama arquitectónico

Participantes del diagrama de secuencia «Inicio de sesión y vista principal»:

```text
Usuario
  → App móvil (React Native + Expo)
      → Supabase Auth
      → API (PostgREST + RLS)
      → Edge Functions
      → Postgres
      → Storage
      → Capa nativa (modo FOCUS)

Despliegue: GitHub → EAS Build (.aab / .ipa) → EAS Submit
            → App Store / Google Play → EAS Update (OTA)
```

```text
┌──────────────┐     JWT      ┌─────────────────┐
│  App móvil   │─────────────▶│  Supabase Auth  │
│  RN + Expo   │◀─────────────│  access+refresh │
└──────┬───────┘              └─────────────────┘
       │ Authorization: JWT
       ▼
┌──────────────┐   RLS    ┌───────────┐
│ PostgREST    │─────────▶│ Postgres  │
└──────┬───────┘          └───────────┘
       │
       ├── invoke('mensaje-bienvenida') → Edge Function
       └── createSignedUrl(sonido)      → Storage
       │
       ▼
┌──────────────┐
│ Capa nativa  │  Screen Time (iOS) / UsageStats (Android)
└──────────────┘
```

---

## 3. Componentes del sistema

### Frontend

**Tecnología:** React Native + Expo

**Responsabilidad:**
Pantallas de autenticación, vista principal, tareas, perfil, temporizador y horario de sueño. Decide si la hora actual cae entre `sleep_start` y `sleep_end`. No activa el modo avión.

### Backend

**Tecnología:** Supabase API (PostgREST + RLS) y Edge Functions

**Responsabilidad:**
Validar el JWT, aplicar RLS y ejecutar la bienvenida. No hay un proceso Node de negocio aparte del cliente y de las funciones de Supabase.

La única función nombrada en el diagrama es `mensaje-bienvenida`. Lee el perfil, suma 1 a `login_count` y devuelve el saludo con nickname, hora, cumpleaños y número de ingreso.

### Database

**Tecnología:** Supabase Postgres

**Responsabilidad:**
Diez entidades. RLS activo en las tablas de usuario: la fila pertenece a `auth.uid()`. Relaciones uno a muchos. Detalle en la sección 11.

### Archivos

**Tecnología:** Supabase Storage

**Responsabilidad:**
Sonidos del temporizador. La app pide `createSignedUrl` al abrir el temporizador (lluvia, mar, música clásica y el resto del catálogo).

### Capa nativa

**Tecnología:** APIs del sistema. iOS: Screen Time. Android: UsageStats.

**Responsabilidad:**
Cuando la persona activa el modo FOCUS: no molestar y bloqueo de apps (Instagram, TikTok y las que haya agregado). El modo avión solo se puede pedir; el diagrama dice que no se puede hacer por código.

### Servicios externos

| Servicio | Propósito |
| -------- | --------- |
| Supabase Auth | Correo y contraseña, sesión JWT |
| PostgREST + RLS | Lectura y escritura de tablas de usuario |
| Edge Function `mensaje-bienvenida` | Saludo e incremento de `login_count` |
| Supabase Storage | Audio del temporizador por URL firmada |
| EAS Build / Submit / Update | Binarios `.aab` y `.ipa`, tiendas y OTA |
| Screen Time (iOS) | No molestar y bloqueo de apps |
| UsageStats (Android) | No molestar y bloqueo de apps |

---

## 4. Layers

```text
Presentación (pantallas React Native)
     ↓
Regla de horario de sueño y modo de pantalla
     ↓
Cliente Supabase (Auth, PostgREST, Functions, Storage)
     ↓
Postgres con RLS  +  Storage  +  capa nativa del modo FOCUS
```

---

## 5. Data Flow

Inicio de sesión y vista principal, en el orden del diagrama:

```text
1. La persona ingresa correo y contraseña.
2. La app llama signInWithPassword().
3. Supabase Auth valida y emite la sesión (access + refresh JWT).
4. La app pide GET /profiles con Authorization: JWT.
5. PostgREST valida el JWT, aplica RLS y ejecuta
   SELECT * FROM profiles WHERE id = auth.uid().
6. Responde 200 con el perfil (nickname, sleep_start, sleep_end, …).
7. La app pregunta si la hora actual está entre sleep_start y sleep_end.

Fuera del horario de sueño
  6.1 invoke('mensaje-bienvenida')
      → lee perfil, login_count + 1
      → «Buenas tardes, {nickname}» (hora, cumpleaños, n.º de ingreso)
  6.2 GET /tasks?due_date=hoy  (RLS) → tareas del día
  6.3 Al abrir el temporizador: createSignedUrl(sonido)
      → URL firmada (lluvia, mar, música clásica, …)

Dentro del horario de sueño
  6.4 Cuenta regresiva hasta sleep_end + mensaje de horario de sueño

Modo FOCUS (lo activa la persona)
  7. Capa nativa: no molestar + bloquear apps
     iOS Screen Time / Android UsageStats
     Pide activar el modo avión a mano
```

---

## 6. Estructura del proyecto

Todavía no hay app inicializada. La hoja no elige librería de navegación. Esta disposición es la prevista para cuando se cree el proyecto Expo; no es un árbol que ya exista.

```text
Focus/
├── src/
│   ├── screens/          pantallas del prototipo (login, registro, home, …)
│   ├── components/       controles reutilizables
│   ├── features/         tareas, temporizador, perfil, sueño, modo FOCUS
│   ├── lib/supabase/     cliente Auth, PostgREST, Functions, Storage
│   └── native/           puente de Screen Time / UsageStats
├── assets/               stickers de animal y, si aplica, referencias de audio
├── Context/              estos markdowns y los collages de diseño
├── .env.example
├── app.json              o app.config, según el template de Expo
├── package.json
└── README.md
```

---

## 7. Reglas arquitectónicas

Debe

* Entrar a Postgres solo por el cliente de Supabase, con la sesión del usuario, para que RLS aplique.
* Resolver el saludo en `mensaje-bienvenida`, no recalcular `login_count` en la UI.
* Pedir el audio con URL firmada al abrir el temporizador.
* Dejar el modo avión como una instrucción a la persona.
* Aislar Screen Time y UsageStats en la capa nativa.

No debe

* Crear un servidor HTTP propio para los mismos datos.
* Leer o escribir tablas de otro usuario desde el cliente.
* Guardar la service role key en la app.
* Activar el modo avión por código.
* Tratar «vencida» como un estado persistido; el enum de `tasks.status` es `pendiente`, `en_progreso`, `completada`.

---

## 8. Patrones de diseño

| Patrón | Dónde | Propósito |
| ------ | ----- | --------- |
| BaaS + RLS | Cliente → PostgREST | Autorización por fila sin API propia |
| Edge function | `mensaje-bienvenida` | Saludo e incremento de ingresos en un solo lugar |
| URL firmada | Storage al abrir el temporizador | No dejar el audio en una URL permanente |
| Puente nativo | Modo FOCUS | APIs de iOS y Android que JS no puede reemplazar |
| Plantilla y ítems | `task_templates` + `template_items` | Alta de varias tareas con `day_offset` y `position` |

---

## 9. Arquitectura de seguridad

Autenticación:

Supabase Auth con correo y contraseña. `signInWithPassword` devuelve access token y refresh token. El registro del prototipo pide confirmar el correo antes de ingresar.

Autorización:

RLS. En las tablas de usuario, `user_id = auth.uid()`. En `profiles`, `id` es la clave foránea a `auth.users.id`.

Protección de datos:

El cliente usa la clave publicable de Supabase, nunca la service role. Los sonidos se leen con URL firmada. `tips` es solo lectura para la app.

Secretos:

URL y clave publicable en variables de entorno del cliente Expo (EAS). Secretos de las edge functions solo en Supabase, no en el binario.

---

## 10. Escalabilidad

La hoja no define metas de usuarios, réplicas ni colas. El corte actual es una sesión por persona y consultas filtradas por `auth.uid()`. El índice explícito del diagrama es `(user_id, due_date)` en `tasks`, para las vistas diaria, mensual y anual.

---

## 11. Modelo de datos

Supabase Postgres. RLS en tablas de usuario. Diez entidades.

### `auth.users`

La gestiona Supabase Auth. La app no la escribe a mano.

| Columna | Tipo | Notas |
| ------- | ---- | ----- |
| id | uuid pk | |
| email | text unique | |
| encrypted_password | text | |
| raw_app_meta_data | jsonb | incluye el email |
| email_confirmed_at | timestamptz | |
| created_at | timestamptz | |

### `profiles`

Una fila por usuario. `id` referencia `auth.users.id`.

| Columna | Tipo | Notas |
| ------- | ---- | ----- |
| id | uuid pk fk | |
| full_name | text | |
| nickname | text | |
| birth_date | date | check: edad ≥ 9 |
| gender | enum | Masculino, Femenino, No prefiero decirlo |
| sleep_start | time | |
| sleep_end | time | |
| favorite_animal | enum | Gato, Perro, Oso, Zorro, Águila |
| favorite_color | text | |
| avatar_bg_color | text | |
| avatar_sticker | text | |
| display_mode | enum | focus, adaptativo, claro, oscuro. Default `oscuro` |
| login_count | int | default 0 |
| last_login_at | timestamptz | |
| created_at | timestamptz | |

### `tasks`

| Columna | Tipo | Notas |
| ------- | ---- | ----- |
| id | uuid pk | |
| user_id | uuid fk | |
| template_id | uuid fk, null | |
| title | text | |
| description | text | |
| due_date | date | |
| status | enum | pendiente, en_progreso, completada |
| completed_at | timestamptz | |
| created_at | timestamptz | |

Índice `(user_id, due_date)` para las vistas diaria, mensual y anual.

### `task_templates`

| Columna | Tipo | Notas |
| ------- | ---- | ----- |
| id | uuid pk | |
| owner_id | uuid fk, null | null = plantilla del sistema |
| name | text | |
| description | text | |
| created_at | timestamptz | |

### `template_items`

| Columna | Tipo | Notas |
| ------- | ---- | ----- |
| id | uuid pk | |
| template_id | uuid fk | |
| title | text | |
| description | text | |
| day_offset | int | |
| position | int | |

### `timer_sessions`

| Columna | Tipo | Notas |
| ------- | ---- | ----- |
| id | uuid pk | |
| user_id | uuid fk | |
| type | enum | meditacion, pomodoro |
| sound_id | uuid fk, null | |
| duration | int | segundos |
| started_at | timestamptz | |
| ended_at | timestamptz | |

### `sounds`

| Columna | Tipo | Notas |
| ------- | ---- | ----- |
| id | uuid pk | |
| name | text | |
| category | enum | relajante, concentracion |
| file_uri | text | objeto en Storage |

Catálogo citado: lluvia, mar, aves, música clásica, ruido blanco.

### `tips`

Solo lectura.

| Columna | Tipo | Notas |
| ------- | ---- | ----- |
| id | uuid pk | |
| category | enum | concentracion, sueno |
| title | text | |
| content | text | |
| suggests_meditation | bool | |

### `focus_mode_settings`

| Columna | Tipo | Notas |
| ------- | ---- | ----- |
| user_id | uuid pk fk | |
| airplane_prompt | bool | pedir modo avión; no activarlo |
| silence_notifications | bool | |
| silence_calls | bool | |
| force_dark | bool | |

### `blocked_apps`

| Columna | Tipo | Notas |
| ------- | ---- | ----- |
| id | uuid pk | |
| user_id | uuid fk | |
| app_identifier | text | |
| app_name | text | |
| is_default | bool | |

Único `(user_id, app_identifier)`. Defaults: Instagram, TikTok, Facebook, WhatsApp.

### Relaciones

```text
auth.users 1 ── 1 profiles
profiles   1 ── * tasks
profiles   1 ── * task_templates   (owner_id; null = sistema)
profiles   1 ── * timer_sessions
profiles   1 ── 1 focus_mode_settings
profiles   1 ── * blocked_apps
task_templates 1 ── * template_items
task_templates 1 ── * tasks          (template_id opcional)
sounds     1 ── * timer_sessions     (sound_id opcional)
tips       catálogo global, sin fk de usuario
```
