import React, { useState } from "react";
import "../Styles/Auth.css";

export default function RegisterConductor() {
  const [form, setForm] = useState({
    nombre: "",
    cedula: "",
    telefono: "",
    vehiculo: "",
    email: "",
    password: "",
  });

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = (e) => {
    e.preventDefault();
    alert(`Conductor ${form.nombre} registrado exitosamente 🚗`);
  };

  return (
    <div className="auth-container">
      <div className="auth-box">
        <h2>Registro Conductor</h2>
        <form onSubmit={handleSubmit}>
          <input name="nombre" className="auth-input" placeholder="Nombre completo" onChange={handleChange} required />
          <input name="cedula" className="auth-input" placeholder="Cédula" onChange={handleChange} required />
          <input name="telefono" className="auth-input" placeholder="Teléfono" onChange={handleChange} required />
          <input name="vehiculo" className="auth-input" placeholder="Tipo de vehículo" onChange={handleChange} required />
          <input name="email" type="email" className="auth-input" placeholder="Correo electrónico" onChange={handleChange} required />
          <input name="password" type="password" className="auth-input" placeholder="Contraseña" onChange={handleChange} required />
          <button className="auth-btn" type="submit">Registrarse</button>
        </form>
      </div>
    </div>
  );
}
