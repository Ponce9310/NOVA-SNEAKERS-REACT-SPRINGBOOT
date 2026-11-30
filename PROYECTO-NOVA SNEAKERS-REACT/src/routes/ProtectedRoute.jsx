import { Navigate, useLocation } from "react-router-dom";
import { CLAVES } from "../constants/shop.js";
import { leerStorage } from "../utils/storage.js";

/**
 * Protege una vista.
 * - Sin sesión activa redirige a /login (recordando a dónde quería ir).
 * - Con `roles`, solo permite el acceso a esos perfiles; el resto vuelve al inicio.
 */
export default function ProtectedRoute({ children, roles }) {
  const location = useLocation();
  const usuario = leerStorage(CLAVES.usuarioActivo, null);
  if (!usuario || !usuario.token) {
    if (usuario) localStorage.removeItem(CLAVES.usuarioActivo);
    return <Navigate to="/login" replace state={{ desde: location.pathname + location.search }} />;
  }
  if (roles && !roles.includes(usuario.rol)) return <Navigate to="/" replace />;
  return children;
}
