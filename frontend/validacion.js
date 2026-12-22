import { z } from '/vendor/zod/index.js';

export const libroSchema = z.object({
  titulo: z.string().trim().min(1, 'Escribe el título.').max(200, 'El título admite hasta 200 caracteres.'),
  autor: z.string().trim().min(1, 'Escribe el autor.').max(150, 'El autor admite hasta 150 caracteres.'),
  anio: z.number().int('El año debe ser un número entero.').min(1, 'El año debe ser mayor que cero.')
    .max(new Date().getFullYear(), 'El año no puede ser posterior al actual.'),
});

export const prestamoSchema = z.object({
  lector: z.string().trim().min(1, 'Escribe el nombre del lector.').max(150, 'El nombre admite hasta 150 caracteres.'),
});
