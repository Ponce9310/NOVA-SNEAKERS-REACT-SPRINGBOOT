import { beforeEach, describe, expect, it } from "vitest";
import { agregarAlCarrito, calcularSubtotal, calcularTotal, cambiarCantidad, filtrarProductos, formatearPrecio, guardarStorage, leerStorage, validarCorreo, validarRegistro } from "../../utils/storage.js";
const zapato={codigo:"NS-001",nombre:"Nova Air",descripcion:"Zapatilla urbana",precio:50000,stock:3,categoria:"Urbanas",publico:"Unisex"};
beforeEach(()=>localStorage.clear());
describe("Funciones de tienda",()=>{
 it("1. calcula el subtotal",()=>expect(calcularSubtotal(10000,3)).toBe(30000));
 it("2. calcula el total del carrito",()=>expect(calcularTotal([{precio:1000,cantidad:2},{precio:500,cantidad:3}])).toBe(3500));
 it("3. devuelve cero para un carrito vacío",()=>expect(calcularTotal([])).toBe(0));
 it("4. valida un correo correcto",()=>expect(validarCorreo("alumno@ejemplo.cl")).toBe(true));
 it("5. rechaza un correo sin arroba",()=>expect(validarCorreo("alumnoejemplo.cl")).toBe(false));
 it("6. detecta campos de registro vacíos",()=>expect(validarRegistro({nombre:"",correo:"",password:""})).toHaveProperty("nombre"));
 it("7. agrega un producto nuevo al carrito",()=>expect(agregarAlCarrito([],zapato)).toHaveLength(1));
 it("8. aumenta la cantidad de un producto repetido",()=>expect(agregarAlCarrito([{...zapato,cantidad:1}],zapato)[0].cantidad).toBe(2));
 it("9. elimina un producto al poner cantidad cero",()=>expect(cambiarCantidad([{...zapato,cantidad:1}],"NS-001",0)).toHaveLength(0));
 it("10. filtra por categoría",()=>expect(filtrarProductos([zapato],"","Urbanas","Todos")).toHaveLength(1));
 it("11. guarda y recupera información local",()=>{guardarStorage("prueba",[zapato]);expect(leerStorage("prueba",[])[0].codigo).toBe("NS-001");});
 it("12. formatea un precio chileno",()=>expect(formatearPrecio(1000)).toContain("1.000"));
});


describe("Casos adicionales de utilidades", () => {
  it("devuelve el valor inicial cuando el contenido guardado no es JSON válido", () => {
    localStorage.setItem("dato-roto", "{esto-no-es-json");
    expect(leerStorage("dato-roto", { activo: false })).toEqual({ activo: false });
  });

  it("valida que el nombre no esté vacío y que la contraseña tenga seis caracteres", () => {
    expect(validarRegistro({ nombre: "   ", correo: "persona@ejemplo.cl", password: "123" })).toMatchObject({
      nombre: "Ingresa tu nombre.",
      password: "La contraseña debe tener al menos 6 caracteres."
    });
  });

  it("busca productos por nombre sin distinguir mayúsculas", () => {
    expect(filtrarProductos([zapato], "NOVA AIR", "Todas", "Todos")).toHaveLength(1);
  });

  it("filtra productos por público", () => {
    expect(filtrarProductos([zapato], "", "Todas", "Unisex")).toHaveLength(1);
    expect(filtrarProductos([zapato], "", "Todas", "Mujer")).toHaveLength(0);
  });

  it("agrega un segundo producto sin alterar el primero", () => {
    const carrito = [{ ...zapato, cantidad: 1 }];
    expect(agregarAlCarrito(carrito, { ...zapato, codigo: "NS-002" })).toHaveLength(2);
  });

  it("actualiza la cantidad del producto correcto sin modificar otros", () => {
    const otro = { ...zapato, codigo: "NS-002", cantidad: 1 };
    const actualizado = cambiarCantidad([{ ...zapato, cantidad: 1 }, otro], "NS-001", 3);
    expect(actualizado[0].cantidad).toBe(3);
    expect(actualizado[1].cantidad).toBe(1);
  });
});
