./# UI Registry

Pantallas del prototipo de la hoja [Focus](https://app.notion.com/p/407a53ea993480fda746cb242bd4b6e1). Collages: `Context/Design/FocusDesignDark.png` y `Context/Design/FocusDesignClear.png`.

Ningún componente está implementado. La columna Status es **Prototipo**. Las rutas son nombres previstos, no archivos que ya existan. La hoja no elige la librería de navegación.

---

## 1. Componentes de registro

| Componente | Ruta prevista | Propósito | Status |
| ---------- | ------------- | --------- | ------ |
| LoginScreen | `src/screens/LoginScreen.tsx` | Correo, contraseña e ingreso | Prototipo |
| RegisterScreen | `src/screens/RegisterScreen.tsx` | Alta de cuenta y perfil inicial | Prototipo |
| RegisterSuccessScreen | `src/screens/RegisterSuccessScreen.tsx` | Confirmación y vuelta al login | Prototipo |
| HomeScreen | `src/screens/HomeScreen.tsx` | Vista principal fuera del horario de sueño | Prototipo |
| ProfileScreen | `src/screens/ProfileScreen.tsx` | Perfil, avatar y modo de pantalla | Prototipo |
| TasksScreen | `src/screens/TasksScreen.tsx` | Tareas diarias, mensuales y anuales | Prototipo |
| TaskFormScreen | `src/screens/TaskFormScreen.tsx` | Alta individual o por plantilla | Prototipo |
| TimerScreen | `src/screens/TimerScreen.tsx` | Pomodoro y meditación | Prototipo |
| SleepScreen | `src/screens/SleepScreen.tsx` | Descanso dentro del horario de sueño | Prototipo |

---

## 2. Definición de componentes

### LoginScreen

**Ruta:**

```text
src/screens/LoginScreen.tsx
```

**Propósito:**

Ingreso con correo y contraseña. Isotipo FOCUS y la frase «Organiza tu día, a tu ritmo».

**Variantes:**

```text
modo oscuro
modo claro
```

**Contenido:**

| Elemento | Obligatorio | Notas |
| -------- | ----------- | ----- |
| Correo | Sí | |
| Contraseña | Sí | oculta |
| Ingresar | Sí | `signInWithPassword` |
| ¿Olvidaste tu contraseña? | Sí en el prototipo | el flujo no está escrito en la hoja |
| Crea tu cuenta | Sí | abre RegisterScreen |

---

### RegisterScreen

**Ruta:**

```text
src/screens/RegisterScreen.tsx
```

**Propósito:**

Crear la cuenta y el perfil inicial.

**Campos:**

| Campo | Tipo | Obligatorio | Notas |
| ----- | ---- | ----------- | ----- |
| Nombre completo | string | Sí | |
| Nickname | string | Sí | |
| Fecha de nacimiento | date | Sí | edad ≥ 9 |
| Género | selector | Sí | Masculino, Femenino, No prefiero decirlo |
| Duermo a las | time | Sí | `sleep_start` |
| Despierto a las | time | Sí | `sleep_end` |
| Animal favorito | selector | Sí | Gato, Perro, Oso, Zorro, Águila |
| Color favorito | paleta | Sí | no es texto libre |

Acción: Registrarme. Si vale, sigue RegisterSuccessScreen.

---

### RegisterSuccessScreen

**Ruta:**

```text
src/screens/RegisterSuccessScreen.tsx
```

**Propósito:**

Confirmar el alta y devolver al login. No abre la sesión sola.

**Contenido:**

```text
Título: Registro exitoso
Cuerpo: correo de confirmación enviado a la dirección ingresada
Acción: Ir a iniciar sesión
```

---

### HomeScreen

**Ruta:**

```text
src/screens/HomeScreen.tsx
```

**Propósito:**

Centro de la app cuando la hora está fuera de `sleep_start`–`sleep_end`.

**Contenido:**

```text
Saludo por hora + nickname  (edge function mensaje-bienvenida)
Línea de tareas de hoy
Grilla 2×2:
  Ver tareas
  Insertar tareas
  Perfil
  Temporizador
Tip del día (concentración o sueño)
```

El saludo también depende del cumpleaños y del número de ingreso.

---

### ProfileScreen

**Ruta:**

```text
src/screens/ProfileScreen.tsx
```

**Propósito:**

Ver y editar el perfil. El saludo de esta pantalla usa el nickname («Hola, Vale» en el ejemplo).

**Editable según la hoja:**

| Campo | Notas |
| ----- | ----- |
| Nombre | |
| Avatar | color de fondo + sticker de animal |
| Género | mismo selector que el registro |
| Fecha de nacimiento | sigue valiendo la edad ≥ 9 |

El prototipo también muestra aquí el modo de pantalla.

**Modo de pantalla:**

```text
FOCUS
Adaptativo    (claro 06:00–18:00, oscuro 18:00–06:00)
Claro
Oscuro        (predeterminado)
```

Acción: Guardar cambios.

---

### TasksScreen

**Ruta:**

```text
src/screens/TasksScreen.tsx
```

**Propósito:**

Consultar tareas. El título usa el nombre completo.

**Variantes:**

```text
Diario    lista del día, estado y anillo de avance
Mensual   calendario, completadas / vencidas / pendientes
Anual     barras por mes, total y mejor mes
```

**Estados de fila:**

| Valor guardado | Cómo se muestra |
| -------------- | --------------- |
| pendiente | Pendiente |
| en_progreso | En progreso |
| completada | Completada |
| (no se guarda) | Vencida, si `due_date` ya pasó y no está completada |

---

### TaskFormScreen

**Ruta:**

```text
src/screens/TaskFormScreen.tsx
```

**Propósito:**

Crear tareas. El título usa el nickname.

**Variantes:**

```text
Individual
  título, descripción, fecha
  acción: Guardar tarea

Por plantilla
  lista de plantillas (las de sistema tienen owner_id nulo)
  el prototipo muestra «Semana de exámenes» (4 tareas) y «Rutina deportiva» (3)
  vista previa por día de la semana
  fecha de inicio
  acción: Agregar N tareas
```

---

### TimerScreen

**Ruta:**

```text
src/screens/TimerScreen.tsx
```

**Propósito:**

Temporizador. El título usa el nombre completo. Al abrir, pide la URL firmada del sonido.

**Variantes:**

```text
Pomodoro
  ejemplo del prototipo: 25 min + 5 min, 4 ciclos
  sonidos de concentración: música clásica, ruido blanco
  Reiniciar, Pausar

Meditación
  cuenta regresiva
  guía: Inhala, exhala
  sonidos relajantes: lluvia, mar, aves
  Reiniciar, Pausar
```

**Tipo de sesión guardada:** `meditacion` o `pomodoro`, con `sound_id`, `duration` en segundos, `started_at` y `ended_at`.

---

### SleepScreen

**Ruta:**

```text
src/screens/SleepScreen.tsx
```

**Propósito:**

Única pantalla de contenido cuando la hora actual está dentro del horario de sueño.

**Contenido:**

```text
Mensaje de que es hora de descansar
Ventana sleep_start–sleep_end (ejemplo del prototipo: 22:30–06:30)
Aviso de que las tareas esperan a la mañana
Cuenta regresiva hasta sleep_end
Pie: dormir bien mejora la concentración
```

No muestra la grilla de la vista principal.

---

## 4. Components Layout

| Componente | Propósito |
| ---------- | --------- |
| Screen | Columna a ancho de teléfono, fondo del tema activo |
| HomeGrid | Cuatro accesos en 2×2 más la tarjeta de tip |
| SegmentedControl | Pestañas de tareas, de alta y de temporizador |
| ThemeFrame | Aplica claro, oscuro, adaptativo o FOCUS |

---

## 5. Components de navegación

| Componente | Propósito |
| ---------- | --------- |
| AuthStack | Login, registro y confirmación, sin sesión |
| AppStack | Home, tareas, alta, perfil y temporizador, fuera de sueño |
| SleepGate | Si la hora cae en el horario de sueño, muestra SleepScreen y no el AppStack |

La librería concreta de navegación no está en la hoja. Estos tres bloques son la regla, no un paquete.

---

## 6. Components de formulario

| Componente | Propósito |
| ---------- | --------- |
| TextField | Nombre, nickname, título, descripción, correo |
| SecretField | Contraseña |
| DateField | Fecha de nacimiento y fecha de la tarea |
| TimeField | Inicio y fin del sueño |
| SelectField | Género y animal favorito |
| ColorPalette | Color favorito y fondo del avatar |
| AnimalStickerPicker | Gato, Perro, Oso, Zorro, Águila |

---

## 7. Components de operación masiva

| Componente | Propósito |
| ---------- | --------- |
| TemplatePicker | Elige una plantilla y muestra cuántas tareas incluye |
| TemplatePreview | Lista los ítems por `day_offset`, agrupados por día |
| ApplyTemplateButton | «Agregar N tareas» a partir de la fecha de inicio |

No hay selección múltiple de filas ni acciones en lote sobre tareas ya creadas.

---

## 8. Componentes para mostrar en visualización

| Componente | Propósito |
| ---------- | --------- |
| Greeting | Saludo de `mensaje-bienvenida` |
| TipCard | Tip del día; si `suggests_meditation`, invita a meditar |
| TaskRow | Título, hora o fecha y estado |
| ProgressRing | Avance del día (el diario de ejemplo muestra horas y porcentaje) |
| MonthCalendar | Mes, con marcas de estado |
| YearBars | Porcentaje por mes |
| TimerFace | Cifra grande, fase (enfocar / inhalar / exhalar) y controles |
| SoundPicker | Catálogo según la categoría del modo |
| SleepCountdown | Tiempo que falta para `sleep_end` |
| Avatar | Color de fondo + sticker |
| DisplayModePicker | FOCUS, adaptativo, claro, oscuro |

---

## 9. Reglas de reúso

Debe:

* Reusar los campos de la sección 6 en registro, perfil y alta de tareas
* Reusar `SegmentedControl` en tareas, alta y temporizador
* Reusar `TimerFace` y `SoundPicker` en Pomodoro y meditación
* Mantener un solo `SleepGate` para no duplicar la regla del horario

No debe:

* Duplicar un segundo formulario de registro dentro del perfil
* Copiar la lista de tareas dentro de HomeScreen: el home solo resume y enlaza
* Sumar otra librería de componentes sin anotarla en `library-docs.md`
* Implementar las mejoras futuras (audio propio, chatbot, video) como componentes de este registro
