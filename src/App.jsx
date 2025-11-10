import React from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Navbar from "./Components/Navbar";
import Home from "./Components/Home";
import Login from "./Components/Login";
import Register from "./Components/Register";
import Perfil from "./Components/Perfil";
import Servicios from "./Components/Servicios";
import Solicitudes from "./Components/Solicitudes";
import Pagos from "./Components/Pagos";
import MisViajes from "./Components/MisViajes";
import Vehiculos from "./Components/Vehiculos";
import Recargar from "./Components/Recargar";

export default function App() {
  return (
    <Router>
      <Navbar />
      <Routes>
        {/* La raíz muestra Home — no hay redirect automático */}
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/perfil" element={<Perfil />} />
        <Route path="/servicios" element={<Servicios />} />
        <Route path="/solicitudes" element={<Solicitudes />} />
        <Route path="/pagos" element={<Pagos />} />
        <Route path="/viajes" element={<MisViajes />} />
        <Route path="/vehiculos" element={<Vehiculos />} />
        <Route path="/recargar" element={<Recargar />} />
      </Routes>
    </Router>
  );
}