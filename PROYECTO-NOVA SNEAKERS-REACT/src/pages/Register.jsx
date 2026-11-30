import { useState } from "react";
import { Link, Navigate } from "react-router-dom";
import { CLAVES, ROLES } from "../constants/shop.js";
import { guardarStorage, leerStorage } from "../utils/storage.js";
import { api } from "../services/api.js";
import MainLayout from "../layouts/MainLayout.jsx";
import Button from "../components/atoms/Button.jsx";

function Register({ shop }) {
  const [datos, setDatos] = useState({ nombre: "", correo: "", password: "" });
  const [errores, setErrores] = useState({});
  const [registrado, setRegistrado] = useState("");

  const sesionActiva = leerStorage(CLAVES.usuarioActivo, null);
  if (sesionActiva) return <Navigate to="/cuenta" replace />;

  function cambiar(evento) { setDatos((actual) => ({ ...actual, [evento.target.name]: evento.target.value })); }
  async function enviar(evento) {
    evento.preventDefault();
    setRegistrado("");
    const fallos = {};
    if (datos.nombre.trim().length < 2) fallos.nombre = "Ingresa tu nombre.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(datos.correo)) fallos.correo = "Ingresa un correo válido.";
    if (datos.password.length < 8) fallos.password = "La contraseña debe tener al menos 8 caracteres.";
    setErrores(fallos);
    if (Object.keys(fallos).length) return;
    try {
      await api.registro({ nombre: datos.nombre.trim(), correo: datos.correo.trim().toLowerCase(), password: datos.password });
      setRegistrado(datos.correo.trim().toLowerCase());
      setDatos({ nombre: "", correo: "", password: "" });
    } catch (e) { setErrores({ correo: e.message || "No se pudo completar el registro. Comprueba el backend." }); }
  }

  return <MainLayout shop={shop} pageClass="pagina-registro"><section className="formulario-acceso"><p className="etiqueta">ÚNETE A NOVA</p><h1>Crear cuenta</h1><form className="formulario-simple" onSubmit={enviar} noValidate>
    <label htmlFor="registro-nombre">Nombre completo<input id="registro-nombre" name="nombre" autoComplete="name" maxLength={100} value={datos.nombre} onChange={cambiar} /></label>{errores.nombre && <small className="error" role="alert">{errores.nombre}</small>}
    <label htmlFor="registro-correo">Correo electrónico<input id="registro-correo" name="correo" type="email" autoComplete="email" maxLength={100} value={datos.correo} onChange={cambiar} /></label>{errores.correo && <small className="error" role="alert">{errores.correo}</small>}
    <label htmlFor="registro-password">Contraseña<input id="registro-password" name="password" type="password" autoComplete="new-password" minLength={8} value={datos.password} onChange={cambiar} /></label>{errores.password && <small className="error" role="alert">{errores.password}</small>}
    <Button className="boton boton-principal" type="submit">Registrarme</Button>
    {registrado && <p role="status" className="mensaje-ok">Registro completado. Ya puedes iniciar sesión. <Link to="/login" state={{ correo: registrado }}>Ir a iniciar sesión</Link></p>}
    <p>¿Ya tienes cuenta? <Link to="/login">Iniciar sesión</Link></p>
  </form></section></MainLayout>;
}

export default Register;
