import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import Account from "../../pages/Account.jsx";
import { api } from "../../services/api.js";

// Solo se simulan las llamadas de Mi perfil; el resto de la API real falla sin backend y las pantallas lo toleran.
vi.mock("../../services/api.js", async (importarOriginal) => {
  const real = await importarOriginal();
  return { ...real, api: { ...real.api, actualizarPerfil: vi.fn(), cambiarPassword: vi.fn() } };
});
beforeEach(() => { api.actualizarPerfil.mockReset(); api.cambiarPassword.mockReset(); });

afterEach(() => { cleanup(); localStorage.clear(); });

const shop = { carrito: [], favoritos: [], setCarrito: vi.fn() };
const guardar = (clave, valor) => localStorage.setItem(clave, JSON.stringify(valor));
const sesion = (usuario) => guardar("novaSneakersUsuarioActivo", usuario);
const abrir = () => render(<MemoryRouter><Account shop={shop} /></MemoryRouter>);

describe("Mi cuenta", () => {
  it("pide iniciar sesión si no hay usuario activo", () => {
    abrir();
    expect(screen.getByText("Inicia sesión para ver tu cuenta.")).toBeInTheDocument();
  });

  it("muestra al cliente solo sus pedidos", async () => {
    sesion({ nombre: "Ana Pérez", correo: "ana@x.cl", rol: "Usuario" });
    guardar("novaSneakersPedidos", [
      { id: "PED-MIO", nombre: "Ana", correo: "ana@x.cl", usuario: "ana@x.cl", items: [{ codigo: "A", nombre: "Alfa", precio: 10000, cantidad: 1 }], total: 10000, fecha: "2026-01-02T10:00:00.000Z" },
      { id: "PED-AJENO", nombre: "Luis", correo: "luis@x.cl", usuario: null, items: [{ codigo: "A", nombre: "Alfa", precio: 10000, cantidad: 1 }], total: 10000, fecha: "2026-01-02T10:00:00.000Z" },
    ]);
    abrir();
    await userEvent.click(screen.getByRole("tab", { name: "Mis pedidos" }));
    expect(screen.getByText("PED-MIO")).toBeInTheDocument();
    expect(screen.queryByText("PED-AJENO")).not.toBeInTheDocument();
  });

  it("muestra al vendedor sus indicadores de venta", () => {
    sesion({ nombre: "Vendedor Nova", correo: "vende@x.cl", rol: "Vendedor" });
    guardar("novaSneakersPedidos", [
      { id: "PED-V1", nombre: "Luis", correo: "luis@x.cl", usuario: null, vendedor: "vende@x.cl", items: [{ codigo: "A", nombre: "Alfa", precio: 20000, cantidad: 2 }], total: 40000, fecha: "2026-01-02T10:00:00.000Z" },
    ]);
    abrir();
    expect(screen.getByText("Total vendido")).toBeInTheDocument();
    expect(screen.getAllByText("$40.000", { selector: "strong" }).length).toBeGreaterThan(0);
    expect(screen.getByText(/Alfa · 2 unidades/)).toBeInTheDocument();
  });

  it("permite al vendedor cargar ventas de ejemplo cuando no tiene ventas", async () => {
    sesion({ nombre: "Vendedor Nova", correo: "vende@x.cl", rol: "Vendedor" });
    abrir();
    await userEvent.click(screen.getByRole("button", { name: "Cargar ventas de ejemplo" }));
    expect(screen.getByText("Ventas registradas")).toBeInTheDocument();
    expect(JSON.parse(localStorage.getItem("novaSneakersPedidos"))).toHaveLength(5);
  });

  it("muestra al administrador la visión global y el acceso al panel", () => {
    sesion({ nombre: "Admin", correo: "admin@x.cl", rol: "Administrador" });
    abrir();
    expect(screen.getByText("Ingresos de la tienda")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Ir al panel de administración" })).toHaveAttribute("href", "/admin");
  });

  it("guarda el nombre en el backend y lo refleja en la sesión", async () => {
    api.actualizarPerfil.mockResolvedValue({ nombre: "Ana Gómez" });
    const usuario = userEvent.setup();
    sesion({ nombre: "Ana Pérez", correo: "ana@x.cl", rol: "Usuario" });
    abrir();
    await usuario.click(screen.getByRole("tab", { name: "Mi perfil" }));
    await usuario.clear(screen.getByLabelText("Nombre completo"));
    await usuario.type(screen.getByLabelText("Nombre completo"), "Ana Gómez");
    await usuario.click(screen.getByRole("button", { name: "Guardar cambios" }));
    expect(await screen.findByText("Tus datos fueron actualizados.")).toBeInTheDocument();
    expect(api.actualizarPerfil).toHaveBeenCalledWith("Ana Gómez");
    expect(JSON.parse(localStorage.getItem("novaSneakersUsuarioActivo")).nombre).toBe("Ana Gómez");
    expect(screen.getByText(/Hola,/)).toHaveTextContent("Ana Gómez");
  });

  it("cambia la contraseña con el backend y muestra sus errores", async () => {
    api.cambiarPassword.mockRejectedValueOnce(new Error("La contraseña actual no es correcta")).mockResolvedValueOnce(null);
    const usuario = userEvent.setup();
    sesion({ nombre: "Ana Pérez", correo: "ana@x.cl", rol: "Usuario" });
    abrir();
    await usuario.click(screen.getByRole("tab", { name: "Mi perfil" }));
    await usuario.type(screen.getByLabelText("Contraseña actual"), "incorrecta");
    await usuario.type(screen.getByLabelText("Nueva contraseña"), "nueva1234");
    await usuario.type(screen.getByLabelText("Repite la nueva contraseña"), "nueva1234");
    await usuario.click(screen.getByRole("button", { name: "Actualizar contraseña" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("La contraseña actual no es correcta");
    expect(api.cambiarPassword).toHaveBeenCalledWith("incorrecta", "nueva1234");

    await usuario.clear(screen.getByLabelText("Contraseña actual"));
    await usuario.type(screen.getByLabelText("Contraseña actual"), "clave123");
    await usuario.click(screen.getByRole("button", { name: "Actualizar contraseña" }));
    expect(await screen.findByText("Contraseña actualizada.")).toBeInTheDocument();
    expect(api.cambiarPassword).toHaveBeenLastCalledWith("clave123", "nueva1234");
  });

  it("exige 8 caracteres en la nueva contraseña sin molestar al backend", async () => {
    const usuario = userEvent.setup();
    sesion({ nombre: "Ana Pérez", correo: "ana@x.cl", rol: "Usuario" });
    abrir();
    await usuario.click(screen.getByRole("tab", { name: "Mi perfil" }));
    await usuario.type(screen.getByLabelText("Contraseña actual"), "clave123");
    await usuario.type(screen.getByLabelText("Nueva contraseña"), "corta");
    await usuario.type(screen.getByLabelText("Repite la nueva contraseña"), "corta");
    await usuario.click(screen.getByRole("button", { name: "Actualizar contraseña" }));
    expect(screen.getByRole("alert")).toHaveTextContent("al menos 8 caracteres");
    expect(api.cambiarPassword).not.toHaveBeenCalled();
  });
});
