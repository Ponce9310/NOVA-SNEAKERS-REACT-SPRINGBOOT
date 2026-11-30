import { Link, useParams } from "react-router-dom";
import usePedidos from "../hooks/usePedidos.js";
import { formatearPrecio } from "../utils/storage.js";
import { estadoDe, formatearFecha } from "../utils/pedidos.js";
import MainLayout from "../layouts/MainLayout.jsx";
import { SelectorEstado } from "../components/molecules/EstadoPedido.jsx";

function AdminOrderDetail({ shop }) {
  const { id } = useParams();
  const { pedidos, cambiarEstado } = usePedidos(shop);
  const pedido = pedidos.find((item) => item.id === id);

  async function actualizarEstado(idPedido, estado) {
    if (await cambiarEstado(idPedido, estado)) shop.avisar?.(estado === "Cancelado" ? `Pedido ${idPedido} cancelado: el stock volvió al catálogo.` : `Pedido ${idPedido}: ${estado.toLowerCase()}.`);
  }

  return <MainLayout shop={shop} pageClass="pagina-admin"><div className="cuenta"><h1>Detalle del pedido</h1>{pedido ? <section className="cuenta-tarjeta">
    <p>Pedido: <strong>{pedido.id}</strong> · {formatearFecha(pedido.fecha)}</p>
    <p>Cliente: {pedido.nombre} ({pedido.correo})</p>
    {pedido.direccion && <p>Entrega en: {pedido.direccion}</p>}
    {pedido.metodoPago && <p>Pago: {pedido.metodoPago}</p>}
    <p>Vendedor: {pedido.vendedor || "Compra directa del cliente"}</p>
    <p>Estado: <SelectorEstado pedido={pedido} estado={estadoDe(pedido)} onCambiar={actualizarEstado} /></p>
    <ul className="cuenta-lista">{pedido.items.map((item) => <li key={item.codigo}><span>{item.nombre} × {item.cantidad || 1}</span><strong>{formatearPrecio(item.precio * (item.cantidad || 1))}</strong></li>)}</ul>
    <h2>Total: {formatearPrecio(pedido.total)}</h2>
  </section> : <p>Pedido no encontrado en este navegador.</p>}<p className="mt-3"><Link to="/admin/pedidos">Volver a pedidos</Link></p></div></MainLayout>;
}

export default AdminOrderDetail;
