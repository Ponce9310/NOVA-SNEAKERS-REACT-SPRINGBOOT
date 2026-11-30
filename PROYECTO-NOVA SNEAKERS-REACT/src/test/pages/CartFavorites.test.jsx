import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import Cart from "../../pages/Cart.jsx";
import Favorites from "../../pages/Favorites.jsx";

const producto = { codigo: "NS-001", nombre: "Nova Air Street", precio: 50000, cantidad: 2, stock: 5, imagen: "img/productos/producto-generico.svg", categoria: "Urbanas", publico: "Unisex", descripcion: "Modelo de prueba" };
afterEach(() => { cleanup(); localStorage.clear(); });
function renderPage(ui) { return render(<MemoryRouter>{ui}</MemoryRouter>); }

describe("Páginas de carrito y favoritos", () => {
  it("muestra un estado vacío cuando el carrito no tiene productos", () => {
    renderPage(<Cart shop={{ carrito: [], setCarrito: vi.fn() }} />);
    expect(screen.getByText("Tu carrito está vacío")).toBeInTheDocument();
  });

  it("muestra el producto, subtotal y total del carrito", () => {
    renderPage(<Cart shop={{ carrito: [producto], setCarrito: vi.fn() }} />);
    expect(screen.getByText("Nova Air Street")).toBeInTheDocument();
    expect(screen.getByText("$100.000", { selector: "td" })).toBeInTheDocument();
    expect(screen.getByText("$100.000", { selector: "strong" })).toBeInTheDocument();
  });

  it("permite quitar un producto actualizando el estado del carrito", async () => {
    let resultado;
    const setCarrito = vi.fn((fn) => { resultado = fn([producto]); });
    const user = userEvent.setup();
    renderPage(<Cart shop={{ carrito: [producto], setCarrito }} />);
    await user.click(screen.getByRole("button", { name: "Quitar" }));
    expect(setCarrito).toHaveBeenCalled();
    expect(resultado).toEqual([]);
  });

  it("muestra el estado vacío de favoritos", () => {
    renderPage(<Favorites shop={{ favoritos: [], carrito: [] }} />);
    expect(screen.getByText("Todavía no tienes favoritos.")).toBeInTheDocument();
  });

  it("muestra los productos guardados en favoritos", () => {
    renderPage(<Favorites shop={{ favoritos: [producto], carrito: [], favorito: vi.fn(), agregar: vi.fn() }} />);
    expect(screen.getByText("Nova Air Street")).toBeInTheDocument();
  });
});
