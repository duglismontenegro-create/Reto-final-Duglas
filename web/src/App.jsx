import { useEffect, useMemo, useState } from "react";

const vacio = { titulo: "", artista: "", tecnica: "", precio: "", disponible: true };

const precioCOP = new Intl.NumberFormat("es-CO", {
  style: "currency",
  currency: "COP",
  maximumFractionDigits: 0,
});

const paleta = ["#b5522f", "#c99a2e", "#6b7f5e", "#3f5d7a", "#8a4b6b", "#a8763e"];

function colorDe(texto) {
  let h = 0;
  for (const c of texto) h = (h * 31 + c.charCodeAt(0)) % paleta.length;
  return paleta[h];
}

export default function App() {
  const [obras, setObras] = useState([]);
  const [version, setVersion] = useState("…");
  const [form, setForm] = useState(vacio);
  const [error, setError] = useState("");
  const [cargando, setCargando] = useState(true);

  async function cargar() {
    try {
      const respuesta = await fetch("/api/obras");
      if (!respuesta.ok) throw new Error();
      setObras(await respuesta.json());
    } catch {
      setError("No se pudo cargar el catálogo de obras.");
    } finally {
      setCargando(false);
    }
  }

  useEffect(() => {
    cargar();
    fetch("/api/version")
      .then((r) => r.json())
      .then((d) => setVersion(d.version))
      .catch(() => {});
  }, []);

  async function guardar(evento) {
    evento.preventDefault();
    setError("");
    const respuesta = await fetch("/api/obras", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...form, precio: Number(form.precio) }),
    });
    if (!respuesta.ok) {
      const cuerpo = await respuesta.json().catch(() => ({}));
      setError(typeof cuerpo.detail === "string" ? cuerpo.detail : "Datos inválidos");
      return;
    }
    setForm(vacio);
    cargar();
  }

  const disponibles = useMemo(() => obras.filter((o) => o.disponible).length, [obras]);
  const valor = useMemo(
    () => obras.reduce((suma, o) => suma + Number(o.precio || 0), 0),
    [obras],
  );

  const campo = (nombre) => ({
    name: nombre,
    value: form[nombre],
    onChange: (e) => setForm({ ...form, [nombre]: e.target.value }),
    required: true,
  });

  return (
    <main>
      <style>{`
        * { box-sizing: border-box; }
        body { margin: 0; }
        main {
          min-height: 100vh;
          background:
            radial-gradient(900px 400px at 100% -10%, #f0dcc6 0%, transparent 60%),
            radial-gradient(700px 400px at -10% 110%, #e9d8c2 0%, transparent 55%),
            #f4ece1;
          color: #2f2118;
          font-family: ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif;
          padding: 34px clamp(16px, 5vw, 64px) 64px;
        }
        .hero {
          display: flex; justify-content: space-between; align-items: flex-start;
          gap: 16px; flex-wrap: wrap;
          border-bottom: 2px solid #e0d2bf; padding-bottom: 22px;
        }
        .marca { display: flex; gap: 18px; align-items: center; }
        .paleta-motivo { display: grid; grid-template-columns: repeat(2, 16px); gap: 6px; }
        .punto { width: 16px; height: 16px; border-radius: 50%; display: block; }
        h1 {
          font-family: Georgia, "Times New Roman", serif;
          font-size: clamp(2rem, 5vw, 3.4rem);
          margin: 0; letter-spacing: .4px; line-height: 1;
        }
        .lema {
          margin: 8px 0 0; color: #8a6a4f; letter-spacing: .14em;
          text-transform: uppercase; font-size: .74rem;
        }
        .version {
          background: #2f2118; color: #f4ece1; padding: 7px 15px;
          border-radius: 999px; font-size: .78rem; white-space: nowrap;
        }
        .stats { display: flex; gap: 12px; flex-wrap: wrap; margin: 26px 0; }
        .stat {
          flex: 1 1 170px; background: #fffaf3; border: 1px solid #e6d8c5;
          border-radius: 14px; padding: 16px 18px;
        }
        .stat b {
          display: block; font-size: 1.55rem; color: #b5522f;
          font-family: Georgia, serif; font-variant-numeric: tabular-nums;
        }
        .stat span {
          color: #8a6a4f; font-size: .72rem; text-transform: uppercase;
          letter-spacing: .09em;
        }
        .panel {
          background: #fffaf3; border: 1px solid #e6d8c5;
          border-radius: 16px; padding: 20px; margin-bottom: 34px;
        }
        h2 { font-family: Georgia, serif; margin: 0 0 14px; font-size: 1.35rem; }
        .form { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 10px; }
        .campo {
          width: 100%; padding: 10px 12px; border: 1px solid #dccbb4;
          border-radius: 10px; background: #fffdf9; color: #2f2118; font-size: .92rem;
        }
        .campo:focus { outline: 2px solid #c99a2e66; border-color: #c99a2e; }
        .check {
          display: flex; align-items: center; gap: 8px; color: #6b543f;
          font-size: .9rem; grid-column: 1 / -1;
        }
        .form button {
          grid-column: 1 / -1; justify-self: start;
          background: #b5522f; color: #fff8f1; border: 0; cursor: pointer;
          padding: 11px 22px; border-radius: 10px; font-size: .95rem; font-weight: 600;
          transition: background .15s ease, transform .1s ease;
        }
        .form button:hover { background: #9a4226; }
        .form button:active { transform: translateY(1px); }
        .error { color: #b3261e; grid-column: 1 / -1; margin: 0; font-size: .9rem; }
        .seccion-cab {
          display: flex; justify-content: space-between; align-items: baseline;
          margin-bottom: 16px;
        }
        .seccion-cab span { color: #8a6a4f; font-size: .85rem; }
        .galeria { display: grid; grid-template-columns: repeat(auto-fill, minmax(240px, 1fr)); gap: 18px; }
        .obra {
          background: #fffaf3; border: 1px solid #e6d8c5; border-radius: 16px;
          overflow: hidden; box-shadow: 0 2px 10px rgba(73, 45, 20, .06);
          transition: transform .15s ease, box-shadow .15s ease;
        }
        .obra:hover { transform: translateY(-3px); box-shadow: 0 10px 22px rgba(73, 45, 20, .12); }
        .lienzo {
          height: 132px; display: flex; align-items: flex-end; padding: 12px;
          color: rgba(255, 255, 255, .92); font-size: .7rem; letter-spacing: .08em;
          text-transform: uppercase; position: relative; overflow: hidden;
        }
        .lienzo::after {
          content: ""; position: absolute; inset: 0;
          background: radial-gradient(circle at 28% 18%, rgba(255,255,255,.38), transparent 48%);
        }
        .lienzo span { position: relative; z-index: 1; }
        .cuerpo { padding: 14px 16px 16px; }
        .cuerpo h3 { margin: 0 0 4px; font-family: Georgia, serif; font-size: 1.1rem; }
        .artista { margin: 0 0 12px; color: #8a6a4f; font-size: .9rem; }
        .pie { display: flex; justify-content: space-between; align-items: center; gap: 8px; }
        .pie strong { color: #2f2118; font-variant-numeric: tabular-nums; }
        .tag { font-size: .7rem; padding: 4px 10px; border-radius: 999px; font-weight: 700; }
        .tag.si { background: #e5efdf; color: #4f6b3f; }
        .tag.no { background: #f3e0da; color: #9a4a35; }
        .vacio { color: #8a6a4f; }
        footer {
          margin-top: 44px; border-top: 1px solid #e0d2bf; padding-top: 16px;
          color: #8a6a4f; font-size: .82rem; display: flex;
          justify-content: space-between; flex-wrap: wrap; gap: 8px;
        }
      `}</style>

      <header className="hero">
        <div className="marca">
          <span className="paleta-motivo" aria-hidden="true">
            {paleta.map((color) => (
              <span key={color} className="punto" style={{ background: color }} />
            ))}
          </span>
          <div>
            <h1>Estudio de Arte</h1>
            <p className="lema">Talleres · Exposiciones · Ventas de obras</p>
          </div>
        </div>
        <span className="version">versión {version}</span>
      </header>

      <section className="stats">
        <div className="stat">
          <b>{obras.length}</b>
          <span>Obras en catálogo</span>
        </div>
        <div className="stat">
          <b>{disponibles}</b>
          <span>Disponibles para la venta</span>
        </div>
        <div className="stat">
          <b>{precioCOP.format(valor)}</b>
          <span>Valor total del catálogo</span>
        </div>
      </section>

      <section className="panel">
        <h2>Registrar obra</h2>
        <form onSubmit={guardar} className="form">
          <input className="campo" placeholder="Título de la obra" {...campo("titulo")} />
          <input className="campo" placeholder="Artista" {...campo("artista")} />
          <input className="campo" placeholder="Técnica (óleo, acuarela, grabado…)" {...campo("tecnica")} />
          <input className="campo" placeholder="Precio en pesos" type="number" min="0" step="1000" {...campo("precio")} />
          <label className="check">
            <input
              type="checkbox"
              checked={form.disponible}
              onChange={(e) => setForm({ ...form, disponible: e.target.checked })}
            />
            Disponible para la venta
          </label>
          <button type="submit">Añadir al catálogo</button>
          {error && <p className="error" role="alert">{error}</p>}
        </form>
      </section>

      <section>
        <div className="seccion-cab">
          <h2>Catálogo de obras</h2>
          <span>{obras.length} obra{obras.length === 1 ? "" : "s"}</span>
        </div>
        {cargando ? (
          <p className="vacio">Cargando el catálogo…</p>
        ) : obras.length === 0 ? (
          <p className="vacio">Aún no hay obras registradas.</p>
        ) : (
          <div className="galeria">
            {obras.map((obra) => (
              <article className="obra" key={obra.id}>
                <div
                  className="lienzo"
                  style={{
                    background: `linear-gradient(135deg, ${colorDe(obra.titulo)}, ${colorDe(obra.artista)})`,
                  }}
                >
                  <span>{obra.tecnica}</span>
                </div>
                <div className="cuerpo">
                  <h3>{obra.titulo}</h3>
                  <p className="artista">{obra.artista}</p>
                  <div className="pie">
                    <strong>{precioCOP.format(Number(obra.precio))}</strong>
                    <span className={obra.disponible ? "tag si" : "tag no"}>
                      {obra.disponible ? "Disponible" : "Vendida"}
                    </span>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      <footer>
        <span>Estudio de Arte · Galería, talleres y exposiciones</span>
        <span>Catálogo gestionado con PostgreSQL</span>
      </footer>
    </main>
  );
}
