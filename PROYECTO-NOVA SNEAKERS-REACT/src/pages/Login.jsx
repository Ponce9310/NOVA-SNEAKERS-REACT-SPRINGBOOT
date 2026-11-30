import { useEffect, useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import { CLAVES, ROLES } from "../constants/shop.js";
import { guardarStorage, leerStorage, validarCorreo } from "../utils/storage.js";
import { CUENTAS_DEMO } from "../utils/usuarios.js";
import { api } from "../services/api.js";
import MainLayout from "../layouts/MainLayout.jsx";
import Button from "../components/atoms/Button.jsx";

function Login({ shop }) {
  const location = useLocation();
  const [correo, setCorreo] = useState(location.state?.correo || "");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const navigate = useNavigate();
  const desde = location.state?.desde;


  // Quien ya tiene sesión no necesita volver a ingresar.
  const sesionActiva = leerStorage(CLAVES.usuarioActivo, null);
  if (sesionActiva?.token) return <Navigate to={sesionActiva.rol === ROLES.administrador ? "/admin" : "/cuenta"} replace />;
  if (sesionActiva) localStorage.removeItem(CLAVES.usuarioActivo);

  function usarCuenta(cuenta) {
    setCorreo(cuenta.correo);
    setPassword(cuenta.password);
    setError("");
  }

  async function enviar(evento) {
    evento.preventDefault();
    if (!validarCorreo(correo) || !password) { setError("Ingresa un correo válido y una contraseña."); return; }
    try {
      const respuesta = await api.login(correo.trim().toLowerCase(), password);
      const mapaRoles = { CLIENTE: ROLES.usuario, VENDEDOR: ROLES.vendedor, ADMINISTRADOR: ROLES.administrador };
      const sesion = { id: respuesta.id, nombre: respuesta.nombre, correo: respuesta.correo, rol: mapaRoles[respuesta.rol] || ROLES.usuario, token: respuesta.token };
      if (shop.iniciarSesion) shop.iniciarSesion(sesion);
      else guardarStorage(CLAVES.usuarioActivo, sesion);
      if (sesion.rol === ROLES.administrador) navigate("/admin", { replace: true });
      else navigate(desde || "/cuenta", { replace: true });
    } catch (e) { setError(e.message || "No fue posible iniciar sesión. Comprueba que el backend esté iniciado."); }
  }

  return <MainLayout shop={shop} pageClass="pagina-login">
    <section className="formulario-acceso">
      <p className="etiqueta">BIENVENIDO A NOVA</p>
      <h1>Iniciar sesión</h1>
      <p>{location.state?.expirada ? "Tu sesión expiró por seguridad. Ingresa nuevamente para continuar." : desde ? "Inicia sesión para continuar con tu compra." : "Ingresa a tu cuenta para revisar tu actividad."}</p>
      <form className="formulario-simple" onSubmit={enviar}>
        <label htmlFor="login-correo">Correo electrónico<input id="login-correo" type="email" autoComplete="email" value={correo} onChange={(evento) => setCorreo(evento.target.value)} required /></label>
        <label htmlFor="login-password">Contraseña<input id="login-password" type="password" autoComplete="current-password" value={password} onChange={(evento) => setPassword(evento.target.value)} required /></label>
        {error && <p role="alert" className="error">{error}</p>}
        <Button className="boton boton-principal" type="submit">Ingresar</Button>
        <p>¿No tienes cuenta? <Link to="/registro">Regístrate</Link></p>
      </form>
      <section className="cuentas-demo" aria-label="Cuentas de demostración">
        <h2>Accesos de demostración</h2>
        <p>Selecciona un perfil para completar sus credenciales:</p>
        <div className="botones-fila">
          {CUENTAS_DEMO.map((cuenta) => <Button className="boton boton-secundario" type="button" key={cuenta.rol} onClick={() => usarCuenta(cuenta)}>Usar {cuenta.rol}</Button>)}
        </div>
        <ul>
          {CUENTAS_DEMO.map((cuenta) => <li key={cuenta.rol}><strong>{cuenta.rol}:</strong> {cuenta.correo} · {cuenta.password}</li>)}
        </ul>
      </section>
    </section>
  </MainLayout>;
}

export default Login;
