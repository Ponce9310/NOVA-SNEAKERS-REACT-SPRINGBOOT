import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import Login from "../../pages/Login.jsx";
import Register from "../../pages/Register.jsx";
import { api } from "../../services/api.js";

// El registro y el login hablan con el backend: solo esas dos llamadas se simulan.
vi.mock("../../services/api.js", async (importarOriginal) => {
  const real = await importarOriginal();
  return { ...real, api: { ...real.api, registro: vi.fn(), login: vi.fn() } };
});

const shop = { carrito: [], favoritos: [], agregar: () => {}, favorito: () => {}, setCarrito: () => {} };
beforeEach(() => { api.registro.mockReset(); api.login.mockReset(); });
afterEach(() => { cleanup(); localStorage.clear(); });

function renderAuth(path = "/registro") {
  return render(<MemoryRouter initialEntries={[path]}><Routes>
    <Route path="/registro" element={<Register shop={shop} />} />
    <Route path="/login" element={<Login shop={shop} />} />
    <Route path="/cuenta" element={<h1>Cuenta alcanzada</h1>} />
  </Routes></MemoryRouter>);
}

describe("Registro e inicio de sesión (conectados al backend)", () => {
  it("muestra errores si el registro está incompleto y no llama al backend", async () => {
    const user = userEvent.setup();
    renderAuth();
    await user.click(screen.getByRole("button", { name: "Registrarme" }));
    expect(screen.getByText("Ingresa tu nombre.")).toBeInTheDocument();
    expect(screen.getByText("Ingresa un correo válido.")).toBeInTheDocument();
    expect(screen.getByText(/al menos 8 caracteres/)).toBeInTheDocument();
    expect(api.registro).not.toHaveBeenCalled();
  });

  it("registra un usuario enviando su correo normalizado", async () => {
    api.registro.mockResolvedValue({});
    const user = userEvent.setup();
    renderAuth();
    await user.type(screen.getByLabelText("Nombre completo"), "Estudiante Nova");
    await user.type(screen.getByLabelText("Correo electrónico"), "NOVA@ejemplo.cl");
    await user.type(screen.getByLabelText("Contraseña"), "clave1234");
    await user.click(screen.getByRole("button", { name: "Registrarme" }));
    expect(await screen.findByRole("status")).toHaveTextContent("Registro completado");
    expect(api.registro).toHaveBeenCalledWith({ nombre: "Estudiante Nova", correo: "nova@ejemplo.cl", password: "clave1234" });
  });

  it("muestra el error del backend cuando el correo ya está registrado", async () => {
    api.registro.mockRejectedValue(new Error("El correo ya está registrado"));
    const user = userEvent.setup();
    renderAuth();
    await user.type(screen.getByLabelText("Nombre completo"), "Otro usuario");
    await user.type(screen.getByLabelText("Correo electrónico"), "nova@ejemplo.cl");
    await user.type(screen.getByLabelText("Contraseña"), "clave1234");
    await user.click(screen.getByRole("button", { name: "Registrarme" }));
    expect(await screen.findByText("El correo ya está registrado")).toBeInTheDocument();
  });

  it("inicia sesión y guarda el token y el rol en la sesión", async () => {
    api.login.mockResolvedValue({ id: 7, nombre: "Estudiante Nova", correo: "nova@ejemplo.cl", rol: "CLIENTE", token: "cab.carga.firma" });
    const user = userEvent.setup();
    renderAuth("/login");
    await user.type(screen.getByLabelText("Correo electrónico"), "nova@ejemplo.cl");
    await user.type(screen.getByLabelText("Contraseña"), "clave1234");
    await user.click(screen.getByRole("button", { name: "Ingresar" }));
    expect(await screen.findByRole("heading", { name: "Cuenta alcanzada" })).toBeInTheDocument();
    expect(api.login).toHaveBeenCalledWith("nova@ejemplo.cl", "clave1234");
    expect(JSON.parse(localStorage.getItem("novaSneakersUsuarioActivo"))).toMatchObject({
      nombre: "Estudiante Nova", rol: "Usuario", token: "cab.carga.firma"
    });
  });

  it("rechaza credenciales incorrectas mostrando el mensaje del backend", async () => {
    api.login.mockRejectedValue(new Error("Correo o contraseña incorrectos"));
    const user = userEvent.setup();
    renderAuth("/login");
    await user.type(screen.getByLabelText("Correo electrónico"), "nadie@ejemplo.cl");
    await user.type(screen.getByLabelText("Contraseña"), "incorrecta");
    await user.click(screen.getByRole("button", { name: "Ingresar" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("Correo o contraseña incorrectos");
    expect(localStorage.getItem("novaSneakersUsuarioActivo")).toBeNull();
  });
});
