import type { UploadApiResponse } from 'cloudinary';
import { cloudinary, isCloudinaryConfigured } from '../config/cloudinary.js';
import { HttpError } from '../errors/http-error.js';

/** Carpeta de Cloudinary donde se guardan las imágenes de InkPixi */
const CLOUDINARY_FOLDER = 'inkpixi';

/** Los publicId del seed empiezan por "seed/" y no existen en Cloudinary */
const SEED_PREFIX = 'seed/';

/** Datos de la imagen subida; coinciden con las columnas de la tabla Image */
export interface UploadedImage {
  url: string;
  publicId: string;
  format: string;
  width: number;
  height: number;
  bytes: number;
}

function assertConfigured(): void {
  if (!isCloudinaryConfigured) {
    throw new HttpError(502, 'El servicio de imágenes no está configurado');
  }
}

/** Traduce un error del SDK de Cloudinary a un error HTTP */
function toHttpError(error: unknown, action: string): HttpError {
  const httpCode = (error as { http_code?: number } | null)?.http_code;
  if (httpCode === 400) {
    return new HttpError(400, 'El archivo no es una imagen válida');
  }
  console.error(`Cloudinary: error al ${action}:`, error);
  return new HttpError(502, 'No se ha podido contactar con el servicio de imágenes');
}

/** Sube una imagen (en memoria) a Cloudinary y devuelve los datos que guarda la tabla Image */
export async function uploadImage(buffer: Buffer): Promise<UploadedImage> {
  assertConfigured();

  try {
    const result = await new Promise<UploadApiResponse>((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream(
        { folder: CLOUDINARY_FOLDER, resource_type: 'image' },
        (error, uploaded) => {
          if (error || !uploaded) {
            reject(error ?? new Error('Cloudinary no devolvió resultado'));
            return;
          }
          resolve(uploaded);
        }
      );
      stream.end(buffer);
    });

    return {
      url: result.secure_url,
      publicId: result.public_id,
      format: result.format,
      width: result.width,
      height: result.height,
      bytes: result.bytes,
    };
  } catch (error) {
    throw toHttpError(error, 'subir la imagen');
  }
}

/**
 * Borra una imagen de Cloudinary. Ignora los publicId del seed y tolera "not found".
 * Lanza HttpError 502 si Cloudinary falla (quien llama decide si eso debe parar la operación).
 */
export async function deleteImage(publicId: string): Promise<void> {
  if (publicId.startsWith(SEED_PREFIX)) {
    return;
  }
  assertConfigured();

  try {
    // result: 'ok' o 'not found'; ambos significan que la imagen ya no está
    await cloudinary.uploader.destroy(publicId, { resource_type: 'image', invalidate: true });
  } catch (error) {
    throw toHttpError(error, 'borrar la imagen');
  }
}
