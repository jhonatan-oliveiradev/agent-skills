import { fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { AgentMethod } from "./agent-method";

describe("AgentMethod", () => {
  it("shows the brief and links to the skill without fake controls", () => {
    render(<AgentMethod locale="pt-BR" />);
    expect(screen.getByRole("tab", { name: "Entrada" })).toHaveAttribute("aria-selected", "true");
    const panel = screen.getByRole("tabpanel", { name: "Entrada" });
    expect(within(panel).getByText(/Melhore esta tela/)).toBeVisible();
    expect(within(panel).queryByRole("button")).not.toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Ler a skill/ })).toHaveAttribute("href", "/pt-BR/skills/designing-ui-systems");
  });

  it("moves between stages with keyboard and connects the live proof to a result", () => {
    render(<AgentMethod locale="en" />);
    const input = screen.getByRole("tab", { name: "Input" });
    const verification = screen.getByRole("tab", { name: "Verification" });
    fireEvent.keyDown(input, { key: "ArrowRight" });
    expect(screen.getByRole("tab", { name: "Method" })).toHaveFocus();
    fireEvent.keyDown(screen.getByRole("tab", { name: "Method" }), { key: "End" });
    expect(verification).toHaveFocus();
    expect(document.getElementById(verification.getAttribute("aria-controls")!)).toBeVisible();
    const control = screen.getByRole("button", { name: "View pieces" });
    control.focus();
    fireEvent.click(control);
    expect(screen.getByRole("status")).toHaveTextContent("Pieces in the collection");
    expect(screen.getByRole("img", { name: "Column fragment" })).toBeVisible();
    expect(control).toHaveFocus();
    fireEvent.click(screen.getByRole("button", { name: "Back to the entrance" }));
    expect(screen.queryByRole("img", { name: "Column fragment" })).not.toBeInTheDocument();
  });
});
