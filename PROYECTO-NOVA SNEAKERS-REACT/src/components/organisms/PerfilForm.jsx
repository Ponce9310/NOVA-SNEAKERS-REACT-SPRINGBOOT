import { useState } from "react";
import { CLAVES } from "../../constants/shop.js";
import { api } from "../../services/api.js";
import { guardarStorage } from "../../utils/storage.js";
import Button from "../atoms/Button.jsx";

const SIN_MENSAJE = { tipo: "", texto: "" };

function Mensaje({ mensaje }) {
  if (!mensaje.texto) return null;
  return <p role={mensaje.tipo === "error" ? "alert" : "status"} className={mensaje.tipo === "error" ? "error" : "mensaje-ok"}>{mensaje.texto}</p>;
}

/** Edición de datos personales y cambio de contraseña del usuario con sesión activa. */
export default function PerfilForm({ usuario, onActualizar }) {
  const [nombre, setNombre] = useState(usuario.nombre);
  const [msgPerfil, setMsgPerfil] = useState(SIN_MENSAJE);
  const [claves, setClaves] = useState({ actual: "", nueva: "", repetir: "" });
  const [msgClave, setMsgClave] = useState(SIN_MENSAJE);

  // El nombre se guarda en el backend (PUT /api/auth/perfil) y luego en la sesión local.
  async function guardarPerfil(evento) {
    evento.preventDefault();
    const limpio = nombre.trim();
    if (!limpio) { setMsgPerfil({ tipo: "error", texto: "Ingresa tu nombre." }); return; }
    try {
      const respuesta = await api.actualizarPerfil(limpio);
      const actualizado = { ...usuario, nombre: respuesta.nombre };
      guardarStorage(CLAVES.usuarioActivo, actualizado);
      onActualizar(actualizado);
      setMsgPerfil({ tipo: "ok", texto: "Tus datos fueron actualizados." });
    } catch (e) {
      setMsgPerfil({ tipo: "error", texto: e.message || "No fue posible guardar los cambios." });
    }
  }

  // La contraseña se cambia en el backend (PUT /api/auth/password), que confirma la contraseña actual.
  async function cambiarClave(evento) {
    evento.preventDefault();
    if (!claves.actual) { setMsgClave({ tipo: "error", texto: "Ingresa tu contraseña actual." }); return; }
    if (claves.nueva.length < 8) { setMsgClave({ tipo: "error", texto: "La nueva contraseña debe tener al menos 8 caracteres." }); return; }
    if (claves.nueva !== claves.repetir) { setMsgClave({ tipo: "error", texto: "Las contraseñas nuevas no coinciden." }); return; }
    try {
      await api.cambiarPassword(claves.actual, claves.nueva);
      setClaves({ actual: "", nueva: "", repetir: "" });
      setMsgClave({ tipo: "ok", texto: "Contraseña actualizada." });
    } catch (e) {
      setMsgClave({ tipo: "error", texto: e.message || "No fue posible cambiar la contraseña." });
    }
  }

  const cambiarCampoClave = (evento) => setClaves((actual) => ({ ...actual, [evento.target.name]: evento.target.value }));

  return (
    <div className="cuenta-grid-2">
      <form className="cuenta-tarjeta formulario-simple" onSubmit={guardarPerfil} noValidate>
        <h2>Datos personales</h2>
        <label htmlFor="perfil-nombre">Nombre completo<input id="perfil-nombre" maxLength={100} value={nombre} onChange={(evento) => setNombre(evento.target.value)} /></label>
        <label htmlFor="perfil-correo">Correo electrónico<input id="perfil-correo" value={usuario.correo} readOnly /></label>
        <label htmlFor="perfil-rol">Perfil<input id="perfil-rol" value={usuario.rol || "Usuario"} readOnly /></label>
        <Button className="boton boton-principal" type="submit">Guardar cambios</Button>
        <Mensaje mensaje={msgPerfil} />
      </form>

      <form className="cuenta-tarjeta formulario-simple" onSubmit={cambiarClave} noValidate>
        <h2>Cambiar contraseña</h2>
        <label htmlFor="clave-actual">Contraseña actual<input id="clave-actual" name="actual" type="password" autoComplete="current-password" value={claves.actual} onChange={cambiarCampoClave} /></label>
        <label htmlFor="clave-nueva">Nueva contraseña<input id="clave-nueva" name="nueva" type="password" autoComplete="new-password" value={claves.nueva} onChange={cambiarCampoClave} /></label>
        <label htmlFor="clave-repetir">Repite la nueva contraseña<input id="clave-repetir" name="repetir" type="password" autoComplete="new-password" value={claves.repetir} onChange={cambiarCampoClave} /></label>
        <Button className="boton boton-principal" type="submit">Actualizar contraseña</Button>
        <Mensaje mensaje={msgClave} />
      </form>
    </div>
  );
}
