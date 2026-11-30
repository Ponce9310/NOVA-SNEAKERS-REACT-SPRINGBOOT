import { useState } from "react";
import { Link } from "react-router-dom";
import { formatearPrecio } from "../../utils/storage.js";
import { ESTADOS_PEDIDO, estadoDe, formatearFecha, ordenarPorFecha, unidadesDePedido } from "../../utils/pedidos.js";
import { SelectorEstado } from "../molecules/EstadoPedido.jsx";

/** Lista de todos los pedidos de la tienda con filtro, detalle y cambio de estado. */
export default function AdminPedidos({ pedidos, onCambiarEstado }) {
  const [busqueda, setBusqueda] = useState("");
  const [filtroEstado, setFiltroEstado] = useState("Todos");
  const texto = busqueda.trim().toLowerCase();
  const lista = ordenarPorFecha(pedidos).filter((p) =>
    (filtroEstado === "Todos" || estadoDe(p) === filtroEstado) &&
    (!texto || `${p.id} ${p.nombre} ${p.correo} ${p.vendedor || ""}`.toLowerCase().includes(texto)));

  if (!pedidos.length) return <p>No hay pedidos registrados.</p>;
  return (
    <section className="cuenta-tarjeta">
      <div className="barra-admin">
        <h2>Pedidos ({pedidos.length})</h2>
        <div className="botones-fila">
          <label className="cuenta-buscador" htmlFor="admin-buscar-pedido">
            <span className="sr-only">Buscar pedido</span>
            <input id="admin-buscar-pedido" type="search" placeholder="Pedido, cliente o vendedor" value={busqueda} onChange={(evento) => setBusqueda(evento.target.value)} />
          </label>
          <label className="filtro-estado" htmlFor="admin-filtro-estado">
            <span className="sr-only">Filtrar por estado</span>
            <select id="admin-filtro-estado" value={filtroEstado} onChange={(evento) => setFiltroEstado(evento.target.value)}>
              <option>Todos</option>
              {ESTADOS_PEDIDO.map((e) => <option key={e}>{e}</option>)}
            </select>
          </label>
        </div>
      </div>
      {lista.length ? (
        <div className="table-responsive tabla-scroll">
          <table className="table align-middle tabla-admin">
            <thead><tr><th>Pedido</th><th>Fecha</th><th>Cliente</th><th>Vendedor</th><th>Unid.</th><th>Total</th><th>Estado</th></tr></thead>
            <tbody>
              {lista.map((p) => (
                <tr key={p.id}>
                  <td><Link to={`/admin/pedidos/${p.id}`}>{p.id}</Link></td>
                  <td>{formatearFecha(p.fecha)}</td>
                  <td>{p.nombre}<br /><small>{p.correo}</small></td>
                  <td>{p.vendedor || "—"}</td>
                  <td>{unidadesDePedido(p)}</td>
                  <td>{formatearPrecio(p.total)}</td>
                  <td><SelectorEstado pedido={p} estado={estadoDe(p)} onCambiar={onCambiarEstado} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : <p>No hay pedidos que coincidan con el filtro.</p>}
    </section>
  );
}
