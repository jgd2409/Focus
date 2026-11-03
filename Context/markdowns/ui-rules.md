# UI Rules

Fuente: sección «Diseño UI» de la hoja [Focus](https://app.notion.com/p/407a53ea993480fda746cb242bd4b6e1) y los collages `Context/Design/FocusDesignDark.png` y `Context/Design/FocusDesignClear.png`.

La app es móvil. El modo oscuro es el de defecto.

---

## 1. Layout

**Ancho máximo del contenido:**

```text
El ancho de la pantalla del teléfono. No hay un lienzo de escritorio en el prototipo.
```

**Espaciado de página:**

```text
No hay una medida en píxeles en la hoja.
El contenido de cada pantalla va en una sola columna, con aire entre el borde del teléfono y las tarjetas.
```

**Sistema de grillas:**

```text
Vista principal: cuatro accesos en grilla 2×2
  (Ver tareas, Insertar tareas, Perfil, Temporizador)
  y, debajo, la tarjeta del tip del día.
El resto de las pantallas es una columna: formulario, lista, calendario o temporizador.
```

---

## 2. Modos de pantalla

La persona cambia el modo entre **FOCUS**, **adaptativo**, **claro** y **oscuro**. El valor inicial es oscuro.

| Modo | Comportamiento |
| ---- | -------------- |
| Oscuro | Tema oscuro. Es el predeterminado. |
| Claro | Tema claro. |
| Adaptativo | Claro de 06:00 a 18:00. Oscuro de 18:00 a 06:00 del día siguiente. |
| FOCUS | Oscuro forzado. Silencia notificaciones y llamadas. Bloquea apps de forma temporal. Pide activar el modo avión; no lo enciende por código. |

Apps bloqueadas por defecto: Instagram, TikTok, Facebook y WhatsApp. La persona puede agregar otras que tenga instaladas.

El selector vive en Perfil (vista 5), con «Guardar cambios».

---

## 3. Diseño responsivo

La superficie definida es el teléfono. Tablet y escritorio no aparecen en la hoja ni en el collage.

| Breakpoint | Ancho | Comportamiento |
| ---------- | ----- | -------------- |
| Teléfono | el del dispositivo | Las 13 pantallas del prototipo, una columna (la vista principal usa grilla 2×2) |
| Tablet | no definido | No diseñar una variante hasta que la hoja lo pida |
| Escritorio | no definido | No diseñar una variante hasta que la hoja lo pida |

---

## 4. Navegación

* Sin sesión: Login. Desde ahí se abre Registro. Tras el registro exitoso se vuelve a Login; no se entra solo a la app.
* Con sesión, fuera del horario de sueño: Vista principal como centro. Desde ahí: Ver tareas, Insertar tareas, Perfil y Temporizador.
* Con sesión, dentro del horario de sueño: solo la pantalla de horario de sueño (cuenta regresiva y mensaje de descanso).
* Ver tareas: pestañas Diario, Mensual y Anual.
* Insertar tarea: pestañas Individual y Por plantilla.
* Temporizador: pestañas Pomodoro y Meditación.
* Cómo se nombra a la persona: nickname en bienvenida, insertar tareas, tips y perfil; nombre completo en ver tareas y en el temporizador.

---

## 5. Botones

Botones primarios:

Ancho completo, esquinas muy redondeadas, una acción por pantalla: Ingresar, Registrarme, Ir a iniciar sesión, Guardar cambios, Guardar tarea, Agregar N tareas. En claro el relleno es oscuro y el texto claro. En oscuro el relleno es claro y el texto oscuro.

Botones secundarios:

En el temporizador, Reiniciar es el botón de contorno y Pausar es el botón relleno, en la misma fila.

Botones destructivos:

El prototipo no tiene borrar cuenta, borrar tarea ni otro acto destructivo. No se inventa un estilo rojo de destrucción hasta que exista ese flujo.

Enlaces de texto bajo el formulario de login: «¿Olvidaste tu contraseña?» y «Crea tu cuenta».

---

## 6. Formularios

* Marcar los campos que el registro exige: nombre completo, nickname, fecha de nacimiento, género, hora de inicio y hora de fin del sueño, animal favorito y color favorito.
* La fecha de nacimiento solo es válida si la edad es de 9 años o más.
* Género es un selector: Masculino, Femenino, No prefiero decirlo.
* Animal favorito es un selector: Gato, Perro, Oso, Zorro, Águila.
* El color favorito es una paleta, no un texto libre.
* El horario de sueño son dos horas (inicio y fin), no una sola.
* Mostrar el error junto al campo. No borrar lo que la persona ya escribió si la validación falla.
* Tras registrarse: mensaje de confirmación y regreso al login. El prototipo también avisa que llegó un correo de confirmación.

---

## 7. Listas y calendarios de tareas

No hay tablas de datos. Las vistas 6, 7 y 8 son lista, calendario y barras.

Esas vistas deben:

* Seguir legibles en el ancho del teléfono
* Nombrar el periodo (día, mes o año) y las pestañas Diario / Mensual / Anual
* Distinguir pendiente, en progreso y completada con texto o icono, no solo con color
* Tratar «vencida» como una lectura de la fecha (fecha ya pasada y tarea no completada), no como un estado guardado
* Tener estado vacío, de carga y de error

---

## 8. Modals

El prototipo no usa modales. Si más adelante hace falta uno:

* Título claro
* Cierre claro
* Confirmación antes de una acción que no se pueda deshacer
* Uso con el lector de pantalla y con los controles del sistema

---

## 9. Estados de carga

Usar un estado explícito mientras llegan el perfil, las tareas o la URL firmada del sonido. No dejar la pantalla en blanco.

```text
Cargando el perfil…
Cargando las tareas…
Preparando el sonido…
```

El saludo de la vista principal espera a `mensaje-bienvenida`. La cuenta regresiva de sueño espera a `sleep_end`.

---

## 10. Estado de error

* Decir qué pasó en lenguaje llano
* Decir qué puede hacer la persona (reintentar, volver al login, revisar el correo)
* No mostrar códigos de PostgREST, de JWT ni de la capa nativa

Ejemplos alineados al producto: correo o contraseña incorrectos, correo aún sin confirmar, edad menor de 9 años, fallo al guardar la tarea, permiso de Screen Time o UsageStats denegado.

---

## 11. Estados vacíos

1. Qué está vacío (ninguna tarea hoy, ninguna plantilla, ningún tip)
2. Por qué (todavía no se creó nada, o es horario de sueño y las tareas esperan)
3. Qué sigue (Insertar tarea, o esperar a que termine el horario de sueño)

En horario de sueño no se muestra la lista vacía de tareas: se muestra la vista 13.

---

## 12. Accesibilidad

* Etiquetas en los campos (correo, contraseña, nombre, horas de sueño, fecha)
* El estado de una tarea no depende solo del verde o del gris: el prototipo acompaña el color con texto (Completada, Pendiente, En progreso)
* Contraste del texto sobre el fondo claro y sobre el fondo oscuro
* El foco y el elemento seleccionado de una pestaña se notan por forma, no solo por color
* Los controles del temporizador (Pausar, Reiniciar, sonidos, volumen) tienen nombre

---

## 13. Reglas UX

### DO

* Saludar con nickname, hora, cumpleaños y número de ingreso fuera del horario de sueño
* Usar el nombre completo en ver tareas y en el temporizador
* Ofrecer meditación desde un tip de concentración, y preguntar si quiere más información
* En sueño, ofrecer consejos para dormir mejor
* Dejar el modo oscuro como valor inicial del perfil
* Tras el registro, confirmar y mandar de vuelta al login
* En Pomodoro, mostrar el intervalo (el prototipo usa 25 min + 5 min y 4 ciclos) y los sonidos de concentración
* En meditación, mostrar la guía de respiración (inhalar, exhalar) y los sonidos relajantes
* Al activar FOCUS, explicar que el modo avión hay que encenderlo a mano

### DON'T

* Abrir ver tareas, insertar, perfil o temporizador cuando la hora cae dentro de `sleep_start` y `sleep_end`
* Activar el modo avión por código
* Guardar «vencida» como `tasks.status`
* Usar el nombre completo en la bienvenida, en insertar tareas, en tips o en perfil
* Usar el nickname en el título de ver tareas o del temporizador
* Ofrecer Spotify, Apple Music, archivos locales, chatbot o video de meditación: están anotados como mejora futura, no están en el prototipo

---

## 14. Reglas de interacción

Hover:

No aplica al teléfono. No se diseña un estado hover para el collage actual.

Focus:

El campo activo se distingue del resto (borde o relleno). La pestaña seleccionada (Diario / Mensual / Anual, Individual / Por plantilla, Pomodoro / Meditación, y el modo de pantalla) queda marcada con el verde de acento y con el cambio de relleno.

Active:

El botón primario responde al pulso. Pausar detiene el temporizador; Reiniciar lo devuelve al inicio del intervalo.

Disabled:

Un botón primario sin los datos obligatorios no envía el formulario. Guardar tarea no se confirma sin título y fecha. Agregar N tareas no se confirma sin plantilla y fecha de inicio.
