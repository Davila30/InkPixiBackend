import { env } from './config/env.js';
import express from 'express';
import cors from 'cors';
import authRoutes from './routes/auth.routes.js';
import healthRoutes from './routes/health.routes.js';
import { errorHandler } from './middlewares/error.js';

const app = express();
const PORT = env.port;

app.use(cors());
app.use(express.json());
app.use('/api', authRoutes);
app.use('/api', healthRoutes);
app.use(errorHandler);

app.listen(PORT, () => {
  console.log(`Servidor InkPixi escuchando en http://localhost:${PORT}`);
});