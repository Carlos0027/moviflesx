import React from "react";
import { Link } from "react-router-dom";
import "../Styles/Home.css";

export default function Home() {
  const session = JSON.parse(localStorage.getItem("moviflexxSession") || "null");
  const solicitudes = JSON.parse(localStorage.getItem("solicitudesMoviflexx") || "[]");
  const pagos = JSON.parse(localStorage.getItem("pagosMoviflexx") || "[]");
  const viajes = JSON.parse(localStorage.getItem("viajesMoviflexx") || "[]");
  const users = JSON.parse(localStorage.getItem("usersMoviflexx") || "[]");

  const recent = (arr) => (Array.isArray(arr) ? arr.slice(0, 3) : []);

  return (
    <div className="home-page">
      <header className="home-hero">
        <div>
          <h1>Bienvenido{session ? `, ${session.nombre}` : ""} — Moviflexx</h1>
          <p className="lead">Solicita viajes, revisa pagos y gestiona tu perfil de forma rápida.</p>

          {/* Si no hay sesión, mostrar CTA a registrarse (no redirige automáticamente) */}
          {!session ? (
            <div className="hero-actions">
              <Link to="/register" className="btn btn-primary">Crear cuenta</Link>
              <Link to="/login" className="btn btn-outline">Iniciar sesión</Link>
            </div>
          ) : (
            <div className="hero-actions">
              <Link to="/servicios" className="btn btn-primary">Solicitar servicio</Link>
              <Link to="/perfil" className="btn btn-outline">Mi perfil</Link>
              <Link to="/pagos" className="btn btn-secondary">Pagos</Link>
            </div>
          )}
        </div>

        <div className="hero-stats" role="group" aria-label="Estadísticas rápidas">
          <div className="stat">
            <div className="stat-num">{solicitudes.length}</div>
            <div className="stat-label">Solicitudes</div>
          </div>
          <div className="stat">
            <div className="stat-num">{pagos.length}</div>
            <div className="stat-label">Pagos</div>
          </div>
          <div className="stat">
            <div className="stat-num">{viajes.length}</div>
            <div className="stat-label">Viajes</div>
          </div>
          <div className="stat">
            <div className="stat-num">{users.length}</div>
            <div className="stat-label">Cuentas</div>
          </div>
        </div>
      </header>

      <main className="home-content">
        <section className="home-card">
          <h3>Últimas solicitudes</h3>
          {recent(solicitudes).length === 0 ? (
            <p className="empty">No hay solicitudes recientes. Crea una nueva en "Solicitar servicio".</p>
          ) : (
            <ul className="mini-list">
              {recent(solicitudes).map((s) => (
                <li key={s.id}>
                  <div className="ml-top">
                    <strong>{s.tipo}</strong> • <span className="muted">{new Date(s.creadoEn).toLocaleString()}</span>
                  </div>
                  <div className="ml-body">{s.origen} → {s.destino} • <strong>${Number(s.costo).toLocaleString("es-CO")}</strong></div>
                </li>
              ))}
            </ul>
          )}
          <div className="card-actions">
            <Link to="/solicitudes" className="btn btn-link">Ver todas</Link>
          </div>
        </section>

        <section className="home-card">
          <h3>Acciones rápidas</h3>
          <div className="quick-grid">
            <Link to="/servicios" className="quick">📍 Nueva solicitud</Link>
            <Link to="/viajes" className="quick">🧭 Mis viajes</Link>
            <Link to="/vehiculos" className="quick">🚘 Vehículos</Link>
            <Link to="/perfil" className="quick">📝 Editar perfil</Link>
          </div>
        </section>
      </main>

      <footer className="home-foot">
        <small>© 2025 Moviflexx</small>
      </footer>
    </div>
  );
}