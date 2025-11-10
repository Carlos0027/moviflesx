import React from "react";
import { Link, useNavigate } from "react-router-dom";
import "../Styles/Navbar.css";

export default function NavbarConductor() {
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem("moviflexxSession");
    navigate("/login", { replace: true });
  };

  return (
    <nav className="navbar">
      <div className="navbar-inner">
        <div className="navbar-left">
          <div className="navbar-logo" onClick={() => navigate("/")}>
            <span className="logo-emoji">🚕</span>
            <span className="logo-text">Moviflexx</span>
          </div>
        </div>

        <div className="navbar-menu">
          <ul>
            <li><Link to="/conductores" className="navlink">Inicio</Link></li>
            <li><Link to="/viajes" className="navlink">Mis Viajes</Link></li>
            <li><Link to="/" className="navlink">Inicio</Link></li>
            <li><Link to="/solicitudes" className="navlink">Solicitudes</Link></li>
            <li><Link to="/vehiculos" className="navlink">Vehículos</Link></li>
            <li><Link to="/perfil" className="navlink">Perfil</Link></li>
          </ul>
        </div>

        <div className="navbar-right">
          <button className="logout-btn" onClick={handleLogout}>🔒 Cerrar sesión</button>
        </div>
      </div>
    </nav>
  );
}