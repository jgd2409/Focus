# Progress Tracker

Fuente: propiedades y contenido de la hoja [Focus](https://app.notion.com/p/407a53ea993480fda746cb242bd4b6e1), leída el 2026-10-28.

---

## 1. Current Status

**Completado:** 0 % de implementación. La hoja está en Planning; el campo Github está vacío.

**Fase reciente:** Planning (documentación de producto, no código).

**Última actualización:** 2026-10-28 (última edición de la hoja Focus).

**Timeline de la hoja:** 2026-10-22 → 2026-11-06.

---

## 2. Completado

Hecho en la hoja de Notion y en `Context/Design`, no en el repositorio de la app:

* [x] Funcionalidades de autenticación, registro, vista principal, tareas, tips, perfil, temporizador y horario de sueño
* [x] Stack: Supabase (DB, API, Auth), React Native + Expo, despliegue con EAS
* [x] Diagrama de flujo de inicio de sesión y vista principal
* [x] Modelo de 10 entidades con RLS
* [x] Prototipo de 13 pantallas en modo oscuro y modo claro
* [x] Criterios de modo FOCUS, adaptativo, claro y oscuro

---

## 3. En progreso

* [ ] Volcar esta planificación al proyecto Expo (aún no existe el código)

---

## 4. Pendiente

Sigue el orden de `build-plan.md`:

* [ ] Fase 1 — cimientos Expo, entorno, lint, formato, pruebas y directorios
* [ ] Fase 2 — cliente Supabase, esquema, RLS, `mensaje-bienvenida`, storage y capa nativa
* [ ] Fase 3 — requisitos FR-001 a FR-020
* [ ] Fase 4 — las 13 pantallas en claro y oscuro
* [ ] Fase 5 — pruebas, lint y build
* [ ] Fase 6 — EAS Build, Submit y Update
* [ ] Elegir e instalar la librería de navegación (la hoja no la nombra)
* [ ] Anotar en `library-docs.md` las versiones reales cuando el proyecto se cree
* [ ] Flujo detallado de «¿Olvidaste tu contraseña?» y de actualización de contraseña (pedido en la hoja, sin pantalla propia en el collage)

Mejoras futuras, fuera del timeline actual:

* [ ] Audio propio en las vistas 11 y 12 (Spotify, Apple Music en iOS, o `.mp3` / `.mp4` / `.wav`)
* [ ] Tips por chatbot
* [ ] Videos y audios de meditación según el contexto elegido

---

## 6. Bugs conocidos

No hay bugs de implementación: no hay código.

| ID | Description | Severity | Status |
| -- | ----------- | -------- | ------ |
| — | Ninguno registrado | — | — |

---

## 7. Deudas técnicas

* El criterio de UI pide que el teléfono entre en modo avión al activar FOCUS. El diagrama de arquitectura dice que eso no se puede hacer por código y que solo se pide a la persona.
* El bloqueo de apps usa APIs distintas: Screen Time en iOS y UsageStats en Android. Hace falta permiso del sistema.
* El enlace «¿Olvidaste tu contraseña?» está en el prototipo de login y la hoja pide actualización de contraseña, pero no hay un flujo escrito paso a paso.
* Los tokens de espaciado, radio, sombra y movimiento no están medidos en la hoja. `ui-tokens.md` solo fija los colores observados en el collage.

---

## 8. Architecture Decision Records

### ADR-001 — Supabase como único backend

**Contexto:**
La hoja define DB, API y Auth.

**Decisión:**
Postgres, PostgREST, Auth, Storage y Edge Functions de Supabase. Sin servidor de aplicación propio.

**Razón:**
Es el stack escrito en la hoja.

**Consecuencias:**
La autorización vive en RLS. La service role key no entra en el cliente.

### ADR-002 — React Native, Expo y EAS

**Contexto:**
El producto es una app móvil con publicación en tiendas y un modo que toca APIs nativas.

**Decisión:**
React Native + Expo. Despliegue: GitHub → EAS Build (`.aab` / `.ipa`) → EAS Submit → tiendas → EAS Update (OTA).

**Razón:**
Es el stack y el pie del diagrama de arquitectura.

**Consecuencias:**
Las variables públicas usan el prefijo `EXPO_PUBLIC_`. El modo FOCUS necesita un puente nativo.

### ADR-003 — RLS con `auth.uid()`

**Contexto:**
El modelo dice «RLS activo en tablas de usuario = `user_id = auth.uid()`».

**Decisión:**
Cada tabla de usuario filtra por el id de la sesión. `profiles.id` es el id de `auth.users`.

**Razón:**
Es la regla del diagrama de datos y del paso 5 del flujo (`SELECT * FROM profiles WHERE id = auth.uid()`).

**Consecuencias:**
El cliente no necesita una API intermedia para aislar filas, y no puede usar la service role.

### ADR-004 — Modo FOCUS en capa nativa

**Contexto:**
FOCUS debe silenciar notificaciones y llamadas, forzar oscuro y bloquear apps. El criterio de UI también menciona modo avión.

**Decisión:**
No molestar y bloqueo de apps van a Screen Time (iOS) y UsageStats (Android). El modo avión se solicita a la persona. El oscuro forzado lo resuelve el tema de la app.

**Razón:**
El diagrama marca el paso 7 en la capa nativa y dice que el modo avión no se puede activar por código.

**Consecuencias:**
`focus_mode_settings.airplane_prompt` es un aviso, no un interruptor del radio del teléfono. Las apps por defecto son Instagram, TikTok, Facebook y WhatsApp, con unicidad `(user_id, app_identifier)`.

### ADR-005 — Oscuro por defecto y adaptativo por reloj

**Contexto:**
La persona elige FOCUS, adaptativo, claro u oscuro.

**Decisión:**
`display_mode` default `oscuro`. Adaptativo: claro de 06:00 a 18:00 y oscuro de 18:00 a 06:00.

**Razón:**
Es el criterio de la sección «Diseño UI» y el default anotado en `profiles.display_mode`.

**Consecuencias:**
FOCUS, además, fuerza oscuro mientras está activo (`force_dark`).
