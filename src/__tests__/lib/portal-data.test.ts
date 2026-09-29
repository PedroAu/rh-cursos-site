import { describe, expect, it, vi } from "vitest";

import { fetchInstructorPortalData } from "@/lib/supabase/portal-data";

describe("instructor portal data boundary", () => {
  it("loads the private profile through the auth.uid-bound RPC", async () => {
    const order = vi.fn().mockResolvedValue({ data: [], error: null });
    const classesQuery = {
      select: vi.fn(),
      eq: vi.fn(),
      is: vi.fn(),
      order
    };
    classesQuery.select.mockReturnValue(classesQuery);
    classesQuery.eq.mockReturnValue(classesQuery);
    classesQuery.is.mockReturnValue(classesQuery);

    const from = vi.fn((table: string) => {
      if (table !== "turma") throw new Error(`unexpected base-table read: ${table}`);
      return classesQuery;
    });
    const rpc = vi.fn().mockResolvedValue({
      data: [
        {
          id: "instructor-1",
          nome: "Instrutora Teste",
          email: "private@example.test",
          telefone: "61999990000",
          especialidade: "Gestão",
          bio: "Bio privada"
        }
      ],
      error: null
    });
    const client = {
      auth: {
        getUser: vi.fn().mockResolvedValue({
          data: { user: { id: "auth-user-1" } },
          error: null
        })
      },
      rpc,
      from
    };

    const result = await fetchInstructorPortalData(client as never);

    expect(rpc).toHaveBeenCalledWith("meu_perfil_instrutor");
    expect(from).toHaveBeenCalledTimes(1);
    expect(from).toHaveBeenCalledWith("turma");
    expect(result).toEqual({
      profile: {
        id: "instructor-1",
        name: "Instrutora Teste",
        email: "private@example.test",
        phone: "61999990000",
        specialty: "Gestão",
        bio: "Bio privada"
      },
      classes: []
    });
  });
});
