import React from "react";
import NavbarCliente from "./NavbarCliente";

export default function Clientes() {
  const usuario = JSON.parse(localStorage.getItem("usuarioMoviflexx"));

  return (
    <>
      <NavbarCliente />
      <div className="page-content">
        <h2>👋 Bienvenido, {usuario?.nombre || "Cliente"}!</h2>
        <p>Desde aquí puedes solicitar servicios, ver tus pagos y contactar conductores.</p>
      </div>
    </>
  );
}
