// ...existing code...
import React, { useEffect, useRef, useState } from "react";
import MapPopayan from "./MapPopayan";
import "../Styles/Servicios.css";

const STORAGE_KEY = "solicitudesMoviflexx";

export default function Servicios() {
  const session = JSON.parse(localStorage.getItem("moviflexxSession") || "null");
  const [solicitudes, setSolicitudes] = useState([]);
  const [form, setForm] = useState({ tipo: "Traslado", origen: "", destino: "", distancia: "", costo: "", observaciones: "" });
  const [mensaje, setMensaje] = useState("");
  const [filter, setFilter] = useState("");
  const [driverProfile, setDriverProfile] = useState(null);
  const [editingRatingFor, setEditingRatingFor] = useState(null);
  const [ratingForm, setRatingForm] = useState({ score: 5, review: "" });
  const [locationTarget, setLocationTarget] = useState("origen"); // "origen" or "destino"
  const [selectedOrigin, setSelectedOrigin] = useState(null); // place object with coords
  const [selectedDestino, setSelectedDestino] = useState(null);
  const tickRef = useRef(0);

  // ...existing code...

  // lugares de Popayán con coordenadas (aproximadas)
  const POPAYAN_PLACES = [
    { id: "parquecaldas", title: "Parque Caldas", area: "Centro Histórico", hint: "Plaza principal", lat: 2.4443, lon: -76.6141 },
    { id: "catedral", title: "Catedral Basílica", area: "Centro", hint: "Iglesia histórica", lat: 2.4446, lon: -76.6144 },
    { id: "humilladero", title: "Puente del Humilladero", area: "Río Cauca", hint: "Puente colonial", lat: 2.4478, lon: -76.6260 },
    { id: "universidad", title: "Universidad del Cauca", area: "Zona universitaria", hint: "Campus principal", lat: 2.4460, lon: -76.6030 },
    { id: "terminal", title: "Terminal de Transportes", area: "Borde urbano", hint: "Servicios intermunicipales", lat: 2.4380, lon: -76.6115 },
    { id: "hospital", title: "Hospital San José", area: "Salud", hint: "Atención médica", lat: 2.4415, lon: -76.6102 },
  ];

  // haversine distancia en km
  const haversineKm = (lat1, lon1, lat2, lon2) => {
    const toRad = (v) => (v * Math.PI) / 180;
    const R = 6371; // km
    const dLat = toRad(lat2 - lat1);
    const dLon = toRad(lon2 - lon1);
    const a = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
  };

  const computeAndSetDistance = (originPlace, destPlace) => {
    if (!originPlace || !destPlace || !originPlace.lat || !destPlace.lat) return;
    const km = haversineKm(originPlace.lat, originPlace.lon, destPlace.lat, destPlace.lon);
    const kmRounded = Math.max(0.1, Math.round(km * 10) / 10); // 1 decimal, mínimo 0.1 km
    setForm((f) => ({ ...f, distancia: String(kmRounded) }));
    // opcional: estimar costo (ejemplo tarifa 1200 COP por km)
    const tarifa = 1200;
    const costoEstimado = Math.round(kmRounded * tarifa);
    setForm((f) => ({ ...f, distancia: String(kmRounded), costo: String(costoEstimado) }));
    setMensaje(`Distancia calculada: ${kmRounded} km — costo estimado: $${costoEstimado}`);
    setTimeout(() => setMensaje(""), 3000);
  };

  const setLocation = (place) => {
    // si el usuario hace click en mapa/lista: asignar al target (origen/destino)
    if (locationTarget === "origen") {
      setSelectedOrigin(place);
      setForm((f) => ({ ...f, origen: `${place.title}${place.area ? ` — ${place.area}` : ""}` }));
      // si ya hay destino seleccionado, calcular distancia
      computeAndSetDistance(place, selectedDestino);
    } else {
      setSelectedDestino(place);
      setForm((f) => ({ ...f, destino: `${place.title}${place.area ? ` — ${place.area}` : ""}` }));
      computeAndSetDistance(selectedOrigin, place);
    }
    setMensaje(`Seleccionado ${place.title} como ${locationTarget}.`);
    setTimeout(() => setMensaje(""), 2200);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((f) => ({ ...f, [name]: value }));
    // si el usuario edita manualmente origen/destino, limpiamos la selección asociada
    if (name === "origen") setSelectedOrigin(null);
    if (name === "destino") setSelectedDestino(null);
  };

  // ...existing code (rest of component) ...
}
// ...existing code...