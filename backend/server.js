import { fileURLToPath } from 'node:url';
import express from 'express';
import { pool } from './config/database.js';
import { libros } from './routes/libros.js';
import { prestamos } from './routes/prestamos.js';
import { ErrorHttp } from './validacion.js';

const app = express();
const puerto = Number(process.env.PORT || 3001);
const frontend = fileURLToPath(new URL('../frontend/', import.meta.url));
const zod = fileURLToPath(new URL('./node_modules/zod/', import.meta.url));

app.use(express.json({ limit: '16kb' }));
app.use('/api/libros', libros);
app.use('/api/prestamos', prestamos);
app.use('/api', (req, res) => res.status(404).json({ error: 'Ruta no encontrada.' }));
app.use('/vendor/zod', express.static(zod));
app.use(express.static(frontend));

app.use((error, req, res, next) => {
  if (res.headersSent) return next(error);
  if (error instanceof ErrorHttp) return res.status(error.status).json({ error: error.message });
  if (error.type === 'entity.parse.failed') return res.status(400).json({ error: 'JSON inválido.' });
  if (error.type === 'entity.too.large') return res.status(413).json({ error: 'La solicitud es demasiado grande.' });
  if (error.code === 'ER_DUP_ENTRY' && req.path.startsWith('/api/prestamos')) {
    return res.status(409).json({ error: 'El libro ya está prestado.' });
  }
  console.error(error);
  res.status(500).json({ error: 'Ocurrió un error al procesar la solicitud.' });
});

try {
  await pool.query('SELECT 1 FROM libros LIMIT 1');
  app.listen(puerto, '127.0.0.1', () => {
    console.log(`Biblioteca Digital en http://127.0.0.1:${puerto}`);
  });
} catch (error) {
  console.error('No se pudo conectar con la base de datos. Revisa .env y ejecuta npm run db:init.', error.message);
  await pool.end();
  process.exitCode = 1;
}
