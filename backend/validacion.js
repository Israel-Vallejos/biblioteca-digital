import { z } from 'zod';

export const libroSchema = z.object({
  titulo: z.string().trim().min(1, 'Escribe el título.').max(200, 'El título admite hasta 200 caracteres.'),
  autor: z.string().trim().min(1, 'Escribe el autor.').max(150, 'El autor admite hasta 150 caracteres.'),
  anio: z.number().int('El año debe ser un número entero.').min(1, 'El año debe ser mayor que cero.')
    .max(new Date().getFullYear(), 'El año no puede ser posterior al actual.'),
});

export const prestamoSchema = z.object({
  libro_id: z.number().int().positive().max(4294967295),
  lector: z.string().trim().min(1, 'Escribe el nombre del lector.').max(150, 'El nombre admite hasta 150 caracteres.'),
});

export class ErrorHttp extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

export function validar(schema, datos) {
  const resultado = schema.safeParse(datos);
  if (!resultado.success) {
    throw new ErrorHttp(400, resultado.error.issues.map(({ message }) => message).join(' '));
  }
  return resultado.data;
}

export function validarId(parametro) {
  const id = Number(parametro);
  if (!/^\d+$/.test(parametro) || !Number.isInteger(id) || id < 1 || id > 4294967295) {
    throw new ErrorHttp(400, 'El ID debe ser un entero positivo válido.');
  }
  return id;
}
