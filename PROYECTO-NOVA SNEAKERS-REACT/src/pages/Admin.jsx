
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { products as productosEstaticos } from "../data/products.js";
import { CLAVES } from "../constants/shop.js";
import usePedidos from "../hooks/usePedidos.js";
import { formatearPrecio, guardarStorage, leerStorage } from "../utils/storage.js";
import { estadoDe, formatearFecha, ordenarPorFecha, stockBajo } from "../utils/pedidos.js";
import MainLayout from "../layouts/MainLayout.jsx";
import PanelAdministrador from "../components/organisms/PanelAdministrador.jsx";
import AdminProductos from "../components/organisms/AdminProductos.jsx";
import AdminUsuarios from "../components/organisms/AdminUsuarios.jsx";
import AdminPedidos from "../components/organisms/AdminPedidos.jsx";
import EstadoPedido from "../components/molecules/EstadoPedido.jsx";
import { api, usuarioDesdeApi } from "../services/api.js";

const SECCIONES = [
  ["Resumen", "/admin"],
  ["Productos", "/admin/productos"],
  ["Usuarios", "/admin/usuarios"],
  ["Pedidos", "/admin/pedidos"]
];

function Admin({ shop, section }) {
  const sesion = leerStorage(CLAVES.usuarioActivo, null);
  const { pedidos, cambiarEstado } = usePedidos(shop);

  const [usuarios, setUsuarios] = useState(() =>
    leerStorage(CLAVES.usuarios, [])
  );

  const catalogo = shop.productos ?? productosEstaticos;
  const avisar = shop.avisar ?? (() => {});

  useEffect(() => {
    api.usuarios()
      .then((lista) => {
        setUsuarios((lista || []).map(usuarioDesdeApi));
      })
      .catch((e) => {
        avisar(e.message || "No se pudieron cargar los usuarios.", "error");
      });
  }, []);

  function guardarUsuarios(lista) {
    const anteriores = usuarios;

    setUsuarios(lista);
    guardarStorage(CLAVES.usuarios, lista);

    (async () => {
      try {
        // Eliminar usuarios que ya no aparecen en la lista.
        for (const viejo of anteriores) {
          if (
            !lista.some((u) => u.correo === viejo.correo) &&
            viejo.id
          ) {
            await api.eliminarUsuario(viejo.id);
          }
        }

        // Crear usuarios nuevos o actualizar sus roles.
        for (const nuevo of lista) {
          const viejo = anteriores.find(
            (u) => u.correo === nuevo.correo
          );

          const roles = {
            Usuario: "CLIENTE",
            Vendedor: "VENDEDOR",
            Administrador: "ADMINISTRADOR"
          };

          if (!viejo) {
            await api.crearUsuario({
              nombre: nuevo.nombre,
              apellido: nuevo.apellido || "",
              correo: nuevo.correo,
              password: nuevo.password,
              rol: roles[nuevo.rol] || "CLIENTE"
            });
          } else if (viejo.rol !== nuevo.rol && viejo.id) {
            await api.actualizarUsuario(viejo.id, {
              nombre: nuevo.nombre,
              correo: nuevo.correo,
              rol: roles[nuevo.rol] || "CLIENTE"
            });
          }
        }

        // Volver a consultar los usuarios guardados en el backend.
        const actualizados = await api.usuarios();

        setUsuarios(
          (actualizados || []).map(usuarioDesdeApi)
        );

      } catch (e) {
        avisar(
          e.message || "No se pudo sincronizar la administración de usuarios.",
          "error"
        );
      }
    })();
  }

  async function actualizarEstado(id, estado) {
    if (await cambiarEstado(id, estado)) {
      avisar(
        estado === "Cancelado"
          ? `Pedido ${id} cancelado: el stock volvió al catálogo.`
          : `Pedido ${id}: ${estado.toLowerCase()}.`
      );
    }
  }

  const criticos = stockBajo(catalogo);
  const recientes = ordenarPorFecha(pedidos).slice(0, 5);

  return (
    <MainLayout shop={shop} pageClass="pagina-admin">
      <div className="cuenta">
        <h1>Administración · {section}</h1>

        <p>
          Panel administrativo conectado al backend y a la base de datos MySQL.
        </p>

        <nav
          className="botones-fila mb-3"
          aria-label="Navegación administrativa"
        >
          {SECCIONES.map(([nombre, ruta]) => (
            <Link
              key={nombre}
              className={`boton boton-secundario ${
                section === nombre ? "nav-admin-activo" : ""
              }`}
              aria-current={section === nombre ? "page" : undefined}
              to={ruta}
            >
              {nombre}
            </Link>
          ))}
        </nav>

        <div className="cuenta-contenido">
          {section === "Resumen" && (
            <>
              <PanelAdministrador
                pedidos={pedidos}
                usuarios={usuarios}
                productos={catalogo}
                mostrarEnlace={false}
              />

              <div className="cuenta-grid-2">
                <section className="cuenta-tarjeta">
                  <h2>Últimos pedidos</h2>

                  {recientes.length ? (
                    <ul className="cuenta-lista">
                      {recientes.map((p) => (
                        <li key={p.id}>
                          <span>
                            <Link to={`/admin/pedidos/${p.id}`}>
                              {p.id}
                            </Link>
                            {" · "}
                            {formatearFecha(p.fecha)}
                          </span>

                          <span>
                            <EstadoPedido estado={estadoDe(p)} />
                            {" "}
                            <strong>{formatearPrecio(p.total)}</strong>
                          </span>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p>Aún no hay pedidos.</p>
                  )}
                </section>

                <section className="cuenta-tarjeta">
                  <h2>Stock bajo</h2>

                  {criticos.length ? (
                    <ul className="cuenta-lista">
                      {criticos.map((p) => (
                        <li key={p.codigo}>
                          <Link to={`/producto/${p.codigo}`}>
                            {p.nombre}
                          </Link>

                          <strong className={p.stock === 0 ? "sin-stock" : ""}>
                            {p.stock === 0
                              ? "Sin stock"
                              : `${p.stock} u.`}
                          </strong>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p>Todos los productos tienen stock suficiente.</p>
                  )}
                </section>
              </div>
            </>
          )}

          {section === "Productos" && (
            <AdminProductos
              productos={catalogo}
              setProductos={shop.setProductos}
              restablecer={shop.restablecerCatalogo}
              avisar={avisar}
            />
          )}

          {section === "Usuarios" && (
            <AdminUsuarios
              usuarios={usuarios}
              onGuardar={guardarUsuarios}
              sesion={sesion}
              avisar={avisar}
            />
          )}

          {section === "Pedidos" && (
            <AdminPedidos
              pedidos={pedidos}
              onCambiarEstado={actualizarEstado}
            />
          )}
        </div>
      </div>
    </MainLayout>
  );
}

export default Admin;
