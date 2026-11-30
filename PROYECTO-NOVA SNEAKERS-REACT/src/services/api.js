const API_URL = import.meta.env.VITE_API_URL || "http://localhost:8080/api";

export function tokenActual() {
  try { return JSON.parse(localStorage.getItem("novaSneakersUsuarioActivo") || "null")?.token || ""; }
  catch { return ""; }
}

export async function apiRequest(path, options = {}) {
  const headers = { "Content-Type": "application/json", ...(options.headers || {}) };
  const token = tokenActual();
  if (token && !options.publico) headers.Authorization = `Bearer ${token}`;
  const response = await fetch(`${API_URL}${path}`, { ...options, headers });
  if (response.status === 204) return null;
  const raw = await response.text();
  let data = null;
  try { data = raw ? JSON.parse(raw) : null; } catch { data = raw; }
  if (!response.ok) {
    // 401 con un token enviado = sesión vencida o inválida: se avisa para cerrarla (las rutas públicas no envían token).
    if (response.status === 401 && token && !options.publico) {
      window.dispatchEvent(new CustomEvent("nova:sesion-expirada"));
    }
    const mensaje = typeof data === "string" ? data : data?.message || data?.error || `Error ${response.status}`;
    throw new Error(mensaje);
  }
  return data;
}

export const api = {
  login: (correo, password) => apiRequest("/auth/login", { method: "POST", publico: true, body: JSON.stringify({ correo, password }) }),
  renovarToken: () => apiRequest("/auth/refresh", { method: "POST" }),
  actualizarPerfil: (nombre) => apiRequest("/auth/perfil", { method: "PUT", body: JSON.stringify({ nombre }) }),
  cambiarPassword: (passwordActual, passwordNueva) => apiRequest("/auth/password", { method: "PUT", body: JSON.stringify({ passwordActual, passwordNueva }) }),
  registro: (datos) => apiRequest("/usuarios/registro", { method: "POST", publico: true, body: JSON.stringify(datos) }),
  productos: () => apiRequest("/productos", { publico: true }),
  crearProducto: (producto) => apiRequest("/productos", { method: "POST", body: JSON.stringify(producto) }),
  actualizarProducto: (id, producto) => apiRequest(`/productos/${id}`, { method: "PUT", body: JSON.stringify(producto) }),
  actualizarStock: (id, stock) => apiRequest(`/productos/${id}/stock`, { method: "PATCH", body: JSON.stringify({ stock }) }),
  eliminarProducto: (id) => apiRequest(`/productos/${id}`, { method: "DELETE" }),
  pedidos: () => apiRequest("/pedidos"),
  crearPedido: (pedido) => apiRequest("/pedidos", { method: "POST", body: JSON.stringify(pedido) }),
  cambiarEstadoPedido: (id, estado) => apiRequest(`/pedidos/${id}/estado`, { method: "PATCH", body: JSON.stringify({ estado }) }),
  usuarios: () => apiRequest("/usuarios"),
  crearUsuario: (usuario) => apiRequest("/usuarios", { method: "POST", body: JSON.stringify(usuario) }),
  actualizarUsuario: (id, usuario) => apiRequest(`/usuarios/${id}`, { method: "PUT", body: JSON.stringify(usuario) }),
  eliminarUsuario: (id) => apiRequest(`/usuarios/${id}`, { method: "DELETE" }),
};

export function usuarioDesdeApi(u) {
  const roles = { CLIENTE: "Usuario", VENDEDOR: "Vendedor", ADMINISTRADOR: "Administrador" };
  return { ...u, rol: roles[u.rol] || "Usuario" };
}

export function productoDesdeApi(p) {
  return { ...p, codigo: p.codigo, imagen: p.imagen || "img/productos/placeholder.jpg" };
}
export function pedidoDesdeApi(p) {
  return {
    id: String(p.id), nombre: p.nombre, correo: p.correo, direccion: p.direccion,
    metodoPago: p.metodoPago, total: p.total, estado: p.estado,
    usuario: p.clienteUsuario || p.correo, vendedor: p.vendedorUsuario || null,
    fecha: p.fecha, items: (p.items || []).map(i => ({
      codigo: i.codigoProducto, nombre: i.nombreProducto, precio: i.precio,
      cantidad: i.cantidad, subtotal: i.subtotal,
    })),
  };
}
