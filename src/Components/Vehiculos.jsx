// ...existing code...
import React, { useEffect, useState } from "react";
import "../Styles/Vehiculos.css";

const STORAGE_KEY = "vehiculosMoviflexx";

export default function Vehiculos() {
  const session = JSON.parse(localStorage.getItem("moviflexxSession") || "null");
  const [vehiculos, setVehiculos] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({
    placa: "",
    marca: "",
    modelo: "",
    anio: "",
    color: "",
    tipo: "",
    licencia: "",
    foto: "",
  });
  const [openMenuFor, setOpenMenuFor] = useState(null);

  useEffect(() => {
    const stored = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
    setVehiculos(stored);
  }, []);

  const persist = (list) => {
    setVehiculos(list);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
  };

  const openNew = () => {
    setEditing(null);
    setForm({ placa: "", marca: "", modelo: "", anio: "", color: "", tipo: "", licencia: "", foto: "" });
    setShowForm(true);
  };

  const openEdit = (v) => {
    setEditing(v.id);
    setForm({ placa: v.placa, marca: v.marca, modelo: v.modelo, anio: v.anio, color: v.color, tipo: v.tipo, licencia: v.licencia, foto: v.foto || "" });
    setShowForm(true);
    setOpenMenuFor(null);
  };

  const handleChange = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const submitForm = (e) => {
    e.preventDefault();
    if (editing) {
      const updated = vehiculos.map((v) => (v.id === editing ? { ...v, ...form } : v));
      persist(updated);
    } else {
      const nuevo = { id: Date.now(), ...form, creadoEn: Date.now() };
      persist([nuevo, ...vehiculos]);
    }
    setShowForm(false);
    setEditing(null);
  };

  const handleDelete = (id) => {
    if (!confirm("Eliminar vehículo?")) return;
    persist(vehiculos.filter((v) => v.id !== id));
    setOpenMenuFor(null);
  };

  if (!session || session.role !== "conductor") {
    return (
      <div className="vehiculos-page">
        <div className="card">
          <h3>Acceso denegado</h3>
          <p>La información de vehículos sólo está disponible para conductores.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="vehiculos-page">
      <header className="vehiculos-header">
        <h2>Mis vehículos</h2>
        <div className="header-actions">
          <button className="btn-primary" onClick={openNew}>Registrar nuevo vehículo</button>
        </div>
      </header>

      <main className="vehiculos-list">
        {vehiculos.length === 0 && <div className="empty">No tienes vehículos registrados.</div>}

        {vehiculos.map((v) => (
          <article className="vehiculo-card" key={v.id}>
            <div className="vehiculo-top">
              <div className="vehiculo-info">
                <strong className="placa">{v.placa || "—"}</strong>
                <div className="meta">{v.marca} {v.modelo} • {v.anio}</div>
                <div className="detalle">Color: {v.color || "—"} • Tipo: {v.tipo || "—"}</div>
                <div className="detalle">Licencia: {v.licencia || "—"}</div>
              </div>

              <div className="vehiculo-actions">
                <button className="gear" onClick={() => setOpenMenuFor(openMenuFor === v.id ? null : v.id)} aria-label="Configuración">⚙️</button>

                {openMenuFor === v.id && (
                  <div className="menu">
                    <button className="menu-item" onClick={() => openEdit(v)}>Editar información</button>
                    <button className="menu-item" onClick={() => { openNew(); setOpenMenuFor(null); }}>Registrar nuevo vehículo</button>
                    <button className="menu-item danger" onClick={() => handleDelete(v.id)}>Eliminar vehículo</button>
                  </div>
                )}
              </div>
            </div>

            {v.foto && <img className="vehiculo-foto" src={v.foto} alt={`Foto ${v.placa}`} />}
          </article>
        ))}
      </main>

      {showForm && (
        <div className="modal">
          <form className="vehiculo-form card" onSubmit={submitForm}>
            <h3>{editing ? "Editar vehículo" : "Registrar vehículo"}</h3>

            <label>Placa<input name="placa" value={form.placa} onChange={handleChange} required /></label>
            <label>Marca<input name="marca" value={form.marca} onChange={handleChange} /></label>
            <label>Modelo<input name="modelo" value={form.modelo} onChange={handleChange} /></label>
            <div className="row-two">
              <label>Año<input name="anio" value={form.anio} onChange={handleChange} /></label>
              <label>Color<input name="color" value={form.color} onChange={handleChange} /></label>
            </div>
            <label>Tipo<input name="tipo" value={form.tipo} onChange={handleChange} /></label>
            <label>Licencia<input name="licencia" value={form.licencia} onChange={handleChange} /></label>
            <label>Foto (URL)<input name="foto" value={form.foto} onChange={handleChange} placeholder="https://..." /></label>

            <div className="form-actions">
              <button type="submit" className="btn-primary">{editing ? "Guardar cambios" : "Registrar"}</button>
              <button type="button" className="btn-link" onClick={() => { setShowForm(false); setEditing(null); }}>Cancelar</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
// ...existing code...