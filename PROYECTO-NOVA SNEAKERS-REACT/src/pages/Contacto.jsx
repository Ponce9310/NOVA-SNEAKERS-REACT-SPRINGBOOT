import MainLayout from "../layouts/MainLayout.jsx";
import ContactForm from "../components/molecules/ContactForm.jsx";
import PageHeading from "../components/molecules/PageHeading.jsx";

function Contacto({ shop }) {
  return <MainLayout shop={shop} wide pageClass="pagina-contacto">
    <PageHeading titulo="Contacto" etiqueta="NOVA SNEAKERS" descripcion="Envíanos un mensaje y revisaremos tu solicitud." />
    <section className="seccion"><div className="contenedor contacto-layout"><div className="contacto-info"><p className="etiqueta">¿Necesitas ayuda?</p><h2>Estamos para escucharte.</h2><p>Completa el formulario con tus datos y tu mensaje. Los campos con * son obligatorios.</p><div className="contacto-regla"><strong>Correo permitido</strong><p>@duoc.cl, @profesor.duoc.cl o @gmail.com.</p></div></div><ContactForm /></div></section>
  </MainLayout>;
}

export default Contacto;
