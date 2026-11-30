import { afterEach, describe, expect, it } from "vitest";
import { cleanup, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import App from "../../App.jsx";

afterEach(() => {
  cleanup();
  localStorage.clear();
});

function abrir(ruta) {
  return render(<MemoryRouter initialEntries={[ruta]}><App /></MemoryRouter>);
}

describe("Flujos principales de Nova Sneakers", () => {
  it("presenta la portada y deja las imágenes laterales sin enlaces de navegación", () => {
    abrir("/");
    expect(screen.getByRole("heading", { name: "Productos destacados" })).toBeInTheDocument();
    const imagenLateral = screen.getByRole("img", { name: /zapatillas de la colección NOVA SNEAKERS/i });
    expect(imagenLateral.closest("a")).toBeNull();
  });

  it("muestra filtros y productos en el catálogo", () => {
    abrir("/productos");
    expect(screen.getByRole("heading", { name: /Encuentra tu próximo par favorito/i })).toBeInTheDocument();
    expect(screen.getByText(/44 productos encontrados/)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Productos siguientes" })).toBeEnabled();
  });

  it("el carrusel vuelve al primer grupo después del último", async () => {
    const usuario = userEvent.setup();
    abrir("/productos");
    await usuario.click(screen.getByRole("button", { name: "Ir a la página 11" }));
    expect(screen.getByRole("button", { name: "Ir a la página 11" })).toHaveAttribute("aria-current", "page");
    await usuario.click(screen.getByRole("button", { name: "Productos siguientes" }));
    expect(screen.getByRole("button", { name: "Ir a la página 1" })).toHaveAttribute("aria-current", "page");
    await usuario.click(screen.getByRole("button", { name: "Productos anteriores" }));
    expect(screen.getByRole("button", { name: "Ir a la página 11" })).toHaveAttribute("aria-current", "page");
  });

  it("filtra el catálogo por texto", async () => {
    const usuario = userEvent.setup();
    abrir("/productos");
    await usuario.type(screen.getByRole("searchbox", { name: "Buscar productos" }), "Nova Runner Pro");
    expect(screen.getByText("1 productos encontrados")).toBeInTheDocument();
  });

  it("muestra la sección Nosotros con el equipo", () => {
    abrir("/nosotros");
    expect(screen.getByRole("heading", { name: /Más que zapatillas/i })).toBeInTheDocument();
    expect(screen.getByText("Boris Astudillo")).toBeInTheDocument();
    expect(screen.getByText("Dennis Ponce")).toBeInTheDocument();
  });

  it("muestra las tarjetas del blog y el video en bucle", () => {
    abrir("/blog");
    expect(screen.getByRole("heading", { name: "Blog" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: /Descubre nuestros modelos en movimiento/i })).toBeInTheDocument();
    const video = document.querySelector("video");
    expect(video).not.toBeNull();
    expect(video).toHaveProperty("loop", true);
    expect(video).toHaveProperty("muted", true);
  });

  it("valida el formulario de contacto y acepta dominios permitidos", async () => {
    const usuario = userEvent.setup();
    abrir("/contacto");
    await usuario.click(screen.getByRole("button", { name: "Enviar mensaje" }));
    expect(screen.getByText("El nombre es requerido.")).toBeInTheDocument();
    expect(screen.getByText("El comentario es requerido.")).toBeInTheDocument();
    await usuario.type(screen.getByLabelText("Nombre *"), "Estudiante Nova");
    await usuario.type(screen.getByLabelText("Correo"), "estudiante@gmail.com");
    await usuario.type(screen.getByLabelText("Comentario *"), "Consulta de prueba");
    await usuario.click(screen.getByRole("button", { name: "Enviar mensaje" }));
    expect(screen.getByRole("status")).toHaveTextContent("Mensaje enviado correctamente");
  });

  it("rechaza un dominio no permitido en contacto", async () => {
    const usuario = userEvent.setup();
    abrir("/contacto");
    await usuario.type(screen.getByLabelText("Nombre *"), "Estudiante Nova");
    await usuario.type(screen.getByLabelText("Correo"), "estudiante@ejemplo.com");
    await usuario.type(screen.getByLabelText("Comentario *"), "Consulta de prueba");
    await usuario.click(screen.getByRole("button", { name: "Enviar mensaje" }));
    expect(screen.getByText(/Usa un correo @duoc.cl/)).toBeInTheDocument();
  });
});
