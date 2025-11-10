// ...existing code...
import React, { useEffect, useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import "../Styles/Perfil.css";

export default function Perfil() {
  const [user, setUser] = useState(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [switchOpen, setSwitchOpen] = useState(false);
  const [form, setForm] = useState({});
  const [users, setUsers] = useState([]);
  const [newUserForm, setNewUserForm] = useState({ nombre: "", email: "", password: "", role: "cliente" });
  const [savedMsg, setSavedMsg] = useState("");
  const menuRef = useRef(null);
  const modalRef = useRef(null);
  const switchRef = useRef(null);
  const fileInputRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    const session = JSON.parse(localStorage.getItem("moviflexxSession") || "null");
    const stored = JSON.parse(localStorage.getItem("usersMoviflexx") || "[]");
    setUsers(stored);
    if (session) {
      setUser(session);
      setForm({
        nombre: session.nombre || "",
        telefono: session.telefono || "",
        licencia: session.licencia || "",
        vehiculo: session.vehiculo || "",
        direccion: session.direccion || "",
        bio: session.bio || "",
        facebook: session.facebook || "",
        instagram: session.instagram || "",
        foto: session.foto || "",
        role: session.role || "cliente",
      });
    } else {
      navigate("/login", { replace: true });
    }
  }, [navigate]);

  useEffect(() => {
    const onDoc = (e) => {
      if (menuOpen && menuRef.current && !menuRef.current.contains(e.target)) setMenuOpen(false);
    };
    document.addEventListener("click", onDoc);
    return () => document.removeEventListener("click", onDoc);
  }, [menuOpen]);

  const showSaved = (msg) => {
    setSavedMsg(msg);
    setTimeout(() => setSavedMsg(""), 3000);
  };

  const handleLogout = () => {
    localStorage.removeItem("moviflexxSession");
    navigate("/login", { replace: true });
  };

  const handleEditOpen = () => {
    setMenuOpen(false);
    setEditOpen(true);
  };

  const handleChange = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const handleFile = (e) => {
    const f = e.target.files?.[0];
    if (!f) return;
    const reader = new FileReader();
    reader.onload = () => setForm((s) => ({ ...s, foto: reader.result }));
    reader.readAsDataURL(f);
  };

  const saveProfile = (e) => {
    e.preventDefault();
    if (!user) return;
    // simple validation
    if (!form.nombre || !form.role) return alert("Nombre y rol son obligatorios.");
    const updated = { ...user, ...form };
    // update session
    localStorage.setItem("moviflexxSession", JSON.stringify(updated));
    // update users list if exists
    const copy = JSON.parse(localStorage.getItem("usersMoviflexx") || "[]");
    const idx = copy.findIndex((u) => u.email === user.email);
    if (idx !== -1) {
      copy[idx] = { ...copy[idx], ...form };
      localStorage.setItem("usersMoviflexx", JSON.stringify(copy));
      setUsers(copy);
    }
    setUser(updated);
    setEditOpen(false);
    showSaved("Perfil actualizado.");
  };

  // Switch account modal: list and add (keeps user inside app)
  const openSwitchModal = () => {
    setMenuOpen(false);
    const stored = JSON.parse(localStorage.getItem("usersMoviflexx") || "[]");
    setUsers(stored);
    setSwitchOpen(true);
  };

  const switchToUser = (u) => {
    const sessionObj = {
      nombre: u.nombre,
      email: u.email,
      role: u.role,
      telefono: u.telefono || "",
      foto: u.foto || "",
      licencia: u.licencia || "",
      vehiculo: u.vehiculo || "",
      direccion: u.direccion || "",
      bio: u.bio || "",
      facebook: u.facebook || "",
      instagram: u.instagram || "",
    };
    localStorage.setItem("moviflexxSession", JSON.stringify(sessionObj));
    setUser(sessionObj);
    setForm((_) => ({ ...sessionObj }));
    setSwitchOpen(false);
    showSaved(`Sesión cambiada a ${u.nombre}`);
  };

  const handleNewUserChange = (e) => setNewUserForm((s) => ({ ...s, [e.target.name]: e.target.value }));

  const addNewUser = (e) => {
    e.preventDefault();
    const { nombre, email, password, role } = newUserForm;
    if (!nombre || !email || !password) return alert("Completa nombre, email y contraseña.");
    const stored = JSON.parse(localStorage.getItem("usersMoviflexx") || "[]");
    if (stored.find((x) => x.email === email)) return alert("El email ya existe.");
    const nuevo = { id: Date.now(), nombre, email, password, role };
    stored.unshift(nuevo);
    localStorage.setItem("usersMoviflexx", JSON.stringify(stored));
    setUsers(stored);
    switchToUser(nuevo);
    setNewUserForm({ nombre: "", email: "", password: "", role: "cliente" });
  };

  if (!user) return <p className="loading">Cargando perfil...</p>;

  return (
    <div className="perfil-page">
      <header className="perfil-header">
        <h1>🚗 Moviflexx</h1>

        <div className="perfil-header-actions" ref={menuRef}>
          <button
            className="gear-btn"
            aria-haspopup="true"
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((v) => !v)}
            title="Opciones"
          >
            ⚙️
          </button>

          {menuOpen && (
            <div className="gear-menu" role="menu">
              <button className="menu-item" onClick={handleEditOpen}>✏️ Editar perfil</button>
              <button className="menu-item" onClick={() => { setMenuOpen(false); navigate("/perfil"); }}>🔍 Ver perfil</button>
              <div className="menu-sep" />
              <button className="menu-item" onClick={openSwitchModal}>🔁 Cambiar / Agregar cuenta</button>
              <button className="menu-item danger" onClick={handleLogout}>🔒 Cerrar sesión</button>
            </div>
          )}
        </div>
      </header>

      <main className="perfil-container">
        <div className="perfil-card">
          <div className="perfil-photo">
            {user.foto ? <img src={user.foto} alt="Foto de perfil" /> : <div className="no-photo">Sin Foto</div>}
            <div className="photo-badge">{user.role === "conductor" ? "Conductor" : "Cliente"}</div>
          </div>

          <div className="perfil-info">
            <h2>{user.nombre}</h2>
            <p className="muted"><strong>Correo:</strong> {user.email}</p>
            <p className="muted"><strong>Teléfono:</strong> {user.telefono || "—"}</p>
            <p className="muted"><strong>Dirección:</strong> {user.direccion || "—"}</p>
            {user.bio && <p className="bio">{user.bio}</p>}

            <div className="socials">
              {user.facebook && <a href={user.facebook} target="_blank" rel="noreferrer">Facebook</a>}
              {user.instagram && <a href={user.instagram} target="_blank" rel="noreferrer">Instagram</a>}
            </div>
          </div>
        </div>

        <div className="perfil-actions">
          {user.role === "cliente" ? (
            <>
              <button className="btn-primary" onClick={() => navigate("/servicios")}>🚕 Pedir Servicio</button>
              <button className="btn-secondary" onClick={() => navigate("/recargar")}>💳 Recargar Saldo</button>
            </>
          ) : (
            <>
              <button className="btn-primary" onClick={() => navigate("/viajes")}>📍 Ver Viajes</button>
              <button className="btn-secondary" onClick={() => navigate("/vehiculos")}>🚘 Mis Vehículos</button>
            </>
          )}

          <button className="btn-outline" onClick={handleLogout}>Cerrar sesión</button>
        </div>

        {savedMsg && <div className="saved-toast">{savedMsg}</div>}
      </main>

      <footer className="perfil-footer">
        <p>© 2025 Moviflexx. Todos los derechos reservados.</p>
      </footer>

      {/* Edit profile modal (ampliado, más opciones) */}
      {editOpen && (
        <div className="modal-overlay" role="dialog" aria-modal="true">
          <div className="modal" ref={modalRef}>
            <div className="modal-header">
              <h3>Editar perfil</h3>
              <button className="btn-close" onClick={() => setEditOpen(false)}>✖</button>
            </div>

            <form onSubmit={saveProfile} className="edit-form">
              <div className="profile-editor">
                <div className="editor-left">
                  <div className="avatar-preview">
                    {form.foto ? <img src={form.foto} alt="preview" /> : <div className="no-photo small">Vista previa</div>}
                  </div>

                  <div className="avatar-actions">
                    <input ref={fileInputRef} type="file" accept="image/*" id="file" style={{ display: "none" }} onChange={handleFile} />
                    <button type="button" className="btn-outline" onClick={() => fileInputRef.current?.click()}>Subir foto</button>
                    <button type="button" className="btn-outline" onClick={() => setForm((f) => ({ ...f, foto: "" }))}>Eliminar foto</button>

                    <label className="mt-8">O usar URL
                      <input name="foto" value={form.foto} onChange={handleChange} placeholder="https://..." />
                    </label>
                  </div>
                </div>

                <div className="editor-right">
                  <div className="grid-2">
                    <label>Nombre
                      <input name="nombre" value={form.nombre} onChange={handleChange} />
                    </label>

                    <label>Rol
                      <select name="role" value={form.role} onChange={handleChange}>
                        <option value="cliente">Cliente</option>
                        <option value="conductor">Conductor</option>
                      </select>
                    </label>
                  </div>

                  <div className="grid-2">
                    <label>Teléfono
                      <input name="telefono" value={form.telefono} onChange={handleChange} />
                    </label>

                    <label>Licencia (si aplica)
                      <input name="licencia" value={form.licencia} onChange={handleChange} />
                    </label>
                  </div>

                  <label>Vehículo
                    <input name="vehiculo" value={form.vehiculo} onChange={handleChange} />
                  </label>

                  <label>Dirección
                    <input name="direccion" value={form.direccion} onChange={handleChange} />
                  </label>

                  <label>Bio (presentación)
                    <textarea name="bio" value={form.bio} onChange={handleChange} maxLength={300} />
                  </label>

                  <div className="grid-2">
                    <label>Facebook (URL)
                      <input name="facebook" value={form.facebook} onChange={handleChange} />
                    </label>

                    <label>Instagram (URL)
                      <input name="instagram" value={form.instagram} onChange={handleChange} />
                    </label>
                  </div>

                  <div className="modal-actions">
                    <button type="submit" className="btn-primary">Guardar cambios</button>
                    <button type="button" className="btn-link" onClick={() => setEditOpen(false)}>Cancelar</button>
                  </div>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Switch / Add account modal */}
      {switchOpen && (
        <div className="modal-overlay" role="dialog" aria-modal="true">
          <div className="switch-modal" ref={switchRef}>
            <div className="modal-header">
              <h3>Cambiar o agregar cuenta</h3>
              <button className="btn-close" onClick={() => setSwitchOpen(false)}>✖</button>
            </div>

            <div className="switch-content">
              <div className="users-list">
                <h4>Usuarios existentes</h4>
                {users.length === 0 ? <p className="empty">No hay usuarios registrados.</p> : (
                  <ul>
                    {users.map((u) => (
                      <li key={u.email} className="user-row">
                        <div>
                          <strong>{u.nombre}</strong>
                          <div className="small">{u.email} • {u.role}</div>
                        </div>
                        <div className="user-actions">
                          <button className="btn-primary small" onClick={() => switchToUser(u)}>Usar</button>
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              <div className="new-user">
                <h4>Agregar nuevo usuario</h4>
                <form onSubmit={addNewUser}>
                  <label>Nombre
                    <input name="nombre" value={newUserForm.nombre} onChange={handleNewUserChange} />
                  </label>
                  <label>Email
                    <input name="email" type="email" value={newUserForm.email} onChange={handleNewUserChange} />
                  </label>
                  <label>Contraseña
                    <input name="password" type="password" value={newUserForm.password} onChange={handleNewUserChange} />
                  </label>
                  <label>Rol
                    <select name="role" value={newUserForm.role} onChange={handleNewUserChange}>
                      <option value="cliente">Cliente</option>
                      <option value="conductor">Conductor</option>
                    </select>
                  </label>

                  <div className="modal-actions">
                    <button type="submit" className="btn-primary">Crear y usar</button>
                    <button type="button" className="btn-link" onClick={() => setNewUserForm({ nombre: "", email: "", password: "", role: "cliente" })}>Limpiar</button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
// ...existing code...