// ...existing code...
import React, { useEffect, useState } from "react";
import "../Styles/Servicios.css";

const STORAGE_KEY = "solicitudesMoviflexx";

export default function Solicitudes() {
  const session = JSON.parse(localStorage.getItem("moviflexxSession") || "null");
  const [solicitudes, setSolicitudes] = useState([]);
  const [editingRatingFor, setEditingRatingFor] = useState(null);
  const [ratingForm, setRatingForm] = useState({ score: 5, review: "" });

  useEffect(() => {
    const stored = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
    setSolicitudes(stored);
  }, []);

  const persist = (list) => {
    setSolicitudes(list);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
  };

  const handleAsignar = (id) => {
    if (!session || session.role !== "conductor") return alert("Inicia sesión como conductor.");
    const updated = solicitudes.map((s) => (s.id === id ? { ...s, status: "Asignado", assignedTo: session.nombre } : s));
    persist(updated);
  };

  const handleCompletar = (id) => {
    if (!session || session.role !== "conductor") return alert("Inicia sesión como conductor.");
    const s = solicitudes.find((x) => x.id === id);
    if (!s || s.assignedTo !== session.nombre) return alert("Sólo el conductor asignado puede completar.");
    const updated = solicitudes.map((it) => (it.id === id ? { ...it, status: "Completado", completedAt: Date.now() } : it));
    persist(updated);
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
      return { ...s, ratings: { ...s.ratings, client: { score: Number(ratingForm.score), review: ratingForm.review || ratingTemplates[0] } } };
    });
    persist(updated);
    setEditingRatingFor(null);
    alert("Calificación enviada al cliente.");
  };

  if (!session || session.role !== "conductor") {
    return (
      <div className="servicios-page">
        <div className="form-card" style={{ textAlign: "center" }}>
          <h3>Acceso</h3>
          <p>Inicia sesión como conductor para ver y aceptar solicitudes.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="servicios-page" style={{ paddingTop: 18 }}>
      <header className="servicios-header">
        <h2>Solicitudes — Popayán, Cauca</h2>
        <p className="sub">Acepta solicitudes, complétalas y califica al cliente.</p>
      </header>

      <main className="servicios-grid">
        <section className="list-card" style={{ gridColumn: "1 / -1" }}>
          <div className="list-header"><h3>Solicitudes ({solicitudes.length})</h3></div>

          {solicitudes.length === 0 ? <p className="empty">No hay solicitudes.</p> : (
            <ul className="servicios-list">
              {solicitudes.map((s) => (
                <li key={s.id} className="servicio-item">
                  <div className="item-top"><strong className="tipo">{s.tipo}</strong><span className="fecha">{new Date(s.creadoEn).toLocaleString()}</span></div>
                  <div className="item-body">
                    <p><strong>Cliente:</strong> {s.createdBy}</p>
                    <p><strong>De:</strong> {s.origen}</p>
                    <p><strong>A:</strong> {s.destino}</p>
                    <p><strong>Costo:</strong> ${s.costo}</p>
                    <p><strong>Estado:</strong> {s.status}{s.assignedTo ? ` — ${s.assignedTo}` : ""}</p>
                    {s.ratings?.client && <p><strong>Calificó al cliente:</strong> ⭐ {s.ratings.client.score} — {s.ratings.client.review}</p>}
                  </div>

                  <div className="item-actions">
                    {s.status === "Pendiente" && <button className="btn-primary" onClick={() => handleAsignar(s.id)}>Asignarme</button>}
                    {s.status === "Asignado" && s.assignedTo === session.nombre && <button className="btn-secondary" onClick={() => handleCompletar(s.id)}>Marcar completado</button>}
                  </div>

                  {editingRatingFor === s.id && (
                    <div style={{ marginTop: 10, padding: 10, background: "#f8fafc", borderRadius: 8 }}>
                      <h4>Califica al cliente</h4>
                      <label>Puntuación
                        <select value={ratingForm.score} onChange={(e) => setRatingForm((r) => ({ ...r, score: e.target.value }))}>
                          <option value={5}>5</option><option value={4}>4</option><option value={3}>3</option><option value={2}>2</option><option value={1}>1</option>
                        </select>
                      </label>
                      <label>Reseña
                        <textarea value={ratingForm.review} onChange={(e) => setRatingForm((r) => ({ ...r, review: e.target.value }))} />
                      </label>
                      <div style={{ display: "flex", gap: 8 }}>
                        {ratingTemplates.map((t, i) => <button key={i} className="btn-secondary" onClick={() => setRatingForm((r) => ({ ...r, review: t }))}>{t.split(" ")[0]}</button>)}
                        <button className="btn-primary" onClick={() => submitRating(s.id)}>Enviar</button>
                        <button className="btn-link" onClick={() => setEditingRatingFor(null)}>Cerrar</button>
                      </div>
                    </div>
                  )}
                </li>
              ))}
            </ul>
          )}
        </section>
      </main>
    </div>
  );
}
// ...existing code...