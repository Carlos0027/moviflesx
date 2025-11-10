import { useState } from "react";

export default function Emergencias() {
  const [emergencias, setEmergencias] = useState([]);
  const [mostrarFormulario, setMostrarFormulario] = useState(false);
  const [tipo, setTipo] = useState("");
  const [causa, setCausa] = useState("");
  const [descripcion, setDescripcion] = useState("");

  // Tipos generales de emergencia
  const tiposEmergencia = [
    "Vehicular",
    "Médica",
    "Seguridad",
    "Climática",
    "Otro"
  ];

  // Causas posibles según tipo
  const causasPorTipo = {
    Vehicular: [
      "Pinchazo de llanta",
      "Falla de frenos",
      "Motor recalentado",
      "Choque o colisión",
      "Vehículo varado",
      "Batería descargada",
    ],
    Médica: [
      "Desmayo o pérdida de conciencia",
      "Dolor fuerte o repentino",
      "Problemas respiratorios",
      "Accidente con heridos",
      "Reacción alérgica",
    ],
    Seguridad: [
      "Intento de robo",
      "Comportamiento sospechoso",
      "Agresión física o verbal",
      "Robo en curso",
      "Pérdida de pertenencias",
    ],
    Climática: [
      "Inundación en la ruta",
      "Deslizamiento de tierra",
      "Granizo o tormenta eléctrica",
      "Baja visibilidad por neblina",
    ],
    Otro: [
      "Problema con el pasajero",
      "Dificultades técnicas con la app",
      "Emergencia no especificada",
    ],
  };

  const handleReportar = (e) => {
    e.preventDefault();

    const nueva = {
      tipo,
      causa,
      descripcion,
      fecha: new Date().toLocaleString(),
      estado: "Activa",
    };

    setEmergencias([...emergencias, nueva]);
    setTipo("");
    setCausa("");
    setDescripcion("");
    setMostrarFormulario(false);
  };

  return (
    <div
      style={{
        fontFamily: "Poppins, sans-serif",
        padding: "2rem",
        background: "#f5f6fa",
        minHeight: "100vh",
      }}
    >
      <h2 style={{ textAlign: "center", color: "#004aad" }}>🚨 Reporte de Emergencias</h2>

      {/* Lista de emergencias */}
      {emergencias.length === 0 ? (
        <p style={{ textAlign: "center", color: "#666", marginTop: "2rem" }}>
          No hay emergencias registradas.
        </p>
      ) : (
        <div style={{ marginTop: "1.5rem" }}>
          {emergencias.map((e, i) => (
            <div
              key={i}
              style={{
                background: "white",
                padding: "1rem",
                borderRadius: "10px",
                boxShadow: "0 2px 8px rgba(0,0,0,0.1)",
                marginBottom: "1rem",
                borderLeft: "6px solid #004aad",
              }}
            >
              <strong>{e.tipo}</strong> - <em>{e.causa}</em>
              <p>{e.descripcion}</p>
              <small>{e.fecha}</small>
              <div
                style={{
                  marginTop: "0.4rem",
                  background: "#ff595e",
                  color: "white",
                  display: "inline-block",
                  padding: "0.3rem 0.8rem",
                  borderRadius: "6px",
                  fontSize: "0.8rem",
                }}
              >
                {e.estado}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Botón para abrir formulario */}
      {!mostrarFormulario && (
        <div style={{ textAlign: "center", marginTop: "2rem" }}>
          <button
            onClick={() => setMostrarFormulario(true)}
            style={{
              background: "#004aad",
              color: "white",
              border: "none",
              padding: "0.8rem 1.5rem",
              borderRadius: "8px",
              fontSize: "1rem",
              cursor: "pointer",
            }}
          >
            ➕ Reportar Emergencia
          </button>
        </div>
      )}

      {/* Formulario */}
      {mostrarFormulario && (
        <form
          onSubmit={handleReportar}
          style={{
            background: "white",
            padding: "2rem",
            borderRadius: "12px",
            boxShadow: "0 2px 10px rgba(0,0,0,0.1)",
            maxWidth: "400px",
            margin: "2rem auto",
          }}
        >
          <h3 style={{ color: "#004aad", textAlign: "center" }}>Nueva Emergencia</h3>

          {/* Tipo de emergencia */}
          <label style={{ display: "block", marginTop: "1rem" }}>Tipo:</label>
          <select
            value={tipo}
            onChange={(e) => {
              setTipo(e.target.value);
              setCausa("");
            }}
            required
            style={{
              width: "100%",
              padding: "0.6rem",
              borderRadius: "6px",
              border: "1px solid #ccc",
            }}
          >
            <option value="">Seleccionar tipo...</option>
            {tiposEmergencia.map((t, i) => (
              <option key={i}>{t}</option>
            ))}
          </select>

          {/* Causas dinámicas */}
          {tipo && (
            <>
              <label style={{ display: "block", marginTop: "1rem" }}>Causa:</label>
              <select
                value={causa}
                onChange={(e) => setCausa(e.target.value)}
                required
                style={{
                  width: "100%",
                  padding: "0.6rem",
                  borderRadius: "6px",
                  border: "1px solid #ccc",
                }}
              >
                <option value="">Seleccionar causa...</option>
                {causasPorTipo[tipo].map((c, i) => (
                  <option key={i}>{c}</option>
                ))}
              </select>
            </>
          )}

          {/* Descripción */}
          <label style={{ display: "block", marginTop: "1rem" }}>Descripción:</label>
          <textarea
            value={descripcion}
            onChange={(e) => setDescripcion(e.target.value)}
            placeholder="Describe brevemente lo ocurrido..."
            required
            style={{
              width: "100%",
              padding: "0.6rem",
              borderRadius: "6px",
              border: "1px solid #ccc",
              resize: "none",
              height: "80px",
            }}
          ></textarea>

          {/* Botones */}
          <div style={{ display: "flex", justifyContent: "space-between", marginTop: "1.5rem" }}>
            <button
              type="submit"
              style={{
                background: "#28a745",
                color: "white",
                border: "none",
                padding: "0.7rem 1.3rem",
                borderRadius: "8px",
                cursor: "pointer",
              }}
            >
              🚑 Enviar
            </button>
            <button
              type="button"
              onClick={() => setMostrarFormulario(false)}
              style={{
                background: "#999",
                color: "white",
                border: "none",
                padding: "0.7rem 1.3rem",
                borderRadius: "8px",
                cursor: "pointer",
              }}
            >
              Cancelar
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
