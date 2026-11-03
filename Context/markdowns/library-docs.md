# Library Documentation

Bibliotecas y servicios autorizados para Focus, tomados de la sección «Stack tecnológico» de la hoja [Focus](https://app.notion.com/p/407a53ea993480fda746cb242bd4b6e1).

Hay que consultar este documento antes de agregar una dependencia. La hoja no fija versiones de paquetes. No se instala una versión inventada: se toma la que indique la documentación enlazada en el momento de crear el proyecto.

---

## 1. Runtime

**Runtime:** el de Expo / React Native en el dispositivo (Hermes, según el SDK de Expo que se elija) y Node.js solo para herramientas locales y EAS.

**Versión:** no fijada en la hoja Focus.

La hoja no pide un servidor Node de aplicación.

---

## 2. Administrador de paquetes

**Package manager:** no fijado en la hoja. El proyecto Expo puede usar el que traiga el template oficial.

**Versión:** no fijada.

---

## 3. Frontend

| Librería | Versión | Propósito | Documentación |
| -------- | ------- | --------- | ------------- |
| Expo | la del template vigente al iniciar el proyecto | Toolchain, binarios y OTA | https://docs.expo.dev/ |
| React Native | la que corresponda a ese SDK de Expo | UI móvil | https://reactnative.dev/docs/environment-setup |
| EAS | la CLI vigente de Expo | Build, Submit y Update | https://docs.expo.dev/eas/ |

No está elegida una librería de navegación. No se agrega otra librería de UI hasta que `ui-registry.md` lo registre.

---

## 4. Backend

| Librería | Versión | Propósito | Documentación |
| -------- | ------- | --------- | ------------- |
| Supabase API (PostgREST) | la del proyecto Supabase | CRUD con RLS | https://supabase.com/docs |
| Supabase Edge Functions | la del proyecto Supabase | `mensaje-bienvenida` | https://supabase.com/docs/guides/functions |
| Cliente `@supabase/supabase-js` | la que documente Supabase para Expo | Auth, datos, funciones y storage desde la app | https://supabase.com/docs |

El backend de datos es Supabase. No hay un servidor Node aparte.

Superficie que el diagrama ya nombra:

```text
signInWithPassword()
GET /profiles                          Authorization: JWT
invoke('mensaje-bienvenida')
GET /tasks?due_date=hoy                RLS
createSignedUrl(sonido)                Storage
```

---

## 5. Database

**Database:** Postgres de Supabase

**Versión:** la del proyecto Supabase; no fijada en la hoja

**Acceso:** cliente de Supabase y RLS. No hay un ORM nombrado en la hoja.

Modelo: `architecture.md`, sección 11.

---

## 6. Autenticación

**Proveedor:** Supabase Auth

**Librería:** `@supabase/supabase-js` (misma fila que el cliente)

**Versión:** no fijada en la hoja

Flujo:

```text
Usuario
 ↓
signInWithPassword()
 ↓
Supabase Auth valida y emite sesión (access JWT + refresh)
 ↓
App envía Authorization: JWT a PostgREST
 ↓
RLS filtra por auth.uid()
```

Variables públicas del cliente Expo, sin service role. La hoja no les pone nombre; al crear el proyecto se usan las del quickstart de Supabase para Expo, con prefijo `EXPO_PUBLIC_`:

```text
EXPO_PUBLIC_SUPABASE_URL
EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY
```

La service role key no va en la app ni en el repositorio.

---

## 7. UI

No hay una librería de componentes de terceros en la hoja. La UI sale de las pantallas de `ui-registry.md`, con los tokens de `ui-tokens.md` y las reglas de `ui-rules.md`.

| Librería | Versión | Propósito |
| -------- | ------- | --------- |
| React Native | la del SDK de Expo | Primitivos de pantalla, texto, entrada y listas |
| Expo | la del template | Iconos, fuentes y módulos nativos que hagan falta y estén en la documentación de Expo |

---

## 8. APIs

### Supabase Auth

```text
signInWithPassword()
registro de usuario con correo
actualización de contraseña
```

### PostgREST

```text
GET /profiles
GET /tasks?due_date=hoy
escrituras de tasks, profiles, timer_sessions,
focus_mode_settings y blocked_apps bajo RLS
```

### Edge Functions

```text
invoke('mensaje-bienvenida')
```

### Storage

```text
createSignedUrl(sonido)
```

### Capa nativa del modo FOCUS

```text
iOS: Screen Time
Android: UsageStats
Modo avión: solo un pedido a la persona
```

---

## 9. Límites de versiones

```text
No hay pins en la hoja Focus.
Al crear el proyecto, anotar aquí el SDK de Expo,
la versión de React Native que ese SDK exige
y la versión de @supabase/supabase-js instalada.
No se sube ninguna de esas versiones por adelantado.
```

---

## 10. Explícitamente fuera del stack actual

La hoja las deja como mejora futura. No se agregan clientes ni dependencias para esto en el alcance de Planning:

* Spotify
* Apple Music
* Reproducción de un archivo local `.mp3`, `.mp4` o `.wav` elegido por la persona
* Un chatbot para los tips
* Video de meditación
