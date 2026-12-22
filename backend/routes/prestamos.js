import { Router } from 'express';
import { devolver, listarActivos, prestar } from '../controllers/prestamos.js';

export const prestamos = Router();
prestamos.get('/', listarActivos);
prestamos.post('/', prestar);
prestamos.patch('/:id/devolucion', devolver);
