import { useState } from "react";
import { guardarStorage, leerStorage, validarCorreo } from "../../utils/storage.js";
import Button from "../atoms/Button.jsx";

export default function CommunityForm() {
  const [correo, setCorreo] = useState("");
  const [mensaje, setMensaje] = useState("");

  function enviar(evento) {
    evento.preventDefault();
    if (!validarCorreo(correo)) {
      setMensaje("Ingresa un correo electrónico válido.");
      return;
    }
    const suscripciones = leerStorage("novaSneakersSuscripciones", []);
    if (!suscripciones.includes(correo.trim().toLowerCase())) {
      guardarStorage("novaSneakersSuscripciones", [...suscripciones, correo.trim().toLowerCase()]);
    }
    setMensaje("¡Gracias por unirte a nuestra comunidad!");
    setCorreo("");
  }

  return (
    <form className="community-form" onSubmit={enviar}>
      <label className="sr-only" htmlFor="correo-comunidad">Correo electrónico</label>
      <input id="correo-comunidad" type="email" value={correo} onChange={(evento) => setCorreo(evento.target.value)} placeholder="Tu correo electrónico" required maxLength={100} />
      <Button type="submit">Suscribirme</Button>
      {mensaje && <p className="community-message" role="status">{mensaje}</p>}
    </form>
  );
}
