import { afterEach, describe, expect, it } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import ContactForm, { validarCampoContacto } from "../../components/molecules/ContactForm.jsx";

afterEach(cleanup);

describe("ContactForm", () => {
  it("valida campos obligatorios", async () => {
    const user = userEvent.setup();
    render(<ContactForm />);
    await user.click(screen.getByRole("button", { name: "Enviar mensaje" }));
    expect(screen.getByText("El nombre es requerido.")).toBeInTheDocument();
    expect(screen.getByText("El comentario es requerido.")).toBeInTheDocument();
  });

  it("envía el formulario cuando los datos son válidos", async () => {
    const user = userEvent.setup();
    render(<ContactForm />);
    await user.type(screen.getByLabelText("Nombre *"), "Usuario Nova");
    await user.type(screen.getByLabelText("Correo"), "usuario@gmail.com");
    await user.type(screen.getByLabelText("Comentario *"), "Quisiera más información");
    await user.click(screen.getByRole("button", { name: "Enviar mensaje" }));
    expect(screen.getByRole("status")).toHaveTextContent("Mensaje enviado correctamente");
  });

  it("rechaza dominios no permitidos en el formulario de contacto", () => {
    expect(validarCampoContacto("correo", "persona@ejemplo.com")).toMatch(/Usa un correo/);
    expect(validarCampoContacto("correo", "persona@duoc.cl")).toBe("");
  });
});
