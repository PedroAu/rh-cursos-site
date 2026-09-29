import { describe, it, expect, vi } from 'vitest';
import type { SupabaseClient } from '@supabase/supabase-js';

import {
  requireServerRole,
  resolveServerRole,
  roleSatisfies,
} from '@/lib/supabase/authorize';

/**
 * Testes de contrato da autorização resolvida no servidor (REC-203 — D1 do ADR-016).
 *
 * Foco: papel resolvido na FONTE a cada chamada (sem cache de payload assinado),
 * de modo que um rebaixamento entre duas chamadas bloqueie a requisição seguinte.
 * Todos os cenários usam um cliente Supabase mockado — nenhuma chamada de rede
 * real, nenhum toque na conta administrativa real nem no projeto de produção.
 */

/**
 * Cria um cliente mockado cujo `auth.getUser()` devolve, em sequência, cada
 * usuário de `users`. Isso permite simular o `app_metadata.role` MUDANDO entre
 * chamadas consecutivas (rebaixamento) e provar que a resolução é sempre fresca.
 */
type AalResult = {
  data: { currentLevel: string | null; nextLevel: string | null } | null;
  error: { message: string } | null;
};

const aal1WithoutFactor: AalResult = {
  data: { currentLevel: 'aal1', nextLevel: 'aal1' },
  error: null,
};

function makeSequencedClient(
  users: Array<Record<string, unknown> | null>,
  aalResults: AalResult[] = [aal1WithoutFactor],
) {
  const getUser = vi.fn();
  for (const user of users) {
    getUser.mockResolvedValueOnce({ data: { user }, error: null });
  }
  // Após esgotar a sequência, repete o último valor (ou null).
  const last = users.length > 0 ? users[users.length - 1] : null;
  getUser.mockResolvedValue({ data: { user: last }, error: null });

  const getAuthenticatorAssuranceLevel = vi.fn();
  for (const result of aalResults) {
    getAuthenticatorAssuranceLevel.mockResolvedValueOnce(result);
  }
  getAuthenticatorAssuranceLevel.mockResolvedValue(
    aalResults.length > 0 ? aalResults[aalResults.length - 1] : aal1WithoutFactor,
  );

  const client = { auth: { getUser, mfa: { getAuthenticatorAssuranceLevel } } };
  return {
    client: client as unknown as SupabaseClient,
    getUser,
    getAuthenticatorAssuranceLevel,
  };
}

function makeErrorClient() {
  const getUser = vi.fn().mockResolvedValue({ data: null, error: { message: 'no session' } });
  const client = { auth: { getUser } };
  return { client: client as unknown as SupabaseClient, getUser };
}

const adminUser = { email: 'admin@rhcursos.demo', app_metadata: { role: 'admin' } };
const studentUser = { email: 'admin@rhcursos.demo', app_metadata: { role: 'student' } };
const noRoleUser = { email: 'nobody@rhcursos.demo', app_metadata: {} };

describe('resolveServerRole — papel vem da fonte no servidor (D1)', () => {
  it('sessão ativa com role admin → resolve "admin"', async () => {
    const { client, getUser } = makeSequencedClient([adminUser]);
    const role = await resolveServerRole(client);
    expect(role).toBe('admin');
    expect(getUser).toHaveBeenCalledTimes(1);
  });

  it('usuário sem sessão (getUser error) → null', async () => {
    const { client } = makeErrorClient();
    expect(await resolveServerRole(client)).toBeNull();
  });

  it('usuário sem role válido no app_metadata → null', async () => {
    const { client } = makeSequencedClient([noRoleUser]);
    expect(await resolveServerRole(client)).toBeNull();
  });

  it('rebaixamento: role muda entre duas chamadas → cada chamada reflete o estado ATUAL, não um valor cacheado', async () => {
    // A MESMA sessão devolve admin na 1ª leitura e student na 2ª (rebaixamento na fonte).
    const { client, getUser } = makeSequencedClient([adminUser, studentUser]);

    const first = await resolveServerRole(client);
    const second = await resolveServerRole(client);

    expect(first).toBe('admin');
    expect(second).toBe('student');
    // Prova de que não há cache: a fonte foi consultada a cada chamada.
    expect(getUser).toHaveBeenCalledTimes(2);
  });
});

describe('roleSatisfies — hierarquia de papéis', () => {
  it('admin satisfaz mínimo admin/instructor/student', () => {
    expect(roleSatisfies('admin', 'admin')).toBe(true);
    expect(roleSatisfies('admin', 'instructor')).toBe(true);
    expect(roleSatisfies('admin', 'student')).toBe(true);
  });

  it('student NÃO satisfaz mínimo admin', () => {
    expect(roleSatisfies('student', 'admin')).toBe(false);
  });

  it('papel ausente (null) nunca satisfaz (fail-closed)', () => {
    expect(roleSatisfies(null, 'student')).toBe(false);
  });
});

describe('requireServerRole — decisão de autorização (fail-closed)', () => {
  it('sem sessão → negado com reason "unauthenticated"', async () => {
    const { client } = makeErrorClient();
    const result = await requireServerRole(client, 'admin');
    expect(result).toEqual({ authorized: false, reason: 'unauthenticated', role: null });
  });

  it('papel insuficiente (student exige admin) → negado com reason "insufficient_role"', async () => {
    const { client } = makeSequencedClient([studentUser]);
    const result = await requireServerRole(client, 'admin');
    expect(result).toEqual({ authorized: false, reason: 'insufficient_role', role: 'student' });
  });

  it('papel suficiente → autorizado', async () => {
    const { client, getAuthenticatorAssuranceLevel } = makeSequencedClient([adminUser]);
    const result = await requireServerRole(client, 'admin');
    expect(result).toEqual({ authorized: true, role: 'admin' });
    expect(getAuthenticatorAssuranceLevel).toHaveBeenCalledTimes(1);
  });

  it('rebaixamento bloqueia a requisição SEGUINTE: 1ª chamada autorizada (admin), 2ª negada após virar student', async () => {
    const { client } = makeSequencedClient([adminUser, studentUser]);

    const firstRequest = await requireServerRole(client, 'admin');
    const secondRequest = await requireServerRole(client, 'admin');

    expect(firstRequest).toEqual({ authorized: true, role: 'admin' });
    expect(secondRequest).toEqual({
      authorized: false,
      reason: 'insufficient_role',
      role: 'student',
    });
  });

  it('nega admin AAL1 quando há fator verificado capaz de elevar para AAL2', async () => {
    const { client } = makeSequencedClient([adminUser], [
      { data: { currentLevel: 'aal1', nextLevel: 'aal2' }, error: null },
    ]);

    await expect(requireServerRole(client, 'admin')).resolves.toEqual({
      authorized: false,
      reason: 'mfa_required',
      role: 'admin',
    });
  });

  it('aceita admin com sessão AAL2', async () => {
    const { client } = makeSequencedClient([adminUser], [
      { data: { currentLevel: 'aal2', nextLevel: 'aal2' }, error: null },
    ]);

    await expect(requireServerRole(client, 'admin')).resolves.toEqual({
      authorized: true,
      role: 'admin',
    });
  });

  it('preserva admin sem fator quando AAL1 também é o nível seguinte', async () => {
    const { client } = makeSequencedClient([adminUser], [aal1WithoutFactor]);

    await expect(requireServerRole(client, 'admin')).resolves.toEqual({
      authorized: true,
      role: 'admin',
    });
  });

  it.each([
    ['resposta ausente', { data: null, error: null }],
    ['nível atual ausente', { data: { currentLevel: null, nextLevel: 'aal2' }, error: null }],
    ['nível seguinte ausente', { data: { currentLevel: 'aal1', nextLevel: null }, error: null }],
    ['nível inválido', { data: { currentLevel: 'aal3', nextLevel: 'aal3' }, error: null }],
    ['erro do provedor', { data: null, error: { message: 'unavailable' } }],
  ])('nega admin quando a consulta de AAL retorna %s', async (_label, aalResult) => {
    const { client } = makeSequencedClient([adminUser], [aalResult]);

    await expect(requireServerRole(client, 'admin')).resolves.toEqual({
      authorized: false,
      reason: 'mfa_required',
      role: 'admin',
    });
  });

  it('nega admin quando a consulta de AAL rejeita', async () => {
    const { client, getAuthenticatorAssuranceLevel } = makeSequencedClient([adminUser]);
    getAuthenticatorAssuranceLevel.mockReset().mockRejectedValueOnce(new Error('network'));

    await expect(requireServerRole(client, 'admin')).resolves.toEqual({
      authorized: false,
      reason: 'mfa_required',
      role: 'admin',
    });
  });

  it('não exige AAL administrativo para os contratos de aluno e instrutor', async () => {
    const instructorUser = {
      email: 'instrutor@rhcursos.demo',
      app_metadata: { role: 'instructor' },
    };
    const student = makeSequencedClient([studentUser], [
      { data: null, error: { message: 'should not be called' } },
    ]);
    const instructor = makeSequencedClient([instructorUser], [
      { data: null, error: { message: 'should not be called' } },
    ]);

    await expect(requireServerRole(student.client, 'student')).resolves.toEqual({
      authorized: true,
      role: 'student',
    });
    await expect(requireServerRole(instructor.client, 'instructor')).resolves.toEqual({
      authorized: true,
      role: 'instructor',
    });
    expect(student.getAuthenticatorAssuranceLevel).not.toHaveBeenCalled();
    expect(instructor.getAuthenticatorAssuranceLevel).not.toHaveBeenCalled();
  });
});
