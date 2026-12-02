# Runbook — Estudio de Arte (`estudio-de-arte`)

Incidente: **el disco del servidor está al 95 %**.

## Síntoma

El Estudio de Arte empieza a fallar de forma intermitente: la app tarda en responder, las ventas
de obras no se registran y PostgreSQL puede rechazar escrituras por falta de espacio. Las alertas
de monitoreo y `df -h` muestran el disco de la VM por encima del 95 % de uso.

## Verificación

1. Revisar el uso por partición con `df -h` y confirmar cuál está al 95 %.
2. Medir qué consume espacio: `docker system df`, el tamaño de los volúmenes, los logs de Docker y
   los archivos subidos (fotos de obras y catálogos).
3. Buscar los contenedores con más logs: `docker compose logs --tail=20` y revisar la rotación
   configurada (`max-size: 20m`, `max-file: 2`).
4. Comprobar que el respaldo restic más reciente terminó bien antes de borrar nada.

## Acciones

- Limpiar imágenes y capas sin uso con `docker image prune -a` y `docker builder prune`.
- Rotar o vaciar logs antiguos de la app y del proxy; nunca borrar los del último día sin copiarlos.
- Mover o archivar fotos y catálogos antiguos de obras a almacenamiento externo.
- Si el volumen de PostgreSQL crece demasiado, revisar tablas y aplicar `VACUUM`.
- Ampliar el disco de la VM si tras limpiar sigue por encima del 85 %.

## Escalamiento

Si no se recupera espacio o la base queda en solo lectura, escalar al responsable de
infraestructura y al líder del Estudio de Arte. Adjuntar `df -h`, `docker system df` y el estado
del último respaldo.

## Cierre

Confirmar que el disco baja del 80 %, que la app vuelve a registrar ventas y que el respaldo
siguiente termina sin errores. Documentar la causa, el espacio liberado y el tiempo de
recuperación, y programar una revisión semanal del disco.
