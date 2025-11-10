import React from "react";
import NavbarConductor from "./NavbarConductor";

export default function Conductores() {
  return (
    <>
      <NavbarConductor />
      <div className="page-content">
        <h2>Bienvenido al panel del Conductor</h2>
        <p>Aquí puedes ver tus viajes, ganancias y configuraciones.</p>
      </div>
    </>
  );
}
