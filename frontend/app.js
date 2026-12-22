import { libroSchema, prestamoSchema } from './validacion.js';

const formularioLibro = document.querySelector('#formulario-libro');
const formularioPrestamo = document.querySelector('#formulario-prestamo');
const dialogo = document.querySelector('#dialogo-prestamo');
const mensaje = document.querySelector('#mensaje');
const errorPrestamo = document.querySelector('#error-prestamo');
const cancelarEdicion = document.querySelector('#cancelar-edicion');

let libroEnEdicion = null;
let libroParaPrestar = null;
let guardando = false;

async function api(ruta, metodo = 'GET', datos) {
  const respuesta = await fetch(`/api${ruta}`, {
    method: metodo,
    ...(datos && { headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(datos) }),
  });
  if (respuesta.status === 204) return;
  const contenido = await respuesta.json();
  if (!respuesta.ok) throw new Error(contenido.error || 'La solicitud no se pudo completar.');
  return contenido;
}

function avisar(texto, esError = false) {
  mensaje.textContent = texto;
  mensaje.classList.toggle('error', esError);
}

function elemento(etiqueta, texto = '', clase = '') {
  const nodo = document.createElement(etiqueta);
  nodo.textContent = texto;
  nodo.className = clase;
  return nodo;
}

function boton(texto, accion, clase = '') {
  const nodo = elemento('button', texto, clase);
  nodo.type = 'button';
  nodo.addEventListener('click', accion);
  return nodo;
}

function mostrarFilas(selector, filas, textoVacio) {
  const cuerpo = document.querySelector(selector);
  if (filas.length === 0) {
    const celda = elemento('td', textoVacio);
    celda.colSpan = 4;
    const fila = elemento('tr');
    fila.append(celda);
    cuerpo.replaceChildren(fila);
    return;
  }
  cuerpo.replaceChildren(...filas);
}

function filaLibro(libro, prestamo) {
  const fila = elemento('tr');
  const ficha = elemento('td');
  ficha.append(elemento('strong', libro.titulo), elemento('span', libro.autor, 'meta'));

  const estado = elemento('td');
  const clase = libro.disponible ? 'disponible' : 'prestado';
  estado.append(elemento('span', libro.disponible ? 'Disponible' : 'Prestado', `estado ${clase}`));

  const celdaAcciones = elemento('td');
  const acciones = elemento('div', '', 'acciones');
  const eliminar = boton('Eliminar', () => eliminarLibro(libro), 'peligro');
  eliminar.disabled = !libro.disponible;

  acciones.append(boton('Editar', () => editarLibro(libro.id)), eliminar);
  if (libro.disponible) acciones.append(boton('Prestar', () => abrirPrestamo(libro), 'secundario'));
  if (prestamo) acciones.append(boton('Devolver', () => devolver(prestamo), 'secundario'));
  celdaAcciones.append(acciones);

  fila.append(ficha, elemento('td', libro.anio), estado, celdaAcciones);
  return fila;
}

function filaPrestamo(prestamo) {
  const fila = elemento('tr');
  const acciones = elemento('td');
  acciones.append(boton('Devolver', () => devolver(prestamo), 'secundario'));
  fila.append(
    elemento('td', prestamo.titulo),
    elemento('td', prestamo.lector),
    elemento('td', prestamo.fecha_prestamo.slice(0, 10).split('-').reverse().join('/')),
    acciones,
  );
  return fila;
}

async function cargar() {
  const [libros, prestamos] = await Promise.all([api('/libros'), api('/prestamos')]);
  const porLibro = new Map(prestamos.map((prestamo) => [prestamo.libro_id, prestamo]));
  mostrarFilas('#libros', libros.map((libro) => filaLibro(libro, porLibro.get(libro.id))), 'El catálogo está vacío.');
  mostrarFilas('#lista-prestamos', prestamos.map(filaPrestamo), 'No hay préstamos activos.');
  document.querySelector('#total-libros').textContent = String(libros.length);
  document.querySelector('#total-prestamos').textContent = String(prestamos.length);
}

async function ejecutarCambio(operacion, descripcion, notificarError = (texto) => avisar(texto, true)) {
  if (guardando) return;
  guardando = true;
  try {
    await operacion();
    try {
      await cargar();
      avisar(descripcion);
    } catch {
      avisar(`${descripcion} No se pudo actualizar la lista. Recarga la página.`, true);
    }
  } catch (error) {
    notificarError(error.message);
  } finally {
    guardando = false;
  }
}

function validar(schema, datos) {
  const resultado = schema.safeParse(datos);
  if (!resultado.success) {
    throw new Error(resultado.error.issues.map(({ message }) => message).join(' '));
  }
  return resultado.data;
}

function restablecerFormulario() {
  libroEnEdicion = null;
  formularioLibro.reset();
  cancelarEdicion.hidden = true;
  document.querySelector('#titulo-formulario').textContent = 'Agregar libro';
}

async function editarLibro(id) {
  try {
    const libro = await api(`/libros/${id}`);
    libroEnEdicion = id;
    formularioLibro.elements.titulo.value = libro.titulo;
    formularioLibro.elements.autor.value = libro.autor;
    formularioLibro.elements.anio.value = libro.anio;
    cancelarEdicion.hidden = false;
    document.querySelector('#titulo-formulario').textContent = 'Editar libro';
    formularioLibro.elements.titulo.focus();
  } catch (error) {
    avisar(error.message, true);
  }
}

function eliminarLibro(libro) {
  if (guardando || !window.confirm(`¿Eliminar «${libro.titulo}» del catálogo?`)) return;
  ejecutarCambio(async () => {
    await api(`/libros/${libro.id}`, 'DELETE');
    if (libroEnEdicion === libro.id) restablecerFormulario();
  }, 'Libro eliminado.');
}

function abrirPrestamo(libro) {
  if (guardando) return;
  libroParaPrestar = libro.id;
  formularioPrestamo.reset();
  errorPrestamo.textContent = '';
  document.querySelector('#libro-prestamo').textContent = libro.titulo;
  dialogo.showModal();
}

function devolver(prestamo) {
  ejecutarCambio(() => api(`/prestamos/${prestamo.id}/devolucion`, 'PATCH'), 'Devolución registrada.');
}

function indicarSeccion() {
  const activa = window.location.hash === '#prestamos' ? '#prestamos' : '#catalogo';
  for (const enlace of document.querySelectorAll('nav a')) {
    if (enlace.hash === activa) enlace.setAttribute('aria-current', 'location');
    else enlace.removeAttribute('aria-current');
  }
}

window.addEventListener('hashchange', indicarSeccion);
indicarSeccion();

formularioLibro.elements.anio.max = new Date().getFullYear();
cancelarEdicion.addEventListener('click', restablecerFormulario);
document.querySelector('#cancelar-prestamo').addEventListener('click', () => dialogo.close());

formularioLibro.addEventListener('submit', (evento) => {
  evento.preventDefault();
  const id = libroEnEdicion;
  ejecutarCambio(async () => {
    const datos = Object.fromEntries(new FormData(formularioLibro));
    const libro = validar(libroSchema, { ...datos, anio: Number(datos.anio) });
    await api(id ? `/libros/${id}` : '/libros', id ? 'PUT' : 'POST', libro);
    restablecerFormulario();
  }, id ? 'Libro actualizado.' : 'Libro agregado.');
});

formularioPrestamo.addEventListener('submit', (evento) => {
  evento.preventDefault();
  ejecutarCambio(async () => {
    const datos = validar(prestamoSchema, Object.fromEntries(new FormData(formularioPrestamo)));
    await api('/prestamos', 'POST', { ...datos, libro_id: libroParaPrestar });
    dialogo.close();
  }, 'Préstamo registrado.', (texto) => { errorPrestamo.textContent = texto; });
});

cargar().catch((error) => {
  avisar(`No se pudieron cargar los datos. ${error.message}`, true);
  mostrarFilas('#libros', [], 'Catálogo sin cargar.');
  mostrarFilas('#lista-prestamos', [], 'Préstamos sin cargar.');
});
