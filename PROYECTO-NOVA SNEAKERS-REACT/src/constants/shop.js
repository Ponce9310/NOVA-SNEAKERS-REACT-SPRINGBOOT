export const CLAVES = {
  carrito: "novaSneakersCarrito",
  favoritos: "novaSneakersFavoritos",
  usuarios: "novaSneakersUsuarios",
  usuarioActivo: "novaSneakersUsuarioActivo",
  pedidos: "novaSneakersPedidos",
  // Catálogo editable por el administrador (se siembra desde data/products.js).
  productos: "novaSneakersProductos",
  // Carrito y favoritos de cada cliente mientras su sesión está cerrada.
  guardados: "novaSneakersGuardados",
};

export const ROLES = { usuario: "Usuario", vendedor: "Vendedor", administrador: "Administrador" };

/** Perfiles que pueden comprar (el vendedor registra ventas a nombre de un cliente). */
export const PERFILES_COMPRADORES = [ROLES.usuario, ROLES.vendedor];
