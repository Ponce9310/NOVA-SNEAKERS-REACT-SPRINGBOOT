
import { useState } from "react";
import { ROLES } from "../../constants/shop.js";
import {
  cambiarRol,
  crearUsuario,
  eliminarUsuario
} from "../../utils/usuarios.js";
import Button from "../atoms/Button.jsx";
import CampoFormulario from "../molecules/CampoFormulario.jsx";

const PERFILES = Object.values(ROLES);

export default function AdminUsuarios({ usuarios, onGuardar, sesion, avisar }) {
  const [datos, setDatos] = useState({
    nombre: "",
    apellido: "",
    correo: "",
    password: "",
    rol: ROLES.vendedor
  });

  const [errores, setErrores] = useState({});
  const [porEliminar, setPorEliminar] = useState(null);

  const cambiar = (evento) =>
    setDatos((actual) => ({
      ...actual,
      [evento.target.name]: evento.target.value
    }));

  const nombreCompleto = (usuario) =>
    [usuario.nombre, usuario.apellido]
      .filter((parte) => parte?.trim())
      .join(" ");

  const esActual = (usuario) =>
    usuario.correo.toLowerCase() === sesion?.correo?.toLowerCase();

  function crear(evento) {
    evento.preventDefault();

    if (datos.password.length < 8) {
      setErrores({
        password: "La contraseña debe tener al menos 8 caracteres."
      });
      return;
    }

    if (!datos.apellido.trim()) {
      setErrores({
        apellido: "El apellido es obligatorio."
      });
      return;
    }

    const resultado = crearUsuario(usuarios, datos);
    setErrores(resultado.errores);

    if (Object.keys(resultado.errores).length) return;

    onGuardar(resultado.usuarios);

    avisar(
      `Se creó la cuenta de ${datos.nombre.trim()} ${datos.apellido.trim()} como ${datos.rol}.`
    );

    setDatos({
      nombre: "",
      apellido: "",
      correo: "",
      password: "",
      rol: datos.rol
    });

    setErrores({});
  }

  function cambiarPerfil(usuario, rol) {
    onGuardar(cambiarRol(usuarios, usuario.correo, rol));
    avisar(`${nombreCompleto(usuario)} ahora es ${rol}.`);
  }

  function eliminar(usuario) {
    onGuardar(eliminarUsuario(usuarios, usuario.correo));
    setPorEliminar(null);
    avisar(`Se eliminó la cuenta de ${nombreCompleto(usuario)}.`);
  }

  return (
    <>
      <form
        className="cuenta-tarjeta formulario-simple formulario-admin"
        onSubmit={crear}
        noValidate
        aria-label="Nueva cuenta"
      >
        <h2>Nueva cuenta</h2>

        <div className="formulario-grid">
          <CampoFormulario
            id="usr-nombre"
            etiqueta="Nombre"
            error={errores.nombre}
          >
            <input
              id="usr-nombre"
              name="nombre"
              maxLength={100}
              value={datos.nombre}
              onChange={cambiar}
            />
          </CampoFormulario>

          <CampoFormulario
            id="usr-apellido"
            etiqueta="Apellido"
            error={errores.apellido}
          >
            <input
              id="usr-apellido"
              name="apellido"
              maxLength={100}
              value={datos.apellido}
              onChange={cambiar}
            />
          </CampoFormulario>

          <CampoFormulario
            id="usr-correo"
            etiqueta="Correo electrónico"
            error={errores.correo}
          >
            <input
              id="usr-correo"
              name="correo"
              type="email"
              maxLength={100}
              value={datos.correo}
              onChange={cambiar}
            />
          </CampoFormulario>

          <CampoFormulario
            id="usr-password"
            etiqueta="Contraseña"
            error={errores.password}
          >
            <input
              id="usr-password"
              name="password"
              type="password"
              autoComplete="new-password"
              minLength={8}
              value={datos.password}
              onChange={cambiar}
            />
          </CampoFormulario>

          <CampoFormulario id="usr-rol" etiqueta="Perfil">
            <select
              id="usr-rol"
              name="rol"
              value={datos.rol}
              onChange={cambiar}
            >
              {PERFILES.map((p) => (
                <option key={p}>{p}</option>
              ))}
            </select>
          </CampoFormulario>
        </div>

        <div className="botones-fila">
          <Button className="boton boton-principal" type="submit">
            Crear cuenta
          </Button>
        </div>
      </form>

      <section className="cuenta-tarjeta">
        <h2>Usuarios registrados ({usuarios.length})</h2>

        {usuarios.length ? (
          <div className="table-responsive tabla-scroll">
            <table className="table align-middle tabla-admin">
              <thead>
                <tr>
                  <th>Nombre</th>
                  <th>Correo</th>
                  <th>Perfil</th>
                  <th>Acciones</th>
                </tr>
              </thead>

              <tbody>
                {usuarios.map((u) => (
                  <tr key={u.correo}>
                    <td>
                      {nombreCompleto(u)}
                      {esActual(u) && <small> (tú)</small>}
                    </td>

                    <td>{u.correo}</td>

                    <td>
                      {esActual(u) ? (
                        <span className="cuenta-rol">
                          {u.rol || ROLES.usuario}
                        </span>
                      ) : (
                        <select
                          className="selector-estado"
                          aria-label={`Perfil de ${nombreCompleto(u)}`}
                          value={u.rol || ROLES.usuario}
                          onChange={(evento) =>
                            cambiarPerfil(u, evento.target.value)
                          }
                        >
                          {PERFILES.map((p) => (
                            <option key={p}>{p}</option>
                          ))}
                        </select>
                      )}
                    </td>

                    <td>
                      {esActual(u) ? (
                        <small>
                          Tu cuenta no se puede modificar aquí.
                        </small>
                      ) : (
                        <span className="acciones-fila">
                          {porEliminar === u.correo ? (
                            <>
                              <button
                                type="button"
                                className="boton-mini boton-peligro"
                                onClick={() => eliminar(u)}
                              >
                                Confirmar
                              </button>

                              <button
                                type="button"
                                className="boton-mini"
                                onClick={() => setPorEliminar(null)}
                              >
                                No
                              </button>
                            </>
                          ) : (
                            <button
                              type="button"
                              className="boton-mini boton-peligro"
                              onClick={() => setPorEliminar(u.correo)}
                            >
                              Eliminar
                            </button>
                          )}
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p>No hay usuarios registrados.</p>
        )}
      </section>
    </>
  );
}
