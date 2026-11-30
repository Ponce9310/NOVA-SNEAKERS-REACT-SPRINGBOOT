import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { CLAVES } from "../constants/shop.js";
import { products as productosEstaticos } from "../data/products.js";
import usePedidos from "../hooks/usePedidos.js";
import { cambiarStock } from "../utils/catalogo.js";
import { leerStorage } from "../utils/storage.js";
import { generarVentasDemo, pedidosDeCliente, pedidosDeVendedor } from "../utils/pedidos.js";
import MainLayout from "../layouts/MainLayout.jsx";
import Button from "../components/atoms/Button.jsx";
import PerfilForm from "../components/organisms/PerfilForm.jsx";
import PanelUsuario from "../components/organisms/PanelUsuario.jsx";
import PanelVendedor from "../components/organisms/PanelVendedor.jsx";
import PanelAdministrador from "../components/organisms/PanelAdministrador.jsx";

const PESTANAS = {
  Administrador: [["resumen", "Resumen de la tienda"], ["perfil", "Mi perfil"]],
  Vendedor: [["resumen", "Resumen de ventas"], ["ventas", "Mis ventas"], ["productos", "Productos y stock"], ["perfil", "Mi perfil"]],
  Usuario: [["resumen", "Resumen"], ["pedidos", "Mis pedidos"], ["favoritos", "Favoritos"], ["perfil", "Mi perfil"]],
};

const iniciales = (nombre = "") => nombre.split(" ").filter(Boolean).slice(0, 2).map((p) => p[0].toUpperCase()).join("");

function Account({ shop }) {
  const [usuario, setUsuario] = useState(() => leerStorage(CLAVES.usuarioActivo, null));
  const { pedidos, guardar: guardarPedidos, cambiarEstado } = usePedidos(shop);
  const location = useLocation();
  const [pestana, setPestana] = useState(location.state?.pestana || "resumen");
  const navigate = useNavigate();
  const catalogo = shop.productos ?? productosEstaticos;

  function cerrarSesion() {
    if (shop.cerrarSesion) shop.cerrarSesion();
    else localStorage.removeItem(CLAVES.usuarioActivo);
    navigate("/");
  }

  function cargarVentasDemo() {
    guardarPedidos([...pedidos, ...generarVentasDemo(usuario, catalogo)]);
  }

  function actualizarStock(codigo, stock) {
    shop.setProductos?.((actual) => cambiarStock(actual, codigo, stock));
    shop.avisar?.("Stock actualizado.");
  }

  async function actualizarEstado(id, estado) {
    if (await cambiarEstado(id, estado)) shop.avisar?.(`Pedido ${id}: ${estado.toLowerCase()}.`);
  }

  if (!usuario) {
    return <MainLayout shop={shop} pageClass="pagina-cuenta"><section className="cuenta-panel"><h1>Mi cuenta</h1><p>Inicia sesión para ver tu cuenta.</p><Link className="boton boton-principal" to="/login">Iniciar sesión</Link></section></MainLayout>;
  }

  const rol = PESTANAS[usuario.rol] ? usuario.rol : "Usuario";
  const pestanas = PESTANAS[rol];
  const activa = pestanas.some(([id]) => id === pestana) ? pestana : "resumen";

  let contenido;
  if (activa === "perfil") contenido = <PerfilForm key={usuario.correo} usuario={usuario} onActualizar={(u) => { setUsuario(u); shop.actualizarSesion?.({ nombre: u.nombre }); }} />;
  else if (rol === "Vendedor") contenido = <PanelVendedor pestana={activa} misVentas={pedidosDeVendedor(pedidos, usuario)} onCargarDemo={cargarVentasDemo} productos={catalogo} onCambiarStock={actualizarStock} onCambiarEstado={actualizarEstado} />;
  else if (rol === "Administrador") contenido = <PanelAdministrador pedidos={pedidos} usuarios={leerStorage(CLAVES.usuarios, [])} productos={catalogo} />;
  else contenido = <PanelUsuario pestana={activa} misPedidos={pedidosDeCliente(pedidos, usuario)} shop={shop} onCancelar={(id) => actualizarEstado(id, "Cancelado")} />;

  return (
    <MainLayout shop={shop} pageClass="pagina-cuenta">
      <div className="cuenta">
        <header className="cuenta-cabecera">
          <span className="cuenta-avatar" aria-hidden="true">{iniciales(usuario.nombre)}</span>
          <div className="cuenta-identidad">
            <p className="etiqueta">TU PERFIL</p>
            <h1>Mi cuenta</h1>
            <p>Hola, <strong>{usuario.nombre}</strong> · {usuario.correo}</p>
            <span className="cuenta-rol">{rol}</span>
          </div>
          <Button className="boton boton-secundario" onClick={cerrarSesion}>Cerrar sesión</Button>
        </header>

        <div className="cuenta-tabs" role="tablist" aria-label="Secciones de mi cuenta">
          {pestanas.map(([id, etiqueta]) => (
            <button key={id} type="button" role="tab" id={`tab-${id}`} aria-selected={activa === id} aria-controls="panel-cuenta" className={`cuenta-tab ${activa === id ? "activo" : ""}`} onClick={() => setPestana(id)}>{etiqueta}</button>
          ))}
        </div>

        <div id="panel-cuenta" className="cuenta-contenido" role="tabpanel" aria-labelledby={`tab-${activa}`}>{contenido}</div>
      </div>
    </MainLayout>
  );
}

export default Account;
