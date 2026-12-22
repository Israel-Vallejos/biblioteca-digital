import { enTransaccion, pool } from '../config/database.js';
import { ErrorHttp, prestamoSchema, validar, validarId } from '../validacion.js';
import { buscarLibro } from './libros.js';

export async function listarActivos(req, res) {
  const [filas] = await pool.execute(
    `SELECT p.id, p.libro_id, l.titulo, p.lector, p.fecha_prestamo
     FROM prestamos AS p JOIN libros AS l ON l.id = p.libro_id
     WHERE p.fecha_devolucion IS NULL
     ORDER BY p.fecha_prestamo DESC, p.id DESC`,
  );
  res.json(filas);
}

export async function prestar(req, res) {
  const datos = validar(prestamoSchema, req.body);
  const prestamo = await enTransaccion(async (conexion) => {
    const libro = await buscarLibro(datos.libro_id, conexion, true);
    if (!libro.disponible) throw new ErrorHttp(409, 'El libro ya está prestado.');

    const [resultado] = await conexion.execute(
      'INSERT INTO prestamos (libro_id, lector) VALUES (?, ?)',
      [libro.id, datos.lector],
    );
    await conexion.execute('UPDATE libros SET disponible = FALSE WHERE id = ?', [libro.id]);

    const [[fila]] = await conexion.execute(
      'SELECT id, libro_id, lector, fecha_prestamo, fecha_devolucion FROM prestamos WHERE id = ?',
      [resultado.insertId],
    );
    return fila;
  });
  res.status(201).json(prestamo);
}

export async function devolver(req, res) {
  const id = validarId(req.params.id);
  const prestamo = await enTransaccion(async (conexion) => {
    // Mantiene el orden de bloqueo de las operaciones: primero el libro y luego el préstamo.
    const [[existente]] = await conexion.execute('SELECT libro_id FROM prestamos WHERE id = ?', [id]);
    if (!existente) throw new ErrorHttp(404, 'Préstamo no encontrado.');

    await conexion.execute('SELECT id FROM libros WHERE id = ? FOR UPDATE', [existente.libro_id]);
    const [resultado] = await conexion.execute(
      'UPDATE prestamos SET fecha_devolucion = CURRENT_TIMESTAMP WHERE id = ? AND fecha_devolucion IS NULL',
      [id],
    );
    if (resultado.affectedRows === 0) throw new ErrorHttp(409, 'Ese préstamo ya fue devuelto.');

    await conexion.execute('UPDATE libros SET disponible = TRUE WHERE id = ?', [existente.libro_id]);
    const [[fila]] = await conexion.execute(
      'SELECT id, libro_id, lector, fecha_prestamo, fecha_devolucion FROM prestamos WHERE id = ?',
      [id],
    );
    return fila;
  });
  res.json(prestamo);
}
