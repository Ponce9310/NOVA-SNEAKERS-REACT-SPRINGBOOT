import { formatearPrecio } from "../../utils/storage.js";
import { estadoDe, formatearFecha, ordenarPorFecha, unidadesDePedido } from "../../utils/pedidos.js";
import EstadoPedido from "./EstadoPedido.jsx";

/**
 * Tabla de pedidos con el detalle de productos desplegable en cada fila.
 * `renderEstado(pedido)` permite reemplazar la etiqueta de estado por controles (cambiar, cancelar).
 */
export default function PedidosTabla({ pedidos, mostrarCliente = false, renderEstado }) {
  return (
    <div className="table-responsive">
      <table className="table align-middle tabla-pedidos">
        <thead>
          <tr>
            <th>Pedido</th>
            <th>Fecha</th>
            {mostrarCliente && <th>Cliente</th>}
            <th>Unidades</th>
            <th>Total</th>
            <th>Estado</th>
          </tr>
        </thead>
        <tbody>
          {ordenarPorFecha(pedidos).map((pedido) => (
            <tr key={pedido.id}>
              <td>
                <details>
                  <summary>{pedido.id}</summary>
                  <ul className="detalle-pedido">
                    {pedido.items.map((item) => (
                      <li key={item.codigo}>{item.nombre} × {item.cantidad || 1}</li>
                    ))}
                  </ul>
                </details>
              </td>
              <td>{formatearFecha(pedido.fecha)}</td>
              {mostrarCliente && <td>{pedido.nombre}<br /><small>{pedido.correo}</small></td>}
              <td>{unidadesDePedido(pedido)}</td>
              <td>{formatearPrecio(pedido.total)}</td>
              <td>{renderEstado ? renderEstado(pedido) : <EstadoPedido estado={estadoDe(pedido)} />}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
