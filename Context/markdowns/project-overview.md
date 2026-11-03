# Project Overview

Fuente: hoja [Focus](https://app.notion.com/p/407a53ea993480fda746cb242bd4b6e1) en Proyectos TEC Energy Solutions S.A.C.

---

## 1. Identidad del proyecto

**Nombre del proyecto:** Focus

**Descripción:** Aplicación móvil (React Native + Expo) para organizar el día al ritmo de la persona: tareas, temporizador de concentración o meditación, y una vista distinta cuando está dentro de su horario de sueño. Frase del prototipo: «Organiza tu día, a tu ritmo».

---

## 2. Problemática

### Problema

La persona necesita ordenar sus tareas del día y sostener un bloque de concentración, sin usar la app como si fuera un día normal cuando ya está en su horario de sueño.

### Solución propuesta

Cuenta con Supabase Auth. Perfil con horario de sueño. Fuera de ese horario, la app saluda, muestra tareas, permite crearlas, ofrece tips y un temporizador. Dentro de ese horario, muestra un mensaje de descanso y una cuenta regresiva hasta `sleep_end`. Un modo de pantalla FOCUS apaga notificaciones, fuerza el tema oscuro y bloquea apps; el modo avión solo se puede pedir, no activar por código.

---

## 3. Objetivos

### Objetivo principal

Entregar la app móvil Focus con autenticación, perfil, tareas (diarias, mensuales y anuales), tips, temporizador (Pomodoro y meditación) y modos de pantalla, respetando el horario de sueño del usuario.

---

## 4. Usuarios objetivos

Hay un solo rol de producto: la persona dueña de la cuenta. No hay roles de administrador en el modelo. Las plantillas con `owner_id` nulo son plantillas del sistema.

| Usuario | Descripción | Necesidades |
| ------- | ----------- | ----------- |
| Persona con cuenta | Se registra e ingresa con correo y contraseña. Edad mínima 9 años (`birth_date`). | Organizar tareas, concentrarse o meditar, editar su perfil y que la app respete su horario de sueño. |

Trato en la interfaz, según el bloque:

| Bloque | Cómo se nombra |
| ------ | -------------- |
| Bienvenida, insertar tareas, tips, perfil | Nickname |
| Ver tareas, temporizador | Nombre completo |

---

## 5. Características principales

### Feature 1 — Autenticación

Registro, ingreso y actualización de contraseña. Tras registrarse, la app muestra confirmación y devuelve a la pantalla de ingreso. El prototipo además confirma por correo antes de iniciar sesión.

### Feature 2 — Registro y perfil

Formulario de alta y perfil editable. El perfil guarda horario de sueño, animal y color favoritos, avatar (fondo + sticker) y modo de pantalla.

### Feature 3 — Vista principal condicionada al sueño

Fuera del horario de sueño: bienvenida y accesos a tareas, alta de tareas, tips, perfil y temporizador. Dentro del horario: cuenta regresiva hasta que termine el sueño y un mensaje de que está en ese horario.

### Feature 4 — Tareas

Consulta diaria, mensual y anual. Alta individual o por plantilla.

### Feature 5 — Tips

Concentración (puede invitar a meditar y ofrecer más información) y sueño (consejos para dormir mejor).

### Feature 6 — Temporizador

Meditación con sonidos relajantes (lluvia, mar, aves). Pomodoro con sonidos de concentración (música clásica, ruido blanco).

### Feature 7 — Modos de pantalla

FOCUS, adaptativo, claro y oscuro. Oscuro por defecto.

---

## 6. Requerimientos funcionales

* **FR-001:** Registrar una cuenta, mostrar un mensaje de confirmación y devolver a la pantalla de autenticación para ingresar con la cuenta nueva. El prototipo de la vista 3 envía un correo de confirmación y el botón es «Ir a iniciar sesión».
* **FR-002:** Ingresar con correo y contraseña (`signInWithPassword`). El prototipo de login incluye «¿Olvidaste tu contraseña?».
* **FR-003:** Actualizar la contraseña. La hoja lo pide; no hay una pantalla numerada solo para ese flujo.
* **FR-004:** En el registro, pedir nombre completo (`string`), nickname (`string`), fecha de nacimiento (`date`), género (`string`, selector), horario de sueño (`time` de inicio y de fin), animal favorito (`string`) y color favorito (`string`, paleta).
* **FR-005:** Rechazar el registro si la edad es menor de 9 años.
* **FR-006:** Género: Masculino, Femenino, No prefiero decirlo.
* **FR-007:** Animal favorito: Gato, Perro, Oso, Zorro, Águila.
* **FR-008:** Si la hora actual está fuera de `sleep_start`–`sleep_end`, mostrar la vista principal. Si está dentro, mostrar la opción de horario de sueño.
* **FR-009:** Fuera de sueño, saludar con un mensaje personalizado según nickname, hora, cumpleaños y número de ingreso. Lo arma la edge function `mensaje-bienvenida`, que lee el perfil e incrementa `login_count`.
* **FR-010:** En la vista principal, ofrecer ver tareas, insertar tareas, tips, perfil y temporizador, nombrando a la persona según la tabla de la sección 4.
* **FR-011:** Ver tareas en registro diario, mensual y anual. Estados guardados: `pendiente`, `en_progreso`, `completada`. «Vencida» en el calendario mensual es una lectura de la fecha, no un valor del enum.
* **FR-012:** Insertar una tarea suelta (título, descripción, fecha) o varias a partir de una plantilla (vista previa, día de inicio y alta de N tareas). `owner_id` nulo en `task_templates` significa plantilla del sistema.
* **FR-013:** Mostrar tips de concentración y de sueño. Concentración puede sugerir la función de meditación y preguntar si quiere más información. Sueño ofrece consejos para dormir mejor. El contenido de `tips` es de solo lectura.
* **FR-014:** Ver y editar el perfil: nombre, avatar (color de fondo y sticker de animal), género y fecha de nacimiento. El prototipo también muestra el selector de modo de pantalla.
* **FR-015:** Temporizador en dos modos. Meditación: sonidos relajantes. Pomodoro: sonidos de concentración. El prototipo de Pomodoro usa intervalos de 25 min + 5 min y 4 ciclos. Al abrir el temporizador, el audio sale de Storage con URL firmada.
* **FR-016:** Dentro del horario de sueño, mostrar la cuenta regresiva hasta `sleep_end` y un mensaje de que la persona está en su horario de sueño. El prototipo avisa que las tareas esperan a la mañana.
* **FR-017:** Cambiar el modo de pantalla entre FOCUS, adaptativo, claro y oscuro. Valor por defecto: oscuro.
* **FR-018:** Modo adaptativo: claro de 06:00 a 18:00; oscuro de 18:00 a 06:00 del día siguiente.
* **FR-019:** Modo FOCUS: silenciar notificaciones y llamadas, forzar modo oscuro y bloquear apps de forma temporal. Por defecto: Instagram, TikTok, Facebook y WhatsApp (en la hoja, WSP). La persona puede sumar otras apps instaladas en el dispositivo.
* **FR-020:** El modo avión no se activa por código. La capa nativa pide a la persona que lo active a mano.

---

## 7. Requerimientos no funcionales

La hoja no fija cifras de rendimiento, escala ni disponibilidad.

* **NFR-001 — Seguridad de datos:** Las tablas de usuario usan RLS con `user_id = auth.uid()` (en `profiles`, el id es el de `auth.users`).
* **NFR-002 — Sesión:** Supabase Auth entrega access token y refresh token (JWT). La API PostgREST valida el JWT antes de leer.
* **NFR-003 — Audio:** Los sonidos no se exponen con URL pública permanente. Se pide una URL firmada al abrir el temporizador.
* **NFR-004 — Plataforma:** El modo FOCUS depende de la capa nativa: Screen Time en iOS y UsageStats en Android.
* **NFR-005 — Mantenibilidad:** Un solo backend de datos (Supabase). No hay un servidor de aplicación aparte.

---

## 8. Restricciones

* Cliente: React Native + Expo. Datos, auth, API, funciones y archivos: Supabase. Publicación: EAS.
* El modo avión del criterio de UI no es automatizable. El diagrama de arquitectura lo deja como pedido manual.
* Edad mínima: 9 años.
* Modo de pantalla por defecto: oscuro.
* Apps bloqueadas por defecto: Instagram, TikTok, Facebook, WhatsApp. Unicidad por `user_id` + `app_identifier`.
* Timeline de la hoja: 2026-10-22 a 2026-11-06. Etapa actual: Planning.
* Despliegue previsto: código en GitHub → EAS Build (`.aab` / `.ipa`) → EAS Submit → App Store y Google Play → EAS Update (OTA).

---

## 9. Glosario

| Término | Definición |
| ------- | ---------- |
| Horario de sueño | Intervalo `sleep_start`–`sleep_end` del perfil. Si la hora actual cae dentro, la app muestra la pantalla de descanso. El ejemplo del prototipo cruza la medianoche (22:30–06:30). |
| Modo FOCUS | Modo de pantalla que silencia notificaciones y llamadas, fuerza oscuro y bloquea apps. El modo avión se solicita, no se enciende solo. |
| Modo adaptativo | Claro de 06:00 a 18:00 y oscuro de 18:00 a 06:00. |
| Plantilla de sistema | Fila de `task_templates` con `owner_id` nulo. |
| Pomodoro | Sesión de temporizador de concentración. En el prototipo: 25 min de enfoque y 5 min de pausa, 4 ciclos. |
| Meditación | Sesión de temporizador con guía de inhalar y exhalar y sonidos relajantes. |
| Tip | Texto de solo lectura en `tips`, categoría `concentracion` o `sueno`. |
| RLS | Row Level Security de Postgres. En las tablas de usuario, la fila visible es la del `auth.uid()` de la sesión. |

---

## 10. Prototipo de pantallas

Collage en `Context/Design/FocusDesignDark.png` y `Context/Design/FocusDesignClear.png`. La hoja enlaza los mismos diseños (modo oscuro y modo claro).

| # | Pantalla | Contenido visible en el prototipo |
| - | -------- | --------------------------------- |
| 1 | Login | Correo, contraseña, Ingresar, ¿Olvidaste tu contraseña?, Crear tu cuenta |
| 2 | Registro | Nombre completo, nickname, fecha de nacimiento, género, sueño inicio/fin, animal favorito, color favorito, Registrarme |
| 3 | Confirmación de registro | «Registro exitoso», correo de confirmación, Ir a iniciar sesión |
| 4 | Vista principal | Saludo por hora y nickname, Ver tareas, Insertar tareas, Perfil, Temporizador, tip del día |
| 5 | Perfil | Avatar, stickers de animal, colores, nombre, género, fecha de nacimiento, modo de pantalla, Guardar cambios |
| 6 | Ver tareas · Diario | Pestañas Diario / Mensual / Anual, lista con estado y anillo de avance |
| 7 | Ver tareas · Mensual | Calendario y conteo de completadas, vencidas y pendientes |
| 8 | Ver tareas · Anual | Barras por mes, total y mejor mes |
| 9 | Insertar tarea · Individual | Título, descripción, fecha, Guardar tarea |
| 10 | Insertar tarea · Por plantilla | Lista de plantillas, vista previa por día, fecha de inicio, Agregar N tareas |
| 11 | Temporizador · Pomodoro | 25 min + 5 min, ciclos, sonidos de concentración, Reiniciar y Pausar |
| 12 | Temporizador · Meditación | Cuenta regresiva, inhalar/exhalar, sonidos relajantes, Reiniciar y Pausar |
| 13 | Horario de sueño | Mensaje de descanso, ventana de sueño, aviso de que las tareas esperan y cuenta regresiva |
