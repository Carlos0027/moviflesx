// ...existing code...
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import "../Styles/Auth.css";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const navigate = useNavigate();

  const handleLogin = (e) => {
    e.preventDefault();

    // Leer usuario guardado desde Register (clave unificada)
    const storedUser = JSON.parse(localStorage.getItem("moviflexxUser"));

    if (!storedUser) {
      alert("⚠️ No hay usuarios registrados.");
      return;
    }

    if (email === storedUser.email && password === storedUser.password) {
      alert("✅ Inicio de sesión exitoso");

      // Guardar sesión activa (clave diferente para sesión)
      localStorage.setItem("moviflexxSession", JSON.stringify(storedUser));

      // Redirigir según el rol
      if (storedUser.role === "cliente") {
        navigate("/clientes", { replace: true });
      } else if (storedUser.role === "conductor") {
        navigate("/conductores", { replace: true });
      } else {
        navigate("/clientes", { replace: true });
      }
    } else {
      alert("❌ Correo o contraseña incorrectos");
    }
  };

  return (
    <div className="auth-page">
      <header className="auth-header">
        <h1 className="auth-logo">🚗 Moviflexx</h1>
      </header>

      <div className="auth-content">
        <div className="auth-left">
          <h2 className="auth-title">Inicia sesión en tu cuenta</h2>
          <p className="auth-subtitle">
            Accede a tu panel para gestionar tus servicios y viajes.
          </p>

          <form onSubmit={handleLogin} className="auth-form">
            <label>Correo electrónico</label>
            <input
              type="email"
              placeholder="correo@ejemplo.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />

            <label>Contraseña</label>
            <input
              type="password"
              placeholder="********"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />

            <button type="submit" className="btn-login">
              Iniciar sesión
            </button>
          </form>

          <p className="auth-register">
            ¿No tienes una cuenta?{" "}
            <span onClick={() => navigate("/register")} className="link-register">
              Regístrate aquí
            </span>
          </p>
        </div>

        <div className="auth-right">
          <img
            src="https://cdn-icons-png.flaticon.com/512/3097/3097144.png"
            alt="login"
            className="auth-image"
          />
        </div>
      </div>

      <footer className="auth-footer">
        <p>© 2025 Moviflexx. Todos los derechos reservados.</p>
      </footer>
    </div>
  );
}
// ...existing code...