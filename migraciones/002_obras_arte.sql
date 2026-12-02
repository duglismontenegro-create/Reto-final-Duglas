-- Migración 002 del Estudio de Arte: catálogo de obras de arte.
-- Entidad central del negocio: cada obra puede exhibirse y venderse.

CREATE TABLE obras_arte (
    id          SERIAL PRIMARY KEY,
    titulo      VARCHAR(120)  NOT NULL,
    artista     VARCHAR(120)  NOT NULL,
    tecnica     VARCHAR(60)   NOT NULL,
    precio      NUMERIC(10,2) NOT NULL CHECK (precio >= 0),
    disponible  BOOLEAN       NOT NULL DEFAULT TRUE,
    creada_en   DATE          NOT NULL
);

INSERT INTO obras_arte (titulo, artista, tecnica, precio, disponible, creada_en) VALUES
    ('Amanecer en la Sabana',     'Luisa Fernanda Rojas',  'Óleo sobre lienzo',    1850000.00, TRUE,  '2025-02-14'),
    ('Callejón de la Candelaria', 'Andrés Felipe Mora',    'Acrílico sobre madera', 960000.00, TRUE,  '2025-03-08'),
    ('Mujer con sombrero rojo',   'Camila Ospina',         'Acuarela',              540000.00, FALSE, '2025-04-21'),
    ('Ritmo de tambores',         'Julián Esteban Vargas', 'Técnica mixta',        1230000.00, TRUE,  '2025-06-02'),
    ('Silencio de bambú',         'Valentina Cárdenas',    'Grabado',               310000.00, TRUE,  '2025-07-19'),
    ('Memoria del río',           'Santiago Peña',         'Óleo sobre lienzo',    2100000.00, FALSE, '2025-09-30');
