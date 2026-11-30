import { afterEach, describe, expect, it } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import ProtectedRoute from "../../routes/ProtectedRoute.jsx";

afterEach(() => { cleanup(); localStorage.clear(); });

describe("ProtectedRoute", () => {
  it("redirige al login si no existe una sesión activa", () => {
    render(<MemoryRouter initialEntries={["/cuenta"]}><Routes>
      <Route path="/login" element={<h1>Iniciar sesión</h1>} />
      <Route path="/cuenta" element={<ProtectedRoute><h1>Mi cuenta privada</h1></ProtectedRoute>} />
    </Routes></MemoryRouter>);
    expect(screen.getByRole("heading", { name: "Iniciar sesión" })).toBeInTheDocument();
    expect(screen.queryByText("Mi cuenta privada")).not.toBeInTheDocument();
  });

  it("permite el acceso cuando existe una sesión activa", () => {
    localStorage.setItem("novaSneakersUsuarioActivo", JSON.stringify({ nombre: "Usuario" }));
    render(<MemoryRouter initialEntries={["/cuenta"]}><Routes>
      <Route path="/login" element={<h1>Iniciar sesión</h1>} />
      <Route path="/cuenta" element={<ProtectedRoute><h1>Mi cuenta privada</h1></ProtectedRoute>} />
    </Routes></MemoryRouter>);
    expect(screen.getByRole("heading", { name: "Mi cuenta privada" })).toBeInTheDocument();
  });
});

describe("ProtectedRoute con roles", () => {
  function abrirAdmin() {
    return render(<MemoryRouter initialEntries={["/admin"]}><Routes>
      <Route path="/" element={<h1>Inicio</h1>} />
      <Route path="/login" element={<h1>Iniciar sesión</h1>} />
      <Route path="/admin" element={<ProtectedRoute roles={["Administrador"]}><h1>Panel admin</h1></ProtectedRoute>} />
    </Routes></MemoryRouter>);
  }

  it("redirige al inicio si el perfil no tiene permiso", () => {
    localStorage.setItem("novaSneakersUsuarioActivo", JSON.stringify({ nombre: "Usuario", rol: "Usuario" }));
    abrirAdmin();
    expect(screen.getByRole("heading", { name: "Inicio" })).toBeInTheDocument();
    expect(screen.queryByText("Panel admin")).not.toBeInTheDocument();
  });

  it("permite el acceso al administrador", () => {
    localStorage.setItem("novaSneakersUsuarioActivo", JSON.stringify({ nombre: "Admin", rol: "Administrador" }));
    abrirAdmin();
    expect(screen.getByRole("heading", { name: "Panel admin" })).toBeInTheDocument();
  });
});
