import { Link } from "react-router-dom";
import MainLayout from "../layouts/MainLayout.jsx";
import ProductCard from "../components/organisms/ProductCard.jsx";

function Favorites({ shop }) {
  // Muestra precio y stock vigentes; un producto retirado del catálogo deja de aparecer.
  const favoritos = shop.productos
    ? shop.favoritos.map((f) => shop.productos.find((p) => p.codigo === f.codigo)).filter(Boolean)
    : shop.favoritos;
  return <MainLayout shop={shop} pageClass="pagina-favoritos"><h1>Mis favoritos</h1>{favoritos.length === 0 ? <div className="estado-vacio"><p>Todavía no tienes favoritos.</p><Link className="boton boton-principal" to="/productos">Explorar productos</Link></div> : <div className="grid-productos">{favoritos.map((producto) => <ProductCard key={producto.codigo} producto={producto} favorito cantidadEnCarrito={shop.carrito.find((item) => item.codigo === producto.codigo)?.cantidad || 0} onFavorito={shop.favorito} onAgregar={shop.agregar} />)}</div>}</MainLayout>;
}

export default Favorites;
