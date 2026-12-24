#!/usr/bin/env node
// REC-105 — teste de concorrência REAL pela última vaga (FND-12, FR-03, NFR-05).
//
// A pré-inscrição não reserva vaga, então a disputa acontece na confirmação:
// duas chamadas concorrentes a admin_alterar_status_inscricao, para pessoas
// diferentes, numa turma com exatamente 1 vaga restante. scripts/
// test-db-concurrency.mjs cobre a corrida de duplicidade (mesmo e-mail).
//
// São dois processos `psql` (duas conexões reais), disparados via Promise.all.
// pgTAP roda numa única conexão e não exercita concorrência.

import { spawn } from "node:child_process";

const connectionString =
  process.env.SUPABASE_DB_URL ?? "postgresql://postgres:postgres@127.0.0.1:54322/postgres";

const cursoId = "rec105-conc-course";
const turmaId = "rec105-conc-class";
const emailA = `rec105-conc-a-${Date.now()}@rhcursos.test`;
const emailB = `rec105-conc-b-${Date.now()}@rhcursos.test`;

function runPsql(sql, { allowFailure = false } = {}) {
  return new Promise((resolve, reject) => {
    const child = spawn(
      "psql",
      [connectionString, "-v", "ON_ERROR_STOP=1", "-tA", "-c", sql],
      { stdio: ["ignore", "pipe", "pipe"] }
    );

    let stdout = "";
    let stderr = "";

    child.stdout.on("data", (chunk) => {
      stdout += chunk.toString();
    });
    child.stderr.on("data", (chunk) => {
      stderr += chunk.toString();
    });

    child.on("error", reject);
    child.on("close", (code) => {
      const result = { code: code ?? 1, stdout: stdout.trim(), stderr: stderr.trim() };
      if (result.code !== 0 && !allowFailure) {
        reject(new Error(result.stderr || `psql saiu com código ${result.code}.`));
        return;
      }
      resolve(result);
    });
  });
}

function assert(condition, message) {
  if (!condition) {
    throw new Error(message);
  }
}

async function scalar(sql) {
  const result = await runPsql(sql);
  return result.stdout;
}

function enrollmentSql(targetEmail, label) {
  return `
    select public.registrar_inscricao_publica(
      'REC-105 Concorrencia ${label}',
      '${targetEmail}',
      '3216549870${label === "A" ? "0" : "1"}',
      '6198888777${label === "A" ? "0" : "1"}',
      'Coordenador',
      'Orgao de Teste',
      'PF',
      '${turmaId}',
      'PF',
      'Pix',
      'rec-105 race test ${label}'
    );
  `;
}

async function setup() {
  await runPsql(`
    insert into public.curso (
      id, titulo, slug, descricao_curta, descricao, ementa, objetivos,
      beneficios, publico_alvo, carga_horaria, modalidade, nivel,
      preco_base, status, destaque
    ) values (
      '${cursoId}', 'REC-105 Curso Concorrencia', 'rec-105-curso-concorrencia',
      'Curso sintetico para teste de concorrencia real.',
      'Curso sintetico para teste de concorrencia real.',
      '[]'::jsonb, '[]'::jsonb, '[]'::jsonb, '[]'::jsonb,
      8, 'Online', 'Basico', 100, 'Ativo', false
    )
    on conflict (id) do update set deleted_at = null;

    insert into public.turma (
      id, curso_id, data_inicio, data_fim, horario, local,
      vagas_total, vagas_preenchidas, preco_turma, modalidade, status, observacoes
    ) values (
      '${turmaId}', '${cursoId}', ((statement_timestamp() at time zone 'America/Sao_Paulo')::date + 7), ((statement_timestamp() at time zone 'America/Sao_Paulo')::date + 7), '09:00 as 17:00',
      'Online ao vivo', 5, 4, 100, 'Online', 'PoucasVagas',
      'Turma sintetica REC-105 com 1 vaga restante para teste de concorrencia real.'
    )
    on conflict (id) do update set
      data_inicio = excluded.data_inicio,
      data_fim = excluded.data_fim,
      vagas_total = 5,
      vagas_preenchidas = 4,
      status = 'PoucasVagas',
      deleted_at = null;
  `);
}

async function cleanup() {
  await runPsql(
    `
      delete from public.inscricao
      where aluno_id in (
        select id from public.aluno
        where lower(email) in (lower('${emailA}'), lower('${emailB}'))
      );

      delete from public.aluno
      where lower(email) in (lower('${emailA}'), lower('${emailB}'));

      delete from public.turma where id = '${turmaId}';
      delete from public.curso where id = '${cursoId}';
    `,
    { allowFailure: true }
  );
}

function confirmSql(targetEmail) {
  return `
    select public.admin_alterar_status_inscricao(
      (select i.id from public.inscricao i join public.aluno a on a.id = i.aluno_id
        where lower(a.email) = lower('${targetEmail}') and i.turma_id = '${turmaId}'),
      'Confirmada'
    );
  `;
}

async function vagas() {
  return Number(await scalar(`select vagas_preenchidas from public.turma where id = '${turmaId}';`));
}

async function main() {
  await cleanup();
  await setup();

  try {
    await runPsql(enrollmentSql(emailA, "A"));
    await runPsql(enrollmentSql(emailB, "B"));
    assert((await vagas()) === 4, "Pré-inscrições não deveriam ocupar vaga.");

    const results = await Promise.all([
      runPsql(confirmSql(emailA), { allowFailure: true }),
      runPsql(confirmSql(emailB), { allowFailure: true }),
    ]);

    const successes = results.filter((r) => r.code === 0);
    const failures = results.filter((r) => r.code !== 0);

    assert(
      successes.length === 1,
      `Esperava exatamente 1 confirmação da última vaga; obtidas ${successes.length}.`
    );

    const failureOutput = `${failures[0].stdout}\n${failures[0].stderr}`;
    assert(
      /turma sem vagas dispon[íi]veis/i.test(failureOutput),
      `Conflito inesperado na disputa por vaga: ${failureOutput || "(sem saída)"}`
    );

    const confirmed = Number(
      await scalar(
        `select count(*) from public.inscricao where turma_id = '${turmaId}' and status_inscricao = 'Confirmada';`
      )
    );
    const filled = await vagas();

    assert(confirmed === 1, `Esperava 1 inscrição confirmada; obtidas ${confirmed} (overbooking).`);
    assert(filled === 5, `Esperava vagas_preenchidas=5; obtido ${filled}.`);

    console.log("✅ REC-105: duas confirmações concorrentes pela última vaga, sem overbooking.");
  } finally {
    await cleanup();
  }
}

main().catch((error) => {
  console.error(`\n❌ ${error instanceof Error ? error.message : error}`);
  process.exit(1);
});
