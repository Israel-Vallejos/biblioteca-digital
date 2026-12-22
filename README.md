# Biblioteca Digital#

1. Enciende MySQL en XAMPP y crea una base de datos vacía en phpMyAdmin.
2. Crea `backend/.env` con tus datos. Usa el nombre de la base que creaste.

```env
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=
DB_NAME=biblioteca_digital
PORT=3001
```


3. Desde la raíz, con Node.js 22 o superior, ejecuta `npm start` o `npm run dev`. El proyecto prepara las tablas y agrega cinco libros.

Abre [Biblioteca Digital](http://localhost:3001).

## Capturas##

[Catálogo](capturas/catalogo.png)

[Préstamo activo](capturas/prestamos.png)

-