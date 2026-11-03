# Code Standards

Estándares para el código de Focus (React Native + Expo y Supabase), cuando empiece a escribirse. La hoja [Focus](https://app.notion.com/p/407a53ea993480fda746cb242bd4b6e1) no trae una guía de estilo aparte: estas reglas evitan contradecir su arquitectura. El árbol de `architecture.md` todavía no existe.

---

## 1. Principios generales

El código debe priorizar:

1. Readability
2. Maintainability
3. Simplicity
4. Consistency
5. Testability

La regla de horario de sueño, el saludo y el modo FOCUS tienen un solo lugar cada uno. No se reimplementan en cada pantalla.

---

## 2. Convenciones de nomenclatura

### Variables

```text
Usar: descriptiveCamelCase
Evitar: x, temp, foo
```

Ejemplos del dominio: `sleepStart`, `sleepEnd`, `displayMode`, `loginCount`.

### Funciones

```text
Usar: isWithinSleepWindow()
Evitar: check()
```

Otras formas que ya tienen nombre en el producto: `signInWithPassword`, `mensaje-bienvenida` (nombre de la edge function, con guion, como en el diagrama).

### Componentes

```text
Usar: LoginScreen, TaskRow, SleepCountdown
Evitar: Component1, Screen2
```

Los nombres de pantalla son los de `ui-registry.md`.

### Constantes

```text
Usar: MIN_AGE_YEARS = 9
Usar: DEFAULT_DISPLAY_MODE = "oscuro"
Usar: DEFAULT_BLOCKED_APPS para Instagram, TikTok, Facebook y WhatsApp
```

### Enums

Los valores que ya fija el modelo no se traducen ni se renombran en la base:

```text
gender:        Masculino | Femenino | No prefiero decirlo
animal:        Gato | Perro | Oso | Zorro | Águila
display_mode:  focus | adaptativo | claro | oscuro
task status:   pendiente | en_progreso | completada
timer type:    meditacion | pomodoro
sound:         relajante | concentracion
tip:           concentracion | sueno
```

---

## 3. Nomenclatura de archivos

Pantallas y componentes en PascalCase. Módulos de lógica en camelCase. Tablas y columnas de Postgres en snake_case, como el diagrama.

Ejemplos:

```text
LoginScreen.tsx
SleepGate.tsx
isWithinSleepWindow.ts
profile.ts
mensaje-bienvenida/index.ts
```

---

## 4. Estructura de código

```text
screens/        componen la pantalla y delegan
components/     presentación
features/       regla de sueño, tareas, temporizador, perfil, modo FOCUS
lib/supabase/   cliente Auth, PostgREST, Functions, Storage
native/         Screen Time y UsageStats
```

Evitar:

* Llamar a Supabase desde un componente que solo dibuja
* Incrementar `login_count` en el cliente; lo hace `mensaje-bienvenida`
* Duplicar la pregunta «¿está entre `sleep_start` y `sleep_end`?»
* Tratar un intervalo que cruza la medianoche (22:30–06:30) como si el fin fuera el mismo día
* Guardar el estado «vencida» en `tasks.status`
* Activar el modo avión desde JavaScript
* Importar la service role key en el código del cliente

---

## 5. Funciones

* `isWithinSleepWindow` recibe la hora actual, `sleep_start` y `sleep_end`, y es la única implementación de FR-008.
* La bienvenida se pide con `invoke('mensaje-bienvenida')` y se muestra tal como vuelve (nickname, hora, cumpleaños, número de ingreso).
* El audio se resuelve con `createSignedUrl` al abrir el temporizador, no al arrancar la app.
* La edad se calcula contra `birth_date` y rechaza menos de 9 años antes de crear el perfil.

---

## 6. Componentes

* Una pantalla de `ui-registry.md` no vuelve a declarar los campos de otra. Registro y perfil comparten los campos de formulario.
* HomeScreen no reimplementa la lista de TasksScreen.
* Pomodoro y meditación comparten la cara del temporizador y cambian la categoría de sonido (`concentracion` o `relajante`).
* SleepScreen no ofrece los accesos de la vista principal.
* El texto de interfaz nombra con nickname o con nombre completo según `ui-rules.md`.

---

## 7. Manejo de errores

Los errores deben:

* Capturarse en el límite de la llamada (auth, PostgREST, function, storage, permiso nativo)
* Mostrar un mensaje entendible para la persona
* No incluir el JWT, la service role ni la URL firmada completa en un mensaje visible
* Dejar rastro en el log de desarrollo sin imprimir secretos

Casos que la UI ya debe poder decir: credenciales incorrectas, correo sin confirmar, edad menor de 9 años, fallo al guardar, permiso de Screen Time o UsageStats denegado.

---

## 8. Estándares de APIs

No hay una API REST propia. El cliente usa Supabase.

```text
signInWithPassword()
GET /profiles                         Authorization: JWT
invoke('mensaje-bienvenida')
GET /tasks?due_date=hoy               RLS
createSignedUrl(sonido)
```

Toda lectura o escritura de tablas de usuario lleva la sesión. No se arma un `user_id` a mano para saltarse el filtro: RLS usa `auth.uid()`.

---

## 9. Estándares de la Base de Datos

Tablas:

```text
snake_case, plural o el nombre ya fijado en el diagrama:
profiles, tasks, task_templates, template_items,
timer_sessions, sounds, tips, focus_mode_settings, blocked_apps
auth.users la gestiona Supabase Auth
```

Columnas:

```text
snake_case: full_name, sleep_start, due_date, login_count, file_uri
```

Las queries deben:

* Filtrar tareas del día por `due_date` y dejar que RLS recorte `user_id`
* Usar el índice `(user_id, due_date)` para diario, mensual y anual, sin un segundo esquema de fechas
* Tratar `task_templates.owner_id` nulo como plantilla del sistema
* Respetar el único `(user_id, app_identifier)` de `blocked_apps`
* No escribir `tips` desde la app (catálogo de solo lectura)
* No escribir `auth.users` desde la app, salvo por los métodos de Supabase Auth

---

## 10. Comentarios

Los comentarios explican por qué, no qué hace la línea.

Evitar:

```text
// Suma uno
loginCount++
```

Preferir:

```text
// El modo avión no se puede encender desde la app; solo se le pide a la persona.
airplanePrompt
```

---

## 11. Testing

Las pruebas deben cubrir:

* Horario de sueño que termina al día siguiente
* Edad de 9 años en el límite, y un día por debajo
* Que el saludo no incremente `login_count` en el cliente
* Estados `pendiente`, `en_progreso` y `completada`, y la derivación de «vencida»
* El corte del modo adaptativo a las 06:00 y a las 18:00
* Un error de auth y un rechazo de RLS sin filtrar datos de otra fila

---

## 12. Estándares de Git

Formato:

```text
<type>: <description>
```

Ejemplos:

```text
feat: add sleep window gate
fix: reject registration under 9 years
refactor: share timer face between pomodoro and meditation
docs: update architecture
test: cover overnight sleep interval
```

---

## 13. Prácticas prohibidas

* Agregar dependencias que `library-docs.md` no autoriza
* Reescribir una pantalla que ya cumple el prototipo sin un cambio de la hoja
* Introducir un backend distinto de Supabase
* Duplicar componentes que ya están en `ui-registry.md`
* Hardcodear secretos, JWTs o la service role
* Ignorar errores de auth, de RLS o del permiso nativo
* Desactivar reglas de lint sin decir por qué
* Implementar Spotify, Apple Music, archivos de audio arbitrarios, el chatbot de tips o el video de meditación dentro del alcance actual
