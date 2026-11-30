import { Link, useParams } from "react-router-dom";
import { ARTICULOS } from "../data/articles.js";
import MainLayout from "../layouts/MainLayout.jsx";
import PageHeading from "../components/molecules/PageHeading.jsx";

function BlogDetail({ shop }) {
  const { articulo } = useParams();
  const entrada = ARTICULOS.find((item) => item.id === articulo);
  if (!entrada) return <MainLayout shop={shop}><div className="estado-vacio"><h1>Artículo no encontrado</h1><Link to="/blog">Volver al blog</Link></div></MainLayout>;
  return <MainLayout shop={shop} wide pageClass="pagina-blog-detalle"><PageHeading titulo={entrada.titulo} etiqueta={entrada.categoria} descripcion={entrada.resumen} /><article className="blog-detalle contenido-blog"><img src={entrada.imagen} alt={entrada.alt} /><div>{entrada.parrafos.map((parrafo) => <p key={parrafo}>{parrafo}</p>)}<Link className="boton boton-principal" to="/blog">Volver al blog</Link></div></article></MainLayout>;
}

export default BlogDetail;
