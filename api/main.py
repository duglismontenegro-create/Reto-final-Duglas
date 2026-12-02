"""API del Estudio de Arte: catálogo de obras, talleres y exposiciones.

Se basa en la app de referencia del bootcamp y añade el catálogo de obras de arte
sobre la tabla `obras_arte` de la migración 002. Conserva los endpoints de libros
para que la prueba de humo y las verificaciones del reto sigan funcionando.
"""

import os
from contextlib import asynccontextmanager
from datetime import date
from pathlib import Path

import psycopg
from fastapi import FastAPI, HTTPException
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel, Field

DATABASE_URL = os.environ["DATABASE_URL"]
APP_VERSION = os.environ.get("APP_VERSION", "dev")
MIGRATIONS_DIR = Path(__file__).resolve().parent.parent / "migrations"
STATIC_DIR = Path(__file__).resolve().parent.parent / "static"


def conectar():
    return psycopg.connect(DATABASE_URL, connect_timeout=5)


def aplicar_migraciones():
    """Aplica en orden los archivos migrations/NNN_*.sql que aún no se han aplicado."""
    with conectar() as conn:
        conn.execute("SELECT pg_advisory_lock(20260925)")
        if conn.execute("SELECT to_regclass('schema_migrations')").fetchone()[0] is None:
            conn.execute(
                "CREATE TABLE schema_migrations ("
                " version TEXT PRIMARY KEY, aplicada_en TIMESTAMPTZ NOT NULL DEFAULT now())"
            )
        aplicadas = {fila[0] for fila in conn.execute("SELECT version FROM schema_migrations")}
        for archivo in sorted(MIGRATIONS_DIR.glob("*.sql")):
            if archivo.stem in aplicadas:
                continue
            with conn.transaction():
                conn.execute(archivo.read_text())
                conn.execute("INSERT INTO schema_migrations (version) VALUES (%s)", (archivo.stem,))
            print(f"Migración aplicada: {archivo.stem}", flush=True)


@asynccontextmanager
async def ciclo_de_vida(_app: FastAPI):
    aplicar_migraciones()
    yield


app = FastAPI(title="Estudio de Arte — API", version=APP_VERSION, lifespan=ciclo_de_vida)


class LibroNuevo(BaseModel):
    isbn: str = Field(min_length=10, max_length=13)
    titulo: str = Field(min_length=1, max_length=200)
    autor: str = Field(min_length=1, max_length=120)
    anio: int = Field(ge=1450, le=2100)


class Libro(LibroNuevo):
    id: int


class ObraNueva(BaseModel):
    titulo: str = Field(min_length=1, max_length=120)
    artista: str = Field(min_length=1, max_length=120)
    tecnica: str = Field(min_length=1, max_length=60)
    precio: float = Field(ge=0)
    disponible: bool = True


class Obra(ObraNueva):
    id: int
    creada_en: date


@app.get("/api/health")
def health():
    """Verifica que la API responde Y que alcanza la base de datos."""
    try:
        with conectar() as conn:
            conn.execute("SELECT 1")
    except psycopg.Error as error:
        raise HTTPException(status_code=503, detail=f"base de datos no disponible: {error.__class__.__name__}")
    return {"status": "ok", "version": APP_VERSION}


@app.get("/api/version")
def version():
    return {"version": APP_VERSION}


@app.get("/api/libros", response_model=list[Libro])
def listar_libros():
    with conectar() as conn:
        filas = conn.execute("SELECT id, isbn, titulo, autor, anio FROM libros ORDER BY id").fetchall()
    return [Libro(id=f[0], isbn=f[1], titulo=f[2], autor=f[3], anio=f[4]) for f in filas]


@app.post("/api/libros", response_model=Libro, status_code=201)
def crear_libro(libro: LibroNuevo):
    try:
        with conectar() as conn:
            fila = conn.execute(
                "INSERT INTO libros (isbn, titulo, autor, anio) VALUES (%s, %s, %s, %s) RETURNING id",
                (libro.isbn, libro.titulo, libro.autor, libro.anio),
            ).fetchone()
    except psycopg.errors.UniqueViolation:
        raise HTTPException(status_code=409, detail="ya existe un libro con ese ISBN")
    return Libro(id=fila[0], **libro.model_dump())


@app.get("/api/obras", response_model=list[Obra])
def listar_obras():
    with conectar() as conn:
        filas = conn.execute(
            "SELECT id, titulo, artista, tecnica, precio, disponible, creada_en "
            "FROM obras_arte ORDER BY id"
        ).fetchall()
    return [
        Obra(
            id=f[0],
            titulo=f[1],
            artista=f[2],
            tecnica=f[3],
            precio=float(f[4]),
            disponible=f[5],
            creada_en=f[6],
        )
        for f in filas
    ]


@app.post("/api/obras", response_model=Obra, status_code=201)
def crear_obra(obra: ObraNueva):
    with conectar() as conn:
        fila = conn.execute(
            "INSERT INTO obras_arte (titulo, artista, tecnica, precio, disponible, creada_en) "
            "VALUES (%s, %s, %s, %s, %s, CURRENT_DATE) RETURNING id, creada_en",
            (obra.titulo, obra.artista, obra.tecnica, obra.precio, obra.disponible),
        ).fetchone()
    return Obra(id=fila[0], creada_en=fila[1], **obra.model_dump())


# El frontend React compilado se sirve desde la misma aplicación.
if STATIC_DIR.is_dir():
    app.mount("/", StaticFiles(directory=STATIC_DIR, html=True), name="frontend")


if __name__ == "__main__":
    aplicar_migraciones()
