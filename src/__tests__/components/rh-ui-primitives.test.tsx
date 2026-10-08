import { fireEvent, render, screen } from "@testing-library/react";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { createRef } from "react";
import { describe, expect, it, vi } from "vitest";

import { RhUiScope } from "@/components/providers/rh-ui-scope";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Chip } from "@/components/ui/chip";
import { FormFieldMultiSelect, FormFieldText } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Table, TableBody, TableCell, TableRow } from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

describe("RH UI v3 primitive contracts", () => {
  it("preserves Button ref, loading and semantic data for scoped touch targets", () => {
    const ref = createRef<HTMLButtonElement>();
    render(
      <RhUiScope>
        <Button ref={ref} size="sm" loading>Salvar</Button>
      </RhUiScope>
    );

    const button = screen.getByRole("button", { name: "Salvar" });
    expect(ref.current).toBe(button);
    expect(button).toBeDisabled();
    expect(button).toHaveAttribute("aria-busy", "true");
    expect(button).toHaveAttribute("data-rh-component", "button");
    expect(button).toHaveAttribute("data-rh-size", "sm");
  });

  it("keeps Checkbox and Switch native/ARIA state and callbacks", () => {
    const onCheckbox = vi.fn();
    const onSwitch = vi.fn();
    render(
      <RhUiScope>
        <Checkbox aria-label="Selecionar turma" checked={false} onCheckedChange={onCheckbox} />
        <Switch aria-label="Receber alertas" checked={false} onCheckedChange={onSwitch} />
      </RhUiScope>
    );

    fireEvent.click(screen.getByRole("checkbox", { name: "Selecionar turma" }));
    fireEvent.click(screen.getByRole("switch", { name: "Receber alertas" }));
    expect(onCheckbox).toHaveBeenCalledWith(true);
    expect(onSwitch).toHaveBeenCalledWith(true);
    expect(screen.getByRole("switch")).toHaveAttribute("data-rh-component", "switch");
  });

  it("exposes a native mixed checkbox state and a visible peer focus contract", () => {
    const ref = createRef<HTMLInputElement>();
    render(<Checkbox ref={ref} aria-label="Seleção parcial" indeterminate />);

    const checkbox = screen.getByRole("checkbox", { name: "Seleção parcial" });
    expect(checkbox).toHaveAttribute("aria-checked", "mixed");
    expect(ref.current?.indeterminate).toBe(true);
    expect(checkbox.nextElementSibling).toHaveClass("peer-focus-visible:ring-tk-focus");
  });

  it("forwards required semantics to native and composite fields", () => {
    render(
      <>
        <FormFieldText label="Nome" required />
        <FormFieldMultiSelect
          label="Públicos"
          required
          error="Selecione ao menos um público."
          options={[{ value: "um", label: "Grupo um" }]}
        />
      </>
    );

    expect(screen.getByRole("textbox", { name: /^Nome/ })).toBeRequired();
    expect(screen.getByRole("combobox", { name: /^Públicos/ }))
      .toHaveAttribute("aria-required", "true");
    expect(screen.getByRole("combobox", { name: /^Públicos/ }))
      .toHaveAttribute("aria-invalid", "true");
  });

  it("preserves a controlled Input value across rerender and links its error", () => {
    const { rerender } = render(<Input label="E-mail" value="a@b.com" readOnly error="Revise o e-mail" />);
    const input = screen.getByRole("textbox", { name: /^E-mail/ });
    expect(input).toHaveValue("a@b.com");
    expect(input).toHaveAttribute("aria-invalid", "true");
    expect(input).toHaveAccessibleDescription("Revise o e-mail");

    rerender(<Input label="E-mail" value="novo@b.com" readOnly error="Revise o e-mail" />);
    expect(input).toHaveValue("novo@b.com");
  });

  it("offers additive table region and underline tabs without changing defaults", () => {
    render(
      <>
        <Table scrollLabel="Lista de participantes">
          <TableBody><TableRow><TableCell>Maria</TableCell></TableRow></TableBody>
        </Table>
        <Tabs defaultValue="um">
          <TabsList appearance="underline">
            <TabsTrigger appearance="underline" value="um">Primeira</TabsTrigger>
            <TabsTrigger appearance="underline" value="dois">Segunda</TabsTrigger>
          </TabsList>
          <TabsContent value="um">Conteúdo</TabsContent>
        </Tabs>
      </>
    );

    expect(screen.getByRole("region", { name: "Lista de participantes" })).toHaveAttribute("tabindex", "0");
    expect(screen.getByRole("tab", { name: "Primeira" })).toHaveAttribute("data-rh-tabs-trigger", "underline");
    expect(screen.getByRole("tab", { name: "Primeira" })).toHaveAttribute("aria-selected", "true");

    const css = readFileSync(resolve(process.cwd(), "src/design-tokens/tokens.css"), "utf8");
    expect(css).toContain('[data-rh-ui="v3"] [data-rh-tabs-trigger]');
  });

  it("keeps Chip pressed semantics and v3-only target/reduced-motion rules", () => {
    render(<Chip variant="filter" active>eSocial</Chip>);
    expect(screen.getByRole("button", { name: "eSocial" })).toHaveAttribute("aria-pressed", "true");

    const css = readFileSync(resolve(process.cwd(), "src/design-tokens/tokens.css"), "utf8");
    expect(css).toContain('[data-rh-ui="v3"] [data-rh-component="chip"]');
    expect(css).toContain("min-height: 44px");
    expect(css).toContain("@media (prefers-reduced-motion: reduce)");
    expect(css).toContain('[data-rh-ui="v3"] [data-rh-component="skeleton"]');
  });

  it("keeps cyan decorative and uses a compliant semantic color for links and focus", () => {
    const css = readFileSync(resolve(process.cwd(), "src/design-tokens/tokens.css"), "utf8");
    expect(css).toContain("--rh-v3-cyan: #00b7f1");
    expect(css).toContain("--rh-v3-interactive: #115d82");
    expect(css).toContain("--tk-accent: var(--rh-v3-interactive)");
    expect(css).toContain("--tk-focus: var(--rh-v3-interactive)");
    expect(css).toContain("--rh-focus-ring: var(--rh-v3-interactive)");
    expect(css).not.toContain("--rh-focus-ring: rgba(0, 183, 241");
    expect(css).toContain("--rh-gray: var(--rh-v3-ink-muted)");
  });
});
