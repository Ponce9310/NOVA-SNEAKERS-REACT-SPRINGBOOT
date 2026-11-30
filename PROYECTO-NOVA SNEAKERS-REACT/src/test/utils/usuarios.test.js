import { describe, expect, it } from "vitest";
import { autenticar, cambiarRol, crearUsuario, CUENTAS_DEMO, datosDeSesion, eliminarUsuario, sembrarCuentasDemo } from "../../utils/usuarios.js";

const ana = { nombre: "Ana", correo: "ana@x.cl", password: "clave123", rol: "Usuario" };

describe("usuarios", () => {
  it("siembra las cuentas demo sin duplicarlas ni tocar las existentes", () => {
    const sembradas = sembrarCuentasDemo([ana]);
    expect(sembradas).toHaveLength(1 + CUENTAS_DEMO.length);
    expect(sembrarCuentasDemo(sembradas)).toBe(sembradas);
  });

  it("autentica sin distinguir mayúsculas en el correo y exige la contraseña exacta", () => {
    expect(autenticar([ana], "ANA@x.cl", "clave123")).toBe(ana);
    expect(autenticar([ana], "ana@x.cl", "otra")).toBeUndefined();
  });

  it("la sesión no incluye la contraseña y asume perfil Usuario", () => {
    expect(datosDeSesion({ nombre: "Luis", correo: "l@x.cl", password: "secreto" })).toEqual({ nombre: "Luis", apellido: "", correo: "l@x.cl", rol: "Usuario" });
  });

  it("crea cuentas validando datos, duplicados y perfil", () => {
    expect(crearUsuario([], { nombre: "", correo: "mal", password: "1" }).errores).toMatchObject({ nombre: expect.any(String), correo: expect.any(String), password: expect.any(String) });
    expect(crearUsuario([ana], { nombre: "Otra", correo: "ANA@x.cl", password: "clave123" }).errores.correo).toMatch(/ya está registrado/);
    expect(crearUsuario([], { nombre: "X", correo: "x@x.cl", password: "clave123", rol: "Root" }).errores.rol).toBeDefined();
    const { usuarios, errores } = crearUsuario([ana], { nombre: " Beto ", correo: "BETO@x.cl", password: "clave123", rol: "Vendedor" });
    expect(errores).toEqual({});
    expect(usuarios[1]).toEqual({ nombre: "Beto", apellido: "", correo: "beto@x.cl", password: "clave123", rol: "Vendedor" });
  });

  it("cambia el perfil y elimina cuentas", () => {
    expect(cambiarRol([ana], "ANA@x.cl", "Vendedor")[0].rol).toBe("Vendedor");
    expect(cambiarRol([ana], "ana@x.cl", "Root")[0].rol).toBe("Usuario");
    expect(eliminarUsuario([ana], "ANA@x.cl")).toEqual([]);
  });
});
