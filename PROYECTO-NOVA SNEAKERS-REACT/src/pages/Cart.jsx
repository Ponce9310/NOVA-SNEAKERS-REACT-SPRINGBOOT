import { Link } from "react-router-dom";
import { products as productosEstaticos } from "../data/products.js";
import { cambiarCantidad, calcularTotal, formatearPrecio } from "../utils/storage.js";
import MainLayout from "../layouts/MainLayout.jsx";

function Cart({ shop }) {
  const total = calcularTotal(shop.carrito);
  const cambiar = (codigo, cantidad) => {
    shop.setCarrito((actual) => {
      const producto = (shop.productos ?? productosEstaticos).find((item) => item.codigo === codigo);
      const segura = Math.min(producto?.stock ?? cantidad, Math.max(0, cantidad));
      return cambiarCantidad(actual, codigo, segura);
    });
  };

  return (
    <MainLayout shop={shop} pageClass="pagina-carrito">
      <h1>Carrito de compras</h1>
      {shop.carrito.length === 0 ? (
        <div className="carrito-vacio"><h2>Tu carrito está vacío</h2><p>Explora el catálogo y agrega tus zapatillas favoritas.</p><Link className="boton boton-principal" to="/productos">Ver productos</Link></div>
      ) : (
        <>
          <div className="table-responsive"><table className="table align-middle"><thead><tr><th>Producto</th><th>Precio</th><th>Cantidad</th><th>Subtotal</th><th>Acción</th></tr></thead><tbody>
            {shop.carrito.map((producto) => <tr key={producto.codigo}>
              <td><Link to={`/producto/${producto.codigo}`}>{producto.nombre}</Link></td>
              <td>{formatearPrecio(producto.precio)}</td>
              <td><input aria-label={`Cantidad de ${producto.nombre}`} type="number" min="1" max={producto.stock} value={producto.cantidad || 1} onChange={(evento) => cambiar(producto.codigo, Number(evento.target.value))} style={{ width: 82 }} /></td>
              <td>{formatearPrecio(producto.precio * (producto.cantidad || 1))}</td>
              <td><button className="boton boton-secundario" type="button" onClick={() => cambiar(producto.codigo, 0)}>Quitar</button></td>
            </tr>)}
          </tbody></table></div>
          <div className="resumen-carrito"><div><span>Total</span><strong>{formatearPrecio(total)}</strong></div><Link className="boton boton-principal" to="/checkout">Continuar compra</Link><Link className="enlace" to="/productos">Seguir comprando</Link></div>
        </>
      )}
    </MainLayout>
  );
}

export default Cart;
