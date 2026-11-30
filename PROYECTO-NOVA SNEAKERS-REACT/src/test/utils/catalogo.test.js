import { describe, expect, it } from "vitest";
import { cambiarStock, normalizarProducto, siguienteCodigo, sincronizarCarrito, validarProducto } from "../../utils/catalogo.js";

const a = { codigo: "NS-001", nombre: "Alfa", precio: 10000, stock: 5 };
const b = { codigo: "NS-W02", nombre: "Beta", precio: 20000, stock: 0 };

describe("catálogo", () => {
  it("genera el siguiente código según la serie de la colección", () => {
    const lista = [a, b, { codigo: "NS-K09" }];
    expect(siguienteCodigo(lista, "Unisex")).toBe("NS-002");
    expect(siguienteCodigo(lista, "Mujer")).toBe("NS-W03");
    expect(siguienteCodigo(lista, "Niños")).toBe("NS-K10");
    expect(siguienteCodigo([], "Unisex")).toBe("NS-001");
  });

  it("valida los datos de un producto", () => {
    const valido = { nombre: "Nova", descripcion: "Texto", precio: "50000", stock: "3", categoria: "Running", publico: "Mujer" };
    expect(validarProducto(valido)).toEqual({});
    expect(Object.keys(validarProducto({ ...valido, nombre: " ", precio: "0", stock: "-1", categoria: "X" }))).toEqual(["nombre", "precio", "stock", "categoria"]);
    expect(validarProducto({ ...valido, precio: "" }).precio).toBeDefined();
  });

  it("normaliza tipos y usa la imagen genérica por defecto", () => {
    const p = normalizarProducto({ nombre: " Nova ", descripcion: "x", precio: "50000", stock: "3", categoria: "Running", publico: "Mujer", imagen: "" }, "NS-W17");
    expect(p).toMatchObject({ codigo: "NS-W17", nombre: "Nova", precio: 50000, stock: 3, imagen: "img/productos/producto-generico.svg" });
  });

  it("cambia el stock sin permitir negativos", () => {
    expect(cambiarStock([a], "NS-001", 9)[0].stock).toBe(9);
    expect(cambiarStock([a], "NS-001", -4)[0].stock).toBe(0);
  });

  it("sincroniza el carrito: actualiza precio, limita al stock y quita productos agotados o eliminados", () => {
    const catalogo = [{ ...a, precio: 12000, stock: 2 }, b];
    const carrito = [{ ...a, cantidad: 4 }, { ...b, cantidad: 1 }, { codigo: "NS-X", nombre: "Eliminado", precio: 1, stock: 9, cantidad: 1 }];
    expect(sincronizarCarrito(carrito, catalogo)).toEqual([{ ...a, precio: 12000, stock: 2, cantidad: 2 }]);
    const igual = [{ ...catalogo[0], cantidad: 1 }];
    expect(sincronizarCarrito(igual, catalogo)).toBe(igual);
  });
});
