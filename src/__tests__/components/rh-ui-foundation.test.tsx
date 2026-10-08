import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

import { RhUiScope } from "@/components/providers/rh-ui-scope";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { FormFieldMultiSelect } from "@/components/ui/form-field";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

describe("RH UI v3 foundation", () => {
  it("creates an opt-in wrapper, local-font variable and portal host", async () => {
    const { container } = render(
      <RhUiScope data-testid="scope">
        <span>conteúdo</span>
      </RhUiScope>
    );

    const scope = screen.getByTestId("scope");
    expect(scope).toHaveAttribute("data-rh-ui", "v3");
    expect(scope).toHaveClass("font-open-sans-variable-test");
    expect(container.querySelector('[data-rh-ui-portal-host="v3"]')).toBeInTheDocument();
  });

  it("mounts Dialog and Select inside the thematic portal host", async () => {
    const { container } = render(
      <RhUiScope>
        <Dialog open>
          <DialogContent data-testid="dialog-v3">
            <DialogTitle>Confirmação</DialogTitle>
          </DialogContent>
        </Dialog>
        <Select defaultOpen>
          <SelectTrigger aria-label="Turma">
            <SelectValue placeholder="Selecione" />
          </SelectTrigger>
          <SelectContent data-testid="select-v3">
            <SelectItem value="turma-1">Turma 1</SelectItem>
          </SelectContent>
        </Select>
      </RhUiScope>
    );

    const host = container.querySelector('[data-rh-ui-portal-host="v3"]');
    await waitFor(() => {
      expect(host).toContainElement(screen.getByTestId("dialog-v3"));
      expect(host).toContainElement(screen.getByTestId("select-v3"));
    });
  });

  it("mounts the multiselect popover in the thematic portal host", async () => {
    const { container } = render(
      <RhUiScope>
        <FormFieldMultiSelect
          label="Categorias"
          options={[{ label: "Departamento pessoal", value: "dp" }]}
        />
      </RhUiScope>
    );

    fireEvent.click(screen.getByRole("combobox", { name: /categorias/i }));
    const host = container.querySelector('[data-rh-ui-portal-host="v3"]');

    await waitFor(() => {
      expect(host).toContainElement(screen.getByText("Departamento pessoal"));
    });
  });

  it("keeps all three authorized shell junctions explicit and leaves root layout unscoped", () => {
    const project = process.cwd();
    const nextShell = readFileSync(resolve(project, "src/components/next-page-shell.tsx"), "utf8");
    const publicShell = readFileSync(resolve(project, "src/features/public-shell/public-layout.tsx"), "utf8");
    const dashboardShell = readFileSync(resolve(project, "src/features/admin-shell/dashboard-shell.tsx"), "utf8");
    const rootLayout = readFileSync(resolve(project, "app/layout.tsx"), "utf8");

    expect(nextShell).toContain("<RhUiScope");
    expect(publicShell).toContain("<RhUiScope");
    expect(dashboardShell).toContain("<RhUiScope");
    expect(rootLayout).not.toContain("data-rh-ui");
    expect(rootLayout).not.toContain("RhUiScope");
  });
});
