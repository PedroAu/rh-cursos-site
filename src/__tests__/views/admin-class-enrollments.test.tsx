import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, expect, test, vi } from "vitest";

import { createAdminStoreFixture } from "../../../tests/fixtures/admin-store";
import { AdminResourcePage } from "@/views/admin/AdminResourcePage";

const mocks = vi.hoisted(() => ({ useAppStore: vi.fn() }));

vi.mock("@/lib/app-store", () => ({ useAppStore: mocks.useAppStore }));
vi.mock("@/hooks/use-hotkey", () => ({ useHotkey: vi.fn() }));

beforeEach(() => {
  mocks.useAppStore.mockReturnValue(createAdminStoreFixture());
});

afterEach(() => {
  vi.unstubAllGlobals();
});

test("loads only the selected class enrollments in the class detail", async () => {
  const store = createAdminStoreFixture();
  mocks.useAppStore.mockReturnValue(store);
  const classId = store.classes[0].id;
  vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response(JSON.stringify({
    ok: true,
    total: 1,
    data: [{
      ...store.enrollments[0],
      id: "enrollment-class-detail",
      classId,
      studentName: "Inscrita da Turma",
      email: "inscrita@example.test",
      createdAt: "2026-10-01T12:00:00.000Z",
    }],
  }), { status: 200, headers: { "Content-Type": "application/json" } })));

  render(<AdminResourcePage resource="classes" />);
  fireEvent.click(screen.getAllByRole("button", { name: /Ver detalhes do item/ })[0]);

  expect(screen.getByText("Carregando inscrições…")).toBeInTheDocument();
  expect(await screen.findByText("Inscrita da Turma")).toBeInTheDocument();
  await waitFor(() => expect(fetch).toHaveBeenCalledWith(
    `/api/admin/enrollments?classId=${classId}&page=1&pageSize=20`,
    expect.objectContaining({ cache: "no-store" }),
  ));
});

test("shows an empty state and a loading failure for class enrollments", async () => {
  const store = createAdminStoreFixture();
  mocks.useAppStore.mockReturnValue(store);
  vi.stubGlobal("fetch", vi.fn().mockResolvedValueOnce(new Response(JSON.stringify({
    ok: true,
    total: 0,
    data: [],
  }), { status: 200, headers: { "Content-Type": "application/json" } })));

  const view = render(<AdminResourcePage resource="classes" />);
  fireEvent.click(screen.getAllByRole("button", { name: /Ver detalhes do item/ })[0]);
  expect(await screen.findByText("Nenhuma inscrição nesta turma.")).toBeInTheDocument();

  view.unmount();
  vi.stubGlobal("fetch", vi.fn().mockResolvedValueOnce(new Response(JSON.stringify({ ok: false }), {
    status: 500,
    headers: { "Content-Type": "application/json" },
  })));
  render(<AdminResourcePage resource="classes" />);
  fireEvent.click(screen.getAllByRole("button", { name: /Ver detalhes do item/ })[0]);
  expect(await screen.findByText("Não foi possível carregar as inscrições desta turma.")).toBeInTheDocument();
});

test("requests the next enrollment page when the operator advances pagination", async () => {
  const store = createAdminStoreFixture();
  mocks.useAppStore.mockReturnValue(store);
  const classId = store.classes[0].id;
  vi.stubGlobal("fetch", vi.fn().mockImplementation((input: string) => {
    const page = new URL(input, "https://rhcursos.test").searchParams.get("page");
    return Promise.resolve(new Response(JSON.stringify({
      ok: true,
      total: 21,
      data: [{
        ...store.enrollments[0],
        id: `enrollment-page-${page}`,
        classId,
        studentName: `Inscrita da página ${page}`,
        email: "inscrita@example.test",
        createdAt: "2026-10-01T12:00:00.000Z",
      }],
    }), { status: 200, headers: { "Content-Type": "application/json" } }));
  }));

  render(<AdminResourcePage resource="classes" />);
  fireEvent.click(screen.getAllByRole("button", { name: /Ver detalhes do item/ })[0]);
  expect(await screen.findByText("Inscrita da página 1")).toBeInTheDocument();
  fireEvent.click(screen.getByRole("button", { name: "Próxima" }));
  expect(await screen.findByText("Inscrita da página 2")).toBeInTheDocument();
  await waitFor(() => expect(fetch).toHaveBeenCalledWith(
    `/api/admin/enrollments?classId=${classId}&page=2&pageSize=20`,
    expect.objectContaining({ cache: "no-store" }),
  ));
});


test.each([
  { total: 151, campaignTotal: 75, names: ["Exportar origem das inscrições"] },
  { total: 200, campaignTotal: 76, names: ["Exportar origem · Lote 1", "Exportar origem · Lote 2"] },
  { total: 80, campaignTotal: 0, names: [] },
  { total: 0, campaignTotal: 0, names: [] },
])("offers only nonempty campaign batches ($total listed, $campaignTotal exportable)", async ({ total, campaignTotal, names }) => {
  const store = createAdminStoreFixture();
  mocks.useAppStore.mockReturnValue(store);
  const classId = store.classes[0].id;
  vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response(JSON.stringify({
    ok: true, total, campaignTotal, data: [],
  }), { status: 200, headers: { "Content-Type": "application/json" } })));

  render(<AdminResourcePage resource="classes" />);
  fireEvent.click(screen.getAllByRole("button", { name: /Ver detalhes do item/ })[0]);
  await screen.findByText("Nenhuma inscrição nesta turma.");
  const links = screen.queryAllByRole("link", { name: /Exportar origem/ });
  expect(links).toHaveLength(names.length);
  for (const [index, name] of names.entries()) {
    expect(links[index]).toHaveAccessibleName(name);
    expect(links[index]).toHaveAttribute("href", `/api/admin/enrollments?classId=${classId}&export=campaign&page=${index + 1}`);
  }
});
