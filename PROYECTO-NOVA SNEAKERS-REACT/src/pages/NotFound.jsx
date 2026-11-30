import { Link } from "react-router-dom";
import MainLayout from "../layouts/MainLayout.jsx";

function NotFound({ shop }) {
  return <MainLayout shop={shop}><div className="estado-vacio"><h1>Página no encontrada</h1><p>La dirección que buscas no existe.</p><Link className="boton boton-principal" to="/">Volver al inicio</Link></div></MainLayout>;
}

export default NotFound;
