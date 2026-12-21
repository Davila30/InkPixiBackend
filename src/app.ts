import express from 'express';
import cors from 'cors';
import { HttpError } from './errors/http-error.js';
import { errorHandler } from './middlewares/error.js';
import artworkRoutes from './routes/artwork.routes.js';
import authRoutes from './routes/auth.routes.js';
import catalogRoutes from './routes/catalog.routes.js';
import categoryRoutes from './routes/category.routes.js';
import healthRoutes from './routes/health.routes.js';
import userRoutes from './routes/user.routes.js';

export const app = express();

app.use(cors());
app.use(express.json());

app.use('/api', authRoutes);
app.use('/api', healthRoutes);
app.use('/api', artworkRoutes);
app.use('/api', userRoutes);
// Catálogo público: categorías y listado/detalle de obras
app.use('/api', categoryRoutes);
app.use('/api', catalogRoutes);

// Cualquier ruta que no exista
app.use((_req, _res, next) => {
  next(new HttpError(404, 'Ruta no encontrada'));
});

// Siempre el último: convierte los errores en respuestas JSON
app.use(errorHandler);
export default app;