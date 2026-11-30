import { useCallback, useEffect, useRef, useState } from "react";
import { CLAVES } from "../constants/shop.js";
import { products as productosIniciales } from "../data/products.js";
import { agregarAlCarrito, guardarStorage, leerStorage } from "../utils/storage.js";
import { api, productoDesdeApi } from "../services/api.js";

const leerCatalogo = () => {
  const guardado = leerStorage(CLAVES.productos, null);
  return Array.isArray(guardado) ? guardado : productosIniciales;
};

/**
 * Estado compartido de la tienda, persistido en localStorage:
 * carrito, favoritos, catálogo editable, sesión y avisos breves para el usuario.
 */
function useShop() {
  const [carrito, setCarrito] = useState(() => leerStorage(CLAVES.carrito, []));
  const [favoritos, setFavoritos] = useState(() => leerStorage(CLAVES.favoritos, []));
  const [productos, setProductosEstado] = useState(leerCatalogo);
  const [backendDisponible, setBackendDisponible] = useState(false);
  const recargarProductos = useCallback(async () => {
    try {
      const lista = await api.productos();
      if (Array.isArray(lista)) setProductosEstado(lista.map(productoDesdeApi));
    } catch (error) { console.error("No se pudo actualizar el catálogo:", error); }
  }, []);

  // El catálogo principal se obtiene de MySQL a través de Spring Boot.
  useEffect(() => {
    let activo = true;
    api.productos().then((lista) => {
      if (!activo || !Array.isArray(lista)) return;
      setProductosEstado(lista.map(productoDesdeApi));
      setBackendDisponible(true);
    }).catch(() => { if (activo) setBackendDisponible(false); });
    return () => { activo = false; };
  }, []);

  // Conserva la API de estado usada por los componentes y sincroniza cambios CRUD con MySQL.
  const setProductos = useCallback((actualizador) => {
    const anterior = productos;
    const siguiente = typeof actualizador === "function" ? actualizador(anterior) : actualizador;
    setProductosEstado(siguiente);
    if (backendDisponible && Array.isArray(siguiente)) {
      const anterioresPorCodigo = new Map(anterior.map((p) => [p.codigo, p]));
      const siguientesPorCodigo = new Map(siguiente.map((p) => [p.codigo, p]));
      (async () => {
        try {
          for (const viejo of anterior) if (!siguientesPorCodigo.has(viejo.codigo) && viejo.id) await api.eliminarProducto(viejo.id);
          for (const nuevo of siguiente) {
            const viejo = anterioresPorCodigo.get(nuevo.codigo);
            const payload = { codigo: nuevo.codigo, nombre: nuevo.nombre, descripcion: nuevo.descripcion || "", precio: Number(nuevo.precio), stock: Number(nuevo.stock), categoria: nuevo.categoria || "Urbanas", publico: nuevo.publico || "Unisex", imagen: nuevo.imagen || "" };
            if (!viejo) {
              const creado = await api.crearProducto(payload);
              if (creado?.id) setProductosEstado((actual) => actual.map((p) => p.codigo === nuevo.codigo ? { ...p, id: creado.id } : p));
            } else if (viejo.id && viejo.stock !== nuevo.stock &&
              ["codigo", "nombre", "descripcion", "precio", "categoria", "publico", "imagen"].every((campo) => viejo[campo] === nuevo[campo])) {
              await api.actualizarStock(viejo.id, Number(nuevo.stock));
            } else if (viejo.id && JSON.stringify({ ...viejo, id: undefined }) !== JSON.stringify({ ...nuevo, id: undefined })) {
              await api.actualizarProducto(viejo.id, payload);
            }
          }
        } catch (error) { console.error("No se pudo sincronizar el catálogo con el backend:", error); }
      })();
    }
  }, [backendDisponible, productos]);
  const [sesion, setSesion] = useState(() => leerStorage(CLAVES.usuarioActivo, null));
  const [aviso, setAviso] = useState(null);
  const temporizador = useRef(null);

  // La persistencia es un efecto secundario: vive fuera de los updaters de estado.
  useEffect(() => { guardarStorage(CLAVES.carrito, carrito); }, [carrito]);
  useEffect(() => { guardarStorage(CLAVES.favoritos, favoritos); }, [favoritos]);
  useEffect(() => { guardarStorage(CLAVES.productos, productos); }, [productos]);
  useEffect(() => () => window.clearTimeout(temporizador.current), []);

  const avisar = useCallback((texto, tipo = "ok") => {
    window.clearTimeout(temporizador.current);
    setAviso({ texto, tipo, id: Date.now() });
    temporizador.current = window.setTimeout(() => setAviso(null), 3500);
  }, []);

  function agregar(producto) {
    if (!producto || producto.stock <= 0) return false;
    const enCarrito = carrito.find((item) => item.codigo === producto.codigo)?.cantidad || 0;
    if (enCarrito >= producto.stock) {
      avisar(`Ya tienes en tu carrito todo el stock disponible de ${producto.nombre}.`, "error");
      return false;
    }
    setCarrito((actual) => {
      const cantidadActual = actual.find((item) => item.codigo === producto.codigo)?.cantidad || 0;
      if (cantidadActual >= producto.stock) return actual;
      return agregarAlCarrito(actual, producto);
    });
    avisar(`${producto.nombre} se agregó a tu carrito.`);
    return true;
  }

  function favorito(producto) {
    setFavoritos((actual) => {
      const existe = actual.some((item) => item.codigo === producto.codigo);
      return existe
        ? actual.filter((item) => item.codigo !== producto.codigo)
        : [...actual, producto];
    });
  }

  /** Activa la sesión y recupera el carrito y los favoritos que ese cliente dejó guardados. */
  function iniciarSesion(datosSesion) {
    guardarStorage(CLAVES.usuarioActivo, datosSesion);
    setSesion(datosSesion);
    const propios = leerStorage(CLAVES.guardados, {})[datosSesion.correo];
    if (propios) {
      setCarrito(propios.carrito || []);
      setFavoritos((actuales) => {
        const previos = propios.favoritos || [];
        return [...previos, ...actuales.filter((f) => !previos.some((p) => p.codigo === f.codigo))];
      });
    }
  }

  /** Cierra la sesión guardando el carrito y los favoritos del cliente para su próximo ingreso. */
  /** Actualiza datos de la sesión activa (por ejemplo el token renovado o el nombre) sin cerrarla. */
  function actualizarSesion(cambios) {
    const actual = leerStorage(CLAVES.usuarioActivo, null);
    if (!actual) return;
    const nueva = { ...actual, ...cambios };
    guardarStorage(CLAVES.usuarioActivo, nueva);
    setSesion(nueva);
  }

  function cerrarSesion() {
    const activo = leerStorage(CLAVES.usuarioActivo, null);
    if (activo?.correo) {
      const guardados = leerStorage(CLAVES.guardados, {});
      guardarStorage(CLAVES.guardados, { ...guardados, [activo.correo]: { carrito, favoritos } });
    }
    localStorage.removeItem(CLAVES.usuarioActivo);
    setSesion(null);
    setCarrito([]);
    setFavoritos([]);
  }

  /** Restaura el catálogo de ejemplo de data/products.js. */
  function restablecerCatalogo() { setProductos(productosIniciales); }

  return {
    carrito, setCarrito, favoritos, agregar, favorito,
    productos, setProductos, restablecerCatalogo, recargarProductos, backendDisponible,
    sesion, iniciarSesion, cerrarSesion, actualizarSesion,
    aviso, avisar,
  };
}
export default useShop;
