# Contrato REST de InkPixi

Fuente de verdad de la API. Base: `http://localhost:3000/api` (puerto según `PORT`).
Las rutas protegidas necesitan la cabecera `Authorization: Bearer <token>` (el token se obtiene en `/auth/login` o `/auth/register`).

## Recursos y endpoints

La API trabaja con estos **recursos** (tablas de la base de datos):

| Recurso | Tabla | Qué guarda |
|---|---|---|
| Usuario | `User` | Datos de la cuenta y del perfil |
| Obra | `Image` | Cada dibujo publicado, con su imagen en Cloudinary |
| Categoría | `Category` | Tipos de obra (Boceto, Retrato...). Una obra tiene varias (tabla `ImageCategory`) |
| Portfolio | `Portfolio` | Título y descripción del portfolio de cada usuario |
| Favorito | `Favorite` | Obras que un usuario marca como favorita o guardada |

Todos los **endpoints** (las rutas empiezan por `/api`):

| Método | Ruta | Acceso | Para qué sirve | Estado |
|---|---|---|---|---|
| `POST` | `/auth/register` | Público | Crear una cuenta | Hecho |
| `POST` | `/auth/login` | Público | Iniciar sesión | Hecho |
| `GET` | `/auth/me` | Con token | Comprobar el token | Hecho |
| `GET` | `/health` | Público | Ver si el servidor y la base de datos funcionan | Hecho |
| `GET` | `/categories` | Público | Lista de categorías | Hecho |
| `GET` | `/artworks` | Público | Catálogo de obras con páginas, búsqueda, filtros y orden | Hecho |
| `GET` | `/artworks/:id` | Público | Una obra | Hecho |
| `POST` | `/artworks` | Con token | Publicar una obra | Hecho |
| `PUT` | `/artworks/:id` | Con token (autor) | Editar una obra | Hecho |
| `DELETE` | `/artworks/:id` | Con token (autor) | Borrar una obra | Hecho |
| `GET` | `/users/me` | Con token | Mi perfil con mis obras | Hecho |

## Formato de error

Todos los errores de los endpoints de obras y de usuario responden con JSON:

```json
{
  "status": 400,
  "message": "Resumen legible del error",
  "errors": [{ "field": "title", "message": "El título es obligatorio" }]
}
```

`errors` solo aparece cuando hay detalle por campo. (Los endpoints de `/auth` devuelven `{ message, errors }` sin `status`.)

## Objeto Artwork (obra)

| Campo | Tipo | Notas |
|---|---|---|
| `id` | number | |
| `title` | string | |
| `description` | string \| null | |
| `imageUrl` | string | URL https de Cloudinary |
| `publicId` | string | identificador en Cloudinary |
| `width`, `height` | number \| null | píxeles |
| `price` | number \| null | `null` = no está a la venta |
| `authorId` | number | |
| `author` | string | nombre completo del autor |
| `categories` | string[] | nombres de categoría |
| `likes` | number | nº de favoritos |
| `uploadedAt` | string (ISO 8601) | |

### Ejemplo de obra en JSON

```json
{
  "id": 42,
  "title": "Estudio de iluminación lateral",
  "description": "Práctica de claroscuro en rostro.",
  "imageUrl": "https://res.cloudinary.com/.../obra.jpg",
  "publicId": "inkpixi/obra",
  "width": 900,
  "height": 1200,
  "price": 45,
  "authorId": 7,
  "author": "Marta Iglesias León",
  "categories": ["Boceto", "Retrato"],
  "likes": 3,
  "uploadedAt": "2026-12-01T10:00:00.000Z"
}
```

**Categorías de una obra:** una obra puede tener varias categorías (relación N:M con la tabla `ImageCategory`). Por eso `categories` es siempre una **lista de nombres** (`string[]`), tanto al **leer** obras (`GET`) como al **enviarlas** (`POST` y `PUT`). Los nombres tienen que ser de la lista de `GET /categories`.

## Objeto Category (categoría)

| Campo | Tipo | Notas |
|---|---|---|
| `id` | number | |
| `name` | string | nombre que se usa en `categories` y en el filtro `?category=` |

```json
[
  { "id": 6, "name": "Arquitectura" },
  { "id": 7, "name": "Boceto" },
  { "id": 1, "name": "Concept Art" }
]
```

Las categorías del seed son: Arquitectura, Boceto, Concept Art, Diseño de Personajes, Entornos y Escenarios, Ilustración Digital y Retrato.

## Respuesta paginada

Las listas largas (`GET /artworks`) no devuelven todo de golpe, sino **una página**. La respuesta lleva las obras y los datos para saber dónde estamos:

| Campo | Tipo | Qué es |
|---|---|---|
| `data` | Artwork[] | Las obras de esta página |
| `page` | number | Página actual (la primera es la 1) |
| `limit` | number | Obras por página |
| `total` | number | Obras que cumplen los filtros, contando todas las páginas |
| `totalPages` | number | Número de páginas (como mínimo 1) |

```json
{
  "data": [ /* objetos Artwork */ ],
  "page": 2,
  "limit": 10,
  "total": 30,
  "totalPages": 3
}
```

## Ejemplo de error de validación

Si un parámetro o un campo está mal, la respuesta es `400` y `errors` dice qué campo falla:

```json
{
  "status": 400,
  "message": "page empieza en 1",
  "errors": [
    { "field": "page", "message": "page empieza en 1" },
    { "field": "sortBy", "message": "sortBy solo puede ser date o price" }
  ]
}
```

## Endpoints

### GET /categories — lista de categorías

Público. Devuelve todas las categorías ordenadas por nombre. Los clientes las usan para el filtro, así no tienen listas fijas.

| Código | Cuándo |
|---|---|
| 200 | OK (lista de objetos Category) |

### GET /artworks — catálogo de obras

Público. Devuelve una página de obras. Todos los parámetros van en la URL y son opcionales:

| Parámetro | Tipo | Por defecto | Qué hace |
|---|---|---|---|
| `page` | número ≥ 1 | `1` | Página que se pide (la primera es la 1) |
| `limit` | número de 1 a 50 | `10` | Obras por página |
| `search` | texto (máx. 100) | — | Busca en el título y en la descripción, sin distinguir mayúsculas |
| `category` | texto | — | Solo obras que tengan esa categoría (sin distinguir mayúsculas) |
| `authorId` | número ≥ 1 | — | Solo obras de ese usuario |
| `sortBy` | `date` o `price` | `date` | Ordenar por fecha de subida o por precio |
| `order` | `asc` o `desc` | `desc` | `asc` = de menor a mayor, `desc` = de mayor a menor |

Ejemplo: `GET /api/artworks?page=2&limit=12&search=retrato&category=Boceto&sortBy=price&order=asc`

Al ordenar por precio, las obras sin precio (`null`) van siempre al final.

| Código | Cuándo |
|---|---|
| 200 | OK (respuesta paginada de objetos Artwork). Si la página no tiene obras, `data` viene vacío |
| 400 | Algún parámetro no es válido (`errors` dice cuál) |

### GET /artworks/:id — una obra

Público.

| Código | Cuándo |
|---|---|
| 200 | OK (objeto Artwork) |
| 400 | `:id` no es un número entero |
| 404 | La obra no existe (`"Obra no encontrada"`) |

### POST /artworks — crear obra (INK-127)

Protegido. `Content-Type: multipart/form-data`.

| Campo | Obligatorio | Descripción |
|---|---|---|
| `image` | sí | Archivo JPG, PNG o WebP, máx. 5 MB |
| `title` | sí | 1–120 caracteres |
| `categories` | sí | 1–5 nombres de categorías existentes. Campo repetido o lista separada por comas |
| `description` | no | Máx. 2000 caracteres |
| `price` | no | Número ≥ 0 con hasta 2 decimales (`12.5` o `12,50`) |

El autor es siempre el usuario del token.

| Código | Cuándo |
|---|---|
| 201 | Obra creada (devuelve el objeto Artwork) |
| 400 | Falta la imagen o un campo, tipo/tamaño de archivo no válido, precio inválido, categoría inexistente |
| 401 | Token ausente, inválido o caducado |
| 502 | Cloudinary no responde o no está configurado |

### PUT /artworks/:id — editar obra (INK-128)

Protegido y solo para el autor. `multipart/form-data`. Todos los campos son opcionales y **solo se modifica lo que se envía**:

- `title`, `description`, `price`: si se envían sustituyen al valor actual. `price` o `description` vacíos los dejan en `null`.
- `categories`: sustituye al conjunto actual (mínimo 1).
- `image`: nueva imagen; se sube la nueva, se actualiza `imageUrl`/`publicId` y se borra la antigua de Cloudinary.

Hay que enviar al menos un cambio.

| Código | Cuándo |
|---|---|
| 200 | Obra actualizada (devuelve el objeto Artwork) |
| 400 | `:id` no es un entero, no hay ningún cambio, datos inválidos, archivo inválido |
| 401 | Token ausente, inválido o caducado |
| 403 | La obra es de otro usuario |
| 404 | La obra no existe |
| 502 | Cloudinary no responde o no está configurado |

### DELETE /artworks/:id — borrar obra (INK-128)

Protegido y solo para el autor. Borra la obra y su imagen de Cloudinary (las imágenes de seed, `seed/…`, no se tocan). Si falla el borrado de la imagen la obra se borra igualmente y el fallo queda en el log del servidor.

| Código | Cuándo |
|---|---|
| 204 | Borrada (sin cuerpo) |
| 400 | `:id` no es un entero |
| 401 | Token ausente, inválido o caducado |
| 403 | La obra es de otro usuario |
| 404 | La obra no existe |

### GET /users/me — mi perfil (INK-129)

Protegido. Devuelve el usuario autenticado, su portfolio y sus obras (más recientes primero). Nunca incluye la contraseña.

```json
{
  "id": 1,
  "email": "ana@inkpixi.com",
  "username": "ana",
  "fullName": "Ana",
  "avatarUrl": null,
  "location": null,
  "createdAt": "2026-12-01T10:00:00.000Z",
  "portfolio": { "title": "Mi portfolio", "description": "..." },
  "artworks": [ /* objetos Artwork */ ]
}
```

`portfolio` es `null` si el usuario no lo ha creado.

| Código | Cuándo |
|---|---|
| 200 | OK |
| 401 | Token ausente, inválido o caducado |
| 404 | El usuario del token ya no existe |

## Resumen de códigos HTTP

| Código | Significado | Ejemplo en InkPixi |
|---|---|---|
| 200 | Todo bien | Listado, detalle, login, editar |
| 201 | Creado | Registro, publicar obra |
| 204 | Hecho, sin contenido | Borrar obra |
| 400 | Datos o parámetros no válidos | `?page=0`, falta el título |
| 401 | Falta el token o no es válido | Publicar sin iniciar sesión |
| 403 | No tienes permiso | Editar la obra de otro |
| 404 | No existe | Obra o ruta que no existe |
| 409 | Ya existe | Email o usuario repetido al registrarse |
| 500 | Fallo inesperado del servidor | — |
| 502 | Falla un servicio externo | Cloudinary no responde |

## Otros códigos

| Código | Cuándo |
|---|---|
| 404 | Ruta inexistente (`{"status":404,"message":"Ruta no encontrada"}`) |
| 500 | Error interno inesperado |

## Historial de cambios

| Versión | Qué cambia |
|---|---|
| 0.1 | Borrador del contrato en el repositorio de la web (ya no se usa) |
| 1.0 | Contrato en el backend: obras (crear, editar, borrar), perfil y formato de error |
| 1.1 | Se añaden los recursos, la lista de endpoints, el catálogo (`GET /artworks`, `GET /artworks/:id`), las categorías (`GET /categories`), la respuesta paginada y el resumen de códigos HTTP |
