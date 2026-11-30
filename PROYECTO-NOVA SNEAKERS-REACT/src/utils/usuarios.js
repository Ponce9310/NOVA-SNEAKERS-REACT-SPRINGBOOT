
import { ROLES } from "../constants/shop.js";
import { validarRegistro } from "./storage.js";

/** Funciones puras para gestionar cuentas: sin React ni localStorage, fáciles de probar. */

export const CUENTAS_DEMO = [
  {
    nombre: "Administrador Nova",
    correo: "admin@novasneakers.cl",
    password: "Admin123",
    rol: ROLES.administrador
  },
  {
    nombre: "Vendedor Nova",
    correo: "vendedor@novasneakers.cl",
    password: "Vendedor123",
    rol: ROLES.vendedor
  },
  {
    nombre: "Usuario Nova",
    correo: "usuario@novasneakers.cl",
    password: "Usuario123",
    rol: ROLES.usuario
  },
];

const normalizar = (correo = "") => correo.trim().toLowerCase();
const mismoCorreo = (a, b) => normalizar(a) === normalizar(b);

/** Agrega las cuentas de demostración que falten. */
export function sembrarCuentasDemo(usuarios) {
  const faltantes = CUENTAS_DEMO.filter(
    (demo) => !usuarios.some((u) => mismoCorreo(u.correo, demo.correo))
  );

  return faltantes.length ? [...usuarios, ...faltantes] : usuarios;
}

export function autenticar(usuarios, correo, password) {
  return usuarios.find(
    (u) => mismoCorreo(u.correo, correo) && u.password === password
  );
}

/** Datos que viajan en la sesión activa (nunca la contraseña). */
export function datosDeSesion(usuario) {
  return {
    nombre: usuario.nombre,
    apellido: usuario.apellido || "",
    correo: usuario.correo,
    rol: usuario.rol || ROLES.usuario
  };
}

/** Valida y agrega una cuenta nueva. Devuelve { usuarios, errores }. */
export function crearUsuario(
  usuarios,
  { nombre, apellido = "", correo, password, rol = ROLES.usuario }
) {
  const errores = validarRegistro({ nombre, correo, password });

  if (!errores.correo && usuarios.some((u) => mismoCorreo(u.correo, correo))) {
    errores.correo = "Este correo ya está registrado.";
  }

  if (!Object.values(ROLES).includes(rol)) {
    errores.rol = "Selecciona un perfil válido.";
  }

  if (Object.keys(errores).length) {
    return { usuarios, errores };
  }

  const nuevo = {
    nombre: nombre.trim(),
    apellido: apellido.trim(),
    correo: normalizar(correo),
    password,
    rol
  };

  return {
    usuarios: [...usuarios, nuevo],
    errores: {}
  };
}

export function cambiarRol(usuarios, correo, rol) {
  if (!Object.values(ROLES).includes(rol)) return usuarios;

  return usuarios.map((u) =>
    mismoCorreo(u.correo, correo) ? { ...u, rol } : u
  );
}

export function eliminarUsuario(usuarios, correo) {
  return usuarios.filter((u) => !mismoCorreo(u.correo, correo));
}
