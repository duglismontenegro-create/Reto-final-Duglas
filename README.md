# Reto final — Operación Go-Live · Estudio de Arte

Entrega del reto final de **Implantación del Software**. Dominio asignado: **Estudio de Arte**
(talleres, artistas, materiales, exposiciones y ventas de obras).

## Resultado

- **9/9 misiones superadas**
- **1100 XP** — nivel **Guardián del Go-Live**
- **RTO del jefe final:** 0 min 15 s (insignia ⚡ Relámpago)
- Insignias: las 9 de misión + 🎯 Francotirador + ⚡ Relámpago + 🔎 Auditor + 📓 Cronista
- **App:** http://estudio-de-arte.localhost:8836

El entregable principal es el **informe sellado**: [`informe-estudio-de-arte.md`](informe-estudio-de-arte.md).
El sello se valida con `./reto sello informe-estudio-de-arte.md`.

## Qué contiene esta entrega

| Archivo | Descripción |
|---|---|
| `informe-estudio-de-arte.md` | Informe final generado por el reto, con sello |
| `bitacora.md` | Bitácora de las 9 misiones con datos del dominio |
| `migraciones/002_obras_arte.sql` | Migración con la tabla central `obras_arte` y 6 obras sintéticas |
| `runbook.md` | Runbook del incidente "el disco del servidor está al 95 %" |
| `evidencias/requisitos.txt` | Salida del script de requisitos de la semana 1 |
| `evidencias/smoke.txt` | Prueba de humo pasando por el proxy |
| `evidencias/auditoria.txt` | Auditoría de dependencias (`pip-audit`) |
| `Dockerfile`, `compose.yaml`, `caddy/Caddyfile` | Despliegue del sistema |
| `api/main.py` | API de obras (GET/POST) conservando los endpoints de la app de referencia |
| `web/` | Frontend temático del Estudio de Arte (React + Vite) |

## Lo que se resolvió

1. **Reconocimiento** — evidencia de requisitos de hardware/software.
2. **Datos del dominio** — tabla `obras_arte` (título, artista, técnica, precio, disponibilidad).
3. **Liberación** — corregida la imagen base (`reto-base:lastest` → `reto-base:1`), versión 1.0.0.
4. **Dominio y proxy** — corregido el host en Caddy (`locahost` → `localhost`).
5. **Configuración y pruebas** — healthcheck sano y smoke test contra el nombre del dominio.
6. **Seguridad y respaldo** — contraseña a `.env`, rol de solo lectura y respaldo restic cifrado.
7. **Despliegue con rollback** — la 1.0.1 falló por columna duplicada y se volvió a 1.0.0.
8. **Mantenimiento** — rotación de logs `20m`/`2`, runbook y auditoría de dependencias.
9. **Jefe final** — restauración desde restic con `pg_restore --clean --if-exists`.

## Cómo se ejecuta

El reto original se ejecuta desde `bootcamp/reto-final/` con Docker:

```bash
./reto iniciar "Estudio de Arte"
./reto verificar
./reto informe
```

> Esta carpeta es una **copia de la entrega** (no incluye `.env`, respaldos ni el estado del
> juego). Las credenciales se generan en local y no se versionan.
