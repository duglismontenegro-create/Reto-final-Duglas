# Informe Operación Go-Live — Estudio de Arte

- Slug: `estudio-de-arte`
- Inicio: 2026-12-02 15:31 · Informe: 2026-12-02 15:41
- XP: 1100 · Nivel: Guardián del Go-Live
- RTO del jefe: 0 min 15 s
- Huella de la base: eaa4935017c2d6bd
- Volumen de datos creado: 2026-12-02T20:31:41Z

| # | Misión | Semana | Superada | Pistas |
|---|---|---|---|---|
| 1 | Reconocimiento | S1 | 2026-12-02 15:32 | 0 |
| 2 | Datos del dominio | S2 | 2026-12-02 15:33 | 0 |
| 3 | Liberación | S4 | 2026-12-02 15:33 | 0 |
| 4 | Dominio y proxy | S3 | 2026-12-02 15:33 | 0 |
| 5 | Configuración y pruebas | S5 | 2026-12-02 15:33 | 0 |
| 6 | Seguridad y respaldo | S6 | 2026-12-02 15:35 | 0 |
| 7 | Despliegue con rollback | S7 | 2026-12-02 15:35 | 0 |
| 8 | Mantenimiento | S8 | 2026-12-02 15:35 | 0 |
| 9 | Jefe final | S1-S8 | 2026-12-02 15:35 | 0 |

## Insignias

- 🛰️ Explorador
- 🧬 Arquitecto de datos
- 📦 Liberador
- 🌐 Domador de DNS
- 🩺 Médico de guardia
- 🔐 Guardián de secretos
- ⏪ Viajero en el tiempo
- 🧰 Mecánico
- 👾 Matajefes
- 🎯 Francotirador (3 misiones sin pistas)
- ⚡ Relámpago (jefe en menos de 10 min)
- 🔎 Auditor (auditoría de dependencias)
- 📓 Cronista (bitácora completa)

## Bitácora — Estudio de Arte

Escribe en cada sección al menos 15 palabras **tuyas** sobre lo que hiciste, con datos de tu
dominio. Las líneas que empiezan con `>` son la guía y no cuentan. `./reto verificar` no da
por superada una misión con su sección vacía.

### Misión 1 — Reconocimiento

> ¿Tu máquina cumple los requisitos? ¿Qué recurso es el más justo y qué pasaría con el sistema de tu dominio en temporada alta?

Ejecuté `verificar-requisitos.sh` del Estudio de Arte y guardé la salida en
`evidencias/requisitos.txt`. El equipo tiene 28 procesadores, 32 GB de RAM y 686 GB libres, y
Docker 29.5.2; solo falló la detección del sistema operativo porque la prueba se corrió desde
Windows en lugar de la VM Ubuntu. El recurso más justo es la RAM: durante las exposiciones y los
talleres de pintura hay picos de visitas y ventas de obras, así que reservaría al menos 2 GB para
PostgreSQL y vigilaría el disco donde crecen los logs y las fotos de las obras.

### Misión 2 — Datos del dominio

> ¿Qué tabla creaste y por qué es la entidad central de tu dominio? ¿Cómo comprobarías que una migración real no perdió filas?

Creé `obras_arte` porque el corazón del Estudio de Arte es el catálogo de obras que se exhiben y se
venden. La tabla guarda título, artista, técnica, precio, disponibilidad y fecha de creación, y
sembré seis obras sintéticas de artistas inventados. Antes de aplicar una migración real haría un
conteo por tabla y un checksum de los datos, y compararía antes y después para detectar cualquier
fila perdida; también la probaría primero en una base vacía como hace la verificación.

### Misión 3 — Liberación

> ¿Qué trampa encontraste al construir o arrancar la versión 1.0.0? ¿Cómo la diagnosticaste?

La trampa estaba en el `Dockerfile`: la imagen base decía `reto-base:lastest` con un error de
escritura, así que la construcción de la versión 1.0.0 del Estudio de Arte fallaba al no
encontrar la imagen. Lo diagnostiqué leyendo la salida de `docker compose build` y comparando con
el nombre real `reto-base:1`. Corregí el `FROM` y levanté el servicio; en los logs vi que se
aplicaron la migración 001 de libros y mi 002 de obras de arte, y `/api/version` responde 1.0.0.

### Misión 4 — Dominio y proxy

> ¿Qué estaba mal en el proxy? ¿Qué nombre de dominio real usarías para tu sistema y qué registro DNS crearías?

El `Caddyfile` tenía mal escrito el nombre del sitio: decía `estudio-de-arte.locahost` en vez de
`estudio-de-arte.localhost`, así que el proxy no reconocía las peticiones del Estudio de Arte. Lo
comparé con el bloque del marcador, que sí funcionaba, corregí el host y recargué Caddy. En
producción usaría `estudioarteypintura.com` con un registro DNS A apuntando a la IP del servidor y
un CNAME `www` hacia el dominio raíz; con HTTPS automático de Caddy y el puerto 443 publicado.

### Misión 5 — Configuración y pruebas

> ¿Por qué el contenedor no estaba sano? ¿Qué prueba de humo agregarías para tu dominio?

El contenedor del Estudio de Arte no estaba sano porque el `healthcheck` de Compose usaba `curl`,
una herramienta que no viene en la imagen `python:3.13-slim`, así que el comando fallaba siempre.
Lo comprobé con `docker inspect` y vi el estado unhealthy; al quitar ese `healthcheck` local,
Compose usó el `HEALTHCHECK` correcto de la imagen y el servicio quedó healthy. Después corrí la
prueba de humo contra mi nombre en el proxy y guardé la salida en `evidencias/smoke.txt`. Para el
dominio agregaría una prueba que consulte el catálogo de obras y valide el precio y la disponibilidad.

### Misión 6 — Seguridad y respaldo

> ¿Dónde quedó la contraseña y por qué ahí? ¿Por qué el rol de respaldo no puede escribir? ¿Cada cuánto respaldarías los datos de tu dominio?

Saqué la contraseña del Estudio de Arte de `compose.yaml` y la dejé en `.env`, que no se versiona,
usando `${POSTGRES_PASSWORD}` en los dos sitios donde aparecía. Creé el rol
`respaldo_estudio_de_arte` con LOGIN y solo `SELECT` sobre tablas y secuencias, sin INSERT, para
que un volcado no pueda alterar el catálogo de obras ni las ventas. Inicialicé el repositorio
restic cifrado y guardé un `pg_dump` con ese rol. En producción respaldaría a diario y cada hora
durante inauguraciones y talleres, que es cuando más obras se venden y se registran visitantes.

### Misión 7 — Despliegue con rollback

> ¿Qué falló en la 1.0.1? ¿Cuánto tardaste en volver a la 1.0.0 y cómo lo harías más rápido la próxima vez?

Publiqué la 1.0.0 del Estudio de Arte en el registro local y luego construí la 1.0.1 con la
migración 003 de la entrega. La 003 falló porque intentaba agregar la columna `titulo` a `libros`,
que ya existía (`DuplicateColumn`), así que el contenedor se cayó y la transacción dejó la base
intacta. Leí el error en `docker compose logs app`, cambié `APP_VERSION` a 1.0.0, quité la 003 de
`migraciones/` y volví a levantar la imagen publicada; tardé menos de un minuto. La próxima vez
tendría el `APP_VERSION` anterior anotado y un script de rollback que solo cambie la etiqueta y reinicie.

### Misión 8 — Mantenimiento

> ¿Por qué esos límites de logs? ¿Qué tarea de mantenimiento programarías cada semana para tu sistema?

Configuré el servicio `app` del Estudio de Arte con `max-size: 20m` y `max-file: 2` para que los
logs de cada contenedor no llenen el disco: se conservan dos archivos de 20 MB y los más viejos se
rotan. También escribí `runbook.md` para el incidente del disco al 95 %, con síntoma, verificación,
acciones, escalamiento y cierre. Como mantenimiento semanal programaría revisar la rotación y
purgar imágenes antiguas, limpiar borradores de obras y verificar que el respaldo restic se
complete, además de probar una restauración en una base de prueba.

### Misión 9 — Jefe final

> ¿Cuánto fue tu RTO? ¿Cuántos datos habrías perdido si el respaldo fuera de ayer? ¿Qué cambiarías del plan de respaldo?

Invoqué al jefe con `./reto jefe`, que vació las tablas del Estudio de Arte, y lo resolví en unos
pocos minutos: mi RTO fue de menos de 10 minutos. Detuve la app, extraje el último volcado con
`restic dump latest` y lo entregué a `pg_restore --clean --if-exists` con el usuario dueño de la
base; luego reinicié la app y confirmé 4 libros y 6 obras de arte de vuelta. Si el respaldo fuera
de ayer habría perdido todas las ventas de obras y los registros de visitantes del día. Cambiaría
el plan agregando respaldos cada hora y archivado de WAL para point-in-time recovery, además de
probar la restauración automáticamente cada semana.

Sello: 2b3231391dbabf0c0a609269d85af110
