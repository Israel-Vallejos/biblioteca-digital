CREATE TABLE IF NOT EXISTS libros (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    titulo VARCHAR(200) NOT NULL,
    autor VARCHAR(150) NOT NULL,
    anio SMALLINT UNSIGNED NOT NULL,
    disponible BOOLEAN NOT NULL DEFAULT TRUE,
    eliminado_en DATETIME DEFAULT NULL
) ENGINE = InnoDB;

CREATE TABLE IF NOT EXISTS prestamos (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    libro_id INT UNSIGNED NOT NULL,
    lector VARCHAR(150) NOT NULL,
    fecha_prestamo DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    fecha_devolucion DATETIME DEFAULT NULL,
    libro_activo_id INT UNSIGNED GENERATED ALWAYS AS (
        CASE WHEN fecha_devolucion IS NULL THEN libro_id ELSE NULL END
    ) STORED,
    CONSTRAINT fk_prestamos_libros FOREIGN KEY (libro_id) REFERENCES libros (id),
    CONSTRAINT uq_prestamo_activo UNIQUE (libro_activo_id)
) ENGINE = InnoDB;

INSERT INTO libros (id, titulo, autor, anio) VALUES
    (1, 'Cien años de soledad', 'Gabriel García Márquez', 1967),
    (2, 'La casa de los espíritus', 'Isabel Allende', 1982),
    (3, 'Rayuela', 'Julio Cortázar', 1963),
    (4, 'Pedro Páramo', 'Juan Rulfo', 1955),
    (5, 'Ficciones', 'Jorge Luis Borges', 1944)
ON DUPLICATE KEY UPDATE id = libros.id;
