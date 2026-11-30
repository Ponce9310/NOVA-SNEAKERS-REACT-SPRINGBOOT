import { afterEach, describe, expect, it } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import CommunityForm from "../../components/molecules/CommunityForm.jsx";

afterEach(() => { cleanup(); localStorage.clear(); });

describe("CommunityForm", () => {
  it("muestra error cuando el correo no es válido", async () => {
    const user = userEvent.setup();
    render(<CommunityForm />);
    await user.type(screen.getByLabelText("Correo electrónico"), "correo@invalido");
    await user.click(screen.getByRole("button", { name: "Suscribirme" }));
    expect(screen.getByRole("status")).toHaveTextContent("Ingresa un correo electrónico válido.");
    expect(JSON.parse(localStorage.getItem("novaSneakersSuscripciones") || "[]")).toEqual([]);
  });

  it("guarda el correo normalizado y confirma la suscripción", async () => {
    const user = userEvent.setup();
    render(<CommunityForm />);
    await user.type(screen.getByLabelText("Correo electrónico"), "  NOVA@ejemplo.cl ");
    await user.click(screen.getByRole("button", { name: "Suscribirme" }));
    expect(screen.getByRole("status")).toHaveTextContent("Gracias por unirte");
    expect(JSON.parse(localStorage.getItem("novaSneakersSuscripciones"))).toEqual(["nova@ejemplo.cl"]);
  });

  it("no duplica una suscripción existente", async () => {
    localStorage.setItem("novaSneakersSuscripciones", JSON.stringify(["nova@ejemplo.cl"]));
    const user = userEvent.setup();
    render(<CommunityForm />);
    await user.type(screen.getByLabelText("Correo electrónico"), "nova@ejemplo.cl");
    await user.click(screen.getByRole("button", { name: "Suscribirme" }));
    expect(JSON.parse(localStorage.getItem("novaSneakersSuscripciones"))).toHaveLength(1);
  });
});
