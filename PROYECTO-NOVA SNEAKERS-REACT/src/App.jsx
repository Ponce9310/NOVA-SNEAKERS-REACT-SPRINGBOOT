
import { useEffect, useRef } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { CLAVES, ROLES } from "./constants/shop.js";
import useShop from "./hooks/useShop.js";
import AppRoutes from "./routes/AppRoutes.jsx";
import { api, tokenActual } from "./services/api.js";
import { sincronizarCarrito } from "./utils/catalogo.js";
import { estaVencido, debeRenovar } from "./utils/sesion.js";
import { leerStorage } from "./utils/storage.js";

/** Componente raíz: comparte el estado de tienda, controla quién puede comprar y delega la navegación. */
export default function App() {
  const shop = useShop();
  const navigate = useNavigate();
  const location = useLocation();

  // Si el administrador cambia precios o stock, el carrito se ajusta al catálogo vigente.
  const { productos, setCarrito } = shop;

  useEffect(() => {
    setCarrito((actual) => sincronizarCarrito(actual, productos));
  }, [productos, setCarrito]);

  // Guardián de sesión: cierra la sesión cuando el token venció y lo renueva antes de que eso ocurra.
  const sesionToken = shop.sesion?.token;
  const acciones = useRef({});
  acciones.current = { shop, navigate };

  useEffect(() => {
    if (!sesionToken) return undefined;
    let renovando = false;

    function cerrarPorVencimiento() {
      const { shop: tienda, navigate: ir } = acciones.current;
      if (!leerStorage(CLAVES.usuarioActivo, null)) return; // ya estaba cerrada
      tienda.cerrarSesion();
      tienda.avisar("Tu sesión expiró. Inicia sesión nuevamente.", "error");
      ir("/login", { replace: true, state: { expirada: true } });
    }

    async function revisar() {
      const token = tokenActual();
      if (!token) return;
      if (estaVencido(token)) { cerrarPorVencimiento(); return; }
      if (debeRenovar(token) && !renovando) {
        renovando = true;
        try {
          const respuesta = await api.renovarToken();
          acciones.current.shop.actualizarSesion({ token: respuesta.token });
        } catch {
          // Si falló por sesión inválida, el aviso global de 401 ya cerró la sesión.
        } finally {
          renovando = false;
        }
      }
    }

    revisar();
    const intervalo = window.setInterval(revisar, 30000);
    window.addEventListener("focus", revisar);
    window.addEventListener("nova:sesion-expirada", cerrarPorVencimiento);
    return () => {
      window.clearInterval(intervalo);
      window.removeEventListener("focus", revisar);
      window.removeEventListener("nova:sesion-expirada", cerrarPorVencimiento);
    };
  }, [sesionToken]);

  /** Solo un cliente o un vendedor con sesión iniciada puede llenar un carrito. */
  function agregarConSesion(producto) {
    const sesion = leerStorage(CLAVES.usuarioActivo, null);

    if (!sesion) {
      shop.avisar("Inicia sesión para agregar productos a tu carrito.", "info");
      navigate("/login", {
        state: { desde: location.pathname + location.search }
      });
      return false;
    }

    if (sesion.rol === ROLES.administrador) {
      shop.avisar("La cuenta de administrador gestiona la tienda y no realiza compras.", "error");
      return false;
    }

    return shop.agregar(producto);
  }

  return <AppRoutes shop={{ ...shop, agregar: agregarConSesion }} />;
}
