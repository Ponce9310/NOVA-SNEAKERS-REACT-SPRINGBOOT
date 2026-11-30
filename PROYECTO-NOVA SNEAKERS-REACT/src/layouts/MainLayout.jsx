import { useEffect } from "react";
import Header from "../components/organisms/Header.jsx";
import Footer from "../components/organisms/Footer.jsx";

export default function Layout({ shop, children, wide = false, pageClass = "" }) {
  useEffect(() => {
    const clases = pageClass.split(" ").filter(Boolean);
    clases.forEach((clase) => document.body.classList.add(clase));
    return () => clases.forEach((clase) => document.body.classList.remove(clase));
  }, [pageClass]);
  const cantidadCarrito = shop.carrito.reduce((total, item) => total + (item.cantidad || 1), 0);
  return (
    <div className={pageClass}>
      <a href="#main" className="skip-link">Saltar al contenido principal</a>
      <Header cantidadCarrito={cantidadCarrito} usuario={shop.sesion} onCerrarSesion={shop.cerrarSesion} />
      {shop.aviso && <div className={`aviso-flotante aviso-${shop.aviso.tipo}`} role="status" aria-live="polite" key={shop.aviso.id}>{shop.aviso.texto}</div>}
      <main id="main" className={wide ? "layout-wide" : "contenedor py-4"}>{children}</main>
      <Footer />
    </div>
  );
}
