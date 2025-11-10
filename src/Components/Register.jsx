// ...existing code...
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import "../Styles/Auth.css";

export default function Register() {
  const [step, setStep] = useState(1);
  const [role, setRole] = useState("");
  const [form, setForm] = useState({
    nombre: "",
    email: "",
    telefono: "",
    password: "",
    confirmPassword: "",
    licencia: "",
    vehiculo: "",
    foto: null,
  });

  const navigate = useNavigate();

  const handleChange = (e) => {
    const { name, value, files } = e.target;
    setForm({ ...form, [name]: files ? files[0] : value });
  };

  const nextStep = () => {
    if (step === 2) {
      const { nombre, email, telefono, password, confirmPassword } = form;
      if (!nombre || !email || !telefono || !password || !confirmPassword) {
        alert("⚠️ Completa todos los campos personales.");
        return;
      }

      if (password !== confirmPassword) {
        alert("❌ Las contraseñas no coinciden.");
        return;
      }
    }

    if (step === 3) {
      if (role === "conductor") {
        const { licencia, vehiculo } = form;
        if (!licencia || !vehiculo) {
          alert("⚠️ Debes ingresar tu licencia y vehículo.");
          return;
        }
      } else {
        if (!form.foto) {
          alert("⚠️ Debes subir una foto de perfil.");
          return;
        }
      }
    }

    setStep((prev) => prev + 1);
  };

  const prevStep = () => setStep((prev) => prev - 1);

  const saveUserAndRedirect = (userData) => {
    localStorage.setItem("moviflexxUser", JSON.stringify(userData));
    alert("✅ Registro completado correctamente. Serás redirigido al login...");
    navigate("/login", { replace: true });
  };

  const handleRegister = (e) => {
    e.preventDefault();

    if (!role || !form.nombre || !form.email || !form.telefono || !form.password) {
      alert("⚠️ Faltan datos para completar el registro.");
      return;
    }

    if (role === "conductor" && (!form.licencia || !form.vehiculo)) {
      alert("⚠️ Debes completar la información del conductor.");
      return;
    }

    if (role === "cliente" && !form.foto) {
      alert("⚠️ Sube una foto de perfil antes de continuar.");
      return;
    }

    const baseUser = {
      role,
      nombre: form.nombre,
      email: form.email,
      telefono: form.telefono,
      password: form.password,
      licencia: form.licencia,
      vehiculo: form.vehiculo,
      foto: null,
    };

    if (form.foto && form.foto instanceof File) {
      // Convertir imagen a dataURL para guardar en localStorage
      const reader = new FileReader();
      reader.onload = () => {
        const userData = { ...baseUser, foto: reader.result };
        saveUserAndRedirect(userData);
      };
      reader.onerror = () => {
        alert("❌ Error al procesar la imagen.");
      };
      reader.readAsDataURL(form.foto);
    } else {
      saveUserAndRedirect(baseUser);
    }
  };

  return (
    <div className="register-content">
      <div className="register-card">
        <h1 className="register-title">🚗 Registro Moviflexx</h1>

        <div className="step-indicator">
          {[1, 2, 3, 4].map((n) => (
            <React.Fragment key={n}>
              <div className={`step ${step >= n ? "active" : ""}`}>{n}</div>
              {n < 4 && <div className={`line ${step > n ? "active" : ""}`}></div>}
            </React.Fragment>
          ))}
        </div>

        {step === 1 && (
          <div className="step-content fade-in">
            <h3>Selecciona tu rol</h3>
            <p>¿Cómo deseas registrarte en Moviflexx?</p>
            <div className="roles">
              <button
                className={`btn cliente ${role === "cliente" ? "selected" : ""}`}
                onClick={() => {
                  setRole("cliente");
                  setStep(2);
                }}
              >
                🧍 Soy Cliente
              </button>
              <button
                className={`btn conductor ${role === "conductor" ? "selected" : ""}`}
                onClick={() => {
                  setRole("conductor");
                  setStep(2);
                }}
              >
                🚘 Soy Conductor
              </button>
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="step-content fade-in">
            <h3>Información Personal</h3>
            <form className="form-step" onSubmit={(e) => e.preventDefault()}>
              <label>Nombre completo</label>
              <input name="nombre" value={form.nombre} onChange={handleChange} required />

              <label>Correo electrónico</label>
              <input
                name="email"
                type="email"
                placeholder="correo@ejemplo.com"
                value={form.email}
                onChange={handleChange}
                required
              />

              <label>Teléfono</label>
              <input
                name="telefono"
                placeholder="+57 300 000 0000"
                value={form.telefono}
                onChange={handleChange}
                required
              />

              <label>Contraseña</label>
              <input
                name="password"
                type="password"
                placeholder="********"
                value={form.password}
                onChange={handleChange}
                required
              />

              <label>Confirmar Contraseña</label>
              <input
                name="confirmPassword"
                type="password"
                placeholder="********"
                value={form.confirmPassword}
                onChange={handleChange}
                required
              />
            </form>

            <div className="step-nav">
              <button onClick={() => setStep(1)}>Atrás</button>
              <button onClick={nextStep}>Siguiente</button>
            </div>

            <p className="auth-register">
              ¿Ya tienes cuenta?{" "}
              <span onClick={() => navigate("/login")} style={{ cursor: "pointer", color: "#007bff" }}>
                Inicia sesión aquí
              </span>
            </p>
          </div>
        )}

        {step === 3 && (
          <div className="step-content fade-in">
            {role === "conductor" ? (
              <>
                <h3>Datos del Vehículo</h3>
                <form className="form-step" onSubmit={(e) => e.preventDefault()}>
                  <label>Número de licencia</label>
                  <input name="licencia" value={form.licencia} onChange={handleChange} required />

                  <label>Placa del vehículo</label>
                  <input name="vehiculo" value={form.vehiculo} onChange={handleChange} required />
                </form>
              </>
            ) : (
              <>
                <h3>Sube tu foto de perfil</h3>
                <input type="file" name="foto" accept="image/*" onChange={handleChange} />
                {form.foto && (
                  <img src={URL.createObjectURL(form.foto)} alt="preview" className="foto-preview" />
                )}
              </>
            )}
            <div className="step-nav">
              <button onClick={prevStep}>Atrás</button>
              <button onClick={nextStep}>Siguiente</button>
            </div>
          </div>
        )}

        {step === 4 && (
          <div className="step-content fade-in">
            <h3>Confirmación</h3>
            <ul className="confirm-list">
              <li><strong>Rol:</strong> {role}</li>
              <li><strong>Nombre:</strong> {form.nombre}</li>
              <li><strong>Email:</strong> {form.email}</li>
              <li><strong>Teléfono:</strong> {form.telefono}</li>
              {role === "conductor" && (
                <>
                  <li><strong>Licencia:</strong> {form.licencia}</li>
                  <li><strong>Vehículo:</strong> {form.vehiculo}</li>
                </>
              )}
            </ul>
            <div className="step-nav">
              <button onClick={prevStep}>Atrás</button>
              <button onClick={handleRegister}>Finalizar Registro</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
// ...existing code...