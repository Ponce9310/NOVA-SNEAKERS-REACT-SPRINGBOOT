import { Link } from "react-router-dom";
import { ARTICULOS } from "../data/articles.js";
import MainLayout from "../layouts/MainLayout.jsx";
import PageHeading from "../components/molecules/PageHeading.jsx";

function Blog({ shop }) {
  return <MainLayout shop={shop} wide pageClass="pagina-blog">
    <PageHeading titulo="Blog" etiqueta="NOVA SNEAKERS" descripcion="Noticias y datos interesantes sobre zapatillas." />
    <section className="seccion"><div className="contenedor">
      <div className="grid-blog">{ARTICULOS.map((articulo) => <article className="tarjeta-blog" key={articulo.id}><div className="blog-imagen"><img src={articulo.imagen} alt={articulo.alt} loading="eager" /></div><div className="blog-contenido"><p className="etiqueta">{articulo.categoria}</p><h2>{articulo.titulo}</h2><p>{articulo.resumen}</p><Link className="enlace" to={`/blog/${articulo.id}`}>Leer artículo →</Link></div></article>)}</div>
      <section className="bloque-video" aria-labelledby="titulo-video"><div className="video-presentacion-texto"><p className="etiqueta">NOVA SNEAKERS TV</p><h2 id="titulo-video">Descubre nuestros modelos en movimiento.</h2><p>Un vistazo rápido a la colección NOVA: estilos urbanos, running, basketball y training.</p><div className="video-datos"><span>▶ Reproducción automática</span><span>⟳ Presentación en bucle</span><span>👟 4 modelos destacados</span></div><Link to="/productos" className="boton boton-principal">Explorar productos →</Link></div><div className="video-contenedor"><video autoPlay muted loop playsInline controls preload="metadata" poster="/img/productos/nova-air-street-v2.jpg" aria-label="Video de presentación de productos NOVA SNEAKERS"><source src="/video/nova-sneakers-showcase.mp4" type="video/mp4" />Tu navegador no puede reproducir este video.</video><div className="video-etiqueta">NOVA SNEAKERS · COLLECTION</div></div></section>
    </div></section>
  </MainLayout>;
}

export default Blog;
