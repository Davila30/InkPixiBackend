# InkPixi Backend

API REST de InkPixi, hecha con **Express 5**, **TypeScript** y **Prisma** sobre **PostgreSQL**.
El cliente Angular está en [InkPixiWeb](https://github.com/Davila30/InkPixiWeb).

## Requisitos

- [Node.js](https://nodejs.org) **22.22.3 o superior** (incluye `npm`)
- [Git](https://git-scm.com)
- Una base de datos **PostgreSQL** vacía. Dos opciones:
  - Local: instalar PostgreSQL y crear una base llamada `inkpixi`.
  - En la nube: crear un proyecto gratuito en [Supabase](https://supabase.com).

Comprueba que tienes Node, npm y Git con estos comandos (cada uno debe mostrar una versión):

```bash
node -v
npm -v
git --version
```

## Puesta en marcha

1. **Clonar el repositorio e instalar dependencias**

   ```bash
   git clone https://github.com/Davila30/InkPixiBackend.git
   cd InkPixiBackend
   npm install
   ```

   `npm install` lee el `package.json` e instala **todas** las dependencias del proyecto en la
   carpeta `node_modules/`, así que no hace falta instalar Express ni nada más por separado.
   Las principales son:

   | Paquete                    | Para qué sirve                                  |
   | -------------------------- | ----------------------------------------------- |
   | `express`                  | Servidor web y rutas de la API                  |
   | `cors`                     | Permite las peticiones desde el cliente Angular |
   | `dotenv`                   | Carga las variables del archivo `.env`          |
   | `@prisma/client`, `prisma` | ORM y migraciones de la base de datos           |
   | `bcrypt`                   | Cifrado de contraseñas                          |
   | `typescript`, `tsx`        | Compilar y ejecutar el código TypeScript        |

   Para comprobar que se instalaron: `npm ls --depth=0`.

2. **Crear el archivo de variables de entorno**

   ```bash
   cp .env.example .env        # en Windows (PowerShell): copy .env.example .env
   ```

   Abre `.env` y rellena `DATABASE_URL` y `DIRECT_URL` con los datos de tu base de datos
   (en una base local ambas llevan la misma URL). `PORT` es opcional (por defecto, `3000`).

3. **Generar el cliente de Prisma y crear las tablas**

   ```bash
   npx prisma generate
   npx prisma migrate deploy
   ```

4. **Arrancar el servidor**

   ```bash
   npm run dev
   ```

   Verás `Servidor InkPixi escuchando en http://localhost:3000`.

5. **Comprobar que funciona**

   Abre <http://localhost:3000/api/health>. Si responde `{"status":"ok","database":"connected",...}`,
   el servidor y la base de datos están conectados.

## Scripts disponibles

| Comando         | Qué hace                                           |
| --------------- | -------------------------------------------------- |
| `npm run dev`   | Arranca el servidor con recarga automática         |
| `npm run build` | Compila TypeScript a la carpeta `dist/`            |
| `npm start`     | Ejecuta la versión compilada (`dist/index.js`)     |
| `npx prisma db seed` | Carga los datos de prueba en la base de datos |
> **Advertencia:** Al ejecutarse, el script **elimina todos los datos existentes** de las tablas antes de insertar los nuevos registros. Por seguridad, su ejecución está bloqueada si `NODE_ENV=production`.

## Problemas frecuentes

- **`/api/health` devuelve `503` / `database: "disconnected"`**: revisa `DATABASE_URL` en el `.env`
  y que la base de datos esté encendida.
- **`Port 3000 is already in use`**: cambia `PORT` en el `.env` o cierra lo que use ese puerto.
- **`Cannot find module '.prisma/client'`**: ejecuta `npx prisma generate`.
