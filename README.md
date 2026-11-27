# Focus

App para dejar de procrastinar, diseñada para estudiantes y jóvenes que necesitan organizar mejor sus tareas y estudios.

En el celular se usa con [Expo Go](https://expo.dev/go). La computadora ejecuta el proyecto y el teléfono carga la app desde ahí. No hace falta cable.

## Qué necesitas

- [Node.js](https://nodejs.org/) 20 o superior
- Un celular Android o iPhone con Expo Go instalado
- Una app en [Clerk](https://dashboard.clerk.com/)
- Una base Postgres en [Neon](https://neon.tech/)
- La computadora y el celular en la misma red Wi-Fi

Expo Go tiene que ser compatible con el SDK 58 de este proyecto. Instala o actualiza Expo Go desde Play Store o App Store.

## 1. Instalar

```bash
git clone https://github.com/jgd2409/Focus.git
cd Focus
npm install
```

## 2. Configurar el entorno

Crea un archivo `.env` en la raíz del proyecto. No lo subas al repositorio.

```bash
EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_test_...
CLERK_SECRET_KEY=sk_test_...
DATABASE_URL=postgresql://...
```

- `EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY` y `CLERK_SECRET_KEY` salen de la app de Clerk, en API keys.
- `DATABASE_URL` es la cadena de conexión de Neon.

La clave pública entra en la app. La clave secreta y la base de datos solo las usa el servidor de desarrollo que corre en la computadora.

Si cambias el `.env`, detén el servidor y vuelve a ejecutar `npm start`.

## 3. Preparar la base de datos

```bash
npm run db:migrate
npm run db:seed
```

El primer comando crea las tablas. El segundo carga sonidos, tips y plantillas de tareas.

## 4. Abrirla en el celular

1. Instala Expo Go en el teléfono.
2. En la computadora, dentro de la carpeta del proyecto:

```bash
npm start
```

3. Cuando aparezca el código QR:
   - En Android, abre Expo Go y escanea el QR.
   - En iPhone, abre la app Cámara, escanea el QR y pulsa el aviso para abrir Expo Go.

Deja esa terminal abierta. Si la cierras, la app del celular deja de cargar.

La primera vez puede tardar un poco. Cuando termines de desarrollar, cierra el servidor con `Ctrl+C`.

### Si el celular no se conecta

Comprueba que ambos estén en la misma Wi-Fi y que la red no aísle los dispositivos. Si sigue sin conectar, arranca con un túnel:

```bash
npx expo start --tunnel
```

Vuelve a escanear el QR que aparece.

## Modo enfoque en el teléfono

Cuentas, tareas, temporizador y sonidos funcionan en Expo Go. El bloqueo de otras apps usa un módulo nativo propio y en Expo Go no está disponible: la app sigue funcionando y avisa que esa capa del dispositivo no está activa.
