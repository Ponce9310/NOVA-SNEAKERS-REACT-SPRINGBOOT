import { useState } from "react";
import { validarCorreo } from "../../utils/storage.js";
import Button from "../atoms/Button.jsx";

function ContactForm() {
  const [datos, setDatos] = useState({ nombre: "", correo: "", comentario: "" });
  const [errores, setErrores] = useState({});
  const [mensaje, setMensaje] = useState("");

  function cambiar(evento) {
    const nuevosDatos = { ...datos, [evento.target.name]: evento.target.value };
    setDatos(nuevosDatos);
    setErrores((actuales) => ({ ...actuales, [evento.target.name]: validarCampoContacto(evento.target.name, evento.target.value) }));
    setMensaje("");
  }

  function enviar(evento) {
    evento.preventDefault();
    const nuevosErrores = Object.fromEntries(Object.entries(datos).map(([campo, valor]) => [campo, validarCampoContacto(campo, valor)]).filter(([, error]) => Boolean(error)));
    setErrores(nuevosErrores);
    if (Object.keys(nuevosErrores).length) { setMensaje("Revisa los campos marcados antes de enviar."); return; }
    setMensaje("Mensaje enviado correctamente. Esta demostración no envía un correo real.");
    setDatos({ nombre: "", correo: "", comentario: "" });
    setErrores({});
  }

  return <form id="formulario-contacto" className="formulario" onSubmit={enviar} noValidate>
    <div className="grid-formulario">
      <div className="campo"><label htmlFor="contacto-nombre">Nombre *</label><input id="contacto-nombre" name="nombre" type="text" autoComplete="name" maxLength={100} required value={datos.nombre} onChange={cambiar} aria-invalid={Boolean(errores.nombre)} aria-describedby={errores.nombre ? "contacto-nombre-error" : undefined} />{errores.nombre && <small id="contacto-nombre-error" className="error">{errores.nombre}</small>}</div>
      <div className="campo"><label htmlFor="contacto-correo">Correo</label><input id="contacto-correo" name="correo" type="email" autoComplete="email" maxLength={100} placeholder="nombre@gmail.com" value={datos.correo} onChange={cambiar} aria-invalid={Boolean(errores.correo)} aria-describedby={errores.correo ? "contacto-correo-error" : undefined} />{errores.correo && <small id="contacto-correo-error" className="error">{errores.correo}</small>}</div>
    </div>
    <div className="campo"><label htmlFor="contacto-comentario">Comentario *</label><textarea id="contacto-comentario" name="comentario" rows={5} maxLength={500} required placeholder="Escribe tu mensaje..." value={datos.comentario} onChange={cambiar} aria-invalid={Boolean(errores.comentario)} aria-describedby={errores.comentario ? "contacto-comentario-error" : undefined} />{errores.comentario && <small id="contacto-comentario-error" className="error">{errores.comentario}</small>}</div>
    <Button type="submit" className="boton boton-principal">Enviar mensaje</Button>
    {mensaje && <p className="mensaje-formulario" role="status">{mensaje}</p>}
  </form>;
}
export function validarCampoContacto(campo, valor) {
  const texto = valor.trim();
  if (campo === "nombre") {
    if (!texto) return "El nombre es requerido.";
    if (texto.length > 100) return "El nombre no puede superar los 100 caracteres.";
  }
  if (campo === "correo" && texto) {
    if (!validarCorreo(texto)) return "Ingresa un correo electrónico válido.";
    const dominio = texto.toLowerCase().split("@")[1];
    const permitido = dominio === "duoc.cl" || dominio === "profesor.duoc.cl" || dominio === "gmail.com";
    if (!permitido) return "Usa un correo @duoc.cl, @profesor.duoc.cl o @gmail.com.";
  }
  if (campo === "comentario") {
    if (!texto) return "El comentario es requerido.";
    if (texto.length > 500) return "El comentario no puede superar los 500 caracteres.";
  }
  return "";
}
export default ContactForm;
