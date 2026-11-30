-- Modelo de práctica. Todos los nombres y registros son ficticios.
CREATE TABLE personas (id INTEGER PRIMARY KEY, nombre TEXT NOT NULL, area TEXT NOT NULL);
CREATE TABLE experiencias (persona_id INTEGER NOT NULL REFERENCES personas(id), proyecto TEXT NOT NULL, meses INTEGER NOT NULL CHECK (meses >= 0));
INSERT INTO personas VALUES (1,'Ana','Diseño'),(2,'Bruno','Desarrollo'),(3,'Clara','Diseño'),(4,'Diego','Desarrollo');
INSERT INTO experiencias VALUES (1,'Biblioteca visual',6),(2,'Agenda de espacios',12),(3,'Taller de tipografía',9),(4,'Catálogo de ejemplo',3);
-- Ejemplo de unión sin ambigüedad en la columna de relación:
SELECT p.nombre, e.proyecto, e.meses FROM personas AS p
INNER JOIN experiencias AS e ON p.id = e.persona_id ORDER BY p.nombre;
