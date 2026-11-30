import MainLayout from "../layouts/MainLayout.jsx";

function Nosotros({ shop }) {
  return <MainLayout shop={shop} wide pageClass="pagina-nosotros">
    <section className="nosotros-v8">
      <div className="nosotros-v8-principal">
        <div className="nosotros-v8-imagen"><img src="/img/nosotros/nosotros-tienda-hd.jpg" alt="Interior de la tienda NOVA SNEAKERS" /></div>
        <div className="nosotros-v8-info"><p className="etiqueta">SOBRE NOVA SNEAKERS</p><h1>Más que zapatillas,<br /><span>una forma de vida.</span></h1><p>Una propuesta de tienda online de zapatillas urbanas y deportivas, pensada para ofrecer una experiencia simple, clara y fácil de recorrer.</p><p>El proyecto está desarrollado con <strong>React, HTML5 y CSS3</strong>, incorporando catálogo, detalle de productos, carrito, validaciones y administración de demostración.</p><div className="nosotros-v8-beneficios"><article><strong>Productos</strong><span>Catálogo por categorías.</span></article><article><strong>Experiencia</strong><span>Navegación clara y sencilla.</span></article><article><strong>Proyecto</strong><span>Frontend con tecnologías web.</span></article></div></div>
      </div>
      <div className="nosotros-v8-equipo"><div className="nosotros-v8-equipo-titulo"><div><p className="etiqueta">NUESTRO EQUIPO</p><h2>Las personas detrás del proyecto.</h2></div><p>Trabajo colaborativo para construir NOVA SNEAKERS.</p></div><div className="nosotros-v8-equipo-grid"><article className="nosotros-v8-equipo-card"><div className="nosotros-v8-avatar">BA</div><div><h3>Boris Astudillo</h3><p>Diseño de interfaz y experiencia de usuario.</p></div></article><article className="nosotros-v8-equipo-card"><div className="nosotros-v8-avatar">DP</div><div><h3>Dennis Ponce</h3><p>Integración, pruebas y documentación.</p></div></article></div></div>
    </section>
  </MainLayout>;
}

export default Nosotros;
