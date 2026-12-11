# Contrato REST de InkPixi

Fuente de verdad de la API. Base: `http://localhost:3000/api` (puerto según `PORT`).
Las rutas protegidas necesitan la cabecera `Authorization: Bearer <token>` (el token se obtiene en `/auth/login` o `/auth/register`).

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

## Endpoints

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

## Otros códigos

| Código | Cuándo |
|---|---|
| 404 | Ruta inexistente (`{"status":404,"message":"Ruta no encontrada"}`) |
| 500 | Error interno inesperado |
