
import { Link } from "react-router-dom";
import { formatearPrecio } from "../../utils/storage.js";
import {
  pedidosDeVendedor,
  pedidosVigentes,
  resumenVentas
} from "../../utils/pedidos.js";
import { products as productosEstaticos } from "../../data/products.js";
import StatCard from "../molecules/StatCard.jsx";

/** Contenido de "Mi cuenta" para administradores: visión global de la tienda. */
export default function PanelAdministrador({
  pedidos,
  usuarios,
  productos = productosEstaticos,
  mostrarEnlace = true
}) {
  // Los pedidos cancelados no cuentan como ingresos.
  const vigentes = pedidosVigentes(pedidos);
  const resumen = resumenVentas(vigentes);

  const vendedores = usuarios.filter(
    (u) => u.rol === "Vendedor"
  );

  return (
    <>
      <div className="stat-grid">
        <StatCard
          etiqueta="Ingresos de la tienda"
          valor={formatearPrecio(resumen.totalVendido)}
        />

        <StatCard
          etiqueta="Pedidos"
          valor={pedidos.length}
        />

        <StatCard
          etiqueta="Usuarios registrados"
          valor={usuarios.length}
        />

        <StatCard
          etiqueta="Productos en catálogo"
          valor={productos.length}
        />
      </div>

      <section className="cuenta-tarjeta">
        <h2>Ventas por vendedor</h2>

        {vendedores.length ? (
          <ul className="cuenta-lista">
            {vendedores.map((vendedor) => {
              const propias = resumenVentas(
                pedidosDeVendedor(vigentes, vendedor)
              );

              return (
                <li key={vendedor.correo}>
                  <span>{vendedor.nombre}</span>

                  <strong>
                    {propias.cantidadPedidos} ventas ·{" "}
                    {formatearPrecio(propias.totalVendido)}
                  </strong>
                </li>
              );
            })}
          </ul>
        ) : (
          <p>No hay vendedores registrados.</p>
        )}

        {mostrarEnlace && (
          <div className="botones-fila">
            <Link
              className="boton boton-principal"
              to="/admin"
            >
              Ir al panel de administración
            </Link>
          </div>
        )}
      </section>
    </>
  );
}
