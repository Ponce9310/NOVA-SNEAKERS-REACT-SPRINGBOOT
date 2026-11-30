import { Link, useParams } from "react-router-dom";
import { products as productosEstaticos } from "../data/products.js";
import { formatearPrecio } from "../utils/storage.js";
import MainLayout from "../layouts/MainLayout.jsx";

function ProductDetail({ shop }) {
  const { codigo } = useParams();
  const producto = (shop.productos ?? productosEstaticos).find((item) => item.codigo === codigo);
  if (!producto) return <MainLayout shop={shop}><div className="estado-vacio"><h1>Producto no encontrado</h1><Link className="boton boton-principal" to="/productos">Volver al catálogo</Link></div></MainLayout>;

  return (
    <MainLayout shop={shop} pageClass="pagina-detalle">
      <section className="detalle-producto">
        <div className="detalle-imagen"><img src={`/${producto.imagen}`} alt={producto.nombre} onError={(e) => { e.currentTarget.onerror = null; e.currentTarget.src = "/img/productos/producto-generico.svg"; }} /></div>
        <div className="detalle-informacion">
          <p className="etiqueta">{producto.codigo} · {producto.categoria} · {producto.publico}</p>
          <h1>{producto.nombre}</h1>
          <p className="detalle-descripcion">{producto.descripcion}</p>
          <p className="detalle-precio">{formatearPrecio(producto.precio)}</p>
          <div className="datos-producto"><p>{producto.stock > 0 ? `Stock disponible: ${producto.stock}` : "Producto sin stock"}</p><p>Compra académica de demostración; no se procesa un pago real.</p></div>
          <div className="botones-fila">
            <button className="boton boton-principal" type="button" onClick={() => shop.agregar(producto)} disabled={producto.stock <= 0 || (shop.carrito.find((item) => item.codigo === producto.codigo)?.cantidad || 0) >= producto.stock}>Agregar al carrito</button>
            <button className="boton boton-secundario" type="button" onClick={() => shop.favorito(producto)}>{shop.favoritos.some((item) => item.codigo === producto.codigo) ? "Quitar de favoritos" : "Agregar a favoritos"}</button>
          </div>
          <Link className="volver-productos" to="/productos">← Volver a productos</Link>
        </div>
      </section>
    </MainLayout>
  );
}

export default ProductDetail;
