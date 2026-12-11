import type { NextFunction, Request, Response } from 'express';
import multer from 'multer';
import { HttpError } from '../errors/http-error.js';

const MAX_IMAGE_BYTES = 5 * 1024 * 1024; // 5 MB
const ALLOWED_MIME_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_IMAGE_BYTES, files: 1 },
  fileFilter: (_req, file, callback) => {
    if (ALLOWED_MIME_TYPES.includes(file.mimetype)) {
      callback(null, true);
      return;
    }
    // Con código 400 (si no se le pone, Express lo trataría como un 500)
    callback(new HttpError(400, 'Solo se admiten imágenes JPG, PNG o WebP'));
  },
});

const singleImage = upload.single('image');

/**
 * Lee el archivo del campo "image" (multipart/form-data) y lo deja en req.file.
 * Los errores de tamaño o de campo inesperado se convierten en 400.
 */
export function uploadImageField(req: Request, res: Response, next: NextFunction): void {
  singleImage(req, res, (error: unknown) => {
    if (!error) {
      next();
      return;
    }
    if (error instanceof multer.MulterError) {
      if (error.code === 'LIMIT_FILE_SIZE') {
        next(new HttpError(400, 'La imagen no puede superar los 5 MB'));
        return;
      }
      next(new HttpError(400, 'Solo se admite un archivo en el campo "image"'));
      return;
    }
    next(error);
  });
}
