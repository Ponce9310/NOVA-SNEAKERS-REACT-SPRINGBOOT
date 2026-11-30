import { useEffect, useState } from "react";
import { CLAVES } from "../constants/shop.js";
import { products as productosIniciales } from "../data/products.js";
import { aplicarCambioEstado } from "../utils/pedidos.js";
import { guardarStorage, leerStorage } from "../utils/storage.js";
import { api, pedidoDesdeApi } from "../services/api.js";

/**
 * Pedidos guardados en localStorage. Cada pantalla que los muestra o modifica
 * (cuenta, administración) usa este hook para mantenerlos sincronizados con el almacenamiento.
 */
export default function usePedidos(shop) {
  const [pedidos, setPedidos] = useState(() => leerStorage(CLAVES.pedidos, []));

  useEffect(() => {
    api.pedidos().then((lista) => {
      const convertidos = (lista || []).map(pedidoDesdeApi);
      setPedidos(convertidos);
      guardarStorage(CLAVES.pedidos, convertidos);
    }).catch(() => {});
  }, []);

  function guardar(lista) {
    guardarStorage(CLAVES.pedidos, lista);
    setPedidos(lista);
  }

  /** Cambia el estado; si se cancela, el stock vuelve al catálogo de la tienda. */
  async function cambiarEstado(id, nuevoEstado) {
    try {
      const actualizado = await api.cambiarEstadoPedido(id, nuevoEstado);
      const convertido = pedidoDesdeApi(actualizado);
      const lista = pedidos.map((p) => String(p.id) === String(id) ? convertido : p);
      guardar(lista);
      if (nuevoEstado === "Cancelado") {
        shop?.recargarProductos?.();
      }
      return true;
    } catch (error) {
      console.error("No se pudo cambiar el estado del pedido:", error);
      shop?.avisar?.(error.message || "No se pudo actualizar el pedido.", "error");
      return false;
    }
  }

  return { pedidos, guardar, cambiarEstado };
}
