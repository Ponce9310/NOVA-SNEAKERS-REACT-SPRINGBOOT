import { describe, expect, it } from "vitest";
import {
  generarVentasDemo, pedidosDeCliente, pedidosDeVendedor, productosMasVendidos,
  resumenVentas, stockBajo, unidadesDePedido,
} from "../../utils/pedidos.js";

const camisa = { codigo: "A", nombre: "Alfa", precio: 10000, stock: 3 };
const zapato = { codigo: "B", nombre: "Beta", precio: 20000, stock: 9 };
const pedidos = [
  { id: "P1", nombre: "Ana", correo: "ana@x.cl", usuario: "ana@x.cl", vendedor: null, items: [{ ...camisa, cantidad: 2 }], total: 20000, fecha: "2026-01-02T10:00:00.000Z" },
  { id: "P2", nombre: "Luis", correo: "luis@x.cl", usuario: null, vendedor: "vende@x.cl", items: [{ ...camisa, cantidad: 1 }, { ...zapato, cantidad: 3 }], total: 70000, fecha: "2026-01-03T10:00:00.000Z" },
  { id: "P3", nombre: "Ana", correo: "ANA@x.cl", usuario: null, vendedor: "vende@x.cl", items: [{ ...zapato, cantidad: 1 }], total: 20000, fecha: "2026-01-04T10:00:00.000Z" },
];

describe("pedidos", () => {
  it("cuenta las unidades de un pedido", () => {
    expect(unidadesDePedido(pedidos[1])).toBe(4);
  });

  it("filtra las compras de un cliente por sesión o correo, sin distinguir mayúsculas", () => {
    expect(pedidosDeCliente(pedidos, { correo: "ana@x.cl" }).map((p) => p.id)).toEqual(["P1", "P3"]);
    expect(pedidosDeCliente(pedidos, null)).toEqual([]);
  });

  it("filtra las ventas de un vendedor", () => {
    expect(pedidosDeVendedor(pedidos, { correo: "VENDE@x.cl" }).map((p) => p.id)).toEqual(["P2", "P3"]);
    expect(pedidosDeVendedor(pedidos, { correo: "otro@x.cl" })).toEqual([]);
  });

  it("calcula el resumen de ventas", () => {
    expect(resumenVentas(pedidos)).toEqual({ totalVendido: 110000, cantidadPedidos: 3, unidades: 7, ticketPromedio: 36667 });
    expect(resumenVentas([])).toEqual({ totalVendido: 0, cantidadPedidos: 0, unidades: 0, ticketPromedio: 0 });
  });

  it("arma el ranking de productos más vendidos", () => {
    const ranking = productosMasVendidos(pedidos);
    expect(ranking[0]).toMatchObject({ codigo: "B", unidades: 4, ingresos: 80000 });
    expect(ranking[1]).toMatchObject({ codigo: "A", unidades: 3 });
    expect(productosMasVendidos(pedidos, 1)).toHaveLength(1);
  });

  it("detecta productos con stock bajo ordenados de menor a mayor", () => {
    expect(stockBajo([zapato, camisa, { ...zapato, codigo: "C", stock: 0 }], 5).map((p) => p.codigo)).toEqual(["C", "A"]);
  });

  it("genera ventas de ejemplo asignadas al vendedor", () => {
    const demo = generarVentasDemo({ correo: "vende@x.cl" }, [camisa, zapato], 1700000000000);
    expect(demo).toHaveLength(5);
    expect(demo.every((p) => p.vendedor === "vende@x.cl" && p.total > 0)).toBe(true);
    expect(new Set(demo.map((p) => p.id)).size).toBe(5);
    expect(generarVentasDemo(null, [camisa])).toEqual([]);
  });
});

import { aplicarCambioEstado, crearPedido, descontarStock, estadosPermitidos, generarIdPedido, itemSinStock, pedidosVigentes, reponerStock } from "../../utils/pedidos.js";

describe("pedidos: estados y stock", () => {
  const catalogo = [{ codigo: "A", nombre: "Alfa", precio: 10000, stock: 5 }, { codigo: "B", nombre: "Beta", precio: 20000, stock: 1 }];
  const items = [{ codigo: "A", nombre: "Alfa", precio: 10000, cantidad: 2 }];

  it("crea un pedido pendiente asociado al cliente o al vendedor", () => {
    const cliente = crearPedido({ items, nombre: " Ana ", correo: "ANA@x.cl", direccion: "Calle 1", sesion: { correo: "ana@x.cl", rol: "Usuario" }, ahora: 1700000000000 });
    expect(cliente).toMatchObject({ nombre: "Ana", correo: "ana@x.cl", usuario: "ana@x.cl", vendedor: null, estado: "Pendiente", total: 20000 });
    const venta = crearPedido({ items, nombre: "Luis", correo: "luis@x.cl", sesion: { correo: "v@x.cl", rol: "Vendedor" } });
    expect(venta.vendedor).toBe("v@x.cl");
  });

  it("evita ids repetidos", () => {
    const id = generarIdPedido([], 1700000000000);
    expect(generarIdPedido([{ id }], 1700000000000)).toBe(`${id}-2`);
  });

  it("detecta falta de stock", () => {
    expect(itemSinStock([{ codigo: "A", cantidad: 6 }], catalogo)?.codigo).toBe("A");
    expect(itemSinStock([{ codigo: "A", cantidad: 5 }], catalogo)).toBeUndefined();
    expect(itemSinStock([{ codigo: "Z", cantidad: 1 }], catalogo)?.codigo).toBe("Z");
  });

  it("descuenta y repone stock sin bajar de cero", () => {
    expect(descontarStock(catalogo, items)[0].stock).toBe(3);
    expect(descontarStock(catalogo, [{ codigo: "B", cantidad: 9 }])[1].stock).toBe(0);
    expect(reponerStock(descontarStock(catalogo, items), items)).toEqual(catalogo);
  });

  it("el estado solo avanza y cancelar devuelve el stock", () => {
    expect(estadosPermitidos("Pendiente")).toContain("Cancelado");
    expect(estadosPermitidos("Enviado")).not.toContain("Pendiente");
    expect(estadosPermitidos("Entregado")).toEqual(["Entregado"]);
    const pedidos = [{ id: "P1", estado: "Pendiente", items }];
    const stockBajado = descontarStock(catalogo, items);
    const cancelado = aplicarCambioEstado(pedidos, stockBajado, "P1", "Cancelado");
    expect(cancelado.pedidos[0].estado).toBe("Cancelado");
    expect(cancelado.productos[0].stock).toBe(5);
    const bloqueado = aplicarCambioEstado(cancelado.pedidos, cancelado.productos, "P1", "Enviado");
    expect(bloqueado.pedidos).toBe(cancelado.pedidos);
  });

  it("las ventas canceladas no cuentan como vigentes", () => {
    expect(pedidosVigentes([{ id: "1", estado: "Cancelado" }, { id: "2" }]).map((p) => p.id)).toEqual(["2"]);
  });
});
