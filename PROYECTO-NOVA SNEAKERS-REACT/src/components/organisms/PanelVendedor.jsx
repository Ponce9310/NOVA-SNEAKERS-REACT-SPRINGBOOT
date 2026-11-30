import { useState } from "react";
import { Link } from "react-router-dom";
import { formatearPrecio } from "../../utils/storage.js";
import { estadoDe, pedidosVigentes, productosMasVendidos, resumenVentas, stockBajo } from "../../utils/pedidos.js";
import { products as productosEstaticos } from "../../data/products.js";
import Button from "../atoms/Button.jsx";
import StatCard from "../molecules/StatCard.jsx";
import PedidosTabla from "../molecules/PedidosTabla.jsx";
import { SelectorEstado } from "../molecules/EstadoPedido.jsx";

function SinVentas({ onCargarDemo }) {
  return (
    <div className="estado-vacio">
      <p>Todavía no registras ventas. Agrega productos al carrito y finaliza una compra para registrarla a tu nombre.</p>
      <div className="botones-fila">
        <Link className="boton boton-principal" to="/productos">Registrar una venta</Link>
        <Button className="boton boton-secundario" onClick={onCargarDemo}>Cargar ventas de ejemplo</Button>
      </div>
    </div>
  );
}

/** Fila con el stock de un producto y el botón para guardarlo. */
function FilaStock({ producto, onCambiarStock }) {
  const [valor, setValor] = useState(String(producto.stock));
  const numero = Number(valor);
  const valido = valor.trim() !== "" && Number.isInteger(numero) && numero >= 0;
  return (
    <tr>
      <td>{producto.codigo}</td>
      <td><Link to={`/producto/${producto.codigo}`}>{producto.nombre}</Link></td>
      <td>
        <input className="entrada-stock" type="number" min="0" step="1" aria-label={`Stock de ${producto.nombre}`} value={valor} onChange={(evento) => setValor(evento.target.value)} />
      </td>
      <td>
        <button type="button" className="boton-mini" disabled={!valido || numero === producto.stock} aria-label={`Guardar stock de ${producto.nombre}`} onClick={() => onCambiarStock(producto.codigo, numero)}>Guardar</button>
      </td>
    </tr>
  );
}

function EditorStock({ productos, onCambiarStock }) {
  const [busqueda, setBusqueda] = useState("");
  const texto = busqueda.trim().toLowerCase();
  const lista = productos.filter((p) => !texto || `${p.codigo} ${p.nombre}`.toLowerCase().includes(texto));
  return (
    <section className="cuenta-tarjeta">
      <h2>Actualizar stock</h2>
      <label className="cuenta-buscador" htmlFor="buscar-stock">
        Buscar producto
        <input id="buscar-stock" type="search" placeholder="Código o nombre" value={busqueda} onChange={(evento) => setBusqueda(evento.target.value)} />
      </label>
      {lista.length ? (
        <div className="table-responsive tabla-scroll">
          <table className="table align-middle tabla-admin">
            <thead><tr><th>Código</th><th>Producto</th><th>Stock</th><th><span className="sr-only">Acción</span></th></tr></thead>
            <tbody>{lista.map((p) => <FilaStock key={`${p.codigo}-${p.stock}`} producto={p} onCambiarStock={onCambiarStock} />)}</tbody>
          </table>
        </div>
      ) : <p>No hay productos que coincidan con la búsqueda.</p>}
    </section>
  );
}

/** Contenido de "Mi cuenta" para vendedores: indicadores, ventas propias y stock del catálogo. */
export default function PanelVendedor({ pestana, misVentas, onCargarDemo, productos = productosEstaticos, onCambiarStock, onCambiarEstado }) {
  const [busqueda, setBusqueda] = useState("");
  const vigentes = pedidosVigentes(misVentas);
  const resumen = resumenVentas(vigentes);
  const ranking = productosMasVendidos(vigentes);
  const criticos = stockBajo(productos);

  if (pestana === "ventas") {
    if (!misVentas.length) return <SinVentas onCargarDemo={onCargarDemo} />;
    const texto = busqueda.trim().toLowerCase();
    const filtradas = misVentas.filter((v) => !texto || `${v.id} ${v.nombre} ${v.correo}`.toLowerCase().includes(texto));
    const renderEstado = (pedido) => <SelectorEstado pedido={pedido} estado={estadoDe(pedido)} onCambiar={onCambiarEstado} />;
    return (
      <>
        <label className="cuenta-buscador" htmlFor="buscar-venta">
          Buscar venta
          <input id="buscar-venta" type="search" placeholder="Pedido, cliente o correo" value={busqueda} onChange={(evento) => setBusqueda(evento.target.value)} />
        </label>
        {filtradas.length ? <PedidosTabla pedidos={filtradas} mostrarCliente renderEstado={onCambiarEstado ? renderEstado : undefined} /> : <p>No hay ventas que coincidan con la búsqueda.</p>}
      </>
    );
  }

  if (pestana === "productos") {
    return (
      <>
        <div className="cuenta-grid-2">
          <section className="cuenta-tarjeta">
            <h2>Más vendidos por ti</h2>
            {ranking.length ? (
              <ol className="cuenta-lista">
                {ranking.map((p) => <li key={p.codigo}><span>{p.nombre}</span><strong>{p.unidades} u. · {formatearPrecio(p.ingresos)}</strong></li>)}
              </ol>
            ) : <p>Aún no hay ventas para armar el ranking.</p>}
          </section>
          <section className="cuenta-tarjeta">
            <h2>Stock bajo en el catálogo</h2>
            {criticos.length ? (
              <ul className="cuenta-lista">
                {criticos.map((p) => <li key={p.codigo}><Link to={`/producto/${p.codigo}`}>{p.nombre}</Link><strong className={p.stock === 0 ? "sin-stock" : ""}>{p.stock === 0 ? "Sin stock" : `${p.stock} u.`}</strong></li>)}
              </ul>
            ) : <p>Todos los productos tienen stock suficiente.</p>}
          </section>
        </div>
        {onCambiarStock && <EditorStock productos={productos} onCambiarStock={onCambiarStock} />}
      </>
    );
  }

  if (!misVentas.length) return <SinVentas onCargarDemo={onCargarDemo} />;
  return (
    <>
      <div className="stat-grid">
        <StatCard etiqueta="Total vendido" valor={formatearPrecio(resumen.totalVendido)} />
        <StatCard etiqueta="Ventas registradas" valor={resumen.cantidadPedidos} />
        <StatCard etiqueta="Unidades vendidas" valor={resumen.unidades} />
        <StatCard etiqueta="Ticket promedio" valor={formatearPrecio(resumen.ticketPromedio)} />
      </div>
      <section className="cuenta-tarjeta">
        <h2>Tu producto estrella</h2>
        {ranking[0] && <p>{ranking[0].nombre} · {ranking[0].unidades} unidades · {formatearPrecio(ranking[0].ingresos)}</p>}
        <div className="botones-fila">
          <Link className="boton boton-principal" to="/productos">Registrar nueva venta</Link>
        </div>
      </section>
    </>
  );
}
