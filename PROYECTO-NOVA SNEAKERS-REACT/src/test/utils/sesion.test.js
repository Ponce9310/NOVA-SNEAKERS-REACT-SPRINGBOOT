import { describe, expect, it } from "vitest";
import { debeRenovar, decodificarToken, estaVencido, expiracionMs } from "../../utils/sesion.js";

// Arma un token con la misma forma que entrega el backend: cabecera.carga.firma (Base64URL).
const base64url = (obj) => btoa(JSON.stringify(obj)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
const token = (claims) => `${base64url({ alg: "HS384" })}.${base64url(claims)}.firma`;

const INICIO = 1_700_000_000;          // segundos
const OCHO_HORAS = 8 * 3600;
const claims = { sub: "ana@x.cl", rol: "CLIENTE", iat: INICIO, exp: INICIO + OCHO_HORAS };

describe("sesión: lectura del vencimiento del token", () => {
  it("lee el contenido del token y su vencimiento en milisegundos", () => {
    expect(decodificarToken(token(claims))).toMatchObject({ sub: "ana@x.cl", rol: "CLIENTE" });
    expect(expiracionMs(token(claims))).toBe((INICIO + OCHO_HORAS) * 1000);
  });

  it("un token mal formado no rompe nada: no se puede leer, así que no se considera vencido", () => {
    expect(decodificarToken("abc.def.ghi")).toBeNull();
    expect(decodificarToken("")).toBeNull();
    expect(expiracionMs("sin-puntos")).toBeNull();
    expect(estaVencido("abc.def.ghi")).toBe(false);
  });

  it("detecta si el token ya venció", () => {
    const t = token(claims);
    expect(estaVencido(t, (INICIO + 60) * 1000)).toBe(false);
    expect(estaVencido(t, (INICIO + OCHO_HORAS) * 1000)).toBe(true);
    expect(estaVencido(t, (INICIO + OCHO_HORAS + 5) * 1000)).toBe(true);
  });

  it("pide renovar solo cuando queda la cuarta parte de su vida (o menos) y aún no venció", () => {
    const t = token(claims);
    expect(debeRenovar(t, (INICIO + 60) * 1000)).toBe(false);                       // recién emitido
    expect(debeRenovar(t, (INICIO + OCHO_HORAS * 0.5) * 1000)).toBe(false);         // a la mitad
    expect(debeRenovar(t, (INICIO + OCHO_HORAS * 0.76) * 1000)).toBe(true);         // queda menos del 25 %
    expect(debeRenovar(t, (INICIO + OCHO_HORAS + 1) * 1000)).toBe(false);           // vencido: ya no se renueva
  });

  it("sin iat o exp no se intenta renovar", () => {
    expect(debeRenovar(token({ sub: "x" }))).toBe(false);
    expect(debeRenovar("abc.def.ghi")).toBe(false);
  });
});
