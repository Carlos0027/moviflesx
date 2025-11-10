import React, { useEffect, useState } from "react";
import "../Styles/MisViajes.css";

export default function MisViajes() {
  const session = JSON.parse(localStorage.getItem("moviflexxSession") || "null");
  const DEFAULT = [
    { id: 1, fecha: "2025-11-08 14:00", origen: "Parque Caldas", destino: "Hospital", costo: "12000", estado: "Completado", conductor: "Juan Pérez", cliente: "cliente@ejemplo.com" },
    { id: 2, fecha: "2025-11-09 09:30", origen: "Universidad del Cauca", destino: "Terminal", costo: "8000", estado: "Asignado", conductor: "María López", cliente: "otro@ejemplo.com" },
  ];

  const [viajes, setViajes] = useState(() => {
    try {
      const s = JSON.parse(localStorage.getItem("viajesMoviflexx") || "null");
      return Array.isArray(s) && s.length ? s : DEFAULT;
    } catch {
      return DEFAULT;
    }
  });
  const [filter, setFilter] = useState("");

  useEffect(() => {
    localStorage.setItem("viajesMoviflexx", JSON.stringify(viajes));
  }, [viajes]);

  const save = (list) => {
    setViajes(list);
    localStorage.setItem("viajesMoviflexx", JSON.stringify(list));
  };

  const marcarCompletado = (id) => {
    save(viajes.map(v => v.id === id ? { ...v, estado: "Completado", completadoEn: Date.now() } : v));
  };

  const visible = viajes.filter(v => {
    if (!session) return true;
    if (session.role === "conductor") {
      // mostrar viajes asignados al conductor (por nombre o email)
      return String(v.conductor || "").toLowerCase().includes(String(session.nombre || session.email || "").toLowerCase());
    }
    // cliente: mostrar viajes donde cliente coincide
    return String(v.cliente || "").toLowerCase().includes(String(session.email || session.nombre || "").toLowerCase());
  }).filter(v => {
    if (!filter) return true;
    return JSON.stringify(v).toLowerCase().includes(filter.toLowerCase());
  });

  return (
    <div className="misviajes-page">
      <header className="mv-header">
        <h2>📍 Mis viajes</h2>
        <input className="mv-search" placeholder="Buscar por origen, destino, estado..." value={filter} onChange={e => setFilter(e.target.value)} />
      </header>

      <main className="mv-list">
        {visible.length === 0 ? (
          <div className="mv-empty">No hay viajes para mostrar.</div>
        ) : (
          visible.map(v => (
            <article className="mv-card" key={v.id}>
              <div className="mv-left">
                <div className="mv-fecha">{v.fecha}</div>
                <div className="mv-ruta"><strong>{v.origen}</strong> → <strong>{v.destino}</strong></div>
                <div className="mv-meta">Costo: <span className="mv-costo">${Number(v.costo).toLocaleString("es-CO")}</span> • Estado: <span className={`mv-estado ${v.estado.toLowerCase()}`}>{v.estado}</span></div>
              </div>

              <div className="mv-right">
                <div className="mv-personal">Conductor: {v.conductor || "—"}</div>
                <div className="mv-personal">Cliente: {v.cliente || "—"}</div>

                {v.estado !== "Completado" && session && session.role === "conductor" && (
                  <button className="mv-btn" onClick={() => marcarCompletado(v.id)}>Marcar completado</button>
                )}
              </div>
            </article>
          ))
        )}
      </main>
    </div>
  );
}