import { afterEach, describe, expect, it } from "vitest";
import { cleanup, renderHook, act } from "@testing-library/react";
import useShop from "../../hooks/useShop.js";

afterEach(() => { cleanup(); localStorage.clear(); });

const producto = { codigo: "NS-TEST", nombre: "Nova Test", precio: 20000, stock: 2 };

describe("useShop", () => {
  it("agrega productos al carrito y guarda el cambio", () => {
    const { result } = renderHook(() => useShop());
    act(() => result.current.agregar(producto));
    expect(result.current.carrito).toHaveLength(1);
    expect(result.current.carrito[0].cantidad).toBe(1);
    expect(JSON.parse(localStorage.getItem("novaSneakersCarrito"))[0].codigo).toBe("NS-TEST");
  });

  it("no supera el stock disponible", () => {
    const { result } = renderHook(() => useShop());
    act(() => { result.current.agregar(producto); result.current.agregar(producto); result.current.agregar(producto); });
    expect(result.current.carrito[0].cantidad).toBe(2);
  });

  it("no agrega productos sin stock", () => {
    const { result } = renderHook(() => useShop());
    act(() => result.current.agregar({ ...producto, stock: 0 }));
    expect(result.current.carrito).toHaveLength(0);
  });

  it("agrega y quita favoritos persistiendo los cambios", () => {
    const { result } = renderHook(() => useShop());
    act(() => result.current.favorito(producto));
    expect(result.current.favoritos).toHaveLength(1);
    act(() => result.current.favorito(producto));
    expect(result.current.favoritos).toHaveLength(0);
    expect(JSON.parse(localStorage.getItem("novaSneakersFavoritos"))).toEqual([]);
  });

  it("persiste el carrito al quitar un producto", () => {
    const { result } = renderHook(() => useShop());
    act(() => result.current.agregar(producto));
    act(() => result.current.setCarrito([]));
    expect(JSON.parse(localStorage.getItem("novaSneakersCarrito"))).toEqual([]);
  });
});
