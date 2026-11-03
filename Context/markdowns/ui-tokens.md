# UI Tokens

Referencia visual: `Context/Design/FocusDesignDark.png` y `Context/Design/FocusDesignClear.png`, que son los collages enlazados en la hoja [Focus](https://app.notion.com/p/407a53ea993480fda746cb242bd4b6e1).

No existe todavía un archivo de tema en el código. Los hex de color salen de un muestreo de esos PNG (paso de 6 px). Sirven para implementar el primer tema. Si el archivo de diseño y el collage discrepan, manda el archivo de diseño.

Espaciado, radio, sombra, z-index y movimiento no están especificados en la hoja. Esas secciones quedan pendientes a propósito.

El modo oscuro es el tema por defecto (`profiles.display_mode = oscuro`).

---

## 1. Colores

### Acento (progreso, temporizador, pestaña activa)

```text
--color-accent-dark:  #4CD864
--color-accent-light: #2CB04C
```

Verde secundario, más claro, presente en anillos y estados suaves:

```text
--color-accent-soft-dark:  #88E0A0
--color-accent-soft-light: #58CC78
```

### Primario de acción

No hay un azul de marca para los botones. El botón primario invierte el tema:

```text
modo oscuro:  relleno claro, texto oscuro
modo claro:   relleno oscuro, texto claro
```

### Secundario

No hay un segundo color de marca aparte del verde de acento y de los colores de estado.

### Fondo

```text
--color-background-dark:  #000000
--color-background-light: #F8F8F8
```

El collage claro también usa un gris azulado muy suave (`#F0F0F8`) en el lienzo, detrás de los teléfonos.

### Superficie

Tarjetas y campos sobre el fondo:

```text
--color-surface-dark:  #181818
--color-surface-light: #FFFFFF
```

Hay escalones más claros en oscuro (`#101010`, `#202020`, `#282828`) para separar tarjeta, campo y borde. No se les asigna un rol distinto hasta tener el archivo de tema.

### Texto

```text
--color-text-primary-dark:    #E4E4E8
--color-text-secondary-dark:  #A0A0A0
--color-text-primary-light:   #181818
--color-text-secondary-light: #484850
```

`#A0A0A0` y `#8C8C90` son los grises de texto secundario más frecuentes en el collage oscuro.

### Semántica

Observados en el collage, no nombrados como tokens en la hoja:

```text
--color-success:        usar --color-accent-*
--color-warning:        #FCC828   (luna del horario de sueño y acentos cálidos)
--color-danger-dark:    #FC345C   (marca roja del calendario)
--color-danger-light:   #E83058
--color-avatar-pink:    #FC8CA8   (fallback visible del avatar de ejemplo)
--color-logo-orange:    #FC6010   (marca de la llama en el isotipo)
```

El color favorito y el fondo del avatar no son tokens globales: salen de `favorite_color` y `avatar_bg_color` del perfil. La paleta del registro incluye varios círculos (el prototipo muestra rosa, naranja, ámbar, verde, azul y violeta, entre otros).

### Animales del avatar

Gato, Perro, Oso, Zorro, Águila. Son stickers, no colores.

---

## 2. Tipografía

### Fuente

```text
--font-family-primary: la sans del sistema que use Expo
```

La hoja no nombra una familia. No se agrega una fuente de pago ni un paquete de fuentes hasta que el diseño lo pida.

### Tamaño de fuente

No medido en la hoja. Jerarquía visible en el prototipo, de mayor a menor:

```text
cifra del temporizador y de la cuenta regresiva de sueño
saludo («Buenas tardes, Vale», «Hola, Vale»)
título de pantalla
cuerpo y filas de tareas
ayuda y pie («Organiza tu día, a tu ritmo»)
```

### Peso de fuente

```text
--font-weight-regular:  400
--font-weight-medium:   500
--font-weight-semibold: 600
--font-weight-bold:     700
```

Los pesos son la escala habitual para esa jerarquía. La hoja no los fija.

---

## 3. Espaciado

```text
Pendiente. La hoja no define una escala.
No inventar tokens de spacing hasta medir el archivo de diseño.
```

---

## 4. Radio de borde

```text
Pendiente como número.
Sí está definido el carácter: botones primarios muy redondeados (cápsula)
y tarjetas de teléfono con esquina amplia.
```

---

## 5. Bordes

```text
Pendiente como número.
Los campos del modo claro se separan del fondo con un borde gris claro.
Los del modo oscuro se separan por una superficie un paso más clara que el fondo.
```

---

## 6. Sombras

```text
Pendiente. El collage oscuro casi no usa sombra;
el claro separa tarjetas sobre el fondo gris.
```

---

## 7. Z-Index

```text
Pendiente. El prototipo no apila modales ni toasts.
```

---

## 8. Movimiento

### Duración

```text
Pendiente.
```

### Facilidad

```text
Pendiente.
```

Lo que sí está definido sin ser un token de motion: la cuenta regresiva de sueño corre hasta `sleep_end`, y el temporizador de meditación alterna el texto «Inhala» / «Exhala».

---

## 9. Tokens de componentes

### Botón

```text
--button-height:  pendiente
--button-radius:  cápsula (valor pendiente)
--button-padding: pendiente
Ancho: el de la columna de la pantalla, salvo Reiniciar y Pausar, que comparten la fila.
```

### Input

```text
--input-height:  pendiente
--input-radius:  pendiente
--input-padding: pendiente
```

### Tarjeta

```text
--card-padding: pendiente
--card-radius:  pendiente
```

La vista principal usa tarjetas cuadradas en grilla 2×2. El tip del día va en una tarjeta ancha debajo.

### Pestaña segmentada

Grupos del prototipo:

```text
Diario | Mensual | Anual
Individual | Por plantilla
Pomodoro | Meditación
FOCUS | Adaptativo | Claro | Oscuro
```

La opción activa usa el verde de acento de la sección 1.

### Temporizador

```text
Pomodoro de ejemplo: 25 min de enfoque + 5 min de pausa, 4 ciclos
Meditación de ejemplo: cuenta regresiva con guía de respiración
Sonidos de concentración: música clásica, ruido blanco
Sonidos relajantes: lluvia, mar, aves
```

---

## 10. Theme

### Light Theme

Fondo `#F8F8F8`, superficies claras, texto `#181818`, acento `#2CB04C`, botón primario de relleno oscuro. Horario del modo adaptativo: 06:00–18:00.

### Dark Theme

Fondo `#000000`, superficies `#181818`, texto `#E4E4E8`, acento `#4CD864`, botón primario de relleno claro. Es el tema por defecto. Horario del modo adaptativo: 18:00–06:00. El modo FOCUS fuerza este tema mientras está activo.

### Focus Theme

Igual que el oscuro, más el comportamiento de `ui-rules.md` sección 2 (silencio, bloqueo de apps, pedido de modo avión). No es una paleta distinta.

### Adaptive Theme

No tiene paleta propia. Elige Light o Dark según el reloj, con el corte a las 06:00 y a las 18:00.
