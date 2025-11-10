// ...existing code...
import React, { useEffect, useRef, useState } from "react";
import MapPopayan from "./MapPopayan";
import "../Styles/Servicios.css";

const STORAGE_KEY = "solicitudesMoviflexx";

export default function Servicios() {
  const session = JSON.parse(localStorage.getItem("moviflexxSession") || "null");
  const [solicitudes, setSolicitudes] = useState([]);
  const [form, setForm] = useState({ tipo: "Traslado", origen: "", destino: "", distancia: "", costo: "", observaciones: "" });
  const [mensaje, setMensaje] = useState("");
  const [filter, setFilter] = useState("");
  const [driverProfile, setDriverProfile] = useState(null);
  const [editingRatingFor, setEditingRatingFor] = useState(null);
  const [ratingForm, setRatingForm] = useState({ score: 5, review: "" });
  const [locationTarget, setLocationTarget] = useState("origen"); // "origen" or "destino"
  const tickRef = useRef(0);

  useEffect(() => {
    try {
      const stored = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
      setSolicitudes(Array.isArray(stored) ? stored : []);
    } catch {
      setSolicitudes([]);
    }
  }, []);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(solicitudes));
  }, [solicitudes]);

  useEffect(() => {
    const id = setInterval(() => { tickRef.current++; setSolicitudes((s) => [...s]); }, 1000);
    return () => clearInterval(id);
  }, []);

  const persist = (list) => {
    setSolicitudes(list);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
  };

  const handleChange = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const setLocation = (place) => {
    // place: { title, area, hint }
    setForm((f) => ({ ...f, [locationTarget]: `${place.title}${place.area ? ` — ${place.area}` : ""}` }));
    setMensaje(`Seleccionado ${place.title} como ${locationTarget === "origen" ? "origen" : "destino"}.`);
    setTimeout(() => setMensaje(""), 2200);
  };

  const validForm = () => {
    if (!form.origen.trim() || !form.destino.trim()) return "Origen y destino son obligatorios.";
    if (!form.distancia.trim() || isNaN(Number(form.distancia))) return "Distancia inválida.";
    if (!form.costo.trim() || isNaN(Number(form.costo))) return "Costo inválido.";
    return null;
  };

  // CLIENT: crear solicitud
  const handleAddServicio = (e) => {
    e?.preventDefault();
    if (!session || session.role !== "cliente") return setMensaje("Inicia sesión como cliente para solicitar.");
    const err = validForm();
    if (err) return setMensaje(err);
    const creadoEn = Date.now();
    const id = Date.now() + Math.floor(Math.random() * 999);
    const cancelDeadline = creadoEn + 1 * 10 * 1000; // 2 minutos
    const nuevo = {
      id,
      tipo: form.tipo,
      origen: form.origen.trim(),
      destino: form.destino.trim(),
      distancia: String(form.distancia).trim(),
      costo: String(form.costo).trim(),
      observaciones: form.observaciones.trim(),
      ciudad: "Popayán, Cauca",
      status: "Pendiente",
      assignedTo: null,
      assignedDriver: null,
      creadoEn,
      cancelDeadline,
      createdBy: session.email || session.nombre,
      ratings: { driver: null, client: null },
    };
    persist([nuevo, ...solicitudes]);
    setForm({ tipo: "Traslado", origen: "", destino: "", distancia: "", costo: "", observaciones: "" });
    setMensaje("Solicitud creada. Puedes cancelar en 2 minutos.");
    setTimeout(() => setMensaje(""), 3500);
  };

  const remainingTime = (s) => {
    const ms = Math.max(0, (s.cancelDeadline || 0) - Date.now());
    const mm = Math.floor(ms / 60000);
    const ss = Math.floor((ms % 60000) / 1000).toString().padStart(2, "0");
    return `${mm}:${ss}`;
  };

  const canCancel = (s) => {
    if (!s) return false;
    if (s.status !== "Pendiente") return false;
    return Date.now() <= (s.cancelDeadline || 0);
  };

  // CLIENT: cancelar propia solicitud
  const handleCancel = (id) => {
    const s = solicitudes.find((x) => x.id === id);
    if (!s) return setMensaje("Solicitud no encontrada.");
    if ((session.email || session.nombre) !== s.createdBy) return setMensaje("Sólo el creador puede cancelar.");
    if (!canCancel(s)) return setMensaje("Tiempo de cancelación expirado.");
    persist(solicitudes.map((it) => (it.id === id ? { ...it, status: "Cancelado", canceledAt: Date.now() } : it)));
    setMensaje("Solicitud cancelada.");
    setTimeout(() => setMensaje(""), 3000);
  };

  // DRIVER: asignarse una solicitud
  const handleAsignar = (id) => {
    if (!session || session.role !== "conductor") return alert("Inicia sesión como conductor.");
    const driverInfo = {
      nombre: session.nombre || "",
      email: session.email || "",
      telefono: session.telefono || "",
      licencia: session.licencia || "",
      vehiculo: session.vehiculo || "",
      foto: session.foto || "",
    };
    const updated = solicitudes.map((s) =>
      s.id === id
        ? { ...s, status: "Asignado", assignedTo: session.nombre, assignedDriver: driverInfo, assignedAt: Date.now() }
        : s
    );
    persist(updated);
    alert("Solicitud asignada. El cliente podrá ver tu perfil.");
  };

  // DRIVER: marcar completado (abre calificación)
  const handleCompletar = (id) => {
    if (!session || session.role !== "conductor") return alert("Inicia sesión como conductor.");
    const s = solicitudes.find((x) => x.id === id);
    if (!s || s.assignedTo !== session.nombre) return alert("Sólo el conductor asignado puede completar.");
    persist(solicitudes.map((it) => (it.id === id ? { ...it, status: "Completado", completedAt: Date.now() } : it)));
    setEditingRatingFor(id);
    setRatingForm({ score: 5, review: "" });
  };

  const ratingTemplates = [
    "Cliente puntual y respetuoso.",
    "Buen trato y pago correcto.",
    "Comunicación clara, todo bien.",
  ];

  const submitRating = (id) => {
    const updated = solicitudes.map((s) => {
      if (s.id !== id) return s;
      return {
        ...s,
        ratings: {
          ...s.ratings,
          client: { score: Number(ratingForm.score), review: ratingForm.review || ratingTemplates[0] },
        },
      };
    });
    persist(updated);
    setEditingRatingFor(null);
    alert("Calificación enviada al cliente.");
  };

  // Cliente: abrir modal con perfil del conductor asignado
  const openDriverProfile = (driver) => setDriverProfile(driver);
  const closeDriverProfile = () => setDriverProfile(null);

  // Filtrado de vistas
  const mine = solicitudes.filter((s) => s.createdBy === (session?.email || session?.nombre));
  const forDriver = solicitudes.filter((s) => s.status === "Pendiente" || (s.assignedTo === session?.nombre));

  const POPAYAN_PLACES = [
    { id: "parquecaldas", title: "Parque Caldas", area: "Centro Histórico", hint: "Plaza principal, punto de encuentro" },
    { id: "catedral", title: "Catedral Basílica", area: "Centro", hint: "Iglesia principal" },
    { id: "humilladero", title: "Puente del Humilladero", area: "Río Cauca", hint: "Icono histórico" },
    { id: "universidad", title: "Universidad del Cauca", area: "Zona universitaria", hint: "Entrada principal" },
    { id: "terminal", title: "Terminal de Transportes", area: "Borde urbano", hint: "Taquillas y buses" },
    { id: "hospital", title: "Hospital San José", area: "Salud", hint: "Emergencias" },
  ];

  // Render
  if (!session) {
    return (
      <div className="servicios-page">
        <div className="form-card" style={{ textAlign: "center" }}>
          <h3>Inicia sesión</h3>
          <p>Debes iniciar sesión para solicitar o aceptar servicios.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="servicios-page">
      <header className="servicios-header">
        <div>
          <h2>Solicitar en Popayán — lugares emblemáticos</h2>
          <p className="sub">Selecciona puntos populares de Popayán, Cauca para origen/destino.</p>
        </div>
        <div className="header-actions">
          <input className="search" placeholder="Filtrar..." value={filter} onChange={(e) => setFilter(e.target.value)} />
        </div>
      </header>

      <div className="map-wrap">
        <MapPopayan onSelect={(place) => setLocation(place)} />
      </div>

      <main className="servicios-grid" style={{ maxWidth: 1100, margin: "0 auto" }}>
        {session.role === "cliente" && (
          <section className="form-card">
            <h3>Nuevo servicio</h3>

            <div className="places-toolbar">
              <div className="toggle-group">
                <label className={locationTarget === "origen" ? "active" : ""} onClick={() => setLocationTarget("origen")}>Origen</label>
                <label className={locationTarget === "destino" ? "active" : ""} onClick={() => setLocationTarget("destino")}>Destino</label>
              </div>
              <small className="muted">Haz clic en un lugar para rellenar el campo seleccionado.</small>
            </div>

            <div className="places-grid">
              {POPAYAN_PLACES.map((p) => (
                <button key={p.id} type="button" className="place-btn" onClick={() => setLocation(p)}>
                  <div className="place-title">{p.title}</div>
                  <div className="place-area">{p.area}</div>
                  <div className="place-hint">{p.hint}</div>
                </button>
              ))}
            </div>

            <form onSubmit={handleAddServicio} className="servicio-form" style={{ marginTop: 12 }}>
              <label>Tipo
                <select name="tipo" value={form.tipo} onChange={handleChange}>
                  <option>Traslado</option>
                  <option>Envío</option>
                  <option>Mensajería</option>
                  <option>Otro</option>
                </select>
              </label>

              <div className="row-two">
                <label>Origen *
                  <input name="origen" value={form.origen} onChange={handleChange} placeholder="Ej: Parque Caldas — Centro Histórico" />
                </label>
                <label>Destino *
                  <input name="destino" value={form.destino} onChange={handleChange} placeholder="Ej: Terminal de Transportes" />
                </label>
              </div>

              <div className="row-two">
                <label>Distancia (km) *
                  <input name="distancia" value={form.distancia} onChange={handleChange} />
                </label>
                <label>Costo estimado *
                  <input name="costo" value={form.costo} onChange={handleChange} />
                </label>
              </div>

              <label>Observaciones
                <textarea name="observaciones" value={form.observaciones} onChange={handleChange} />
              </label>

              <div className="actions">
                <button type="submit" className="btn-primary">Solicitar</button>
                <button type="button" className="btn-secondary" onClick={() => setForm({ tipo: "Traslado", origen: "", destino: "", distancia: "", costo: "", observaciones: "" })}>Limpiar</button>
              </div>

              {mensaje && <div className="mensaje">{mensaje}</div>}
            </form>
          </section>
        )}

        <section className="list-card" style={{ minHeight: 200 }}>
          <div className="list-header">
            <h3>{session.role === "conductor" ? `Solicitudes disponibles (${forDriver.length})` : `Mis solicitudes (${mine.length})`}</h3>
            <small className="muted">{session.role === "conductor" ? "Acepta solicitudes pendientes." : "Puedes cancelar en los primeros 2 minutos si es necesario."}</small>
          </div>

          {session.role === "conductor" ? (
            <ul className="servicios-list">
              {forDriver.filter(s => !filter || JSON.stringify(s).toLowerCase().includes(filter.toLowerCase())).map((s) => (
                <li key={s.id} className="servicio-item">
                  <div className="item-top">
                    <strong className="tipo">{s.tipo}</strong>
                    <span className="fecha">{new Date(s.creadoEn).toLocaleString()}</span>
                  </div>

                  <div className="item-body">
                    <p><strong>Cliente:</strong> {s.createdBy}</p>
                    <p><strong>De:</strong> {s.origen}</p>
                    <p><strong>A:</strong> {s.destino}</p>
                    <p><strong>Costo:</strong> ${Number(s.costo).toLocaleString("es-CO")}</p>
                    <p><strong>Estado:</strong> <span className={`badge ${s.status.toLowerCase()}`}>{s.status}</span></p>
                  </div>

                  <div className="item-actions">
                    {s.status === "Pendiente" && <button className="btn-primary" onClick={() => handleAsignar(s.id)}>Asignarme</button>}
                    {s.status === "Asignado" && s.assignedTo === session.nombre && <button className="btn-secondary" onClick={() => handleCompletar(s.id)}>Marcar completado</button>}
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <ul className="servicios-list">
              {mine.filter(s => !filter || JSON.stringify(s).toLowerCase().includes(filter.toLowerCase())).map((s) => (
                <li key={s.id} className={`servicio-item ${s.status === "Cancelado" ? "cancelado" : ""}`}>
                  <div className="item-top">
                    <strong className="tipo">{s.tipo}</strong>
                    <span className="fecha">{new Date(s.creadoEn).toLocaleString()}</span>
                  </div>

                  <div className="item-body">
                    <p><strong>De:</strong> {s.origen}</p>
                    <p><strong>A:</strong> {s.destino}</p>
                    <p><strong>Distancia:</strong> {s.distancia} km</p>
                    <p><strong>Costo:</strong> ${Number(s.costo).toLocaleString("es-CO")}</p>
                    <p><strong>Estado:</strong> <span className={`badge ${s.status.toLowerCase()}`}>{s.status}</span>{s.assignedTo ? ` — ${s.assignedTo}` : ""}</p>
                    {s.status === "Pendiente" && canCancel(s) && <p className="small">Cancelar disponible: <strong>{remainingTime(s)}</strong></p>}
                    {s.observaciones && <p className="obs"><strong>Observaciones:</strong> {s.observaciones}</p>}
                  </div>

                  <div className="item-actions">
                    {s.status === "Pendiente" && canCancel(s) && <button className="btn-danger" onClick={() => handleCancel(s.id)}>Cancelar</button>}
                    {s.status === "Asignado" && s.assignedDriver && <button className="btn-primary" onClick={() => openDriverProfile(s.assignedDriver)}>Ver conductor</button>}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      </main>

      {driverProfile && (
        <div className="modal-overlay" role="dialog" aria-modal="true" onClick={closeDriverProfile}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Conductor: {driverProfile.nombre}</h3>
              <button className="btn-close" onClick={closeDriverProfile}>✖</button>
            </div>

            <div style={{ display: "flex", gap: 16 }}>
              <div style={{ width: 140, textAlign: "center" }}>
                {driverProfile.foto ? <img src={driverProfile.foto} alt="conductor" style={{ width: 120, height: 120, borderRadius: 999, objectFit: "cover", border: "4px solid #eef6ff" }} /> : <div style={{ width: 120, height: 120, borderRadius: 999, background: "#f3f6fb", display: "flex", alignItems: "center", justifyContent: "center", color: "#6b7280" }}>Sin foto</div>}
                <div style={{ marginTop: 8, fontWeight: 700 }}>{driverProfile.nombre}</div>
                <div style={{ color: "#6b7280", fontSize: 13 }}>{driverProfile.email}</div>
              </div>

              <div style={{ flex: 1 }}>
                <p><strong>Teléfono:</strong> {driverProfile.telefono || "—"}</p>
                <p><strong>Licencia:</strong> {driverProfile.licencia || "—"}</p>
                <p><strong>Vehículo:</strong> {driverProfile.vehiculo || "—"}</p>
                <p style={{ marginTop: 8 }}><strong>Reseñas / Calificación:</strong></p>
                <p style={{ color: "#6b7280" }}>{driverProfile.reviews ? driverProfile.reviews : "Sin reseñas aún."}</p>
                <div style={{ marginTop: 12 }}>
                  <button className="btn-secondary" onClick={closeDriverProfile}>Cerrar</button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
// ...existing code...