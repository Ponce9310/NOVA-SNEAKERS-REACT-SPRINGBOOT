import { useState } from "react";
import { Link } from "react-router-dom";
import { products as productosEstaticos } from "../data/products.js";
import { CLAVES, ROLES } from "../constants/shop.js";
import { calcularTotal, formatearPrecio, guardarStorage, leerStorage, validarCorreo } from "../utils/storage.js";
import { crearPedido, descontarStock, itemSinStock } from "../utils/pedidos.js";
import MainLayout from "../layouts/MainLayout.jsx";
import Button from "../components/atoms/Button.jsx";
import { api, pedidoDesdeApi } from "../services/api.js";

const METODOS_PAGO = ["Tarjeta de crédito o débito (simulado)", "Transferencia bancaria (simulado)", "Pago contra entrega (simulado)"];

function Checkout({ shop }) {
  const [mensaje, setMensaje] = useState("");
  // Quien compra con sesión de cliente ve sus datos precargados; un vendedor registra la venta a nombre de su cliente.
  const sesion = leerStorage(CLAVES.usuarioActivo, null);
  const esVendedor = sesion?.rol === ROLES.vendedor;
  const catalogo = shop.productos ?? productosEstaticos;
  const [nombre, setNombre] = useState(() => (sesion && !esVendedor ? sesion.nombre : ""));
  const [correo, setCorreo] = useState(() => (sesion && !esVendedor ? sesion.correo : ""));
  const [direccion, setDireccion] = useState("");
  const [metodoPago, setMetodoPago] = useState(METODOS_PAGO[0]);
  const [errores, setErrores] = useState({});
  const [pedido, setPedido] = useState(null);

  async function enviar(evento) {
    evento.preventDefault();
    const nuevosErrores = {};
    if (!nombre.trim()) nuevosErrores.nombre = esVendedor ? "Ingresa el nombre del cliente." : "Ingresa tu nombre.";
    if (!validarCorreo(correo)) nuevosErrores.correo = "Ingresa un correo válido.";
    if (direccion.trim().length < 5) nuevosErrores.direccion = "Ingresa una dirección de entrega.";
    setErrores(nuevosErrores);
    if (Object.keys(nuevosErrores).length) { setMensaje("Revisa los campos marcados antes de continuar."); return; }
    if (!shop.carrito.length) { setMensaje("Agrega un producto antes de continuar."); return; }
    const sinStock = itemSinStock(shop.carrito, catalogo);
    if (sinStock) { setMensaje(`No hay stock suficiente de ${sinStock.nombre}. Ajusta la cantidad en el carrito.`); return; }

    try {
      const nuevo = await api.crearPedido({
        nombre: esVendedor ? nombre.trim() : undefined,
        correo: esVendedor ? correo.trim().toLowerCase() : undefined,
        direccion: direccion.trim(), metodoPago,
        items: shop.carrito.map((item) => ({ codigoProducto: item.codigo, cantidad: item.cantidad || 1 })),
      });
      const pedidoLocal = pedidoDesdeApi(nuevo);
      shop.setCarrito([]);
      // El backend descuenta el stock en MySQL; refrescamos el catálogo para reflejarlo.
      shop.recargarProductos?.();
      setMensaje("");
      setPedido(pedidoLocal);
    } catch (e) { setMensaje(e.message || "No se pudo registrar el pedido. Inténtalo nuevamente."); }
  }

  if (pedido) {
    return <MainLayout shop={shop} pageClass="pagina-checkout"><section className="formulario-acceso confirmacion-compra">
      <p className="etiqueta">COMPRA DEMOSTRATIVA</p>
      <h1>{esVendedor ? "Venta registrada" : "¡Gracias por tu compra!"}</h1>
      <p role="status">Compra simulada completada. Número de pedido: <strong>{pedido.id}</strong>. No se realizó ningún pago real.</p>
      <ul className="cuenta-lista resumen-pedido">
        {pedido.items.map((item) => <li key={item.codigo}><span>{item.nombre} × {item.cantidad}</span><strong>{formatearPrecio(item.precio * item.cantidad)}</strong></li>)}
        <li className="resumen-total"><span>Total</span><strong>{formatearPrecio(pedido.total)}</strong></li>
      </ul>
      <p>Estado: <span className="estado-pedido estado-pendiente">{pedido.estado}</span> · Entrega en {pedido.direccion}</p>
      <div className="botones-fila">
        <Link className="boton boton-principal" to="/cuenta" state={{ pestana: esVendedor ? "ventas" : "pedidos" }}>{esVendedor ? "Ver mis ventas" : "Ver mis pedidos"}</Link>
        <Link className="boton boton-secundario" to="/productos">Seguir comprando</Link>
      </div>
    </section></MainLayout>;
  }

  if (!shop.carrito.length) {
    return <MainLayout shop={shop} pageClass="pagina-checkout"><section className="formulario-acceso">
      <p className="etiqueta">COMPRA DEMOSTRATIVA</p><h1>Finalizar compra</h1>
      <p>Tu carrito está vacío. Agrega productos para continuar.</p>
      <Link className="boton boton-principal" to="/productos">Ver productos</Link>
    </section></MainLayout>;
  }

  return <MainLayout shop={shop} pageClass="pagina-checkout"><section className="formulario-acceso"><p className="etiqueta">COMPRA DEMOSTRATIVA</p><h1>Finalizar compra</h1>{esVendedor && <p role="note">Venta registrada por <strong>{sesion.nombre}</strong>. Ingresa los datos del cliente.</p>}
    <ul className="cuenta-lista resumen-pedido" aria-label="Resumen del pedido">
      {shop.carrito.map((item) => <li key={item.codigo}><span>{item.nombre} × {item.cantidad || 1}</span><strong>{formatearPrecio(item.precio * (item.cantidad || 1))}</strong></li>)}
    </ul>
    <p>Total del pedido: <strong>{formatearPrecio(calcularTotal(shop.carrito))}</strong></p><form className="formulario-simple" onSubmit={enviar} noValidate>
    <label htmlFor="checkout-nombre">{esVendedor ? "Nombre del cliente" : "Nombre completo"}<input id="checkout-nombre" autoComplete="name" value={nombre} onChange={(evento) => setNombre(evento.target.value)} /></label>{errores.nombre && <small role="alert" className="error">{errores.nombre}</small>}
    <label htmlFor="checkout-correo">{esVendedor ? "Correo del cliente" : "Correo electrónico"}<input id="checkout-correo" type="email" autoComplete="email" value={correo} onChange={(evento) => setCorreo(evento.target.value)} /></label>{errores.correo && <small role="alert" className="error">{errores.correo}</small>}
    <label htmlFor="checkout-direccion">Dirección de entrega<input id="checkout-direccion" autoComplete="street-address" maxLength={160} value={direccion} onChange={(evento) => setDireccion(evento.target.value)} /></label>{errores.direccion && <small role="alert" className="error">{errores.direccion}</small>}
    <label htmlFor="checkout-pago">Método de pago<select id="checkout-pago" value={metodoPago} onChange={(evento) => setMetodoPago(evento.target.value)}>{METODOS_PAGO.map((metodo) => <option key={metodo}>{metodo}</option>)}</select></label>
    <Button className="boton boton-principal" type="submit">Confirmar compra simulada</Button>{mensaje && <p role="status">{mensaje}</p>}
  </form></section></MainLayout>;
}

export default Checkout;
