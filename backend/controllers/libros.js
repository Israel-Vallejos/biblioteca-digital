import { enTransaccion, pool } from '../config/database.js';
import { ErrorHttp, libroSchema, validar, validarId } from '../validacion.js';

const columnas = 'id, titulo, autor, anio, disponible';

function serializarLibro(libro) {
  return { ...libro, disponible: Boolean(libro.disponible) };
}

export async function buscarLibro(id, conexion = pool, bloquear = false) {
  const [filas] = await conexion.execute(
    `SELECT ${columnas} FROM libros WHERE id = ? AND eliminado_en IS NULL${bloquear ? ' FOR UPDATE' : ''}`,
    [id],
  );
  if (filas.length === 0) throw new ErrorHttp(404, 'Libro no encontrado.');
  return serializarLibro(filas[0]);
}

export async function listar(req, res) {
  const [filas] = await pool.execute(
    `SELECT ${columnas} FROM libros WHERE eliminado_en IS NULL ORDER BY titulo, id`,
  );
  res.json(filas.map(serializarLibro));
}

export async function consultar(req, res) {
  res.json(await buscarLibro(validarId(req.params.id)));
}

export async function crear(req, res) {
  const datos = validar(libroSchema, req.body);
  const [resultado] = await pool.execute(
    'INSERT INTO libros (titulo, autor, anio) VALUES (?, ?, ?)',
    [datos.titulo, datos.autor, datos.anio],
  );
  res.location(`/api/libros/${resultado.insertId}`)
    .status(201).json({ id: resultado.insertId, ...datos, disponible: true });
}

export async function actualizar(req, res) {
  const id = validarId(req.params.id);
  const datos = validar(libroSchema, req.body);
  const libro = await enTransaccion(async (conexion) => {
    const existente = await buscarLibro(id, conexion, true);
    await conexion.execute(
      'UPDATE libros SET titulo = ?, autor = ?, anio = ? WHERE id = ?',
      [datos.titulo, datos.autor, datos.anio, id],
    );
    return { ...existente, ...datos };
  });
  res.json(libro);
}

export async function eliminar(req, res) {
  const id = validarId(req.params.id);
  await enTransaccion(async (conexion) => {
    const libro = await buscarLibro(id, conexion, true);
    if (!libro.disponible) throw new ErrorHttp(409, 'Devuelve el libro antes de eliminarlo.');
    await conexion.execute('UPDATE libros SET eliminado_en = CURRENT_TIMESTAMP WHERE id = ?', [id]);
  });
  res.status(204).end();
}
