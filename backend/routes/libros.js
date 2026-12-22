import { Router } from 'express';
import { actualizar, consultar, crear, eliminar, listar } from '../controllers/libros.js';

export const libros = Router();
libros.get('/', listar);
libros.get('/:id', consultar);
libros.post('/', crear);
libros.put('/:id', actualizar);
libros.delete('/:id', eliminar);
