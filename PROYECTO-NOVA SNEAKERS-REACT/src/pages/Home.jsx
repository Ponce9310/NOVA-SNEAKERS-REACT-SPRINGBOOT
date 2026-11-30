import { useEffect } from "react";
import { Link } from "react-router-dom";
import { products as productosEstaticos } from "../data/products.js";
import MainLayout from "../layouts/MainLayout.jsx";
import ProductCard from "../components/organisms/ProductCard.jsx";
import CommunityForm from "../components/molecules/CommunityForm.jsx";

function Home({ shop }) {
  useEffect(() => {
    document.body.classList.add("home-referencia");
    return () => document.body.classList.remove("home-referencia");
  }, []);

  return (
    <MainLayout shop={shop} wide pageClass="pagina-inicio">
      <section className="hero-referencia" aria-label="Presentación de NOVA SNEAKERS">
        <div className="hero-ref-main">
          <img src="/img/home/ref-hero-main.jpg" alt="NOVA SNEAKERS: corredor al atardecer" fetchPriority="high" />
          {/* El área clicable cubre solo el botón azul integrado en la imagen. */}
          <Link to="/productos" className="hero-ref-link" aria-label="Ver productos" />
        </div>
        <div className="hero-ref-side" aria-label="Imágenes de la colección y la tienda">
          <div className="hero-ref-panel hero-ref-shoe">
            <img src="/img/home/ref-hero-side-shoe.jpg" alt="Zapatillas de la colección NOVA SNEAKERS" fetchPriority="high" />
          </div>
          <div className="hero-ref-panel hero-ref-store">
            <img src="/img/home/ref-hero-side-store.jpg" alt="Interior de la tienda NOVA SNEAKERS" fetchPriority="high" />
          </div>
        </div>
      </section>

      <section className="home-ref-productos" aria-labelledby="titulo-destacados">
        <div className="contenedor">
          <div className="home-ref-heading">
            <div>
              <h1 id="titulo-destacados">Productos destacados</h1>
              <p>Descubre algunos de nuestros modelos más populares.</p>
            </div>
            <Link to="/productos" className="home-ref-ver-todos">Ver todos los productos <span>→</span></Link>
          </div>
          <div className="home-ref-shop-grid">
            <div className="home-ref-product-grid">
              {(shop.productos ?? productosEstaticos).slice(0, 4).map((producto) => (
                <ProductCard
                  key={producto.codigo}
                  producto={producto}
                  favorito={shop.favoritos.some((item) => item.codigo === producto.codigo)}
                  cantidadEnCarrito={shop.carrito.find((item) => item.codigo === producto.codigo)?.cantidad || 0}
                  onFavorito={shop.favorito}
                  onAgregar={shop.agregar}
                />
              ))}
            </div>
            <aside className="home-ref-community" aria-label="Comunidad NOVA SNEAKERS">
              <div className="community-top">
                <h2>ÚNETE A<br />NUESTRA COMUNIDAD</h2>
                <p>Novedades, lanzamientos y más.</p>
                <CommunityForm />
              </div>
              <div className="community-image-link">
                <img src="/img/home/ref-hero-side-shoe.jpg" alt="Zapatilla destacada de NOVA SNEAKERS" loading="lazy" />
              </div>
            </aside>
          </div>
        </div>
      </section>

      <section className="home-ref-beneficios" aria-label="Beneficios de NOVA SNEAKERS">
        <div className="contenedor home-ref-beneficios-grid">
          <div><span className="beneficio-ref-icon" aria-hidden="true">♜</span><div><strong>Calidad garantizada</strong><small>Solo los mejores materiales</small></div></div>
          <div><span className="beneficio-ref-icon" aria-hidden="true">⌁</span><div><strong>Estilo único</strong><small>Diseños que destacan</small></div></div>
          <div><span className="beneficio-ref-icon" aria-hidden="true">♡</span><div><strong>Comunidad</strong><small>Sneakers que nos conectan</small></div></div>
          <div><span className="beneficio-ref-icon" aria-hidden="true">∞</span><div><strong>Pasión sin límites</strong><small>Porque las zapatillas son más que moda</small></div></div>
        </div>
      </section>
    </MainLayout>
  );
}

export default Home;
