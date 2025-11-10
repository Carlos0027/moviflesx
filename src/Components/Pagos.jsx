import React, { useEffect, useState } from "react";
import "../Styles/Pagos.css";

export default function Pagos() {
  const DEFAULT = [
    { fecha: "2025-11-08 14:00", monto: "25000", metodo: "Nequi", estado: "Completado", transaccion: "TX-12A45BCD" },
    { fecha: "2025-11-07 09:12", monto: "48000", metodo: "Daviplata", estado: "Completado", transaccion: "TX-99W45ZQP" },
  ];

  const [pagos, setPagos] = useState(() => {
    try {
      const stored = JSON.parse(localStorage.getItem("pagosMoviflexx") || "null");
      return Array.isArray(stored) && stored.length ? stored : DEFAULT;
    } catch {
      return DEFAULT;
    }
  });

  useEffect(() => {
    localStorage.setItem("pagosMoviflexx", JSON.stringify(pagos));
  }, [pagos]);

  const formatMonto = (m) => `$ ${Number(m || 0).toLocaleString("es-CO")}`;

  const statusClass = (s) => `estado ${String(s || "").toLowerCase().replace(/\s+/g, "-")}`;

  return (
    <div className="pagos-container">
      <h2>💳 Historial de Pagos</h2>

      {pagos.length === 0 ? (
        <p className="sin-pagos">Aún no tienes pagos registrados.</p>
      ) : (
        <div className="table-wrap">
          <table className="tabla-pagos">
            <thead>
              <tr>
                <th>Fecha</th>
                <th>Monto</th>
                <th>Método</th>
                <th>Estado</th>
                <th>Transacción</th>
              </tr>
            </thead>
            <tbody>
              {pagos.map((p) => (
                <tr key={p.transaccion}>
                  <td>{p.fecha}</td>
                  <td>{formatMonto(p.monto)}</td>
                  <td>{p.metodo}</td>
                  <td><span className={statusClass(p.estado)}>{p.estado}</span></td>
                  <td>{p.transaccion}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}