import { calcularTotal } from "./storage.js";

/** Funciones puras para consultar pedidos: sin React ni localStorage, fáciles de probar. */

const mismoCorreo = (a, b) => Boolean(a) && Boolean(b) && a.toLowerCase() === b.toLowerCase();

export function unidadesDePedido(pedido) {
  return (pedido.items || []).reduce((total, item) => total + (item.cantidad || 1), 0);
}

/** Compras de un cliente: las hechas con su sesión o a nombre de su correo. */
export function pedidosDeCliente(pedidos, usuario) {
  if (!usuario?.correo) return [];
  return pedidos.filter((p) => mismoCorreo(p.usuario, usuario.correo) || mismoCorreo(p.correo, usuario.correo));
}

/** Ventas registradas por un vendedor. */
export function pedidosDeVendedor(pedidos, usuario) {
  if (!usuario?.correo) return [];
  return pedidos.filter((p) => mismoCorreo(p.vendedor, usuario.correo));
}

/** Las ventas canceladas no cuentan en ingresos ni rankings. */
export const pedidosVigentes = (pedidos) => pedidos.filter((p) => p.estado !== "Cancelado");

export function ordenarPorFecha(pedidos) {
  return [...pedidos].sort((a, b) => new Date(b.fecha) - new Date(a.fecha));
}

export function resumenVentas(pedidos) {
  const totalVendido = pedidos.reduce((total, p) => total + Number(p.total || 0), 0);
  const cantidadPedidos = pedidos.length;
  return {
    totalVendido,
    cantidadPedidos,
    unidades: pedidos.reduce((total, p) => total + unidadesDePedido(p), 0),
    ticketPromedio: cantidadPedidos ? Math.round(totalVendido / cantidadPedidos) : 0,
  };
}

export function productosMasVendidos(pedidos, limite = 5) {
  const acumulado = new Map();
  pedidos.forEach((pedido) => (pedido.items || []).forEach((item) => {
    const cantidad = item.cantidad || 1;
    const actual = acumulado.get(item.codigo) || { codigo: item.codigo, nombre: item.nombre, unidades: 0, ingresos: 0 };
    actual.unidades += cantidad;
    actual.ingresos += Number(item.precio) * cantidad;
    acumulado.set(item.codigo, actual);
  }));
  return [...acumulado.values()]
    .sort((a, b) => b.unidades - a.unidades || a.nombre.localeCompare(b.nombre))
    .slice(0, limite);
}

export function stockBajo(productos, umbral = 5) {
  return productos.filter((p) => p.stock <= umbral).sort((a, b) => a.stock - b.stock);
}

export function formatearFecha(iso) {
  const fecha = new Date(iso);
  if (Number.isNaN(fecha.getTime())) return "—";
  return fecha.toLocaleDateString("es-CL", { day: "2-digit", month: "short", year: "numeric" });
}

const CLIENTES_DEMO = [
  ["Camila Rojas", "camila.rojas@gmail.com"],
  ["Matías Soto", "matias.soto@duoc.cl"],
  ["Valentina Pérez", "vale.perez@gmail.com"],
  ["Joaquín Díaz", "joaquin.diaz@gmail.com"],
  ["Fernanda Muñoz", "fernanda.munoz@duoc.cl"],
];

/** Ventas de ejemplo para que el panel del vendedor se pueda probar sin registrar compras a mano. */
export function generarVentasDemo(vendedor, productos, ahora = Date.now()) {
  const disponibles = productos.filter((p) => p.stock > 0);
  if (!vendedor?.correo || disponibles.length === 0) return [];
  return CLIENTES_DEMO.map(([nombre, correo], i) => {
    const items = [0, 1].slice(0, (i % 2) + 1).map((j) => ({
      ...disponibles[(i * 2 + j) % disponibles.length],
      cantidad: ((i + j) % 2) + 1,
    }));
    return {
      id: `DEMO-${String(ahora).slice(-6)}-${i + 1}`,
      nombre,
      correo,
      usuario: null,
      vendedor: vendedor.correo,
      items,
      total: calcularTotal(items),
      fecha: new Date(ahora - i * 2 * 86400000).toISOString(),
      estado: "Entregado",
      demo: true,
    };
  });
}

/* ---------- Estados del pedido y stock ---------- */

export const ESTADOS_PEDIDO = ["Pendiente", "Enviado", "Entregado", "Cancelado"];

/** Los pedidos antiguos sin estado se consideran pendientes. */
export const estadoDe = (pedido) => pedido.estado || "Pendiente";

/** El estado solo avanza: Pendiente → Enviado → Entregado. Cancelar es posible hasta la entrega. */
export function estadosPermitidos(actual) {
  if (actual === "Pendiente") return ["Pendiente", "Enviado", "Entregado", "Cancelado"];
  if (actual === "Enviado") return ["Enviado", "Entregado", "Cancelado"];
  return [actual];
}

export function generarIdPedido(existentes = [], ahora = Date.now()) {
  const base = `PED-${String(ahora).slice(-8)}`;
  let id = base;
  for (let n = 2; existentes.some((p) => p.id === id); n += 1) id = `${base}-${n}`;
  return id;
}

/** Arma el pedido que se guarda al confirmar la compra. */
export function crearPedido({ items, nombre, correo, direccion = "", metodoPago = "", sesion = null, existentes = [], ahora = Date.now() }) {
  const esVendedor = sesion?.rol === "Vendedor";
  return {
    id: generarIdPedido(existentes, ahora),
    nombre: nombre.trim(),
    correo: correo.trim().toLowerCase(),
    direccion: direccion.trim(),
    metodoPago,
    items: items.map(({ codigo, nombre: nombreItem, precio, cantidad, imagen }) => ({ codigo, nombre: nombreItem, precio, cantidad: cantidad || 1, imagen })),
    total: calcularTotal(items),
    usuario: sesion?.correo ?? null,
    vendedor: esVendedor ? sesion.correo : null,
    estado: "Pendiente",
    fecha: new Date(ahora).toISOString(),
  };
}

/** Primer producto del carrito cuya cantidad supera el stock vigente (o undefined si todo alcanza). */
export function itemSinStock(items, catalogo) {
  return items.find((item) => item.cantidad > (catalogo.find((p) => p.codigo === item.codigo)?.stock ?? 0));
}

export function descontarStock(productos, items) {
  return productos.map((p) => {
    const vendido = items.filter((i) => i.codigo === p.codigo).reduce((t, i) => t + (i.cantidad || 1), 0);
    return vendido ? { ...p, stock: Math.max(0, p.stock - vendido) } : p;
  });
}

export function reponerStock(productos, items) {
  return productos.map((p) => {
    const devuelto = items.filter((i) => i.codigo === p.codigo).reduce((t, i) => t + (i.cantidad || 1), 0);
    return devuelto ? { ...p, stock: p.stock + devuelto } : p;
  });
}

/**
 * Cambia el estado de un pedido respetando las transiciones permitidas.
 * Al cancelar, el stock de sus productos vuelve al catálogo. Devuelve { pedidos, productos }.
 */
export function aplicarCambioEstado(pedidos, productos, id, nuevoEstado) {
  const pedido = pedidos.find((p) => p.id === id);
  if (!pedido || !estadosPermitidos(estadoDe(pedido)).includes(nuevoEstado) || estadoDe(pedido) === nuevoEstado) return { pedidos, productos };
  const actualizados = pedidos.map((p) => (p.id === id ? { ...p, estado: nuevoEstado } : p));
  // Las ventas de ejemplo no descontaron stock, así que tampoco lo devuelven.
  const devuelve = nuevoEstado === "Cancelado" && !pedido.demo;
  return { pedidos: actualizados, productos: devuelve ? reponerStock(productos, pedido.items || []) : productos };
}
