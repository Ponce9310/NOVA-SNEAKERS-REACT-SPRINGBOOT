import { afterEach, describe, expect, it } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import App from "../../App.jsx";

afterEach(() => { cleanup(); localStorage.clear(); });

const abrir = (ruta) => render(<MemoryRouter initialEntries={[ruta]}><App /></MemoryRouter>);
// Sesión como la deja el login: los roles del frontend son Usuario, Vendedor y Administrador.
const conSesion = (rol) => localStorage.setItem("novaSneakersUsuarioActivo",
  JSON.stringify({ id: 1, nombre: "Prueba", correo: "prueba@x.cl", rol, token: "cab.carga.firma" }));

describe("Restricciones de acceso por rol en el frontend", () => {
  it("un visitante que intenta agregar al carrito es enviado a iniciar sesión", async () => {
    const user = userEvent.setup();
    abrir("/");
    await user.click(screen.getAllByRole("button", { name: "Agregar al carrito" })[0]);
    expect(await screen.findByRole("heading", { name: "Iniciar sesión" })).toBeInTheDocument();
    expect(JSON.parse(localStorage.getItem("novaSneakersCarrito"))).toEqual([]);
  });

  it.each(["/cuenta", "/admin", "/carrito", "/checkout"])("un visitante que abre %s es enviado a iniciar sesión", async (ruta) => {
    abrir(ruta);
    expect(await screen.findByRole("heading", { name: "Iniciar sesión" })).toBeInTheDocument();
  });

  it.each(["Usuario", "Vendedor"])("el perfil %s no puede abrir el panel de administración", async (rol) => {
    conSesion(rol);
    abrir("/admin");
    expect(screen.queryByRole("heading", { name: /Administración/ })).not.toBeInTheDocument();
  });

  it("el administrador abre el panel de administración", async () => {
    conSesion("Administrador");
    abrir("/admin");
    expect(await screen.findByRole("heading", { name: /Administración · Resumen/ })).toBeInTheDocument();
  });

  it("el administrador no accede al checkout (no realiza compras)", () => {
    conSesion("Administrador");
    abrir("/checkout");
    expect(screen.queryByRole("heading", { name: "Finalizar compra" })).not.toBeInTheDocument();
  });

  it("un cliente sí puede abrir el checkout", async () => {
    conSesion("Usuario");
    abrir("/checkout");
    expect(await screen.findByRole("heading", { name: "Finalizar compra" })).toBeInTheDocument();
  });
});
