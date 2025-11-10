import React, { useEffect, useState } from "react";
import "../Styles/Recargar.css";

export default function Recargar() {
  const [session, setSession] = useState(() => JSON.parse(localStorage.getItem("moviflexxSession") || "null"));
  const [pagos, setPagos] = useState(() => {
    try { return JSON.parse(localStorage.getItem("pagosMoviflexx") || "[]"); } catch { return []; }
  });
  const [monto, setMonto] = useState("");
  const [metodo, setMetodo] = useState("Nequi");
  const [msg, setMsg] = useState("");

  useEffect(() => {
    localStorage.setItem("pagosMoviflexx", JSON.stringify(pagos));
  }, [pagos]);

  const formatMonto = (m) => `$ ${Number(m || 0).toLocaleString("es-CO")}`;

  const doRecarga = (e) => {
    e?.preventDefault();
    const n = Number(String(monto).replace(/[^0-9.]/g, ""));
    if (!session) return setMsg("Inicia sesión para recargar.");
    if (!n || n <= 0) return setMsg("Ingresa un monto válido.");
    const pago = {
      id: Date.now(),
      fecha: new Date().toISOString(),
      monto: String(Math.round(n)),
      metodo,
      estado: "Completado",
      transaccion: `R-${Date.now().toString(36).toUpperCase().slice(-8)}`,
      user: session.email || session.nombre,
    };
    const updated = [pago, ...pagos];
    setPagos(updated);

    // actualizar saldo en sesión (campo saldo)
    const newSaldo = Number(session.saldo || 0) + n;
    const newSession = { ...session, saldo: newSaldo };
    localStorage.setItem("moviflexxSession", JSON.stringify(newSession));
    // también actualizar en lista de usuarios si existe
    try {
      const users = JSON.parse(localStorage.getItem("usersMoviflexx") || "[]");
      const idx = users.findIndex((u) => u.email === (session.email));
      if (idx !== -1) {
        users[idx] = { ...users[idx], saldo: newSaldo };
        localStorage.setItem("usersMoviflexx", JSON.stringify(users));
      }
    } catch {}
    setSession(newSession);

    setMsg(`Recarga de ${formatMonto(n)} completada.`);
    setMonto("");
    setTimeout(() => setMsg(""), 3500);
  };

  const quick = (v) => {
    setMonto(String(v));
    setTimeout(doRecarga, 120);
  };

  return (
    <div className="recargar-page">
      <header className="rec-header">
        <h2>Recargar saldo</h2>
        <p className="sub">Añade saldo a tu cuenta de forma rápida.</p>
      </header>

      <main className="rec-grid">
        <section className="rec-card">
          <h3>Tu saldo</h3>
          <div className="saldo">
            {session ? formatMonto(session.saldo || 0) : "—"}
          </div>

          <form className="rec-form" onSubmit={doRecarga}>
            <label>Monto</label>
            <input value={monto} onChange={(e) => setMonto(e.target.value)} placeholder="Ej: 20000" />

            <label>Método de pago</label>
            <select value={metodo} onChange={(e) => setMetodo(e.target.value)}>
              <option>Nequi</option>
              <option>Daviplata</option>
              <option>Tarjeta</option>
            </select>

            <div className="quick-row">
              <button type="button" className="quick-btn" onClick={() => quick(5000)}>5.000</button>
              <button type="button" className="quick-btn" onClick={() => quick(10000)}>10.000</button>
              <button type="button" className="quick-btn" onClick={() => quick(20000)}>20.000</button>
              <button type="button" className="quick-btn" onClick={() => quick(50000)}>50.000</button>
            </div>

            <div className="actions">
              <button type="submit" className="btn-primary">Recargar</button>
            </div>

            {msg && <div className="rec-msg">{msg}</div>}
          </form>
        </section>

        <section className="rec-list">
          <h3>Historial de recargas</h3>
          {pagos.length === 0 ? (
            <p className="empty">Aún no hay recargas.</p>
          ) : (
            <ul className="pagos-list">
              {pagos.map((p) => (
                <li key={p.id} className="pago-item">
                  <div>
                    <div className="pago-top"><strong>{formatMonto(p.monto)}</strong> <span className="muted">• {p.metodo}</span></div>
                    <div className="pago-date">{new Date(p.fecha).toLocaleString()}</div>
                  </div>
                  <div className="pago-right">
                    <div className="trans">{p.transaccion}</div>
                    <div className={`estado ${p.estado.toLowerCase()}`}>{p.estado}</div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      </main>
    </div>
  );
}