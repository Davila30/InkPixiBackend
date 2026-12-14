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
   | `zod`                      | Validación de esquemas de entrada               |
   | `bcrypt`                   | Cifrado de contraseñas                          |
   | `jsonwebtoken`             | Generación y verificación de tokens JWT         |
   | `typescript`, `tsx`        | Compilar y ejecutar el código TypeScript        |

   Para comprobar que se instalaron: `npm ls --depth=0`.

2. **Crear el archivo de variables de entorno**

   ```bash
   cp .env.example .env        # en Windows (PowerShell): copy .env.example .env
   ```

   Abre `.env` y rellena las variables obligatorias (nunca subas este archivo al repositorio):

   - `DATABASE_URL` y `DIRECT_URL`: URLs de conexión a PostgreSQL (en una base local ambas llevan la misma URL).
   - `JWT_SECRET`: clave secreta aleatoria para firmar los tokens JWT (si falta, el servidor no arrancará).
   - `PORT`: opcional (por defecto, `3000`).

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

## Endpoints de autenticación

Todos los endpoints de autenticación están bajo el prefijo `/api/auth` y devuelven un `accessToken` JWT (vigencia de 7 días) junto con los datos públicos del usuario (sin `passwordHash`).

| Método | Ruta | Acceso | Descripción |
| ------ | ---- | ------ | ----------- |
| `POST` | `/api/auth/register` | Público | Registra un nuevo usuario (`email`, `username`, `password`, `fullName` opcional) |
| `POST` | `/api/auth/login` | Público | Inicia sesión con `email` y `password` |
| `GET` | `/api/auth/me` | Privado (`Bearer <token>`) | Verifica el token JWT y devuelve el `userId` autenticado |

### Códigos de respuesta HTTP

- **`201 Created`**: Usuario registrado correctamente (`POST /api/auth/register`).
- **`200 OK`**: Inicio de sesión o verificación de token correctos (`POST /api/auth/login`, `GET /api/auth/me`).
- **`400 Bad Request`**: Datos de entrada inválidos (formato de email incorrecto, `username` fuera de 3-30 caracteres alfanuméricos o `password` menor de 8 caracteres).
- **`401 Unauthorized`**: Credenciales incorrectas en el login, o cabecera `Authorization: Bearer <token>` ausente, inválida o caducada.
- **`409 Conflict`**: El `email` o `username` ya está registrado en la base de datos.

### Ejemplo de petición de registro

```json
{
  "email": "artista@inkpixi.com",
  "username": "artista_ink",
  "password": "Password123!",
  "fullName": "Artista InkPixi"
}
```
Todos los usuarios generados por el seed comparten la misma contraseña: **`InkPixi2026!`**

| Usuario (`username`) | Email | Nombre completo | Ubicación |
| :--- | :--- | :--- | :--- |
| `ana_trazos` | `ana_trazos@inkpixi.test` | Ana García Ruiz | Madrid |
| `marcos_tinta` | `marcos_tinta@inkpixi.test` | Marcos Fernández Gil | Barcelona |
| `lucia_boceto` | `lucia_boceto@inkpixi.test` | Lucía Moreno Vidal | Valencia |
| `pablo_carbon` | `pablo_carbon@inkpixi.test` | Pablo Sánchez Ortega | Sevilla |
| `carmen_lineas` | `carmen_lineas@inkpixi.test` | Carmen Díaz Navarro | Zaragoza |
| `javi_grafito` | `javi_grafito@inkpixi.test` | Javier Romero Castillo | Málaga |
| `elena_sepia` | `elena_sepia@inkpixi.test` | Elena Torres Molina | Bilbao |
| `hugo_croquis` | `hugo_croquis@inkpixi.test` | Hugo Vega Lara | Granada |
| `sofia_pluma` | `sofia_pluma@inkpixi.test` | Sofía Herrero Campos | Valladolid |
| `marta_estudio` | `marta_estudio@inkpixi.test` | Marta Iglesias León | Alicante |

## Contrato REST y pruebas

Todas las rutas de la API, los datos que reciben y devuelven, y los códigos de error están en el **contrato REST**:

**[docs/api-contract.md](docs/api-contract.md)**

Es la referencia del equipo: si una ruta cambia, se cambia primero en el contrato. Android y Angular se guían por él.

Para probar el catálogo hay una colección de **Postman** en `postman/collections/InkPixi-catalogo.postman_collection.json`:

1. Arranca el servidor (`npm run dev`) con el seed cargado (`npx prisma db seed`).
2. En Postman, **Import** y elige el archivo de la colección.
3. Pulsa **Run** sobre la colección. Todas las pruebas deben salir en verde.

También se puede lanzar desde la terminal:

```bash
npx newman run postman/collections/InkPixi-catalogo.postman_collection.json
```

## Scripts disponibles

| Comando         | Qué hace                                           |
| --------------- | -------------------------------------------------- |
| `npm run dev`   | Arranca el servidor con recarga automática         |
| `npm run build` | Compila TypeScript a la carpeta `dist/`            |
| `npm start`     | Ejecuta la versión compilada (`dist/index.js`)     |
| `npx prisma db seed` | Carga los datos de prueba en la base de datos |

> **Advertencia:** Al ejecutarse, el script **elimina todos los datos existentes** de las tablas antes de insertar los nuevos registros. Por seguridad, su ejecución está bloqueada si `NODE_ENV=production`. Consulta `prisma/seed.ts` y `prisma/seed-data.ts` para revisar los usuarios de ejemplo generados en entorno de desarrollo.

## Arquitectura

El backend está organizado **por capas**. Cada capa tiene un trabajo y solo habla con la siguiente, así el código es más fácil de leer y de cambiar.

### Carpetas

```
src/
├── index.ts          Arranca el servidor en el puerto del .env
├── app.ts            Crea la app de Express y registra las rutas y el manejo de errores
├── config/           Configuración: variables de entorno, Prisma y Cloudinary
├── routes/           Rutas: qué URL va a qué controlador
├── middlewares/      Pasos intermedios: token, dueño de la obra, validación, subida de archivos, errores
├── controllers/      Leen la petición y devuelven la respuesta
├── services/         Lógica y consultas a la base de datos con Prisma
├── schemas/          Esquemas de zod para validar los datos que llegan
├── errors/           La clase HttpError (error con código HTTP)
└── utils/            Funciones de ayuda (parseOrThrow)
prisma/               Esquema de la base de datos, migraciones y seed
docs/                 Contrato REST
postman/              Colecciones de Postman
```

### Qué hace cada capa

| Capa | Hace | No hace |
|---|---|---|
| **Ruta** | Une un método y una URL con sus middlewares y su controlador | Nada de lógica |
| **Middleware** | Comprueba algo antes del controlador (token, datos válidos...) y si falla corta con un error | Consultas que no sean suyas |
| **Controlador** | Coge los datos de la petición, llama al servicio y envía la respuesta con su código | Consultas a la base de datos |
| **Servicio** | Hace el trabajo de verdad: consultas con Prisma, reglas, convertir datos | Saber nada de `req` ni de `res` |
| **Prisma** | Traduce las consultas a SQL para PostgreSQL | — |

### Ejemplo: el camino de una petición

Cuando alguien pide `GET /api/artworks?page=2&search=retrato`:

1. **`app.ts`** manda todo lo que empieza por `/api` a las rutas.
2. **`routes/catalog.routes.ts`** encuentra la ruta:

   ```ts
   router.get('/artworks', validateQuery(artworkQuerySchema), listArtworks);
   ```

3. **`middlewares/validate-query.ts`** comprueba los parámetros con el esquema de **`schemas/catalog.schema.ts`**. Si `page` fuera `0`, respondería `400` aquí mismo. Si todo va bien, deja los datos limpios en `res.locals.query` (por ejemplo `page` ya es el número `2`).
4. **`controllers/catalog.controller.ts`** llama al servicio y responde:

   ```ts
   const result = await getArtworks(query);
   res.status(200).json(result);
   ```

5. **`services/catalog.service.ts`** prepara el filtro y pide a **Prisma** la página y el total a la vez:

   ```ts
   const [records, total] = await prisma.$transaction([
     prisma.image.findMany({ where, orderBy, skip, take: query.limit, include: artworkInclude }),
     prisma.image.count({ where }),
   ]);
   ```

6. Si en cualquier paso se lanza un **`HttpError`** (por ejemplo `404 Obra no encontrada`), Express lo manda a **`middlewares/error.ts`**, que lo convierte en una respuesta JSON con el formato del contrato. Las rutas que no existen responden `404` desde `app.ts`.

### Variables de entorno

Se leen en **`config/env.ts`**. Si falta una obligatoria, el servidor no arranca y dice cuál falta.

| Variable | Obligatoria | Para qué |
|---|---|---|
| `DATABASE_URL` | Sí | Conexión de la API a PostgreSQL |
| `DIRECT_URL` | Para migraciones | Conexión directa que usa Prisma al migrar |
| `JWT_SECRET` | Sí | Firmar los tokens (32 caracteres o más en producción) |
| `PORT` | No | Puerto del servidor (3000 por defecto) |
| `CLOUDINARY_*` | No | Subir y borrar imágenes (sin ellas, subir responde 502) |

### Base de datos: migraciones y seed

| Comando | Qué hace |
|---|---|
| `npx prisma generate` | Crea el cliente de Prisma a partir de `prisma/schema.prisma` |
| `npx prisma migrate deploy` | Crea o actualiza las tablas con las migraciones de `prisma/migrations` |
| `npx prisma migrate dev --name nombre` | Crea una migración nueva después de cambiar el esquema |
| `npx prisma db seed` | Borra los datos y carga los de prueba (10 usuarios y 30 obras) |
| `npx prisma studio` | Abre una web para ver y editar las tablas |

## Problemas frecuentes

- **`FATAL: JWT_SECRET no está definido`**: añade la variable `JWT_SECRET` en tu archivo `.env` local.
- **`/api/health` devuelve `503` / `database: "disconnected"`**: revisa `DATABASE_URL` en el `.env`
  y que la base de datos esté encendida.
- **`Port 3000 is already in use`**: cambia `PORT` en el `.env` o cierra lo que use ese puerto.
- **`Cannot find module '.prisma/client'`**: ejecuta `npx prisma generate`.