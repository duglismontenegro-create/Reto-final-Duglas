# Entrega — Reto final "Operación Go-Live" · Estudio de Arte

Repositorio con **todo el contenido de la carpeta `reto-final`** (enunciados, plantilla,
marcador, presentación, CLI y rúbrica) más **mi partida resuelta** para el dominio
**Estudio de Arte** (talleres, artistas, materiales, exposiciones y ventas de obras).

## Resultado

- **9/9 misiones superadas**
- **1100 XP** — nivel **Guardián del Go-Live**
- **RTO del jefe final:** 0 min 15 s (insignia ⚡ Relámpago)
- Insignias: las 9 de misión + 🎯 Francotirador + ⚡ Relámpago + 🔎 Auditor + 📓 Cronista
- **App:** http://estudio-de-arte.localhost:8836

El entregable principal es el **informe sellado**:
[`informe-estudio-de-arte.md`](informe-estudio-de-arte.md).

## Estructura del repositorio

```
.
├── README.md                  # Enunciado original del reto
├── reto                       # CLI del reto (bash)
├── presentacion.html          # Presentación de arranque
├── rubrica-evaluacion.md      # Rúbrica de evaluación
├── misiones/                  # Enunciados de las 9 misiones
├── plantilla/                 # Plantilla base del entorno
├── marcador/                  # Marcador web del reto
├── informe-estudio-de-arte.md # Informe final sellado
└── partida/                   # Mi entorno resuelto (sin secretos)
    ├── bitacora.md
    ├── runbook.md
    ├── ficha.md
    ├── migraciones/002_obras_arte.sql
    ├── evidencias/            # requisitos, smoke test y auditoría
    ├── Dockerfile
    ├── compose.yaml
    ├── caddy/Caddyfile
    ├── api/main.py            # API de obras (y endpoints de referencia)
    ├── web/                   # Frontend temático (React + Vite)
    ├── marcador/
    └── entrega-1.0.1/
```

> **Nota:** por seguridad no se versionan `partida/.env`, `partida/.reto/` ni
> `partida/respaldos/` (contienen credenciales y el estado local del juego). Al ejecutar el reto,
> `./reto iniciar "Estudio de Arte"` genera esos archivos en local.

## Lo que se resolvió en `partida/`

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

El reto está pensado para correr dentro del repo del bootcamp (necesita `referencia/` y las
semanas 1-8). Desde `bootcamp/reto-final/`:

```bash
./reto iniciar "Estudio de Arte"
./reto verificar
./reto informe
./reto sello informe-estudio-de-arte.md
```
