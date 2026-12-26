# Curso "Escala 5x2 na Prática" no catálogo e na agenda

**Status:** In Review

## História

Como profissional de DP ou RH, quero encontrar o curso sobre a escala 5x2 e a turma de janeiro, para enviar minha pré-inscrição.

## Origem

Pedido de 24/12/2026 para colocar o curso no site e atualizar a agenda.

## Critérios de aceite

1. A página `/cursos/escala-5x2-na-pratica` mostra o programa em 12 módulos, os títulos definidos pela docente, as perguntas frequentes e o aviso de que o curso não substitui advogado nem convenção coletiva.
2. A agenda mostra a turma presencial de 22/01/2027, em Brasília, das 8h30 às 18h, por R$ 597, com 20 lugares (confirmado em 24/12/2026).
3. A turma recebe pré-inscrição, sem cobrança nem reserva de vaga.
4. O site não anuncia 12x sem juros enquanto `ASAAS_12X_INTEREST_FREE_CONFIRMED` estiver desligado, nem treinamento para empresas.

## A confirmar

Sala e endereço, critério do certificado, coffee e almoço.

## Tarefas

- [x] Criar a migration de catálogo.
- [x] Cobrir com teste unitário.
- [x] Mostrar uma única data para turma de um dia.
- [x] Corrigir o E2E: o banco de teste compartilhado tem migrations de outras branches, que o `db push` recusava.
- [ ] Publicar após aprovação, com escopo `full`.

## File List

- `supabase/migrations/20261224200000_curso_escala_5x2_turma_2027_01.sql`
- `src/__tests__/supabase/escala-5x2-catalog.test.ts`
- `src/views/public/CourseDetail.tsx` (turma de um dia mostra uma única data)
- `src/__tests__/views/public/course-detail.test.tsx`
- `.github/workflows/ci.yml` (só o job de E2E busca as migrations do banco de teste antes do `db push`)
- `src/__tests__/ci/operational-gates.test.ts`
- `docs/stories/2026-12-24-curso-escala-5x2.md`
