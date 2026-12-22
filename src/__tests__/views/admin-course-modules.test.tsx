import { fireEvent, render, screen } from "@testing-library/react";
import { expect, test, vi } from "vitest";

import { createAdminStoreFixture } from "../../../tests/fixtures/admin-store";
import { AdminResourcePage } from "@/views/admin/AdminResourcePage";

const mocks = vi.hoisted(() => ({ useAppStore: vi.fn() }));

vi.mock("@/lib/app-store", () => ({ useAppStore: mocks.useAppStore }));
vi.mock("@/hooks/use-hotkey", () => ({ useHotkey: vi.fn() }));

test("editing several module fields in a row keeps every value", () => {
  mocks.useAppStore.mockReturnValue(createAdminStoreFixture());
  render(<AdminResourcePage resource="courses" />);

  const create = screen.getAllByRole("button").find((button) => /^(novo|criar|adicionar)/i.test(button.textContent?.trim() ?? ""));
  fireEvent.click(create!);
  fireEvent.click(screen.getByText("Adicionar módulo", { exact: true }));

  const fields = [
    ["Ex.: Introdução à legislação", "Introdução ao módulo"],
    ["Resumo do conteúdo e objetivo do módulo", "Resumo do conteúdo do módulo."],
    ["Ex.: 8 horas", "8 horas"],
    ["Ex.: Casos reais, checklist e boas práticas", "Tópico 1"],
  ];
  for (const [placeholder, value] of fields) {
    fireEvent.change(screen.getByPlaceholderText(placeholder), { target: { value } });
  }

  for (const [placeholder, value] of fields) {
    expect(screen.getByPlaceholderText(placeholder)).toHaveValue(value);
  }
});
