import { fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { PackWorkshop } from "./pack-workshop";

describe("catalogue specimens", () => {
  it("preserves the method breakdown and lets readers compare button states", () => {
    render(<PackWorkshop locale="pt-BR" slug="frontend-product" />);
    for (const label of ["Pedido", "Método", "Entrega"]) expect(screen.getByText(label)).toBeVisible();
    expect(screen.getByRole("button", { name: "Foco" })).toHaveAttribute("aria-pressed", "true");
    fireEvent.click(screen.getByRole("button", { name: "Carregando" }));
    expect(screen.getByRole("status")).toHaveAttribute("data-specimen-state", "2");
    expect(within(screen.getByRole("status")).getByText("Carregando")).toBeVisible();
  });

  it("lets the reader position the motion playhead directly", () => {
    render(<PackWorkshop locale="en" slug="motion" />);
    const input = screen.getByRole("slider", { name: "Transition progress" });
    fireEvent.change(input, { target: { value: "75" } });
    expect(input).toHaveValue("75");
  });

  it("explains the two simulated access outcomes without making a request", () => {
    render(<PackWorkshop locale="pt-BR" slug="application-security" />);
    expect(screen.getByRole("status")).toHaveTextContent("Leitura permitida");
    fireEvent.click(screen.getByRole("button", { name: "Sem vínculo" }));
    expect(screen.getByRole("status")).toHaveTextContent("Leitura negada");
    expect(screen.getByRole("button", { name: "Sem vínculo" })).toHaveAttribute("aria-pressed", "true");
  });
});
