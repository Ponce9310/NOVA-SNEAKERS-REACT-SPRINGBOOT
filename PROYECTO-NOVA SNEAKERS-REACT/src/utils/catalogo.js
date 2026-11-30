/** Funciones puras para el catálogo editable y para mantener el carrito consistente con él. */

export const CATEGORIAS = ["Running", "Urbanas", "Basketball", "Training"];
export const PUBLICOS = ["Unisex", "Mujer", "Niños"];
export const IMAGEN_GENERICA = "img/productos/producto-generico.svg";

/** Prefijo de código por colección: NS-001 (Unisex), NS-W01 (Mujer), NS-K01 (Niños). */
const PREFIJOS = { Unisex: "NS-", Mujer: "NS-W", "Niños": "NS-K" };

/** Siguiente código libre dentro de la serie de la colección, respetando el formato del catálogo. */
export function siguienteCodigo(productos, publico = "Unisex") {
  const prefijo = PREFIJOS[publico] ?? PREFIJOS.Unisex;
  const ancho = prefijo === "NS-" ? 3 : 2;
  const mayor = productos.reduce((max, p) => {
    if (!String(p.codigo).startsWith(prefijo)) return max;
    const resto = String(p.codigo).slice(prefijo.length);
    return /^\d+$/.test(resto) ? Math.max(max, Number(resto)) : max;
  }, 0);
  return `${prefijo}${String(mayor + 1).padStart(ancho, "0")}`;
}

export function validarProducto({ nombre, descripcion, precio, stock, categoria, publico }) {
  const errores = {};
  if (!nombre?.trim()) errores.nombre = "Ingresa el nombre del producto.";
  if (!descripcion?.trim()) errores.descripcion = "Ingresa una descripción.";
  if (!Number.isInteger(Number(precio)) || Number(precio) <= 0 || String(precio).trim() === "") errores.precio = "El precio debe ser un número entero mayor a 0.";
  if (!Number.isInteger(Number(stock)) || Number(stock) < 0 || String(stock).trim() === "") errores.stock = "El stock debe ser un número entero de 0 o más.";
  if (!CATEGORIAS.includes(categoria)) errores.categoria = "Selecciona un tipo.";
  if (!PUBLICOS.includes(publico)) errores.publico = "Selecciona una colección.";
  return errores;
}

/** Convierte los datos del formulario (texto) en un producto con tipos correctos. */
export function normalizarProducto(datos, codigo) {
  return {
    codigo,
    nombre: datos.nombre.trim(),
    descripcion: datos.descripcion.trim(),
    precio: Number(datos.precio),
    stock: Number(datos.stock),
    categoria: datos.categoria,
    publico: datos.publico,
    imagen: datos.imagen?.trim().replace(/^\/+/, "") || IMAGEN_GENERICA,
  };
}

export function cambiarStock(productos, codigo, stock) {
  const valor = Math.max(0, Math.floor(Number(stock)));
  if (!Number.isFinite(valor)) return productos;
  return productos.map((p) => (p.codigo === codigo ? { ...p, stock: valor } : p));
}

/**
 * Alinea el carrito con el catálogo vigente: actualiza nombre y precio, quita productos
 * eliminados o agotados y limita la cantidad al stock. Devuelve el mismo arreglo si no hubo cambios.
 */
export function sincronizarCarrito(carrito, catalogo) {
  const resultado = [];
  carrito.forEach((item) => {
    const vigente = catalogo.find((p) => p.codigo === item.codigo);
    if (!vigente) return;
    const cantidad = Math.min(item.cantidad || 1, vigente.stock);
    if (cantidad > 0) resultado.push({ ...vigente, cantidad });
  });
  return JSON.stringify(resultado) === JSON.stringify(carrito) ? carrito : resultado;
}
