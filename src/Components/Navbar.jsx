import React, { useEffect, useRef, useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import "../Styles/Navbar.css";

export default function Navbar({ variant } = {}) {
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const menuRef = useRef(null);

  const session = JSON.parse(localStorage.getItem("moviflexxSession") || "null");
  const role = variant || session?.role || "guest";

  useEffect(() => {
    const onDoc = (e) => {
      if (open && menuRef.current && !menuRef.current.contains(e.target)) setOpen(false);
    };
    window.addEventListener("click", onDoc);
    return () => window.removeEventListener("click", onDoc);
  }, [open]);

  const handleLogout = () => {
    localStorage.removeItem("moviflexxSession");
    navigate("/login", { replace: true });
  };

  // Links per role
  const common = [{ to: "/", label: "Inicio" }, { to: "/perfil", label: "Perfil" }];
  const clienteLinks = [
    { to: "/servicios", label: "Servicios" },
    { to: "/recargar", label: "Recargas" },
    { to: "/pagos", label: "Pagos" },
    { to: "/viajes", label: "Mis viajes" },
  ];
  const conductorLinks = [
    { to: "/solicitudes", label: "Solicitudes" },
    { to: "/viajes", label: "Mis viajes" },
    { to: "/vehiculos", label: "Vehículos" },
    { to: "/pagos", label: "Pagos" },
  ];

  let links = [...common];
  if (role === "cliente") links = [...links.slice(0,1), ...clienteLinks, ...links.slice(1)];
  else if (role === "conductor") links = [...links.slice(0,1), ...conductorLinks, ...links.slice(1)];

  const logoEmoji = variant === "conductor" ? "🚕" : variant === "cliente" ? "🚗" : "🚘";

  return (
    <header className="navbar" role="banner">
      <div className="navbar-inner">
        <div className="navbar-left">
          <button
            className={`navbar-toggle ${open ? "open" : ""}`}
            aria-label="Abrir menú"
            aria-expanded={open}
            onClick={() => setOpen((v) => !v)}
          >
            <span className="hamburger" />
          </button>

          <div className="navbar-logo" onClick={() => navigate("/")}>
            <span className="logo-emoji">{logoEmoji}</span>
            <span className="logo-text">Moviflexx</span>
          </div>
        </div>

        <nav className={`navbar-menu ${open ? "show" : ""}`} ref={menuRef} aria-label="Navegación principal">
          <ul>
            {links.map((l) => (
              <li key={l.to}>
                <NavLink
                  to={l.to}
                  className={({ isActive }) => (isActive ? "navlink active" : "navlink")}
                  onClick={() => setOpen(false)}
                >
                  {l.label}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>

        <div className="navbar-right">
          {session ? (
            <>
              <div className="user-info" title={session.email || ""}>
                <div className="user-name">{session.nombre || session.email}</div>
                <div className="user-role">{session.role || ""}</div>
              </div>
              <button className="logout-btn" onClick={handleLogout}>🔒 Cerrar sesión</button>
            </>
          ) : (
            <div className="auth-links">
              <NavLink to="/login" className="navlink">Iniciar sesión</NavLink>
              <NavLink to="/register" className="navlink btn-outline">Registrarse</NavLink>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}