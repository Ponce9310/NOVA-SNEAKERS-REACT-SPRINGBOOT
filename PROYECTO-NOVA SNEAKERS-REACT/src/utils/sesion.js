/**
 * Utilidades para saber cuándo vence el token JWT de la sesión.
 * Solo LEEN la fecha de expiración para decidir cuándo renovar o cerrar la sesión;
 * quien valida de verdad la firma y el vencimiento es el backend.
 */

/** Devuelve el contenido (claims) del token, o null si no tiene el formato esperado. */
export function decodificarToken(token) {
  try {
    const carga = String(token).split(".")[1];
    const base64 = carga.replace(/-/g, "+").replace(/_/g, "/");
    return JSON.parse(atob(base64));
  } catch {
    return null;
  }
}

/** Momento de vencimiento en milisegundos, o null si no se puede leer. */
export function expiracionMs(token) {
  const claims = decodificarToken(token);
  return claims?.exp ? claims.exp * 1000 : null;
}

/** true solo si el token indica una fecha de vencimiento que ya pasó. */
export function estaVencido(token, ahora = Date.now()) {
  const exp = expiracionMs(token);
  return exp !== null && exp <= ahora;
}

/** true cuando el token sigue válido pero le queda la cuarta parte (o menos) de su duración. */
export function debeRenovar(token, ahora = Date.now(), fraccion = 0.25) {
  const claims = decodificarToken(token);
  if (!claims?.exp || !claims?.iat) return false;
  const duracion = (claims.exp - claims.iat) * 1000;
  const restante = claims.exp * 1000 - ahora;
  return restante > 0 && restante <= duracion * fraccion;
}
