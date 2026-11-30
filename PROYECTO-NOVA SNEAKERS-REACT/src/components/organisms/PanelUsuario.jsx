import { Link } from "react-router-dom";
import { formatearPrecio } from "../../utils/storage.js";
import { estadoDe, formatearFecha, ordenarPorFecha, resumenVentas } from "../../utils/pedidos.js";
import StatCard from "../molecules/StatCard.jsx";
import PedidosTabla from "../molecules/PedidosTabla.jsx";
import EstadoPedido from "../molecules/EstadoPedido.jsx";

/** Contenido de "Mi cuenta" para clientes: resumen, historial de compras y favoritos. */
export default function PanelUsuario({ pestana, misPedidos, shop, onCancelar }) {
  const { totalVendido: totalGastado, cantidadPedidos } = resumenVentas(misPedidos);
  const unidadesCarrito = shop.carrito.reduce((total, item) => total + (item.cantidad || 1), 0);
  const ultimo = ordenarPorFecha(misPedidos)[0];

  if (pestana === "pedidos") {
    const renderEstado = (pedido) => (
      <span className="estado-con-accion">
        <EstadoPedido estado={estadoDe(pedido)} />
        {onCancelar && estadoDe(pedido) === "Pendiente" && (
          <button type="button" className="boton-mini" aria-label={`Cancelar pedido ${pedido.id}`} onClick={() => onCancelar(pedido.id)}>Cancelar</button>
        )}
      </span>
    );
    return misPedidos.length ? <PedidosTabla pedidos={misPedidos} renderEstado={renderEstado} /> : (
      <div className="estado-vacio">
        <p>Aún no tienes compras registradas.</p>
        <Link className="boton boton-principal" to="/productos">Explorar productos</Link>
      </div>
    );
  }

  if (pestana === "favoritos") {
    return shop.favoritos.length ? (
      <ul className="cuenta-lista">
        {shop.favoritos.map((producto) => (
          <li key={producto.codigo}>
            <Link to={`/producto/${producto.codigo}`}>{producto.nombre}</Link>
            <span>{formatearPrecio(producto.precio)}</span>
          </li>
        ))}
      </ul>
    ) : (
      <div className="estado-vacio">
        <p>Todavía no tienes favoritos.</p>
        <Link className="boton boton-principal" to="/productos">Ver productos</Link>
      </div>
    );
  }

  return (
    <>
      <div className="stat-grid">
        <StatCard etiqueta="Pedidos realizados" valor={cantidadPedidos} />
        <StatCard etiqueta="Total gastado" valor={formatearPrecio(totalGastado)} />
        <StatCard etiqueta="Favoritos" valor={shop.favoritos.length} />
        <StatCard etiqueta="En tu carrito" valor={unidadesCarrito} detalle="unidades" />
      </div>
      <section className="cuenta-tarjeta">
        <h2>Tu último pedido</h2>
        {ultimo
          ? <p>{ultimo.id} · {formatearFecha(ultimo.fecha)} · <strong>{formatearPrecio(ultimo.total)}</strong></p>
          : <p>Cuando realices una compra, la verás aquí.</p>}
        <div className="botones-fila">
          <Link className="boton boton-secundario" to="/carrito">Ir al carrito</Link>
          <Link className="boton boton-secundario" to="/productos">Seguir comprando</Link>
        </div>
      </section>
    </>
  );
}
