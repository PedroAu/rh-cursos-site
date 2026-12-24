// Contrato de origem: a troca de status de inscrição precisa passar pela RPC,
// que ajusta as vagas da turma. Um update direto deixaria o contador errado.
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const adminResources = readFileSync(
  resolve(process.cwd(), "supabase/functions/admin-resources/index.ts"),
  "utf8",
);

describe("admin-resources enrollment status", () => {
  it("changes status through the seat-aware RPC only", () => {
    expect(adminResources).toContain('rpc("admin_alterar_status_inscricao"');
    expect(adminResources).not.toMatch(/\.update\(\{\s*status_inscricao/);
  });
});
